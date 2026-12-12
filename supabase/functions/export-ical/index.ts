// Supabase Edge Function "export-ical"
// Calendrier iCal combiné à importer dans chaque plateforme, pour que
// les dates vendues ailleurs y soient bloquées automatiquement.
//   .../functions/v1/export-ical?for=airbnb&key=<export_key>
// "for" : airbnb | booking | agoda | trip  (la plateforme qui importe ce lien ;
// ses propres séjours sont exclus). Protégée par la clé "export_key" du Vault.

import { createClient } from "npm:@supabase/supabase-js@2";

const FOR: Record<string, string> = {
  airbnb: "Airbnb", booking: "Booking.com", agoda: "Agoda", trip: "Trip.com",
};

const ymd = (d: string) => d.replaceAll("-", "");

Deno.serve(async (req) => {
  const url = new URL(req.url);
  // Deux formes acceptées :
  //   .../export-ical?for=agoda&key=<clé>
  //   .../export-ical/agoda/<clé>.ics   (pour les plateformes qui exigent un lien finissant par .ics)
  const parts = url.pathname.split("/").filter(Boolean);
  const i = parts.indexOf("export-ical");
  const pFor = i >= 0 ? parts[i + 1] ?? "" : "";
  const pKey = i >= 0 ? (parts[i + 2] ?? "").replace(/\.ics$/i, "") : "";
  const key = url.searchParams.get("key") ?? pKey;
  const target = FOR[(url.searchParams.get("for") ?? pFor).toLowerCase()];
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } });

  const { data: ok } = await db.rpc("check_export_key", { k: key });
  if (!key || ok !== true || !target) return new Response("Not found", { status: 404 });

  const since = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  const [ev, res] = await Promise.all([
    db.from("ical_events").select("platform,start_date,end_date")
      .eq("active", true).neq("platform", target).gte("end_date", since),
    db.from("reservations").select("platform,start_date,end_date")
      .neq("status", "Annulée").neq("platform", target).gte("end_date", since),
  ]);

  // Une seule entrée par période (dédoublonnage).
  const periods = new Map<string, { start: string; end: string }>();
  for (const r of [...(ev.data ?? []), ...(res.data ?? [])]) {
    periods.set(`${r.start_date}|${r.end_date}`, { start: r.start_date, end: r.end_date });
  }

  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nid du Clair de Lune//Export//FR", "CALSCALE:GREGORIAN"];
  for (const p of periods.values()) {
    lines.push("BEGIN:VEVENT", `UID:${ymd(p.start)}-${ymd(p.end)}@nid-clair-de-lune`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(p.start)}`, `DTEND;VALUE=DATE:${ymd(p.end)}`, "SUMMARY:Not available", "END:VEVENT");
  }
  lines.push("END:VCALENDAR");

  return new Response(lines.join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store",
      "Content-Disposition": 'inline; filename="nid-clair-de-lune.ics"' },
  });
});
