// Supabase Edge Function "sync-ical"
// Lit les 4 calendriers iCal (liens stockés dans la table ical_feeds)
// et met à jour la table ical_events. Appelée toutes les 30 min par pg_cron.
//
// Protégée par le secret "cron_secret" du Vault (voir 02-synchro-automatique.sql).
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis automatiquement.

import { createClient } from "npm:@supabase/supabase-js@2";

type IcalEvent = { uid: string; summary: string; start: string; end: string };

// Convertit "20261212" ou "20261212T150000Z" en "2026-12-12".
function toDate(value: string): string | null {
  const m = value.match(/(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

// Parseur iCal minimal : déplie les lignes, lit chaque VEVENT.
export function parseIcs(text: string): IcalEvent[] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const events: IcalEvent[] = [];
  let cur: Record<string, string> | null = null;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line === "BEGIN:VEVENT") { cur = {}; continue; }
    if (line === "END:VEVENT") {
      if (cur) {
        const start = toDate(cur.DTSTART ?? "");
        let end = toDate(cur.DTEND ?? "");
        if (start && (!end || end <= start)) {
          // Pas de fin, ou fin = début : on compte une nuit.
          const d = new Date(start + "T00:00:00Z");
          d.setUTCDate(d.getUTCDate() + 1);
          end = d.toISOString().slice(0, 10);
        }
        if (start && end) {
          events.push({
            uid: cur.UID || `${start}_${end}_${cur.SUMMARY ?? ""}`,
            summary: (cur.SUMMARY ?? "").replace(/\\,/g, ",").slice(0, 200),
            start,
            end,
          });
        }
      }
      cur = null;
      continue;
    }
    if (!cur) continue;
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const name = line.slice(0, idx).split(";")[0].toUpperCase();
    if (["DTSTART", "DTEND", "SUMMARY", "UID"].includes(name)) {
      cur[name] = line.slice(idx + 1);
    }
  }
  return events;
}

Deno.serve(async (req) => {
  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  // Le secret est rangé dans le coffre chiffré (Vault) de la base.
  const given = req.headers.get("x-cron-secret") ?? "";
  const { data: ok } = await db.rpc("check_cron_secret", { s: given });
  if (!given || ok !== true) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { data: feeds, error } = await db.from("ical_feeds").select("*");
  if (error) return new Response(error.message, { status: 500 });

  const report: Record<string, string> = {};
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  for (const feed of feeds ?? []) {
    try {
      const res = await fetch(feed.url, {
        headers: { "User-Agent": "Mozilla/5.0 (calendar sync)" },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (!text.includes("BEGIN:VCALENDAR")) throw new Error("Réponse qui n'est pas un calendrier iCal");
      const events = parseIcs(text);

      if (events.length) {
        // Un même UID ne doit apparaître qu'une fois dans l'upsert.
        const unique = [...new Map(events.map((e) => [e.uid, e])).values()];
        const rows = unique.map((e) => ({
          platform: feed.platform,
          uid: e.uid,
          summary: e.summary,
          start_date: e.start,
          end_date: e.end,
          active: true,
          last_seen: now,
        }));
        const { error: upErr } = await db.from("ical_events")
          .upsert(rows, { onConflict: "platform,uid" });
        if (upErr) throw new Error(upErr.message);
      }

      // Séjours à venir qui ont disparu du flux : annulés ou libérés.
      const { error: offErr } = await db.from("ical_events")
        .update({ active: false })
        .eq("platform", feed.platform)
        .eq("active", true)
        .gte("end_date", today)
        .lt("last_seen", now);
      if (offErr) throw new Error(offErr.message);

      await db.from("ical_feeds").update({ last_sync: now, last_error: null }).eq("id", feed.id);
      report[feed.platform] = `${events.length} événement(s)`;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      await db.from("ical_feeds").update({ last_error: msg.slice(0, 300) }).eq("id", feed.id);
      report[feed.platform] = `ERREUR : ${msg}`;
    }
  }

  // Booking : remplace la date de départ estimée par la vraie (vue dans l'iCal).
  const { data: fixed } = await db.rpc("fix_booking_end_dates");
  report["Booking.com dates corrigées"] = String(fixed ?? 0);

  return new Response(JSON.stringify(report), {
    headers: { "Content-Type": "application/json" },
  });
});
