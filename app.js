// Le Nid du Clair de Lune : application de gestion des réservations.
// Tout texte venant de la base est inséré avec textContent (jamais en HTML).
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { PLATFORMS, iso, parse, addDays, nights, isEstimatedEnd, buildItems, occupancy,
  revenueRows, yieldToDate, estimatedYield, platformStats } from "./calc.js?v=20261226e";

const CFG = window.APP_CONFIG;
const COLORS = { "Airbnb": "var(--airbnb)", "Booking.com": "var(--booking)", "Agoda": "var(--agoda)",
  "Trip.com": "var(--trip)", "Direct": "var(--direct)", "Plusieurs": "var(--multi)", "Bloqué": "var(--blocked)" };
const ADMIN_URLS = { "Airbnb": "https://www.airbnb.com/hosting", "Booking.com": "https://admin.booking.com/",
  "Agoda": "https://ycs.agoda.com/", "Trip.com": "https://ebooking.trip.com/" };

// ---------- Langue ----------
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let LANG = store.get("lang") || (navigator.language || "fr").slice(0, 2);
if (!window.I18N[LANG]) LANG = "fr";
const t = (k, vars = {}) => {
  let s = window.I18N[LANG][k] ?? window.I18N.fr[k] ?? k;
  if (typeof s === "string") for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, b);
  return s;
};
const loc = () => t("locale");
// Avis client dans la langue de l'appli (fr, en, id) ; à défaut, le texte d'origine.
// Remarque d'un rapport de travail dans la langue de l'appli (traduction enregistrée) ; à défaut, le texte d'origine.
// Équipement bébé demandé pour un séjour (lit, chaise).
const babyNeeds = (r) => [r?.need_baby_bed ? "🛏 " + t("b_lit_bebe") : null, r?.need_high_chair ? "🪑 " + t("b_chaise_bebe") : null].filter(Boolean).join(" · ");
const noteText = (x) => (x.notes_i18n || {})[loc().slice(0, 2)] || x.notes;
const reviewText = (r) => (r.review_i18n || {})[loc().slice(0, 2)] || r.review;

// ---------- Outils ----------
const urlHash = window.location.hash;
const mustSetPassword = /type=(invite|recovery)/.test(urlHash);
const sb = createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "style") n.style.cssText = v;
    else if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v === true) n.setAttribute(k, "");
    else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) n.append(c instanceof Node ? c : String(c));
  return n;
};
const todayStr = iso(new Date());
const fmtDate = (s, o = { weekday: "short", day: "numeric", month: "short" }) => parse(s).toLocaleDateString(loc(), o);
const fmtIDR = (n) => n == null || isNaN(n) ? "–" : Math.round(n).toLocaleString(loc()) + " Rp";
const fmtEUR = (n) => n == null || isNaN(n) ? "–" : n.toLocaleString(loc(), { style: "currency", currency: "EUR" });
const fmtPct = (x) => (x * 100).toLocaleString(loc(), { maximumFractionDigits: 1 }) + " %";
const monthName = (y, m) => new Date(y, m, 1).toLocaleDateString(loc(), { month: "long" });
const safeUrl = (u) => (/^https:\/\//i.test(u || "") ? u : null);
const stars = (r) => (r == null ? "" : `★ ${(+r).toLocaleString(loc(), { maximumFractionDigits: 1 })}`);
function guestsShort(r) {
  if (!r || (r.adults == null && r.children == null)) return "";
  const p = [];
  if (r.adults) p.push(`${r.adults} ${t("adults_s")}`);
  if (r.children) p.push(`${r.children} ${t("children_s")}`);
  return p.join(" + ");
}
// Libellé texte (infobulles) et version avec étoiles dorées (affichage).
function itemLabel(it) {
  if (it.kind !== "res") return it.ical_label;
  if (it.res.is_block) return ["🚫 " + t("blocked"), it.res.notes].filter(Boolean).join(" · ");
  return [(flagOf(it.res.booker_country) + " " + (it.res.guest_name || t("unknown_name_short", { p: it.platform }))).trim(), guestsShort(it.res), stars(it.res.rating)].filter(Boolean).join(" · ");
}
// Note : 5 étoiles dorées pour un 5/5, sinon « ★ 4,5 ».
const ratingEl = (r) => r == null ? null : +r >= 5 ? el("span", { class: "gold-stars", title: "5/5" }, "★★★★★") : el("span", { class: "rating" }, stars(r));
function itemLabelEl(it, compact = false) {
  if (it.kind !== "res" || it.res.is_block) return itemLabel(it);
  const base = [(flagOf(it.res.booker_country) + " " + (it.res.guest_name || t("unknown_name_short", { p: it.platform }))).trim(), guestsShort(it.res)].filter(Boolean).join(" · ");
  // Dans le calendrier, l'étoile dorée passe devant le nom pour rester visible.
  if (compact) return el("span", {}, +it.res.rating >= 5 ? el("span", { class: "gold-stars" }, "★ ") : null, base);
  return el("span", {}, base, it.res.rating != null ? " " : "", ratingEl(it.res.rating));
}

// ---------- État ----------
const now = new Date();
const state = { profile: null, myStaffId: null, reservations: [], finances: new Map(), events: [], invoices: [],
  staff: [], salaries: [], settings: {}, purchases: [], reports: [], messages: [], profiles: [], daily: [], shopping: [], gmb: [], gmbReviews: [],
  month: new Date(now.getFullYear(), now.getMonth(), 1), year: now.getFullYear(), items: [], tab: "cal",
  fallbackRate: 20000, showPast: false, panel: null };
const role = () => state.profile?.role;
const isFinance = () => ["admin", "associe"].includes(role());
const isAdmin = () => role() === "admin";
const isMember = () => ["admin", "associe", "gestionnaire"].includes(role());
const isMenage = () => role() === "menage";

// =====================================================================
// Langue et textes fixes
// =====================================================================
function fillLangSelects() {
  for (const sel of [$("#auth-lang"), $("#app-lang"), $("#foot-lang")]) {
    sel.replaceChildren(...Object.entries(window.I18N).map(([k, v]) =>
      el("option", { value: k, selected: k === LANG }, v.lang_name)));
    sel.onchange = () => { LANG = sel.value; store.set("lang", LANG); applyStatic(); if (state.profile) renderAll(); };
  }
}
// ---------- Thème clair / sombre ----------
function currentTheme() { return document.documentElement.dataset.theme === "dark" ? "dark" : "light"; }
function paintThemeButtons() {
  document.querySelectorAll(".theme-btn").forEach((b) => {
    const dark = currentTheme() === "dark";
    b.textContent = dark ? "☀" : "☾";
    b.title = dark ? t("theme_light") : t("theme_dark");
    b.setAttribute("aria-label", b.title);
  });
}
document.querySelectorAll(".theme-btn").forEach((b) => b.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next; store.set("theme", next); paintThemeButtons();
}));

function applyStatic() {
  paintThemeButtons();
  document.documentElement.lang = LANG;
  document.querySelectorAll("[data-t]").forEach((n) => (n.textContent = t(n.dataset.t)));
  $("#auth-lang").value = LANG; $("#app-lang").value = LANG; $("#foot-lang").value = LANG;
}

// =====================================================================
// Connexion
// =====================================================================
function showAuth(msg = "", ok = false) {
  $("#app").hidden = true; $("#auth").hidden = false;
  $("#auth-msg").textContent = msg; $("#auth-msg").classList.toggle("ok", ok);
}
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  $("#auth-msg").textContent = "";
  const { error } = await sb.auth.signInWithPassword({ email: f.get("email"), password: f.get("password") });
  if (error) showAuth(error.message?.includes("Invalid") ? t("bad_login") : `${t("bad_login")} (${error.message})`);
});
$("#forgot").addEventListener("click", async () => {
  const email = $("#login-form").email.value.trim();
  if (!email) return showAuth(t("enter_email_first"));
  const redirectTo = window.location.origin + window.location.pathname;
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo });
  showAuth(error ? error.message : t("reset_sent"), !error);
});
$("#setpw-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { error } = await sb.auth.updateUser({ password: new FormData(e.target).get("password") });
  if (error) return showAuth(error.message);
  $("#setpw-form").hidden = true; $("#login-form").hidden = false;
  await start();
});
$("#logout").addEventListener("click", async () => { await sb.auth.signOut(); location.reload(); });

async function boot() {
  $("#listing-name").replaceChildren(el("span", { class: "brand-name" }, CFG.LISTING_NAME),
    CFG.LISTING_PLACE ? el("span", { class: "brand-place" }, CFG.LISTING_PLACE) : "");
  $("#auth-title").textContent = CFG.LISTING_NAME;
  fillLangSelects(); applyStatic();
  const { data: { session } } = await sb.auth.getSession();
  if (session && mustSetPassword) { $("#login-form").hidden = true; $("#setpw-form").hidden = false; return showAuth(); }
  if (session) return start();
  showAuth();
}
sb.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_IN" && !$("#auth").hidden && $("#setpw-form").hidden) start();
  if (event === "PASSWORD_RECOVERY") { $("#login-form").hidden = true; $("#setpw-form").hidden = false; showAuth(); }
});

let started = false;
async function start() {
  if (started) return; started = true;
  const { data: { user } } = await sb.auth.getUser();
  const { data: prof } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (!prof || prof.role === "en_attente") { started = false; await sb.auth.signOut(); return showAuth(t("no_access")); }
  state.profile = prof;
  if (isMenage()) {
    state.tab = "work";
    if (!store.get("lang")) { LANG = "id"; applyStatic(); }
  }
  $("#me-name").textContent = prof.full_name || prof.email;
  $("#auth").hidden = true; $("#app").hidden = false;
  fetch(`https://api.frankfurter.dev/v1/latest?from=EUR&to=IDR`).then((r) => r.json())
    .then((j) => { if (j?.rates?.IDR) state.fallbackRate = j.rates.IDR; }).catch(() => {});
  await loadAll();
  sb.channel("changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "reservations" }, debounceReload)
    .on("postgres_changes", { event: "*", schema: "public", table: "ical_events" }, debounceReload)
    .on("postgres_changes", { event: "*", schema: "public", table: "work_reports" }, debounceReload)
    .on("postgres_changes", { event: "*", schema: "public", table: "daily_purchases" }, debounceReload)
    .on("postgres_changes", { event: "*", schema: "public", table: "shopping_list" }, debounceReload)
    .on("postgres_changes", { event: "*", schema: "public", table: "work_tasks" }, debounceReload)
    .on("postgres_changes", { event: "*", schema: "public", table: "staff_bonuses" }, debounceReload)
    .subscribe();
}
let reloadTimer;
function debounceReload() { clearTimeout(reloadTimer); reloadTimer = setTimeout(loadAll, 800); }

// =====================================================================
// Données
// =====================================================================
async function loadAll() {
  const from = "2025-01-01";
  const q = [
    sb.from("reservations").select("*").gte("end_date", from).order("start_date"),
    sb.from("staff").select("*").order("name"),
    sb.from("work_reports").select("*").gte("report_date", from).order("report_date", { ascending: false }),
    sb.from("ical_events").select("*").gte("end_date", from).order("start_date"),
    sb.from("guest_messages").select("*").order("sent_at"),
    isFinance() || isMenage() ? sb.from("daily_purchases").select("*").order("bought_on", { ascending: false }) : Promise.resolve({ data: [] }),
    sb.from("shopping_list").select("*").order("created_at", { ascending: false }).limit(300),
    sb.rpc("payer_names"),
    sb.from("work_tasks").select("*").gte("task_date", addDays(todayStr, -30)).order("task_date"),
    sb.rpc("leaderboard"),
    isFinance() || isMenage() ? sb.from("staff_bonuses").select("*").order("given_on", { ascending: false }) : Promise.resolve({ data: [] }),
  ];
  const [r, st, wr, ev, gm, dp, sh, pn, wt, lb, bo] = await Promise.all(q);
  state.tasks = wt?.data ?? []; state.board = lb?.data ?? []; state.bonuses = bo?.data ?? [];
  state.daily = dp?.data ?? []; state.shopping = sh?.data ?? []; state.payers = pn?.data ?? [];
  state.reservations = r.data ?? []; state.staff = st.data ?? []; state.reports = wr.data ?? [];
  state.events = ev?.data ?? []; state.messages = gm?.data ?? [];
  state.myStaffId = state.staff.find((s) => s.profile_id === state.profile.id)?.id ?? null;
  if (isFinance()) {
    const [f, inv, sal, set, pur, rep, gs, gr, sp] = await Promise.all([
      sb.from("reservation_finances").select("*"),
      sb.from("booking_invoices").select("*").order("month"),
      sb.from("staff_salaries").select("*"),
      sb.from("settings").select("*"),
      sb.from("purchases").select("*").order("bought_on", { ascending: false, nullsFirst: true }),
      sb.from("platform_reports").select("*").order("period_end", { ascending: false }),
      sb.from("gmb_stats").select("*").order("month", { ascending: false }),
      sb.from("gmb_reviews").select("*").order("review_date", { ascending: false }),
      sb.from("staff_payments").select("*").order("paid_on", { ascending: false }),
    ]);
    state.gmb = gs.data ?? []; state.gmbReviews = gr.data ?? []; state.staffPayments = sp.data ?? [];
    state.platformReports = rep.data ?? [];
    state.finances = new Map((f.data ?? []).map((x) => [x.reservation_id, x]));
    state.invoices = inv.data ?? []; state.salaries = sal.data ?? []; state.purchases = pur.data ?? [];
    state.settings = Object.fromEntries((set.data ?? []).map((s) => [s.key, s.value]));
  }
  state.items = buildItems(state.reservations, state.events, {
    reservedAirbnb: t("reserved_airbnb"), blockedAirbnb: t("blocked_airbnb"), occupied: (p) => t("occupied", { p }) });
  state.mySalary = null; // recalculé à l'affichage de l'onglet Salaire
  renderAll();
  celebrate();
}

// ---------- Félicitations : points gagnés et nouveau niveau (côté ménage) ----------
// On garde dans le navigateur le dernier total vu ; s'il augmente, on affiche une fenêtre.
function celebrate() {
  if (!isMenage() || !state.myStaffId) return;
  const me = (state.board || []).find((b) => b.staff_id === state.myStaffId);
  if (!me) return;
  const key = "pts_seen_" + state.myStaffId;
  const before = store.get(key);
  store.set(key, String(me.points));
  if (before == null || me.points <= +before) return;
  const levels = me.config?.levels || [];
  const was = levelOf(+before, levels), now_ = levelOf(me.points, levels);
  const up = levels.length && now_.i > was.i;
  const box = el("div", { class: "celebrate", role: "dialog", "aria-modal": "true", "aria-label": t("congrats") },
    el("div", { class: "celebrate-card" + (up ? " up" : "") },
      up ? medal(now_.cur, now_.i, true, "huge") : el("div", { class: "celebrate-big" }, "🎉"),
      el("h2", {}, t("congrats")),
      el("p", { class: "celebrate-pts" }, t("won_points", { n: me.points - +before })),
      up ? el("p", {}, el("b", {}, t("new_level", { l: `${now_.cur.icon} ${lvName(now_.cur)}`, n: now_.i + 1, t: levels.length }))) : null,
      el("p", { class: "muted small" }, t("total_points", { n: me.points })),
      el("button", { class: "primary", onclick: () => box.remove() }, t("great"))));
  box.addEventListener("click", (e) => { if (e.target === box) box.remove(); });
  document.body.append(box);
  box.querySelector("button").focus();
}

// =====================================================================
// Navigation
// =====================================================================
function tabsFor() {
  if (isMenage()) return ["cal", "list", "work", "daily", "salary", "badges"];
  const tabs = ["cal", "list", "work"];
  if (isFinance()) tabs.push("charges", "purchases", "daily", "rev", "stats");
  else tabs.push("daily"); // gestionnaire : liste de courses uniquement
  if (isAdmin()) tabs.push("team");
  if (isFinance()) tabs.push("badges"); // Badges toujours en dernier
  return tabs;
}
const TAB_ICON = { cal: "📅", list: "🛏️", work: "🧹", daily: "🛒", salary: "💰", badges: "🏅", charges: "💸", purchases: "🧾", rev: "📈", stats: "📊", team: "👥" };
function renderTabs() {
  const nav = $("#tabs"); nav.replaceChildren();
  // Sur téléphone (tous les comptes) : barre d'icônes avec libellé fixée en bas de l'écran, comme une application.
  const bottom = window.matchMedia("(max-width: 640px)").matches;
  nav.classList.toggle("bottom", bottom); document.body.classList.toggle("has-bottom-nav", bottom);
  for (const k of tabsFor()) nav.append(el("button", { class: k === state.tab ? "active" : "", "aria-label": t("tab_" + k),
    onclick: () => { state.tab = k; closePanel(); renderAll(); window.scrollTo({ top: 0 }); } },
    el("span", { class: "ti", "aria-hidden": "true" }, TAB_ICON[k] || "•"),
    el("span", { class: "tl" }, t("tab_" + k)), el("span", { class: "ts" }, t("tabs_short_" + k) === "tabs_short_" + k ? t("tab_" + k) : t("tabs_short_" + k))));
  // Barre défilante (beaucoup d'onglets) : l'onglet actif reste visible.
  const act = nav.querySelector("button.active"); if (act && act.scrollIntoView) act.scrollIntoView({ inline: "center", block: "nearest" });
}
window.matchMedia("(max-width: 640px)").addEventListener("change", () => { try { renderTabs(); } catch (e) {} });
function renderAll() {
  applyStatic(); renderTabs();
  const main = $("#main"); main.replaceChildren();
  const view = { cal: viewCalendar, list: viewList, work: viewWork, rev: viewRevenue, charges: viewCharges,
    purchases: viewPurchases, daily: viewDaily, stats: viewStats, team: viewTeam, badges: viewBadges, salary: viewSalary }[state.tab] || viewCalendar;
  main.append(view());
  if (state.panel) state.panel();
}

// =====================================================================
// Panneau latéral (à droite ; en bas sur téléphone)
// =====================================================================
function openPanel(render) { state.panel = render; $("#panel").hidden = false; render(); }
function closePanel() { state.panel = null; $("#panel").hidden = true; $("#panel-body").replaceChildren(); }
$("#panel-close").addEventListener("click", closePanel);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanel(); });

// =====================================================================
// Calendrier
// =====================================================================
function platformChip(p, withLink = true) {
  const href = withLink ? ADMIN_URLS[p] : null;
  const dot = el("i", { style: `background:${COLORS[p]}` });
  return href ? el("a", { class: "chip", href, target: "_blank", rel: "noopener noreferrer", title: "Admin " + p }, dot, p, " ↗")
    : el("span", { class: "chip" }, dot, p === "Plusieurs" ? "…" : p);
}
function viewCalendar() {
  const m = state.month;
  const wrap = el("section", { class: "tab" });
  wrap.append(el("div", { class: "toolbar cal-toolbar" },
    el("div", { class: "cal-nav" },
      el("button", { onclick: () => { state.month.setMonth(state.month.getMonth() - 1); renderAll(); } }, "‹"),
      el("h2", {}, m.toLocaleDateString(loc(), { month: "long", year: "numeric" })),
      el("button", { onclick: () => { state.month.setMonth(state.month.getMonth() + 1); renderAll(); } }, "›"),
      el("button", { class: "ghost", onclick: () => { state.month = new Date(now.getFullYear(), now.getMonth(), 1); renderAll(); } }, t("today"))),
    el("span", { class: "spacer" }),
    el("div", { class: "cal-actions" },
      isMember() ? el("button", { class: "ghost", onclick: () => openBlock(null, todayStr) }, t("block_btn")) : null,
      !isMember() ? null : el("button", { class: "primary", onclick: () => openStay({ kind: "new", platform: "Direct", platforms: ["Direct"],
        start: todayStr, end: addDays(todayStr, 1), status: "Confirmée" }) }, t("add_res")))));
  wrap.append(el("div", { class: "legend" }, ...PLATFORMS.map((p) => platformChip(p, true)),
    el("span", { class: "muted" }, t("overlap_legend"))));
  wrap.append(el("div", { class: "cal-head" }, ...t("days_short").map((d) => el("span", {}, d))));
  const cal = el("div", { class: "cal" });
  const first = new Date(m); first.setDate(1 - ((first.getDay() + 6) % 7));
  for (let i = 0; i < 42; i++) {
    const d = new Date(first); d.setDate(first.getDate() + i);
    const ds = iso(d);
    const cell = el("div", { class: "day" + (d.getMonth() !== m.getMonth() ? " out" : "") + (ds === todayStr ? " today" : ""),
      onclick: () => openDay(ds) }, el("span", { class: "num" }, d.getDate()));
    for (const it of state.items) {
      if (it.status === "Annulée" || !(it.start <= ds && ds < it.end)) continue;
      const isStart = it.start === ds || d.getDay() === 1;
      cell.append(el("button", { class: "pill" + (isStart ? "" : " cont") + (it.overlap ? " warn" : ""),
        style: `background:${COLORS[it.platform] || COLORS.Plusieurs}`, title: itemLabel(it),
        onclick: (e) => { e.stopPropagation(); openStay(it); } }, (it.overlap ? "⚠ " : ""), isStart ? itemLabelEl(it, true) : "·", hasReportNote(it) && isStart ? " 💬" : ""));
    }
    cal.append(cell);
  }
  wrap.append(cal);
  const live = state.items.filter((i) => i.status !== "Annulée" && !i.block);
  const names = (arr) => arr.length ? arr.map(itemLabel).join(", ") : t("none");
  wrap.append(el("div", { class: "card" }, el("h3", {}, t("today")),
    el("p", {}, el("b", {}, t("arrivals") + " : "), names(live.filter((i) => i.start === todayStr))),
    el("p", {}, el("b", {}, t("departures") + " : "), names(live.filter((i) => i.end === todayStr))),
    el("p", {}, el("b", {}, t("in_house") + " : "), names(live.filter((i) => i.start <= todayStr && todayStr < i.end)))));
  const last = state.events.reduce((a, e) => (e.last_seen > a ? e.last_seen : a), "");
  wrap.append(el("p", { class: "muted small" }, last ? t("synced", { d: new Date(last).toLocaleString(loc()) }) : t("not_synced")));
  if (isMember()) {
    const msg = el("span", { class: "muted small" });
    const btn = el("button", { class: "ghost", type: "button" }, "🔄 " + t("sync_now"));
    btn.onclick = async () => {
      btn.disabled = true; msg.textContent = t("sync_running");
      const { error } = await sb.rpc("force_ical_sync");
      if (error) { msg.textContent = t("sync_error") + " " + error.message; btn.disabled = false; return; }
      // La synchro tourne côté serveur (quelques secondes) : on recharge ensuite les données.
      await new Promise((r) => setTimeout(r, 12000));
      try { await loadAll(); renderAll(); } catch (e) { msg.textContent = t("sync_error"); btn.disabled = false; }
    };
    wrap.append(el("div", { class: "sync-box" }, btn, msg));
  }
  return wrap;
}

function openDay(ds) {
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    body.append(el("h3", {}, fmtDate(ds, { weekday: "long", day: "numeric", month: "long", year: "numeric" })));
    const here = state.items.filter((i) => i.start <= ds && ds <= i.end);
    if (!here.length) body.append(el("p", { class: "muted" }, t("day_empty")));
    for (const it of here) body.append(stayRow(it, () => openStay(it)));
    if (!isMember()) return;
    body.append(el("button", { class: "primary", onclick: () => openStay({ kind: "new", platform: "Direct", platforms: ["Direct"],
      start: ds, end: addDays(ds, 1), status: "Confirmée" }) }, t("new_here")),
      el("button", { class: "ghost", onclick: () => openBlock(null, ds) }, t("block_here")));
  });
}

// ---------- Fiche d'un séjour ----------
function staffName(id) { return state.staff.find((s) => s.id === id)?.name; }
// Une ou deux personnes de ménage par séjour.
const staffNames = (r) => [r.staff_id, r.staff_id2].filter(Boolean).map(staffName).filter(Boolean).join(" + ");
const hasStaff = (r, id) => !!id && (r.staff_id === id || r.staff_id2 === id);
function notifyText(r) {
  const g = [r.adults ? `${r.adults} dewasa` : null, r.children ? `${r.children} anak` : null].filter(Boolean).join(", ");
  return [`Halo ${staffName(r.staff_id) || ""},`, `Tugas kebersihan di Villa.`,
    `Tamu: ${r.guest_name || r.platform}`, `Check-in: ${fmtIdDate(r.start_date)} – Check-out: ${fmtIdDate(r.end_date)}`,
    g ? `Jumlah tamu: ${g}` : null, r.notes ? `Catatan: ${r.notes}` : null, "Terima kasih!"].filter(Boolean).join("\n");
}
// Message WhatsApp (indonésien) pour une tâche de travail affectée.
function taskNotifyText(x, s) {
  const what = x.kind === "menage" ? "Tugas kebersihan" : "Tugas pekerjaan";
  return [`Halo ${s.name},`, `${what} di Villa.`, `Tanggal: ${fmtIdDate(x.task_date)}`,
    x.note ? `Catatan: ${x.note}` : null, "Terima kasih!"].filter(Boolean).join("\n");
}
// Boutons WhatsApp pour les personnes affectées (un par personne ayant un numéro).
function waButtons(staffIds, textFor) {
  const out = [];
  for (const id of staffIds) {
    const s = state.staff.find((z) => z.id === id);
    if (!s) continue;
    out.push(s.phone ? el("a", { class: "btn wa small", target: "_blank", rel: "noopener",
      href: `https://wa.me/${s.phone.replace(/\D/g, "")}?text=${encodeURIComponent(textFor(s))}` }, "💬 " + s.name)
      : el("span", { class: "muted small" }, s.name + " : " + t("no_phone")));
  }
  return out;
}
const fmtIdDate = (s) => parse(s).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });

// Rapports de travail (ménage, check-in, arrosage…) rattachés à un séjour : affichés dans sa fiche, 💬 sur le calendrier s'il y a un commentaire.
const reportsOf = (resId) => state.reports.filter((x) => x.reservation_id === resId).sort((a, b) => (a.report_date + (a.report_time || "")).localeCompare(b.report_date + (b.report_time || "")));
const hasReportNote = (it) => it.kind === "res" && state.reports.some((x) => x.reservation_id === it.id && x.notes);
// Commentaire d'un rapport : horodaté, et traduit automatiquement dans la langue de l'interface (puis mémorisé).
const tr_pending = new Set();
// Traduit automatiquement la remarque d'une déclaration dans la langue de l'interface (une fois, puis mémorisée).
function translateNote(x, onDone) {
  const lg = loc().slice(0, 2);
  if ((x.notes_i18n || {})[lg] || !x.notes || tr_pending.has(x.id + lg)) return;
  tr_pending.add(x.id + lg);
  fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(x.notes.slice(0, 450))}&langpair=Autodetect|${lg}`)
    .then((r) => r.json()).then(async (j) => {
      let out = j?.responseData?.translatedText;
      if (!out || j.responseStatus && +j.responseStatus !== 200 || /MYMEMORY|QUERY LENGTH|INVALID/i.test(out)) return;
      out = out.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
      x.notes_i18n = { ...(x.notes_i18n || {}), [lg]: out };
      onDone?.(out);
      try { await sb.from("work_reports").update({ notes_i18n: x.notes_i18n }).eq("id", x.id); } catch {}
    }).catch(() => {}).finally(() => tr_pending.delete(x.id + lg));
}
function noteBlock(x, icon) {
  const txt = el("span", {}, icon + " " + noteText(x));
  const box = el("div", { class: "warn-text" }, txt,
    x.created_at ? el("div", { class: "muted small" }, "🕒 " + fmtStamp(x.created_at)) : null);
  translateNote(x, (out) => { txt.textContent = icon + " " + out; });
  return box;
}
function reportCard(x, editable) {
  const k = x.kind || "menage";
  const items = k === "arrosage" ? (x.outdoor || []).map((v) => t("w_" + v))
    : [...(x.beds || []).map((v) => t("b_" + v)), ...(x.kitchen || []).map((v) => t("kp_" + v)), ...(x.cleaning || []).map((v) => t("c_" + v)), ...(x.outdoor || []).map((v) => t("o_" + v))];
  const box = el("div", { class: "report-box" });
  const canEdit = editable && (isFinance() || (x.staff_id === state.myStaffId && x.report_date >= addDays(todayStr, -7)));
  box.append(el("div", { class: "card small report" },
    el("b", {}, `${KIND_ICON[k]} ${t("k_" + k)} · ${fmtDate(x.report_date)}${x.report_time ? " " + x.report_time : ""} · ${staffName(x.staff_id) || ""}`),
    el("div", {}, [x.villa_state ? t("vs_" + x.villa_state) : null, x.guest_mood ? t("gm_" + x.guest_mood) : null,
      x.adults != null || x.children != null ? t("guests_count", { a: x.adults || 0, c: x.children || 0 }) : null].filter(Boolean).join(" · ")),
    items.length ? el("div", { class: "muted" }, items.join(", ")) : null,
    (x.pets || []).length ? petLine(x) : null,
    x.notes ? noteBlock(x, "💬") : null,
    canEdit ? el("div", { class: "row" },
      el("button", { class: "ghost small", onclick: () => box.replaceChildren(el("h3", {}, t("edit_report_title")), workForm(x),
        el("button", { class: "ghost", type: "button", onclick: () => renderAll() }, t("cancel_edit"))) }, "✎ " + t("edit_report")),
      el("button", { class: "ghost small", onclick: () => undoReport(x) }, "↩ " + t("undo_report"))) : null));
  return box;
}
function reportsBlock(resId, editable) {
  const reps = reportsOf(resId);
  const box = el("div", {}, el("h4", {}, "🧾 " + t("stay_reports")));
  if (!reps.length) box.append(el("p", { class: "muted small" }, t("no_reports")));
  for (const x of reps) box.append(reportCard(x, editable));
  return box;
}
// Ouvre le détail (modifiable) des rapports d'un travail terminé.
function openReports(title, reps) {
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren(el("h3", {}, title));
    const live = reps.map((x) => state.reports.find((w) => w.id === x.id)).filter(Boolean);
    if (!live.length) body.append(el("p", { class: "muted" }, t("no_reports")));
    for (const x of live) body.append(reportCard(x, true));
  });
}
function openStay(it) {
  if (!isMember()) return openStayReadOnly(it);
  if (it.kind === "res" && it.res.is_block) return openBlock(it.res);
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    const isRes = it.kind === "res";
    const r = isRes ? it.res : { platform: it.platform === "Plusieurs" ? it.platforms[0] : it.platform,
      start_date: it.start, end_date: it.end, status: "Confirmée" };
    const fin = isRes ? state.finances.get(it.id) : null;
    body.append(el("div", { class: "panel-head" },
      el("span", { class: "bar", style: `background:${COLORS[it.platform] || COLORS.Plusieurs}` }),
      el("div", {}, el("h3", {}, isRes ? (r.guest_name || r.platform) : it.kind === "new" ? t("new_res") : t("detected")),
        el("div", { class: "muted" }, `${fmtDate(it.start)} → ${fmtDate(it.end)} · ${nights(it.start, it.end)} ${t("nights")}`,
          isRes && isEstimatedEnd(r) ? el("span", { class: "badge warn" }, t("est_departure")) : null),
        isRes && r.rating != null ? el("div", { class: "stars" }, ratingEl(r.rating)) : null)));
    if (it.kind === "ical") body.append(el("p", { class: "muted" }, t("blocked_on", { p: it.platforms.join(", ") })));
    if (it.overlap) body.append(el("p", { class: "warn-text" }, t("overlap_warn")));

    const f = el("form", { class: "form" });
    const opt = (v, label, cur) => el("option", { value: v, selected: String(cur ?? "") === String(v) }, label);
    f.append(el("div", { class: "grid" },
      el("label", {}, t("guest"), el("input", { name: "guest_name", value: r.guest_name || "", maxlength: 120 })),
      el("label", {}, t("booker_country"), el("input", { name: "booker_country", value: r.booker_country || "", maxlength: 2, placeholder: "us", autocomplete: "off" })),
      el("label", {}, t("booker_city"), el("input", { name: "booker_city", value: r.booker_city || "", maxlength: 80 })),
      el("label", {}, t("platform"), el("select", { name: "platform" }, ...PLATFORMS.map((p) => opt(p, p, r.platform)))),
      el("label", {}, t("arrival"), el("input", { type: "date", name: "start_date", value: r.start_date, required: true })),
      el("label", {}, t("departure"), el("input", { type: "date", name: "end_date", value: r.end_date, required: true })),
      el("label", {}, t("adults"), el("input", { type: "number", name: "adults", min: 0, max: 20, value: r.adults ?? "" })),
      el("label", {}, t("children"), el("input", { type: "number", name: "children", min: 0, max: 20, value: r.children ?? "" })),
      el("div", { class: "checks" },
        el("label", { class: "chip check" }, el("input", { type: "checkbox", name: "need_baby_bed", checked: !!r.need_baby_bed }), "🛏 " + t("b_lit_bebe")),
        el("label", { class: "chip check" }, el("input", { type: "checkbox", name: "need_high_chair", checked: !!r.need_high_chair }), "🪑 " + t("b_chaise_bebe")),
        el("label", { class: "chip check" }, el("input", { type: "checkbox", name: "pets_allowed", checked: !!r.pets_allowed }), "🐾 " + t("pet_allowed"))),
      el("label", {}, t("ref"), el("input", { name: "booking_ref", value: r.booking_ref || "", maxlength: 60 })),
      el("label", {}, t("status"), el("select", { name: "status" }, ...["Reçue", "Confirmée", "Annulée"].map((s) => opt(s, t("st_" + s), r.status))))));
    // Affectation ménage
    const staffSel = el("select", { name: "staff_id" }, opt("", t("nobody"), r.staff_id),
      ...state.staff.filter((s) => s.active).map((s) => opt(s.id, s.name, r.staff_id)));
    const staffSel2 = el("select", { name: "staff_id2" }, opt("", t("nobody"), r.staff_id2),
      ...state.staff.filter((s) => s.active).map((s) => opt(s.id, s.name, r.staff_id2)));
    const notify = el("div", { class: "notify-list" });
    const refreshNotify = () => {
      notify.replaceChildren();
      for (const sel of [staffSel, staffSel2]) notifyFor(state.staff.find((x) => String(x.id) === sel.value));
    };
    const notifyFor = (s) => {
      if (!s || !isRes) return;
      const rr = { ...r, staff_id: s.id };
      const msg = notifyText(rr);
      const line = el("div", { class: "row" }, el("b", { class: "small" }, s.name));
      notify.append(line);
      line.append(s.phone ? el("a", { class: "btn wa", target: "_blank", rel: "noopener",
        href: `https://wa.me/${s.phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}` }, "💬 " + t("notify_wa"))
        : el("span", { class: "muted small" }, t("no_phone")));
      line.append(s.email ? el("a", { class: "btn",
        href: `mailto:${encodeURIComponent(s.email)}?subject=${encodeURIComponent("Tugas kebersihan – " + fmtIdDate(r.end_date))}&body=${encodeURIComponent(msg)}` }, "✉ " + t("notify_mail"))
        : el("span", { class: "muted small" }, t("no_email")));
    };
    staffSel.addEventListener("change", refreshNotify);
    staffSel2.addEventListener("change", refreshNotify);
    // Seuls l'admin et l'associé affectent le ménage.
    if (isFinance()) f.append(el("div", { class: "grid" }, el("label", {}, t("cleaning_by"), staffSel), el("label", {}, t("cleaning_by2"), staffSel2)), notify);
    else if (r.staff_id) f.append(el("p", { class: "muted small" }, `${t("cleaning_by")} : ${staffNames(r)}`));
    refreshNotify();
    f.append(el("label", {}, t("notes"), el("textarea", { name: "notes", rows: 3, maxlength: 2000 }, r.notes || "")));
    // Montants
    if (isFinance()) {
      const fs = el("fieldset", {}, el("legend", {}, t("amounts")), el("div", { class: "grid" },
        el("label", {}, t("payout"), el("input", { type: "number", name: "payout_idr", min: 0, step: 1, value: fin?.payout_idr ?? "" })),
        el("label", {}, t("payout_eur"), el("input", { type: "number", name: "payout_eur", min: 0, step: "0.01",
          value: fin?.payout_idr && fin?.fx_eur_idr ? (+fin.payout_idr / +fin.fx_eur_idr).toFixed(2) : "" })),
        el("label", {}, t("booked_on"), el("input", { type: "date", name: "booked_on", value: fin?.booked_on ?? "" })),
        el("label", {}, t("fx"), el("input", { type: "number", name: "fx_eur_idr", min: 0, step: "0.0001", value: fin?.fx_eur_idr ?? "" })),
        el("label", { class: "not-direct" }, t("gross"), el("input", { type: "number", name: "gross_idr", min: 0, step: 1, value: fin?.gross_idr ?? "" })),
        el("label", { class: "not-direct" }, t("commission"), el("input", { type: "number", name: "commission_idr", min: 0, step: 1, value: fin?.commission_idr ?? "" }))),
        el("p", { class: "muted small" }, t("payout_hint")));
      // Versement : on saisit en IDR ou en EUR, l'autre se calcule avec le taux.
      const ensureRate = async () => {
        if (+f.fx_eur_idr.value) return;
        try { f.fx_eur_idr.value = await fetchRate(f.booked_on.value || todayStr); } catch { f.fx_eur_idr.value = state.fallbackRate; }
      };
      const toEur = () => { const fx = +f.fx_eur_idr.value; f.payout_eur.value = f.payout_idr.value && fx ? (+f.payout_idr.value / fx).toFixed(2) : ""; };
      const toIdr = () => { const fx = +f.fx_eur_idr.value; f.payout_idr.value = f.payout_eur.value && fx ? Math.round(+f.payout_eur.value * fx) : ""; };
      setTimeout(() => {
        f.payout_idr.addEventListener("input", async () => { await ensureRate(); toEur(); });
        f.payout_eur.addEventListener("input", async () => { await ensureRate(); toIdr(); });
        f.fx_eur_idr.addEventListener("input", toEur);
        f.booked_on.addEventListener("change", async () => {
          try { f.fx_eur_idr.value = await fetchRate(f.booked_on.value || todayStr); toEur(); } catch {}
        });
        // Réservation directe : pas de prix voyageur ni de commission.
        const direct = () => fs.querySelectorAll(".not-direct").forEach((n) => (n.hidden = f.platform.value === "Direct"));
        f.platform.addEventListener("change", direct); direct();
      });
      f.append(fs);
    }
    const msgEl = el("p", { class: "msg" });
    f.append(msgEl, el("div", { class: "row" },
      isRes && isFinance() ? el("button", { type: "button", class: "danger", onclick: async () => {
        if (!confirm(t("confirm_delete"))) return;
        const { error } = await sb.from("reservations").delete().eq("id", it.id);
        if (error) return (msgEl.textContent = t("refused", { e: error.message }));
        closePanel(); loadAll();
      } }, t("delete")) : null,
      el("span", { class: "spacer" }),
      el("button", { type: "button", class: "ghost", onclick: closePanel }, t("close")),
      el("button", { type: "submit", class: "primary" }, t("save"))));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = (k) => (f[k].value ?? "").trim() || null;
      const num = (k) => (f[k].value === "" ? null : +f[k].value);
      const row = { platform: v("platform"), guest_name: v("guest_name"), start_date: v("start_date"), end_date: v("end_date"),
        booking_ref: v("booking_ref"), status: v("status"), notes: v("notes"), adults: num("adults"), children: num("children"),
        need_baby_bed: !!f.need_baby_bed?.checked, need_high_chair: !!f.need_high_chair?.checked, pets_allowed: !!f.pets_allowed?.checked,
        booker_country: v("booker_country") && /^[a-z]{2}$/i.test(v("booker_country")) ? v("booker_country").toLowerCase() : null, booker_city: v("booker_city"),
        ...(isFinance() ? { staff_id: num("staff_id"), staff_id2: num("staff_id2") } : {}) };
      if (row.staff_id2 && !row.staff_id) { row.staff_id = row.staff_id2; row.staff_id2 = null; }
      if (row.staff_id2 && row.staff_id2 === row.staff_id) row.staff_id2 = null;
      if (!row.start_date || !row.end_date || row.end_date <= row.start_date) return (msgEl.textContent = t("end_after_start"));
      let id = isRes ? it.id : null, error;
      if (id) ({ error } = await sb.from("reservations").update(row).eq("id", id));
      else { const res = await sb.from("reservations").insert(row).select("id").single(); error = res.error; id = res.data?.id; }
      if (error) return (msgEl.textContent = t("refused", { e: error.message }));
      if (isFinance() && ["payout_idr", "payout_eur", "fx_eur_idr", "booked_on", "gross_idr", "commission_idr"].some((k) => f[k].value)) {
        const direct = row.platform === "Direct";
        const finRow = { reservation_id: id, payout_idr: num("payout_idr"), fx_eur_idr: num("fx_eur_idr"),
          booked_on: f.booked_on.value || null, gross_idr: direct ? null : num("gross_idr"), commission_idr: direct ? null : num("commission_idr") };
        if (finRow.payout_idr && !finRow.fx_eur_idr) { try { finRow.fx_eur_idr = await fetchRate(finRow.booked_on || todayStr); } catch {} }
        const { error: fe } = await sb.from("reservation_finances").upsert(finRow);
        if (fe) return (msgEl.textContent = t("refused", { e: fe.message }));
      }
      closePanel(); await loadAll();
    });
    body.append(f);
    // Messages et avis
    if (isRes) {
      const msgs = state.messages.filter((m) => m.reservation_id === it.id);
      body.append(el("h4", {}, t("messages")));
      if (!msgs.length) body.append(el("p", { class: "muted small" }, t("no_messages")));
      for (const m of msgs) body.append(el("div", { class: "bubble" },
        el("div", { class: "muted small" }, [m.author, m.sent_at ? new Date(m.sent_at).toLocaleString(loc()) : ""].filter(Boolean).join(" · ")),
        el("div", {}, m.body)));
      if (r.review) body.append(el("h4", {}, t("review")), el("blockquote", {}, reviewText(r)));
      body.append(reportsBlock(it.id, true));
    }
  });
}
// ---------- Fiche en lecture seule (personnel de ménage) ----------
function openStayReadOnly(it) {
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    const r = it.res || {};
    const line = (k, v) => v ? el("p", {}, el("b", {}, t(k) + " : "), v) : null;
    body.append(el("div", { class: "panel-head" },
      el("span", { class: "bar", style: `background:${COLORS[it.platform] || COLORS.Plusieurs}` }),
      el("div", {}, el("h3", {}, itemLabelEl(it)),
        el("div", { class: "muted" }, `${fmtDate(it.start)} → ${fmtDate(it.end)} · ${nights(it.start, it.end)} ${t("nights")}`))),
      line("platform", it.platforms.join(", ")),
      line("guests", guestsShort(r)),
      line("cleaning_by", staffNames(r) || null),
      line("status", it.status ? t("st_" + it.status) : null),
      r.notes ? el("blockquote", {}, r.notes) : null,
      it.kind === "res" ? reportsBlock(it.id, true) : null,
      el("p", { class: "muted small" }, t("read_only")));
  });
}

// ---------- Blocage de dates (fermé sur toutes les plateformes via l'export iCal) ----------
function openBlock(r, startDate) {
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    const start = r?.start_date || startDate || todayStr;
    const f = el("form", { class: "form" },
      el("h3", {}, "🚫 " + t("block_title")),
      el("p", { class: "muted small" }, t("block_hint")),
      el("div", { class: "grid" },
        el("label", {}, t("arrival"), el("input", { type: "date", name: "start_date", value: start, required: true })),
        el("label", {}, t("departure"), el("input", { type: "date", name: "end_date", value: r?.end_date || addDays(start, 1), required: true }))),
      el("label", {}, t("block_comment"), el("textarea", { name: "notes", rows: 3, maxlength: 2000 }, r?.notes || "")));
    const msg = el("p", { class: "msg" });
    f.append(msg, el("div", { class: "row" },
      r ? el("button", { type: "button", class: "danger", onclick: async () => {
        if (!confirm(t("unblock_confirm"))) return;
        const { error } = await sb.from("reservations").delete().eq("id", r.id);
        if (error) return (msg.textContent = t("refused", { e: error.message }));
        closePanel(); loadAll();
      } }, t("unblock")) : null,
      el("span", { class: "spacer" }),
      el("button", { type: "button", class: "ghost", onclick: closePanel }, t("close")),
      el("button", { type: "submit", class: "primary" }, t("save"))));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const row = { platform: "Direct", is_block: true, status: "Confirmée", guest_name: null,
        start_date: f.start_date.value, end_date: f.end_date.value, notes: f.notes.value.trim() || null };
      if (!row.start_date || !row.end_date || row.end_date <= row.start_date) return (msg.textContent = t("end_after_start"));
      const { error } = r ? await sb.from("reservations").update(row).eq("id", r.id) : await sb.from("reservations").insert(row);
      if (error) return (msg.textContent = t("refused", { e: error.message }));
      closePanel(); loadAll();
    });
    body.append(f);
  });
}

async function fetchRate(date) {
  const r = await fetch(`https://api.frankfurter.dev/v1/${date}?from=EUR&to=IDR`);
  if (!r.ok) throw new Error("rate");
  return (await r.json()).rates.IDR;
}

// =====================================================================
// Séjours
// =====================================================================
function stayRow(it, onclick) {
  const fin = it.kind === "res" ? state.finances.get(it.id) : null;
  const cancelled = it.status === "Annulée";
  return el("button", { class: "stay" + (cancelled ? " cancelled" : ""), onclick },
    el("span", { class: "bar", style: `background:${COLORS[it.platform] || COLORS.Plusieurs}` }),
    el("div", {},
      el("div", { class: "who" }, itemLabelEl(it)),
      el("div", { class: "muted small" }, `${fmtDate(it.start)} → ${fmtDate(it.end)} · ${nights(it.start, it.end)} ${t("nights")} · ${it.platforms.join(", ")}`,
        it.kind === "res" && isEstimatedEnd(it.res) ? ` · ${t("est_departure")}` : ""),
      it.res?.staff_id ? el("div", { class: "muted small" }, `🧹 ${staffNames(it.res)}`) : null,
      it.kind === "res" && petUnauthorized(it.id) ? el("div", { class: "warn-text small" }, "⚠ 🐾 " + t("pet_badge")) : null,
      it.res?.notes ? el("div", { class: "muted small" }, it.res.notes) : null),
    el("div", { class: "right" },
      el("span", { class: "badge" + (it.overlap ? " warn" : "") }, it.overlap ? "⚠" : t("st_" + it.status)),
      isFinance() && fin?.payout_idr ? el("span", { class: "muted small" }, fmtIDR(+fin.payout_idr)) : null));
}
function viewList() {
  // Le ménage ne voit pas les réservations annulées.
  const items = isMenage() ? state.items.filter((i) => i.status !== "Annulée") : state.items;
  const wrap = el("section", { class: "tab" });
  const cb = el("input", { type: "checkbox", checked: state.showPast, onchange: (e) => { state.showPast = e.target.checked; renderAll(); } });
  wrap.append(el("div", { class: "toolbar" }, el("h2", {}, t("stays_title")), el("span", { class: "spacer" }),
    el("label", { class: "inline" }, cb, t("show_past"))));
  // Aujourd'hui : séjour en cours, arrivée ou départ du jour. Puis à venir, puis passé.
  const today = items.filter((i) => i.start <= todayStr && i.end >= todayStr);
  // Les blocages / séjours inconnus venant seulement des calendriers des plateformes (iCal) ne sont pas listés au-delà de 6 mois.
  const horizon = addDays(todayStr, 183);
  const future = items.filter((i) => i.start > todayStr && !(i.kind === "ical" && i.start > horizon));
  // Les séjours annulés disparaissent de la liste une fois la date passée (ils restent dans la base).
  const past = items.filter((i) => i.end < todayStr && i.status !== "Annulée").sort((a, b) => b.start.localeCompare(a.start));
  const tag = (i) => i.start === todayStr ? t("arrives_today") : i.end === todayStr ? t("leaves_today") : t("in_progress");
  const todayBox = el("section", { class: "today-box" },
    el("h3", {}, t("today"), el("span", { class: "muted" }, " · " + fmtDate(todayStr, { weekday: "long", day: "numeric", month: "long" }))));
  if (!today.length) todayBox.append(el("p", { class: "muted" }, t("nobody_today")));
  for (const it of today) {
    const row = stayRow(it, () => openStay(it));
    row.classList.add("big-stay");
    // Messages du voyageur pour ce séjour (les 3 plus récents, le plus récent en premier).
    const msgs = it.kind === "res" ? state.messages.filter((m) => m.reservation_id === it.id)
      .sort((a, b) => (b.sent_at || "").localeCompare(a.sent_at || "")) : [];
    // Demandes particulières : lit bébé, horaires, transfert, nombre de personnes, questions…
    const REQ = /\b(crib|cot|baby|bébé|bebe|infant|lit|bed|early|late|check.?in|check.?out|arriv|depart|départ|transfer|airport|aéroport|pick.?up|driver|parking|scooter|breakfast|petit.?déj|birthday|anniv|allerg|vegan|végé)|\?/i;
    const isReq = (m) => REQ.test(m.body || "");
    const r = it.res || {};
    const note = r.notes && !/Départ non précisé|montant compté/i.test(r.notes) ? r.notes : "";
    const reqs = msgs.filter(isReq);
    // Remarques saisies par le personnel lors du check-in de ce séjour.
    const ciNotes = it.kind === "res" ? state.reports.filter((w) => w.reservation_id === it.id && (w.notes || "").trim()) : [];
    const reqBox = (r.adults || r.children || note || reqs.length || babyNeeds(r) || ciNotes.length) && it.kind === "res" ? el("div", { class: "today-req" },
      el("div", { class: "today-tag" }, "⭐ " + t("special_requests")),
      r.adults || r.children ? el("div", {}, "👥 " + t("guests_count", { a: r.adults || 0, c: r.children || 0 })) : null,
      babyNeeds(r) ? el("div", {}, babyNeeds(r)) : null,
      note ? el("div", {}, "📝 " + note) : null,
      ...ciNotes.map((w) => { const d = el("div", {}, (KIND_ICON[w.kind || "menage"] || "🔑") + " " + [staffName(w.staff_id), noteText(w)].filter(Boolean).join(" : ")); translateNote(w, (out) => { d.textContent = (KIND_ICON[w.kind || "menage"] || "🔑") + " " + [staffName(w.staff_id), out].filter(Boolean).join(" : "); }); return d; }),
      ...reqs.slice(0, 3).map((m) => el("div", {}, "❓ " + (m.body.length > 220 ? m.body.slice(0, 220) + "…" : m.body)))) : null;
    const msgBox = msgs.length ? el("div", { class: "today-msgs" },
      el("div", { class: "today-tag" }, `💬 ${t("messages")} (${msgs.length})`),
      ...msgs.slice(0, 3).map((m) => el("div", { class: "bubble" + (isReq(m) ? " req" : "") },
        el("div", { class: "muted small" }, [m.author, m.sent_at ? new Date(m.sent_at).toLocaleString(loc(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""].filter(Boolean).join(" · ")),
        el("div", {}, m.body))),
      msgs.length > 3 ? el("button", { class: "link", onclick: () => openStay(it) }, t("see_all_messages")) : null)
      : isMember() && it.kind === "res" ? el("p", { class: "muted small" }, "💬 " + t("no_messages")) : null;
    // Le séjour à gauche, ses demandes et messages en face, à droite.
    // Travail déjà fait pour ce séjour : encadré « Fait par … » sous l'étiquette du jour.
    const doneBox = it.kind === "res" && doneBy(it) ? el("div", { class: "today-done" }, "✓ " + t("done_by", { n: doneBy(it) })) : null;
    todayBox.append(el("div", { class: "today-item" }, el("span", { class: "today-tag" }, tag(it)), doneBox,
      el("div", { class: "today-grid" + (reqBox || msgBox ? "" : " solo") }, row, reqBox || msgBox ? el("div", { class: "today-side" }, reqBox, msgBox) : null)));
  }
  // Séjour précédent : le dernier séjour terminé, en plus petit, juste avant « Aujourd'hui ».
  const prev = past.find((i) => i.status !== "Annulée" && !i.block);
  if (prev) {
    const r = prev.res || {};
    const pm = prev.kind === "res" ? state.messages.filter((m) => m.reservation_id === prev.id).length : 0;
    const prevBox = el("section", { class: "prev-box" },
      el("h4", {}, "⏮ " + t("previous_stay"), el("span", { class: "muted" }, " · " + t("ended_on", { d: fmtDate(prev.end, { weekday: "long", day: "numeric", month: "long" }) }))),
      stayRow(prev, () => openStay(prev)),
      el("div", { class: "muted small prev-meta" }, [
        r.rating != null ? stars(+r.rating) : null,
        reviewText(r) ? "“" + (reviewText(r).length > 140 ? reviewText(r).slice(0, 140) + "…" : reviewText(r)) + "”" : null,
        pm ? `💬 ${pm} ${t("messages").toLowerCase()}` : null,
        state.reports.some((w) => w.reservation_id === prev.id) ? "✓ " + t("cleaning_done") : null].filter(Boolean).join(" · ")));
    wrap.append(prevBox);
  }
  wrap.append(todayBox);
  const section = (title, arr, cls) => {
    const list = el("div", { class: "stay-list " + cls });
    if (!arr.length) list.append(el("p", { class: "muted" }, t("no_stays")));
    for (const it of arr) list.append(stayRow(it, () => openStay(it)));
    wrap.append(el("h3", { class: "list-sep" }, title, el("span", { class: "muted small" }, ` (${arr.length})`)), list);
  };
  // Demain : rappel bien visible (orange) des arrivées et départs du lendemain, donc d'une intervention.
  const tmr = addDays(todayStr, 1);
  const real = (i) => i.status !== "Annulée" && !i.block && i.kind !== "ical";
  const arrT = future.filter((i) => i.start === tmr && real(i));
  const depT = items.filter((i) => i.end === tmr && i.start <= todayStr && real(i));
  if (arrT.length || depT.length) {
    const box = el("section", { class: "tomorrow-box" }, el("h3", {}, "⏰ " + t("tomorrow"), el("span", { class: "muted small" }, " · " + fmtDate(tmr, { weekday: "long", day: "numeric", month: "long" }))));
    for (const i of arrT) box.append(el("div", { class: "tmr-tag" }, "🛬 " + t("tmr_arrival")), stayRow(i, () => openStay(i)));
    for (const i of depT) box.append(el("div", { class: "tmr-tag" }, "🛫 " + t("tmr_departure")), stayRow(i, () => openStay(i)));
    wrap.append(box);
  }
  section(t("upcoming"), future.filter((i) => !arrT.includes(i)), "future");
  if (state.showPast) section(t("past_stays"), past, "past");
  return wrap;
}

// =====================================================================
// Travail (ménage)
// =====================================================================
const VS = ["tres_propre", "peu_sale", "sale", "tres_sale"];
const GM = ["discret", "sympa", "froid", "agace", "desagreable"];
const BEDS = ["lit", "sofabed", "matelas", "lit_bebe", "chaise_bebe"];
const CLEAN = ["room", "living", "kitchen", "bathroom"];
const KITCHEN = ["oeufs", "pain", "cafe", "the", "confiture", "indomie", "energen", "water_dispenser", "water_supply"]; // check-in : cuisine prête
const OUT = ["terrasse", "terrasse_arriere", "vitres"];                       // ménage : extérieur (l'arrosage a son propre type)
const WATER = ["gazon", "arbres", "fleurs", "terrasse", "balcon_haut", "terrasse_arriere", "sdb"];
const KINDS = ["menage", "checkin", "arrosage", "autre"];
const petLine = (x) => {
  const ok = !!state.reservations.find((r) => r.id === x.reservation_id)?.pets_allowed;
  const names = x.pets.map((p) => PET_ICON[p] + " " + t("pet_" + p)).join(", ");
  return el("div", { class: ok ? "muted" : "warn-text" }, (ok ? "🐾 " : "⚠ 🐾 ") + names + (ok ? " · " + t("pet_allowed") : " · " + t("pet_warning")));
};
const petUnauthorized = (resId) => state.reports.some((w) => w.reservation_id === resId && (w.pets || []).length) && !state.reservations.find((r) => r.id === resId)?.pets_allowed;
const PETS = ["chat", "chien", "autre"], PET_ICON = { chat: "🐱", chien: "🐶", autre: "🐾" };
const KIND_ICON = { menage: "🧹", checkin: "🔑", arrosage: "💧", autre: "🔧" };

// Affectation d'un séjour : réservée à l'admin et à l'associé.
function assignSelect(r) {
  const mk = (field) => {
    const cur = r[field];
    const sel = el("select", { class: "assign", title: t(field === "staff_id" ? "cleaning_by" : "cleaning_by2") },
      el("option", { value: "" }, field === "staff_id" ? t("unassigned") : "+ " + t("second_person")),
      ...state.staff.filter((s) => s.active || s.id === cur).map((s) => el("option", { value: s.id, selected: s.id === cur }, "🧹 " + s.name)));
    sel.addEventListener("change", async () => {
      const v = sel.value ? +sel.value : null;
      const other = field === "staff_id" ? r.staff_id2 : r.staff_id;
      if (v && v === other) { sel.value = cur ?? ""; return alert(t("same_person")); }
      const patch = { [field]: v };
      if (field === "staff_id" && !v && r.staff_id2) { patch.staff_id = r.staff_id2; patch.staff_id2 = null; }
      const { error } = await sb.from("reservations").update(patch).eq("id", r.id);
      if (error) return alert(t("refused", { e: error.message }));
      Object.assign(r, patch); sel.classList.add("saved"); debounceReload();
    });
    return sel;
  };
  return el("span", { class: "assign-pair" }, mk("staff_id"), r.staff_id ? mk("staff_id2") : null);
}
// Annuler une déclaration par erreur : elle disparaît, et le séjour repasse dans les affectations à venir.
async function undoReport(x) {
  if (!confirm(t("undo_report_confirm"))) return;
  const { error } = await sb.from("work_reports").delete().eq("id", x.id);
  if (error) return alert(t("refused", { e: error.message }));
  loadAll();
}
const doneFor = (r) => state.reports.some((w) => w.reservation_id === r.id);
const doneBy = (r) => { const w = state.reports.find((x) => x.reservation_id === r.id); return w ? staffName(w.staff_id) : null; };

// ---------- Points et badges ----------
const BADGE_COLORS = ["#7fae6b", "#e0a84f", "#d98a6a", "#c96b5c", "#b85450", "#8e5bb5", "#5b7fd6", "#e8c46c"];
function levelOf(points, levels) {
  let i = 0;
  levels.forEach((l, k) => { if (points >= l.min) i = k; });
  return { i, cur: levels[i], next: levels[i + 1] };
}
const lvName = (l) => (LANG === "id" && l.name_id) || l.name;
// Couleur par palier : doux (vert) → épicé (rouge) → alcool (violet) → légendaire (or).
const medalColor = (k, n = 30) => BADGE_COLORS[Math.min(BADGE_COLORS.length - 1, Math.floor(k / n * BADGE_COLORS.length))];
const medal = (l, k, on = true, size = "") => el("span", { class: "medal" + (on ? "" : " off") + (size ? " " + size : ""),
  style: `--c:${medalColor(k)}`, title: `${lvName(l)} · ${l.min} pts` }, l.icon);
const gameCfg = () => (state.board || [])[0]?.config || state.settings.gamification || { levels: [], points: {} };

// Étoiles « prime » : une récompense à part, distincte des niveaux (une étoile dorée par prime).
const primeStars = (n, compact = false) => el("span", { class: "prime-stars", title: t("bonus_badges") + " : " + n },
  compact ? ` · ★${n}` : " " + (n > 5 ? `★×${n}` : "★".repeat(n)));
// Petit badge (Travail) : niveau + points ; un clic ouvre l'onglet Badges.
function miniBadge(b) {
  const levels = gameCfg().levels || [];
  if (!b || !levels.length) return null;
  const lv = levelOf(b.points, levels);
  return el("button", { class: "kpi mini-badge", onclick: () => { state.tab = "badges"; renderAll(); }, title: t("see_badges") },
    medal(lv.cur, lv.i, true, "big"),
    el("div", {}, el("div", { class: "muted small" }, `${t("level")} ${lv.i + 1}`), el("div", { class: "big" }, lvName(lv.cur)),
      el("div", { class: "muted small" }, `${b.points} pts`, b.bonuses ? primeStars(b.bonuses, true) : null, " ›")));
}

// Fenêtre d'un niveau : grande icône (même grisée), description amusante et points à atteindre.
function showLevel(l, k, on, myPts) {
  const desc = (LANG === "id" && l.desc_id) || (LANG === "en" && l.desc_en) || l.desc || "";
  const box = el("div", { class: "celebrate", role: "dialog", "aria-modal": "true", "aria-label": lvName(l) },
    el("div", { class: "celebrate-card level-pop" },
      medal(l, k, on, "huge"),
      el("div", { class: "muted small" }, `${t("level")} ${k + 1} · ${l.min} pts`),
      el("h2", {}, lvName(l)),
      desc ? el("p", {}, desc) : null,
      el("p", { class: on ? "ok-text" : "muted small" }, on ? "✓ " + t("level_unlocked")
        : myPts != null ? t("level_locked_n", { n: l.min - myPts }) : t("level_locked")),
      el("button", { class: "primary", onclick: () => box.remove() }, t("close"))));
  box.addEventListener("click", (e) => { if (e.target === box) box.remove(); });
  document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { box.remove(); document.removeEventListener("keydown", esc); } });
  document.body.append(box);
  box.querySelector("button").focus();
}
// Onglet Badges : niveaux, progression, récompenses.
function viewBadges() {
  const wrap = el("section", { class: "tab" });
  wrap.append(el("h2", {}, "🏆 " + t("tab_badges")));
  if (isMenage()) { const bb = bonusBanner(); if (bb) wrap.append(bb); }
  const board = state.board || [];
  const cfg = gameCfg(), levels = cfg.levels || [], pts = cfg.points || {};
  if (!board.length || !levels.length) { wrap.append(el("p", { class: "muted" }, t("points_empty"))); return wrap; }
  for (const b of board) {
    const lv = levelOf(b.points, levels);
    const pct = lv.next ? Math.min(100, Math.round((b.points - lv.cur.min) / (lv.next.min - lv.cur.min) * 100)) : 100;
    wrap.append(el("div", { class: "card hero-badge" },
      medal(lv.cur, lv.i, true, "huge"),
      el("div", { class: "grow" },
        el("div", { class: "muted small" }, (board.length > 1 ? b.name + " · " : "") + `${t("level")} ${lv.i + 1}/${levels.length}`),
        el("div", { class: "hero-name" }, lvName(lv.cur), b.bonuses ? primeStars(b.bonuses) : null),
        el("div", { class: "hero-pts" }, `${b.points} pts`, el("span", { class: "muted small" }, `  · ${t("this_month")} +${b.points_month}`)),
        el("div", { class: "bar-track" }, el("div", { class: "bar-fill", style: `width:${pct}%` })),
        el("div", { class: "muted small" }, lv.next ? t("next_level", { n: lv.next.min - b.points, l: `${lv.next.icon} ${lvName(lv.next)}` }) : t("max_level")),
        el("div", { class: "small hero-stats" }, `${KIND_ICON.menage} ${b.jobs} ${t("jobs_count")} · 🛒 ${b.purchases ?? 0} · ⭐ ${b.five_stars}` + (b.bonuses ? ` · ★ ${b.bonuses}` : "")))));
  }
  // Tous les niveaux, du plus doux au légendaire
  const me = isMenage() ? board[0] : null;
  wrap.append(el("h3", {}, t("all_levels")), el("p", { class: "muted small" }, t("levels_hint")));
  const grid = el("div", { class: "level-grid" });
  levels.forEach((l, k) => {
    const owners = board.filter((b) => b.points >= l.min);
    const on = me ? me.points >= l.min : owners.length > 0;
    grid.append(el("button", { class: "level-card" + (on ? " on" : ""), type: "button", onclick: () => showLevel(l, k, on, me ? me.points : null), title: t("see_level") }, medal(l, k, on, "large"),
      el("div", { class: "lv-name" }, lvName(l)), el("div", { class: "muted small" }, `${t("level")} ${k + 1} · ${l.min} pts`),
      !me && owners.length ? el("div", { class: "small" }, owners.map((o) => o.name).join(", ")) : null));
  });
  wrap.append(grid);
  // Comment gagner des points
  wrap.append(el("h3", {}, t("how_to_earn")), el("div", { class: "earn-list" },
    ...[["menage", "🧹"], ["checkin", "🔑"], ["arrosage", "💧"], ["autre", "🔧"], ["daily", "🛒"], ["five_stars", "⭐"]].map(([k, ic]) =>
      el("div", { class: "earn" }, el("span", { class: "earn-ic" }, ic), el("span", {}, t("pts_" + k)), el("b", {}, `+${pts[k] ?? 0}`)))));
  // Récompenses (primes spéciales)
  const bon = (state.bonuses || []).filter((x) => !isMenage() || x.staff_id === state.myStaffId);
  // Badges « Prime » : un badge doré par prime reçue, numéroté, avec la date et le motif.
  wrap.append(el("h3", {}, "🎁 " + t("bonus_badges")), el("p", { class: "muted small" }, t("bonus_badges_hint")));
  if (!bon.length) wrap.append(el("p", { class: "muted" }, t("no_rewards")));
  const bgrid = el("div", { class: "level-grid" });
  const byStaff = {};
  [...bon].sort((a, b) => a.given_on.localeCompare(b.given_on)).forEach((x) => {
    const n = (byStaff[x.staff_id] = (byStaff[x.staff_id] || 0) + 1);
    bgrid.append(el("div", { class: "level-card on bonus-badge" },
      el("span", { class: "prime-star large" + (n >= 10 ? " legend" : n >= 5 ? " diamond" : "") }, n),
      el("div", { class: "lv-name" }, t("bonus_badge_n", { n })),
      el("div", { class: "muted small" }, fmtDate(x.given_on, { day: "numeric", month: "short", year: "numeric" })),
      x.reason ? el("div", { class: "small" }, x.reason) : null,
      el("div", { class: "small" }, (isMenage() ? "" : (staffName(x.staff_id) || "") + " · ") + fmtIDR(+x.amount_idr))));
  });
  if (bon.length) wrap.append(bgrid);
  // Réglage des points (admin)
  if (isAdmin()) {
    const keys = ["menage", "checkin", "arrosage", "autre", "daily", "five_stars"];
    const f = el("form", { class: "pts-form" }, ...keys.map((k) => el("label", { class: "small" }, t("pts_" + k),
      el("input", { type: "number", min: 0, step: 1, name: k, value: pts[k] ?? 0 }))), el("button", { class: "ghost", type: "submit" }, t("save")));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const np = Object.fromEntries(keys.map((k) => [k, +f[k].value || 0]));
      const { error } = await sb.from("settings").upsert({ key: "gamification", value: { ...cfg, points: np } });
      if (error) return alert(t("refused", { e: error.message }));
      loadAll();
    });
    wrap.append(el("details", { class: "card" }, el("summary", {}, t("points_settings")), f));
  }
  return wrap;
}

// Onglet « Salaire » (ménage) : ce qui reste à toucher et ce qui a déjà été touché, par mois et sur l'année.
function viewSalary() {
  const wrap = el("section", { class: "tab" });
  const y = state.salYear || now.getFullYear();
  wrap.append(el("div", { class: "toolbar" },
    el("button", { onclick: () => { state.salYear = y - 1; state.mySalary = null; renderAll(); }, "aria-label": "‹" }, "‹"),
    el("h2", {}, t("salary_title", { y })),
    el("button", { onclick: () => { state.salYear = y + 1; state.mySalary = null; renderAll(); }, "aria-label": "›" }, "›")));
  if (!state.myStaffId) { wrap.append(el("p", { class: "warn-text" }, t("not_linked"))); return wrap; }
  const body = el("div");
  wrap.append(body);
  const draw = (rows) => {
    body.replaceChildren();
    const curKey = todayStr.slice(0, 7);
    const due = (r) => +r.salary + +r.advances + +r.bonuses;
    // Mois écoulés seulement, sans les mois vides (sauf le mois en cours).
    const shown = rows.filter((r) => r.month.slice(0, 7) <= curKey && (r.month.startsWith(curKey) || due(r) || +r.paid));
    const cur = rows.find((r) => r.month.startsWith(curKey));
    const sum = (f) => shown.reduce((a, r) => a + f(r), 0);
    const kp = el("div", { class: "kpis" });
    if (cur) kp.append(kpi(t("to_receive_month", { m: monthName(y, now.getMonth()) }), fmtIDR(Math.max(0, due(cur) - +cur.paid)),
      `${t("earned")} ${fmtIDR(due(cur))} · ${t("received")} ${fmtIDR(+cur.paid)}`));
    kp.append(kpi(t("received_year", { y }), fmtIDR(sum((r) => +r.paid)), `${t("earned")} ${fmtIDR(sum(due))}`),
      kpi(t("to_receive_year", { y }), fmtIDR(Math.max(0, sum(due) - sum((r) => +r.paid))), `${sum((r) => r.jobs)} ${t("jobs_count")}`));
    body.append(kp);
    const tb = el("tbody");
    for (const r of [...shown].reverse()) {
      const rest = due(r) - +r.paid;
      tb.append(el("tr", { class: r.month.startsWith(curKey) ? "cur" : "" }, el("td", {}, monthName(y, +r.month.slice(5, 7) - 1)),
        el("td", { class: "num-c" }, r.jobs || "–"), el("td", {}, +r.salary ? fmtIDR(+r.salary) : "–"),
        el("td", {}, +r.advances ? fmtIDR(+r.advances) : "–"), el("td", {}, +r.bonuses ? "🎁 " + fmtIDR(+r.bonuses) : "–"),
        el("td", {}, el("b", {}, fmtIDR(due(r)))), el("td", {}, +r.paid ? fmtIDR(+r.paid) : "–"),
        el("td", {}, rest > 0 ? el("span", { class: "badge warn" }, fmtIDR(rest)) : el("span", { class: "badge ok" }, "✓"))));
    }
    if (!shown.length) tb.append(el("tr", {}, el("td", { colspan: 8, class: "muted" }, t("no_rows"))));
    body.append(el("div", { class: "table-wrap" }, el("table", { class: "rev charges" },
      el("thead", {}, el("tr", {}, ...[t("month"), t("jobs_count"), t("salary"), t("purchases_refund"), t("bonuses"), t("earned"), t("received"), t("to_receive")].map((h) => el("th", {}, h)))), tb)),
      el("p", { class: "muted small" }, t("salary_tab_hint")));
  };
  if (state.mySalary && state.mySalary.y === y) draw(state.mySalary.rows);
  else {
    body.append(el("p", { class: "muted" }, "…"));
    sb.rpc("my_salary", { p_year: y }).then(({ data, error }) => {
      if (error) return body.replaceChildren(el("p", { class: "warn-text" }, t("refused", { e: error.message })));
      state.mySalary = { y, rows: data ?? [] }; draw(state.mySalary.rows);
    });
  }
  return wrap;
}
// ---------- Demandes de travail (créées par l'admin ou l'associé, affectées à une personne) ----------
const taskDone = (x) => state.reports.some((w) => w.task_id === x.id);
const taskDoneBy = (x) => staffName(state.reports.find((w) => w.task_id === x.id)?.staff_id);
function taskRow(x, withActions) {
  const fin = taskDone(x);
  return el("div", fin ? { class: "stay", style: "cursor:pointer", onclick: () => openReports(`${KIND_ICON[x.kind]} ${t("k_" + x.kind)} · ${fmtDate(x.task_date)}`, state.reports.filter((w) => w.task_id === x.id)) } : { class: "stay static" },
    el("span", { class: "bar", style: "background:#2e7d6b" }),
    el("div", {}, el("div", { class: "who" }, `${KIND_ICON[x.kind]} ${t("k_" + x.kind)} · ${fmtDate(x.task_date)}`),
      el("div", { class: "muted small" }, [x.staff_id ? "👤 " + (staffName(x.staff_id) || "?") : t("task_unassigned"), x.note].filter(Boolean).join(" · "))),
    el("div", { class: "right" },
      taskDone(x) ? el("span", { class: "badge ok" }, t("done_by", { n: taskDoneBy(x) || "?" })) : el("span", { class: "badge warn" }, t("todo")),
      withActions && !taskDone(x) && x.staff_id ? el("span", { class: "wa-row" }, ...waButtons([x.staff_id], (s) => taskNotifyText(x, s))) : null,
      withActions && !taskDone(x) ? el("button", { class: "ghost small", onclick: async () => {
        if (!confirm(t("task_delete_confirm"))) return;
        const { error } = await sb.from("work_tasks").delete().eq("id", x.id);
        if (error) alert(t("refused", { e: error.message })); else loadAll();
      } }, "🗑 " + t("delete")) : null));
}
function tasksSection(part = "open") {
  const box = el("div", {});
  const open = state.tasks.filter((x) => !taskDone(x)).sort((a, b) => a.task_date.localeCompare(b.task_date));
  const done = state.tasks.filter(taskDone).sort((a, b) => b.task_date.localeCompare(a.task_date)).slice(0, 10);
  if (part === "create" && isFinance()) {
    // Nouvelle demande : fermée par défaut, le formulaire s'ouvre dans une fenêtre.
    const buildForm = () => {
      const f = el("form", { class: "card form" }, el("h3", {}, t("task_new")), el("div", { class: "grid" },
        el("label", {}, t("date"), el("input", { type: "date", name: "task_date", value: todayStr, required: true })),
        el("label", {}, t("task_kind"), el("select", { name: "kind" }, ...["menage", "autre"].map((k) => el("option", { value: k }, KIND_ICON[k] + " " + t("k_" + k))))),
        el("label", {}, t("staff"), el("select", { name: "staff_id" }, el("option", { value: "" }, t("task_unassigned")),
          ...state.staff.filter((s) => s.active).map((s) => el("option", { value: s.id }, s.name))))),
        el("label", {}, t("task_note"), el("textarea", { name: "note", rows: 2, maxlength: 500 })));
      const msg = el("p", { class: "msg" });
      f.append(msg, el("div", { class: "row" }, el("span", { class: "spacer" }),
        el("button", { class: "ghost", type: "button", onclick: closePanel }, t("close")),
        el("button", { class: "primary", type: "submit" }, "+ " + t("task_create"))));
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const row = { task_date: f.task_date.value, kind: f.kind.value, staff_id: f.staff_id.value ? +f.staff_id.value : null, note: f.note.value.trim() || null };
        const { error } = await sb.from("work_tasks").insert(row);
        if (error) return (msg.textContent = t("refused", { e: error.message }));
        closePanel(); loadAll();
      });
      return f;
    };
    box.append(el("button", { class: "primary small", type: "button", onclick: () => openPanel(() => $("#panel-body").replaceChildren(buildForm())) }, "+ " + t("task_new_short")));
  }
  if (part === "open") {
    const mine = isMenage() ? open.filter((x) => !x.staff_id || x.staff_id === state.myStaffId) : open;
    box.append(el("h3", {}, isMenage() ? t("my_tasks") : t("tasks_title")));
    box.append(el("div", { class: "stay-list" }, ...(mine.length ? mine.map((x) => taskRow(x, isFinance())) : [el("p", { class: "muted" }, t("task_none"))])));
  } else if (part === "done") {
    const doneMine = isMenage() ? done.filter((x) => x.staff_id === state.myStaffId) : done;
    if (doneMine.length) box.append(el("h4", {}, t("tasks_done")), el("div", { class: "stay-list" }, ...doneMine.map((x) => taskRow(x, false))));
  }
  return box;
}

function viewWork() {
  const wrap = el("section", { class: "tab" });
  wrap.append(el("div", { class: "work-head" }, el("h2", {}, t("work_title")), tasksSection("create")));
  if (isMenage()) { const bb = bonusBanner(); if (bb) wrap.append(bb); }
  // En haut : mes interventions du mois + mon badge (clic → onglet Badges)
  if (isMenage() && state.myStaffId) {
    const pref = todayStr.slice(0, 7);
    const n = state.reports.filter((w) => w.staff_id === state.myStaffId && w.report_date.startsWith(pref)).length;
    const mine = (state.board || []).find((b) => b.staff_id === state.myStaffId);
    wrap.append(el("div", { class: "kpis" }, kpi(t("jobs_this_month"), n, monthName(now.getFullYear(), now.getMonth())), miniBadge(mine)));
  }
  // Séjours à venir (check-in) : l'admin/associé affecte ; le ménage ne voit que les siens.
  // Un séjour dont le travail est déclaré quitte la liste à venir et passe dans « Précédentes ».
  const mine = (r) => r.status !== "Annulée" && !r.is_block && (!isMenage() || hasStaff(r, state.myStaffId));
  const upcoming = state.reservations.filter((r) => mine(r) && r.end_date >= addDays(todayStr, -2) && !doneFor(r))
    .sort((a, b) => a.start_date.localeCompare(b.start_date)).slice(0, 30);
  const doneList = state.reservations.filter((r) => mine(r) && doneFor(r) && r.start_date <= todayStr)
    .sort((a, b) => b.start_date.localeCompare(a.start_date)).slice(0, 30);
  wrap.append(el("h3", {}, isMenage() ? t("my_jobs") : t("assigned")));
  const list = el("div", { class: "stay-list" });
  for (const r of upcoming) {
    const it = state.items.find((i) => i.kind === "res" && i.id === r.id) || { kind: "res", id: r.id, res: r, platform: r.platform, platforms: [r.platform], start: r.start_date, end: r.end_date, status: r.status };
    list.append(el("div", { class: "stay static" },
      el("span", { class: "bar", style: `background:${COLORS[r.platform]}` }),
      el("div", {}, el("div", { class: "who" }, itemLabel(it)),
        el("div", { class: "muted small" }, `${fmtDate(r.start_date)} → ${fmtDate(r.end_date)} · ${nights(r.start_date, r.end_date)} ${t("nights")}`)),
      el("div", { class: "right" }, isFinance() ? assignSelect(r) : isMenage() ? null : el("span", { class: "badge" }, r.staff_id ? "🧹 " + staffNames(r) : t("unassigned")),
        doneFor(r) ? el("span", { class: "badge ok" }, (doneBy(r) ? t("done_by", { n: doneBy(r) }) : "✓ " + t("job_done"))) : null,
        isFinance() && !doneFor(r) && (r.staff_id || r.staff_id2) ? el("span", { class: "wa-row" },
          ...waButtons([r.staff_id, r.staff_id2].filter(Boolean), (s) => notifyText({ ...r, staff_id: s.id }))) : null,
        isMember() ? el("button", { class: "link", onclick: () => openStay(it) }, "✎") : null)));
  }
  if (!upcoming.length) list.append(el("p", { class: "muted" }, isMenage() ? t("no_my_jobs") : t("no_stays")));
  wrap.append(list);
  // Formulaire « Travail accompli », juste après les check-in à venir
  if (isMenage() && !state.myStaffId) { wrap.append(el("p", { class: "warn-text" }, t("not_linked"))); return wrap; }
  // D'abord les demandes de travail en cours (ménage, autre), puis le formulaire « Travail accompli ».
  wrap.append(tasksSection("open"));
  wrap.append(workForm());
  // Tout ce qui est terminé, réuni en bas de page : demandes terminées, séjours préparés, travaux accomplis.
  // Terminé : demandes terminées + séjours préparés, les 2 derniers visibles, la suite sous une flèche.
  const finItems = [];
  for (const x of state.tasks.filter(taskDone).filter((x) => !isMenage() || x.staff_id === state.myStaffId))
    finItems.push({ date: x.task_date, node: taskRow(x, false) });
  for (const r of doneList) finItems.push({ date: r.start_date, node: el("div", { class: "stay", style: "cursor:pointer", onclick: () => openReports(r.guest_name || r.platform, reportsOf(r.id)) },
    el("span", { class: "bar", style: `background:${COLORS[r.platform]}` }),
    el("div", {}, el("div", { class: "who" }, [...new Set(state.reports.filter((w) => w.reservation_id === r.id).map((w) => w.kind || "menage"))].map((k) => KIND_ICON[k] + " " + t("k_" + k)).join(" · ") + " · ",
      itemLabel(state.items.find((i) => i.kind === "res" && i.id === r.id) || { kind: "res", id: r.id, res: r, platform: r.platform, platforms: [r.platform], start: r.start_date, end: r.end_date, status: r.status })),
      el("div", { class: "muted small" }, `${fmtDate(r.start_date)} → ${fmtDate(r.end_date)}`)),
    el("div", { class: "right" }, el("span", { class: "badge ok" }, (doneBy(r) ? t("done_by", { n: doneBy(r) }) : "✓ " + t("job_done"))))) });
  // Arrosages déclarés (sans séjour ni demande) : 💧
  for (const w of state.reports.filter((w) => w.kind === "arrosage" && !w.reservation_id && !w.task_id && (!isMenage() || w.staff_id === state.myStaffId)))
    finItems.push({ date: w.report_date, node: el("div", { class: "stay", style: "cursor:pointer", onclick: () => openReports(t("k_arrosage"), [w]) }, el("span", { class: "bar", style: "background:#2e7d6b" }),
      el("div", {}, el("div", { class: "who" }, `${KIND_ICON.arrosage} ${t("k_arrosage")} · ${fmtDate(w.report_date)}`),
        el("div", { class: "muted small" }, "👤 " + (staffName(w.staff_id) || "?"))),
      el("div", { class: "right" }, el("span", { class: "badge ok" }, "✓ " + t("job_done")))) });
  // Déclarations qui ne sont rattachées à aucune ligne ci-dessus : une ligne « terminé » à part.
  const shownRes = new Set(doneList.map((r) => r.id)), shownTask = new Set(state.tasks.filter(taskDone).map((x) => x.id));
  for (const w of state.reports.filter((w) => (!isMenage() || w.staff_id === state.myStaffId) && !(w.kind === "arrosage" && !w.reservation_id && !w.task_id)
    && !(w.reservation_id && shownRes.has(w.reservation_id)) && !(w.task_id && shownTask.has(w.task_id))))
    finItems.push({ date: w.report_date, node: el("div", { class: "stay", style: "cursor:pointer", onclick: () => openReports(t("k_" + (w.kind || "menage")), [w]) }, el("span", { class: "bar", style: "background:#2e7d6b" }),
      el("div", {}, el("div", { class: "who" }, `${KIND_ICON[w.kind || "menage"]} ${t("k_" + (w.kind || "menage"))} · ${fmtDate(w.report_date)}`),
        el("div", { class: "muted small" }, "👤 " + (staffName(w.staff_id) || "?"))),
      el("div", { class: "right" }, el("span", { class: "badge ok" }, "✓ " + t("job_done")))) });
  finItems.sort((p, q) => q.date.localeCompare(p.date));
  wrap.append(el("h3", {}, "✓ " + t("work_finished")));
  wrap.append(el("div", { class: "stay-list" }, ...(finItems.length ? finItems.slice(0, 2).map((x) => x.node) : [el("p", { class: "muted" }, t("no_reports"))])));
  if (finItems.length > 2) wrap.append(el("details", { class: "fold" }, el("summary", {}, t("see_more") + ` (${finItems.length - 2})`),
    el("div", { class: "stay-list" }, ...finItems.slice(2).map((x) => x.node))));
  return wrap;
}

// Pré-remplit le formulaire avec une déclaration existante (bouton Modifier).
function prefillReport(f, x) {
  const set = (name, val) => { const i = f.querySelector(`[name="${name}"]`); if (i) i.value = val ?? ""; };
  const check = (name, vals) => f.querySelectorAll(`input[name="${name}"]`).forEach((i) => { i.checked = (vals || []).includes(i.value); });
  const radio = (name, val) => f.querySelectorAll(`input[name="${name}"]`).forEach((i) => { i.checked = i.value === (val || ""); });
  const k = x.kind || "menage";
  f.querySelectorAll('input[name="kind"]').forEach((i) => { i.checked = i.value === k; });
  set("report_date", x.report_date); set("report_time", x.report_time); set("staff_id", x.staff_id);
  set("reservation_id", x.reservation_id ?? ""); set("task_id", x.task_id ?? ""); set("adults", x.adults); set("children", x.children); set("notes", x.notes);
  if (k === "menage") { radio("villa_state", x.villa_state); radio("guest_mood_m", x.guest_mood);
    check("cleaning", x.cleaning); check("outdoor_m", x.outdoor); }
  if (k === "checkin") { radio("guest_mood_c", x.guest_mood); check("pets", x.pets); }
  if (k === "arrosage") { check("water", x.outdoor); const p = f.querySelector('input[name="prune"]'); if (p) p.checked = (x.outdoor || []).includes("taille"); }
  check("beds", x.beds); check("kitchen", x.kitchen);
}

// « Travail accompli » : 4 types, chacun avec ses propres champs.
function workForm(editing) {
  const f = el("form", { class: "card form work-form" });
  const check = (name, vals, prefix) => el("div", { class: "checks" },
    ...vals.map((v) => el("label", { class: "chip check" }, el("input", { type: "checkbox", name, value: v }), t(prefix + v))));
  const radio = (name, vals, prefix) => el("div", { class: "checks" },
    ...vals.map((v) => el("label", { class: "chip check" }, el("input", { type: "radio", name, value: v }), t(prefix + v))));
  const stays = state.reservations.filter((r) => r.status !== "Annulée" && r.end_date >= addDays(todayStr, -7) && r.start_date <= addDays(todayStr, 7)
    && !r.is_block && (!isMenage() || hasStaff(r, state.myStaffId) || !r.staff_id)
    && (!doneFor(r) || (editing && r.id === editing.reservation_id)));
  const staySel = (name) => el("select", { name }, el("option", { value: "" }, t("none_stay")),
    ...stays.map((r) => el("option", { value: r.id }, `${r.guest_name || t("unknown_name_short", { p: r.platform })} (${fmtDate(r.start_date)} → ${fmtDate(r.end_date)})`)));
  // Check-in : nombre de voyageurs repris du séjour, non modifiable ici.
  const guestsInfo = el("div", { class: "muted small guests-info" });
  const stayGuests = () => {
    const r = state.reservations.find((x) => x.id === +(f.reservation_id?.value || 0));
    guestsInfo.textContent = !r ? "" : (r.adults == null && r.children == null) ? "👥 " + t("guests_unknown")
      : "👥 " + t("guests_count", { a: r.adults || 0, c: r.children || 0 });
    if (r && babyNeeds(r)) guestsInfo.textContent += " · " + t("to_prepare") + " : " + babyNeeds(r);
    return r;
  };
  const sec = (k, ...children) => el("div", { class: "kind-sec", "data-k": k }, ...children);
  // Demandes de travail ouvertes (ménage, arrosage, autre) : le rapport s'y rattache.
  const tasksOpen = state.tasks.filter((x) => (x.kind === "menage" || x.kind === "autre") && (!taskDone(x) || (editing && x.id === editing.task_id)) && (!isMenage() || !x.staff_id || x.staff_id === state.myStaffId))
    .sort((a, b) => a.task_date.localeCompare(b.task_date));
  const taskSel = el("select", { name: "task_id" }, el("option", { value: "" }, t("task_none_link")),
    ...tasksOpen.map((x) => el("option", { value: x.id, "data-kind": x.kind, "data-staff": x.staff_id || "" },
      `${KIND_ICON[x.kind]} ${fmtDate(x.task_date)}${x.staff_id ? " · " + (staffName(x.staff_id) || "") : ""}${x.note ? " · " + x.note.slice(0, 40) : ""}`)));
  const kindBox = el("div", { class: "checks kind-pick" }, ...KINDS.map((k) => el("label", { class: "chip check big-chip" },
    el("input", { type: "radio", name: "kind", value: k, onchange: () => toggle() }), KIND_ICON[k] + " " + t("k_" + k))));
  const rest = el("div", { class: "work-rest", hidden: true });
  f.append(el("h3", {}, t("report_today"), " ", el("span", { class: "muted", style: "font-weight:400;font-size:.8em" }, t("report_hint"))), kindBox, rest);
  rest.append(
    el("div", { class: "grid" },
      el("label", {}, t("date"), el("input", { type: "date", name: "report_date", value: todayStr, required: true })),
      sec("arrosage", el("label", {}, t("time"), el("input", { type: "time", name: "report_time" }))),
      isMenage() ? el("input", { type: "hidden", name: "staff_id", value: state.myStaffId }) :
        el("label", {}, t("staff"), el("select", { name: "staff_id", required: true }, ...state.staff.filter((s) => s.active).map((s) => el("option", { value: s.id }, s.name)))),
      sec("checkin", el("label", {}, t("stay"), staySel("reservation_id")), guestsInfo),
      sec("checkin", el("label", {}, t("adults"), el("input", { type: "number", name: "adults", min: 0, max: 20, inputmode: "numeric" })),
        el("label", {}, t("children"), el("input", { type: "number", name: "children", min: 0, max: 20, inputmode: "numeric" }))),
      sec("menage autre", el("label", {}, t("task_link"), taskSel))),
    // Ménage
    sec("menage", el("h4", {}, t("villa_state")), radio("villa_state", VS, "vs_"),
      el("h4", {}, t("cleaning")), check("cleaning", CLEAN, "c_"),
      el("h4", {}, t("outdoor")), check("outdoor_m", OUT, "o_")),
    // Check-in : préparation de la villa avant l'arrivée des voyageurs
    sec("checkin", el("h4", {}, "🐾 " + t("pets")), el("div", { class: "checks" }, ...PETS.map((v) => el("label", { class: "chip check" }, el("input", { type: "checkbox", name: "pets", value: v }), PET_ICON[v] + " " + t("pet_" + v)))),
      el("p", { class: "warn-text small pet-warn", hidden: true }, "⚠ " + t("pet_warning")),
      el("h4", {}, t("beds")), check("beds", BEDS, "b_"), el("h4", {}, t("kitchen_prep")), check("kitchen", KITCHEN, "kp_"),
      el("h4", {}, t("travellers_opt")), radio("guest_mood_c", GM, "gm_")),
    // Arrosage
    sec("arrosage", el("h4", {}, t("watered_zones")), check("water", WATER, "w_"),
      el("h4", {}, "+ " + t("extra_work")), el("div", { class: "checks" },
        el("label", { class: "chip check" }, el("input", { type: "checkbox", name: "prune", value: "taille" }), "✂️ " + t("w_taille")))),
    el("label", {}, el("span", { class: "notes-label" }, t("report_notes")), el("textarea", { name: "notes", rows: 3, maxlength: 2000 })));
  const NOTE_HINT = { menage: "notes_menage", checkin: "notes_checkin", arrosage: "notes_arrosage", autre: "notes_autre" };
  const toggle = () => {
    const picked = f.querySelector("input[name=kind]:checked")?.value || null;
    rest.hidden = !picked;
    const k = picked || "menage";
    f.querySelectorAll(".kind-sec").forEach((n) => (n.hidden = !n.dataset.k.split(" ").includes(k)));
    // Ne proposer que les demandes du type choisi ; présélectionner la plus ancienne pour la personne.
    const who = String(f.staff_id?.value || "");
    taskSel.querySelectorAll("option[data-kind]").forEach((o) => (o.hidden = o.dataset.kind !== k));
    const cur = taskSel.selectedOptions[0];
    if (cur && cur.dataset.kind && cur.dataset.kind !== k) taskSel.value = "";
    if (!taskSel.value && !editing) {
      const first = [...taskSel.querySelectorAll("option[data-kind]")].find((o) => o.dataset.kind === k && (!o.dataset.staff || o.dataset.staff === who));
      if (first) taskSel.value = first.value;
    }
    f.querySelector(".notes-label").textContent = t(NOTE_HINT[k]);
  };
  if (editing) prefillReport(f, editing);
  const stayAllows = () => !!state.reservations.find((x) => x.id === +(f.reservation_id?.value || 0))?.pets_allowed;
  const petWarn = () => { const w = f.querySelector(".pet-warn"); if (w) w.hidden = !f.querySelector('input[name="pets"]:checked') || stayAllows(); };
  f.addEventListener("change", (e) => { if (e.target.name === "pets") petWarn(); });
  const fillGuests = () => { const r = stayGuests(); if (!r || editing) return; f.adults.value = r.adults ?? ""; f.children.value = r.children ?? ""; };
  setTimeout(() => { toggle(); stayGuests(); petWarn(); f.reservation_id?.addEventListener?.("change", fillGuests); f.reservation_id?.addEventListener?.("change", petWarn); f.reservation_id?.addEventListener?.("change", stayGuests); f.staff_id?.addEventListener?.("change", () => { if (!editing) taskSel.value = ""; toggle(); }); });
  const msg = el("p", { class: "msg" });
  rest.append(msg, el("button", { class: "primary", type: "submit" }, "✓ " + t("send_report")));
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(f);
    const kind = fd.get("kind") || "menage";
    const num = (k) => (fd.get(k) === "" || fd.get(k) == null ? null : +fd.get(k));
    const row = { report_date: fd.get("report_date"), staff_id: +fd.get("staff_id"), kind, notes: fd.get("notes") || null, notes_i18n: editing && (fd.get("notes") || null) === (editing.notes || null) ? (editing.notes_i18n || {}) : {},
      kitchen: [], reservation_id: null, task_id: kind === "menage" || kind === "autre" ? num("task_id") : null, report_time: null, villa_state: null, guest_mood: null, adults: null, children: null, beds: [], cleaning: [], outdoor: [] };
    if (kind === "checkin" && !num("reservation_id")) { msg.classList.remove("ok"); msg.textContent = t("checkin_needs_stay"); return; }
    if (kind === "menage") Object.assign(row, { villa_state: fd.get("villa_state") || null, cleaning: fd.getAll("cleaning"), outdoor: fd.getAll("outdoor_m") });
    if (kind === "checkin") Object.assign(row, { reservation_id: num("reservation_id"), adults: num("adults") ?? stayGuests()?.adults ?? null, children: num("children") ?? stayGuests()?.children ?? null, pets: fd.getAll("pets"), beds: fd.getAll("beds"), kitchen: fd.getAll("kitchen"), guest_mood: fd.get("guest_mood_c") || null });
    if (kind === "arrosage") Object.assign(row, { report_time: fd.get("report_time") || null, outdoor: [...fd.getAll("water"), ...fd.getAll("prune")] });
    // Une déclaration par séjour et par type (ou par personne, date et type sans séjour) : on met à jour si elle existe, sinon on crée.
    let target = editing ? editing.id : null;
    if (!target) {
      let q = sb.from("work_reports").select("id").eq("kind", kind);
      q = row.reservation_id ? q.eq("reservation_id", row.reservation_id)
        : row.task_id ? q.eq("task_id", row.task_id)
        : q.eq("staff_id", row.staff_id).eq("report_date", row.report_date).is("reservation_id", null).is("task_id", null);
      const { data: found } = await q;
      target = found?.[0]?.id || null;
    }
    const { error } = target ? await sb.from("work_reports").update(row).eq("id", target)
      : await sb.from("work_reports").insert(row);
    msg.classList.toggle("ok", !error);
    msg.textContent = error ? t("refused", { e: error.message }) : t("report_saved") + (kind === "checkin" && fd.getAll("pets").length && !stayAllows() ? " · ⚠ " + t("pet_warning") : "");
    if (!error) setTimeout(loadAll, 600);
  });
  return f;
}

// =====================================================================
// Revenus
// =====================================================================
function computeYear(y) {
  return revenueRows({ year: y, reservations: state.reservations, finances: state.finances, invoices: state.invoices,
    items: state.items, settings: state.settings, salaries: state.salaries, fallbackRate: state.fallbackRate,
    staffIds: state.staff.filter((s) => s.active).map((s) => s.id), reports: state.reports,
    daily: state.daily, expenses: state.purchases, bonuses: state.bonuses || [], today: todayStr });
}
const yearNav = (title) => [
  el("button", { onclick: () => { state.year--; renderAll(); }, "aria-label": "‹" }, "‹"), el("h2", {}, title),
  el("button", { onclick: () => { state.year++; renderAll(); }, "aria-label": "›" }, "›")];

// Colonnes du tableau des revenus : ordre et colonnes masquées gardés dans le navigateur.
function revColumns() {
  const idr = (v) => (v ? fmtIDR(v) : "–");
  const commOf = (r) => PLATFORMS.reduce((a, p) => a + (r.comm[p] || 0), 0);
  return [
    { k: "stays", h: t("stays"), v: (r) => r.stays, f: (v) => v },
    { k: "occ", h: t("occupancy"), v: (r) => r.occ, f: fmtPct, tot: (rs) => { const n = rs.reduce((a, r) => a + r.nights, 0), d = rs.reduce((a, r) => a + r.days, 0); return d ? n / d : 0; } },
    ...PLATFORMS.map((p) => ({ k: "p:" + p, h: p, v: (r) => r.by[p], f: idr })),
    { k: "total", h: t("gross_h"), v: (r) => r.totalIdr, f: fmtIDR, v2: (r) => r.eur, f2: fmtEUR },
    { k: "comm", h: t("commissions"), v: commOf, f: idr },
    { k: "salary", h: t("salaries"), v: (r) => r.salaryIdr, f: idr },
    { k: "bonus", h: t("bonuses"), v: (r) => r.bonusIdr, f: idr },
    { k: "daily", h: t("tab_daily"), v: (r) => r.dailyIdr, f: idr },
    { k: "expenses", h: t("tab_purchases"), v: (r) => r.expensesIdr, f: idr },
    { k: "fixed", h: t("fixed_costs"), v: (r) => r.elecIdr + r.internetIdr + r.subsIdr, f: idr },
    { k: "tax", h: t("taxes"), v: (r) => r.taxIdr, f: idr },
    { k: "charges", h: t("charges"), v: (r) => r.chargesIdr, f: idr },
    { k: "net", h: t("net_h"), v: (r) => r.netIdr, f: fmtIDR, v2: (r) => r.netEur, f2: fmtEUR },
  ];
}
function loadColPrefs(cols) {
  let pr = {};
  try { pr = JSON.parse(store.get("rev_cols3") || "{}"); } catch {}
  const keys = cols.map((c) => c.k);
  // Par défaut : mois, séjours, occupation, brut IDR / EUR, net IDR / EUR.
  const DEF = ["stays", "occ", "total", "net"];
  const order = (pr.order || [...DEF, ...keys.filter((k) => !DEF.includes(k))]).filter((k) => keys.includes(k));
  for (const k of keys) if (!order.includes(k)) order.push(k);
  return { order, hidden: (pr.hidden || keys.filter((k) => !DEF.includes(k))).filter((k) => keys.includes(k)) };
}
const saveColPrefs = (pr) => store.set("rev_cols3", JSON.stringify(pr));

function viewRevenue() {
  const y = state.year;
  const wrap = el("section", { class: "tab" });
  const { rows, occupancyYear } = computeYear(y);
  rows.forEach((r) => (r.days = daysInMonthOf(y, r.month)));
  const cols = revColumns();
  const pr = loadColPrefs(cols);
  const flt = state.revFilter || (state.revFilter = { from: 0, to: 11, hideEmpty: false });
  const shown = rows.filter((r) => r.month >= flt.from && r.month <= flt.to && (!flt.hideEmpty || r.stays || r.totalIdr || r.chargesIdr));
  const visible = pr.order.map((k) => cols.find((c) => c.k === k)).filter((c) => !pr.hidden.includes(c.k));
  wrap.append(el("div", { class: "toolbar" }, ...yearNav(y), el("span", { class: "spacer" }),
    el("button", { class: "ghost", onclick: () => exportCsv(y, shown, visible) }, t("export_xls"))));
  // Rendement locatif
  const invest = +(state.settings.investment?.amount) || 0;
  const yl = yieldToDate(rows, invest, y, todayStr);
  const sub = (eur, ann) => `${fmtEUR(eur)} · ${t("projection")} ${fmtPct(ann)}`;
  // Revenu du mois en cours (toujours le mois actuel, quelle que soit l'année affichée).
  const cm = (y === now.getFullYear() ? rows : computeYear(now.getFullYear()).rows)[now.getMonth()];
  wrap.append(el("div", { class: "kpis" },
    kpi(t("rev_this_month"), el("span", { class: "two" }, el("span", {}, fmtIDR(cm.netIdr)), el("span", {}, fmtEUR(cm.netEur))),
      `${monthName(now.getFullYear(), now.getMonth())} · ${t("after_charges")}`),
    kpi(t("yield_gross"), invest ? fmtPct(yl.grossPct) : "–", invest ? sub(yl.gross, yl.grossAnnualPct) : t("no_invest")),
    kpi(t("yield_net"), invest ? fmtPct(yl.netPct) : "–", invest ? sub(yl.net, yl.netAnnualPct) : t("no_invest")),
    kpi(t("occupancy"), fmtPct(occupancyYear.pct), `${occupancyYear.nights} ${t("nights")}`)));
  // Rendement annuel estimé : indépendant de l'année affichée (12 mois glissants).
  const curY = now.getFullYear(), subs = yearlySubs().reduce((a, p) => a + (+p.cost_idr || 0), 0);
  const est = estimatedYield([curY - 1, curY].map((yy) => ({ year: yy, rows: computeYear(yy).rows })),
    { today: todayStr, settings: state.settings, investEur: invest, subsIdr: subs, fallbackRate: state.fallbackRate });
  const refNames = est.refMonths.map((m) => monthName(+m.slice(0, 4), +m.slice(5) - 1));
  const refTxt = refNames.length > 1 ? `${refNames[0]} → ${refNames[refNames.length - 1]}` : refNames[0] || "–";
  wrap.append(el("div", { class: "card" },
    el("h3", {}, t("est_title")),
    invest ? el("div", { class: "kpis" },
      kpi(t("yield_net"), fmtPct(est.netPct), `${fmtEUR(est.netEur)} ${t("per_year")}`),
      kpi(t("yield_gross"), fmtPct(est.grossPct), `${fmtEUR(est.grossEur)} ${t("per_year")}`),
      kpi(t("est_charges"), fmtEUR(est.chargesEur), `${fmtIDR(est.monthlyIdr)} ${t("est_per_month")}`),
      kpi(t("taxes"), fmtEUR(est.taxEur), `${+state.settings.tax_rate_pct || 0} %`))
      : el("p", { class: "muted" }, t("no_invest")),
    el("p", { class: "muted small" }, t("est_hint", { m: refTxt }) + (est.bookingEstIdr ? " " + t("est_booking", { v: fmtIDR(Math.round(est.bookingEstIdr)) }) : ""))));
  // Filtres
  const nSel = el("select", { onchange: (e) => { state.revN = +e.target.value; state.revWin = null; renderAll(); } },
    ...[3, 6, 12].map((n) => el("option", { value: n, selected: (state.revN || 3) === n }, t("rev_months_n", { n }))));
  const colBox = el("details", { class: "colpick" }, el("summary", {}, "☰ " + t("columns")), el("div", { class: "colpanel" },
    el("p", { class: "muted small" }, t("columns_hint")),
    ...pr.order.map((k, i) => {
      const c = cols.find((x) => x.k === k);
      return el("div", { class: "colrow" },
        el("label", { class: "inline" }, el("input", { type: "checkbox", checked: !pr.hidden.includes(k), onchange: (e) => {
          pr.hidden = e.target.checked ? pr.hidden.filter((x) => x !== k) : [...pr.hidden, k]; saveColPrefs(pr); state.colOpen = true; renderAll();
        } }), c.h),
        el("span", { class: "spacer" }),
        el("button", { type: "button", class: "mini", disabled: i === 0, "aria-label": "↑", onclick: () => { moveCol(pr, k, -1); state.colOpen = true; renderAll(); } }, "↑"),
        el("button", { type: "button", class: "mini", disabled: i === pr.order.length - 1, "aria-label": "↓", onclick: () => { moveCol(pr, k, 1); state.colOpen = true; renderAll(); } }, "↓"));
    }),
    el("button", { type: "button", class: "link", onclick: () => { store.set("rev_cols3", ""); state.colOpen = true; renderAll(); } }, t("reset_cols"))));
  if (state.colOpen) { colBox.open = true; state.colOpen = false; }
  wrap.append(el("div", { class: "filters" },
    el("label", {}, t("rev_months_shown"), nSel),
    el("label", { class: "inline" }, el("input", { type: "checkbox", checked: flt.hideEmpty, onchange: (e) => { flt.hideEmpty = e.target.checked; renderAll(); } }), t("hide_empty")),
    el("span", { class: "spacer" }), colBox));
  // Tableau retourné : les mois en colonnes, les informations en lignes, la colonne « Total » à droite
  // (l'ordre des lignes se règle dans « Colonnes »).
  // Le total est celui de l'année entière (12 mois), pas des seuls mois affichés.
  const tot = (c) => c.tot ? c.tot(rows) : rows.reduce((a, r) => a + (+c.v(r) || 0), 0);
  const gI = rows.reduce((a, r) => a + (+r.totalIdr || 0), 0), gE = rows.reduce((a, r) => a + (+r.eur || 0), 0);
  const avgRate = gE > 0 ? gI / gE : state.fallbackRate;
  const money = (c) => !["stays", "occ"].includes(c.k);
  const cell = (c, r) => {
    if (c.v2) return el("td", {}, el("span", { class: "two" }, el("span", {}, c.f(c.v(r))), el("b", {}, c.f2(c.v2(r)))));
    const raw = +c.v(r) || 0;
    if (money(c) && raw && (r.rate || state.fallbackRate)) return el("td", {}, el("span", { class: "two" }, el("span", {}, c.f(raw)), el("b", {}, fmtEUR(raw / (r.rate || state.fallbackRate)))));
    return el("td", {}, c.f(c.v(r)));
  };
  const totCell = (c) => {
    if (c.v2) return el("td", { class: "totc" }, el("span", { class: "two" }, el("span", {}, c.f(tot(c))), el("b", {}, c.f2(rows.reduce((a, r) => a + (+c.v2(r) || 0), 0)))));
    const v = tot(c);
    return money(c) && v && avgRate ? el("td", { class: "totc" }, el("span", { class: "two" }, el("span", {}, c.f(v)), el("b", {}, fmtEUR(v / avgRate)))) : el("td", { class: "totc" }, c.f(v));
  };
  // Fenêtre de 3 mois, décalée d'un mois à chaque clic sur une flèche.
  const WIN = state.revN || 3, maxS = Math.max(0, shown.length - WIN);
  let s0 = state.revWin;
  if (s0 == null || state.revWinY !== y) {
    const ci = shown.findIndex((r) => r.month === now.getMonth());
    s0 = y === now.getFullYear() && ci >= 0 ? ci - (WIN - 1) : maxS;
  }
  s0 = Math.max(0, Math.min(maxS, s0)); state.revWin = s0; state.revWinY = y;
  const win = shown.slice(s0, s0 + WIN);
  const tb = el("tbody");
  for (const c of visible) tb.append(el("tr", {}, el("th", { class: "rowh", scope: "row" }, c.h), ...win.map((r) => cell(c, r)), totCell(c)));
  if (!shown.length) tb.append(el("tr", {}, el("td", { colspan: 2, class: "muted" }, t("no_rows"))));
  const go = (d) => { state.revWin = Math.max(0, Math.min(maxS, s0 + d)); renderAll(); };
  wrap.append(el("div", { class: "rev-nav" },
    el("button", { class: "ghost", disabled: s0 <= 0, "aria-label": "‹", onclick: () => go(-1) }, "‹"),
    el("b", {}, win.length ? (win.length > 1 ? `${monthName(y, win[0].month)} → ${monthName(y, win[win.length - 1].month)}` : monthName(y, win[0].month)) : ""),
    el("button", { class: "ghost", disabled: s0 >= maxS, "aria-label": "›", onclick: () => go(1) }, "›")));
  wrap.append(el("div", { class: "table-wrap" }, el("table", { class: "rev revt" },
    el("thead", {}, el("tr", {}, el("th", {}, ""), ...win.map((r) => el("th", {}, monthName(y, r.month))), el("th", { class: "totc" }, t("rev_total_year") + " " + y))), tb)));
  // Commissions par plateforme
  const commTb = el("tbody");
  for (const p of PLATFORMS.filter((p) => p !== "Direct")) {
    const v = rows.reduce((a, r) => (r.comm[p] == null ? a : (a ?? 0) + r.comm[p]), null);
    // Le taux se calcule seulement sur les séjours dont la commission est connue (sinon il est sous-estimé).
    const rev = rows.reduce((a, r) => a + (r.commBase ? r.commBase[p] : r.by[p]), 0);
    commTb.append(el("tr", {}, el("td", {}, platformChip(p, false)), el("td", {}, v == null ? t("comm_na") : fmtIDR(v)),
      el("td", {}, v != null && rev ? fmtPct(v / (rev + v)) : "")));
  }
  wrap.append(el("h3", {}, t("commission_by_platform")), el("div", { class: "table-wrap" }, el("table", { class: "rev" }, commTb)),
    el("p", { class: "muted small" }, t("comm_trip_note")));
  // Factures Booking (repliées par défaut)
  const inv = el("details", { class: "card" }, el("summary", {}, `${t("booking_invoices")} (${state.invoices.length})`));
  const it = el("tbody");
  for (const x of state.invoices) {
    const net = (+x.sales_idr || 0) - (+x.fees_idr || 0);
    it.append(el("tr", {}, el("td", {}, parse(x.month).toLocaleDateString(loc(), { month: "long", year: "numeric" })),
      el("td", {}, x.invoice_no || ""), el("td", {}, fmtIDR(+x.sales_idr)), el("td", {}, fmtIDR(+x.fees_idr)),
      el("td", {}, fmtIDR(net)), el("td", {}, x.fx_eur_idr ? fmtEUR(net / +x.fx_eur_idr) : "–")));
  }
  inv.append(el("div", { class: "table-wrap" }, el("table", { class: "rev" },
    el("thead", {}, el("tr", {}, ...[t("month_departures"), t("invoice_no"), t("sales"), t("fees"), t("net") + " (IDR)", t("net") + " (EUR)"].map((h) => el("th", {}, h)))), it)),
    el("button", { class: "ghost", onclick: openInvoice }, t("add_invoice")));
  wrap.append(inv);
  return wrap;
}
const daysInMonthOf = (y, m) => new Date(y, m + 1, 0).getDate();
function moveCol(pr, k, d) {
  const i = pr.order.indexOf(k), j = i + d; if (j < 0 || j >= pr.order.length) return;
  [pr.order[i], pr.order[j]] = [pr.order[j], pr.order[i]]; saveColPrefs(pr);
}
const kpi = (label, big, small) => el("div", { class: "kpi" }, el("div", { class: "muted small" }, label), el("div", { class: "big" }, big), el("div", { class: "muted small" }, small));

function openInvoice() {
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    const f = el("form", { class: "form" }, el("h3", {}, t("booking_invoices")), el("div", { class: "grid" },
      el("label", {}, t("month_departures"), el("input", { type: "month", name: "month", required: true })),
      el("label", {}, t("invoice_no"), el("input", { name: "invoice_no", maxlength: 40 })),
      el("label", {}, t("sales"), el("input", { type: "number", name: "sales_idr", min: 0, step: 1, required: true })),
      el("label", {}, t("fees"), el("input", { type: "number", name: "fees_idr", min: 0, step: 1, required: true })),
      el("label", {}, t("invoice_date"), el("input", { type: "date", name: "invoice_date" })),
      el("label", {}, t("fx"), el("input", { type: "number", name: "fx_eur_idr", min: 0, step: "0.0001" }))));
    const msg = el("p", { class: "msg" });
    f.append(msg, el("button", { class: "primary", type: "submit" }, t("save")));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      const row = { month: fd.get("month") + "-01", invoice_no: fd.get("invoice_no") || null, sales_idr: +fd.get("sales_idr"),
        fees_idr: +fd.get("fees_idr"), invoice_date: fd.get("invoice_date") || null, fx_eur_idr: fd.get("fx_eur_idr") ? +fd.get("fx_eur_idr") : null };
      if (!row.fx_eur_idr) { try { row.fx_eur_idr = await fetchRate(row.invoice_date || todayStr); } catch {} }
      const { error } = await sb.from("booking_invoices").upsert(row);
      if (error) return (msg.textContent = t("refused", { e: error.message }));
      closePanel(); loadAll();
    });
    body.append(f);
  });
}

function exportCsv(y, rows, cols) {
  const num = (v) => (Math.round((+v || 0) * 100) / 100).toString().replace(".", ",");
  const flat = cols.flatMap((c) => c.v2 ? [{ ...c, h: c.h + " IDR" }, { k: c.k + "-eur", h: c.h + " EUR", v: c.v2 }] : [c]);
  const head = [t("month"), ...flat.map((c) => c.h)];
  const lines = [head, ...rows.map((r) => [monthName(y, r.month), ...flat.map((c) => c.k === "occ" ? num(r.occ * 100) + "%" : num(c.v(r)))])];
  const csv = "﻿" + lines.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const a = el("a", { href: URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })), download: `revenus-${y}.csv` });
  document.body.append(a); a.click(); a.remove();
}

// =====================================================================
// Charges : salaires (par intervention), achats quotidiens, coûts fixes, dépenses, impôts
// =====================================================================
function viewCharges() {
  const y = state.year;
  const wrap = el("section", { class: "tab" });
  wrap.append(el("div", { class: "toolbar" }, ...yearNav(t("charges_title", { y }))));
  const { rows } = computeYear(y);
  const staff = state.staff.filter((s) => s.active);
  wrap.append(balanceCards(staff));
  if (isAdmin()) wrap.append(bonusCard(staff));
  wrap.append(yearSummary(staff, y));
  // Colonnes (choix gardé dans le navigateur) ; une colonne entièrement à zéro est masquée.
  const eurOf = (r) => r.chargesIdr / (r.rate || state.fallbackRate);
  const cols = [
    ...staff.flatMap((s) => [
      { k: "n:" + s.id, h: `${s.name} · ${t("jobs_count")}`, v: (r) => r.interventions?.[s.id] || 0, f: (v) => v || "–", c: true },
      { k: "s:" + s.id, h: `${s.name} · ${t("salary")}`, v: (r) => r.salaryBy?.[s.id] || 0, f: (v) => (v ? fmtIDR(v) : "–") }]),
    { k: "bonus", h: "🎁 " + t("bonuses"), v: (r) => r.bonusIdr, f: (v) => (v ? fmtIDR(v) : "–") },
    { k: "fixed", h: t("fixed_charges"), v: (r) => r.elecIdr + r.internetIdr + r.subsIdr, f: (v) => (v ? fmtIDR(v) : "–") },
    { k: "daily", h: t("tab_daily"), v: (r) => r.dailyIdr, f: (v) => (v ? fmtIDR(v) : "–") },
    { k: "total", h: t("total"), v: (r) => r.chargesIdr, f: fmtIDR, v2: eurOf, f2: fmtEUR, keep: true }];
  let hidden = null;
  try { hidden = JSON.parse(store.get("chg_cols3") || "null"); } catch {}
  hidden = hidden || ["bonus", "daily"]; // par défaut : interventions, salaires et total seulement
  // Mois affichés : le mois en cours et le précédent ; la flèche montre tout l'historique de l'année.
  const curY = now.getFullYear(), curM = now.getMonth();
  const all = state.chgAll || y !== curY;
  const months = all ? rows.filter((r) => y < curY || r.month <= curM) : rows.filter((r) => r.month === curM || r.month === curM - 1);
  const visible = cols.filter((c) => !hidden.includes(c.k) && (c.keep || rows.some((r) => +c.v(r))));
  // Tableau retourné : les mois en colonnes, les informations en lignes, le total en bas.
  const mlist = [...months].reverse();
  const tb = el("tbody");
  for (const c of visible) tb.append(el("tr", { class: c.keep ? "tot-row" : "" },
    el("th", { class: "rowh", scope: "row" }, c.h),
    ...mlist.map((r) => el("td", { class: (c.c ? "num-c " : "") + (r.month === curM && y === curY ? "cur" : "") }, c.v2 ? el("span", { class: "two" }, el("span", {}, c.f(c.v(r))), el("b", {}, c.f2(c.v2(r)))) : c.f(c.v(r))))));
  const picker = el("details", { class: "colpick" }, el("summary", {}, "☰ " + t("columns")), el("div", { class: "colpanel" },
    ...cols.filter((c) => !c.keep).map((c) => el("label", { class: "inline colrow" }, el("input", { type: "checkbox", checked: !hidden.includes(c.k), onchange: (e) => {
      hidden = e.target.checked ? hidden.filter((x) => x !== c.k) : [...hidden, c.k];
      store.set("chg_cols3", JSON.stringify(hidden)); renderAll();
    } }), c.h)), el("p", { class: "muted small" }, t("zero_cols_hidden"))));
  wrap.append(el("div", { class: "filters" }, el("h3", {}, t("charges_by_month")), el("span", { class: "spacer" }), picker),
    el("div", { class: "table-wrap" }, el("table", { class: "rev charges" },
      el("thead", {}, el("tr", {}, el("th", {}, ""), ...mlist.map((r) => el("th", { class: r.month === curM && y === curY ? "cur" : "" }, monthName(y, r.month))))), tb)));
  if (y === curY) wrap.append(el("button", { class: "link history-toggle", onclick: () => { state.chgAll = !state.chgAll; renderAll(); } },
    state.chgAll ? "▴ " + t("hide_history") : "▾ " + t("show_history")));
  // Estimation de l'impôt : taux saisi en bas (Hypothèses), appliqué au revenu brut du mois.
  const pct = +state.settings.tax_rate_pct || 0;
  const taxEur = (r) => (r.rate ? r.taxIdr / r.rate : 0);
  const lastTwo = rows.filter((r) => (y === curY ? r.month === curM || r.month === curM - 1 : r.month >= 10)).reverse();
  const yearIdr = rows.reduce((a, r) => a + r.taxIdr, 0), yearEur = rows.reduce((a, r) => a + taxEur(r), 0);
  const directIdr = rows.reduce((a, r) => a + (r.by.Direct || 0), 0), directEur = rows.reduce((a, r) => a + (r.rate ? (r.by.Direct || 0) / r.rate : 0), 0);
  wrap.append(el("h3", {}, t("tax_estimate_title", { p: pct })),
    pct ? el("div", { class: "kpis" },
      ...lastTwo.map((r) => kpi(monthName(y, r.month), fmtIDR(r.taxIdr), fmtEUR(taxEur(r)))),
      kpi(t("tax_year", { y }), fmtIDR(yearIdr), fmtEUR(yearEur))) : el("p", { class: "muted small" }, t("tax_no_rate")),
    pct ? el("p", { class: "muted small" }, t("tax_direct_line", { y, idr: fmtIDR(directIdr), eur: fmtEUR(directEur) })) : null,
    el("p", { class: "muted small" }, t("tax_estimate_note")));
  wrap.append(chargesSettings(staff));
  return wrap;
}
// ---------- Reste à payer au ménage ----------
// Dû = salaires (interventions × tarif + ajustements) jusqu'au mois en cours + achats quotidiens avancés par la personne.
// Reste = dû − paiements enregistrés.
function staffBalance(s) {
  const curY = now.getFullYear(), curM = now.getMonth();
  const firstY = Math.min(curY, ...state.reports.map((w) => +w.report_date.slice(0, 4)), ...state.salaries.map((x) => +x.month.slice(0, 4)));
  let salary = 0, salaryMonth = 0, jobsMonth = 0;
  for (let y = firstY; y <= curY; y++) {
    const { rows } = computeYear(y);
    for (const r of rows) {
      if (y === curY && r.month > curM) break;
      // Rien n'est dû avant le début du suivi des paiements.
      if (state.settings.pay_start && `${y}-${String(r.month + 1).padStart(2, "0")}` < state.settings.pay_start) continue;
      salary += r.salaryBy?.[s.id] || 0;
      if (y === curY && r.month === curM) { salaryMonth = r.salaryBy?.[s.id] || 0; jobsMonth = r.interventions?.[s.id] || 0; }
    }
  }
  const pref = todayStr.slice(0, 7);
  const adv = state.daily.filter((d) => d.paid_by === s.name);
  const advTotal = adv.reduce((a, d) => a + (+d.cost_idr || 0), 0);
  const advMonth = adv.filter((d) => d.bought_on.startsWith(pref)).reduce((a, d) => a + (+d.cost_idr || 0), 0);
  const pays = (state.staffPayments || []).filter((p) => p.staff_id === s.id);
  const paid = pays.reduce((a, p) => a + (+p.amount_idr || 0), 0);
  const bonusTotal = (state.bonuses || []).filter((x) => x.staff_id === s.id).reduce((a, x) => a + (+x.amount_idr || 0), 0);
  const bonusMonth = (state.bonuses || []).filter((x) => x.staff_id === s.id && x.given_on.startsWith(pref)).reduce((a, x) => a + (+x.amount_idr || 0), 0);
  const due = salary + advTotal + bonusTotal;
  // Reste à payer du mois en cours seulement : dû ce mois − payé ce mois.
  const paidMonth = pays.filter((p) => p.paid_on.startsWith(pref)).reduce((a, p) => a + (+p.amount_idr || 0), 0);
  const dueMonth = salaryMonth + advMonth + bonusMonth;
  return { due, paid, rest: dueMonth - paidMonth, dueMonth, paidMonth, salaryMonth, jobsMonth, advMonth, bonusMonth, lastPay: pays[0] };
}
// ---------- Prime spéciale (admin) ----------
function bonusCard(staff) {
  const card = el("details", { class: "card bonus-card" }, el("summary", {}, "🎁 " + t("bonus_title")));
  const f = el("form", { class: "plan-add" },
    el("select", { name: "staff_id", required: true, "aria-label": t("staff") }, el("option", { value: "" }, t("staff")),
      ...staff.map((s) => el("option", { value: s.id }, s.name))),
    el("input", { type: "number", name: "amount", min: 0, step: 10000, required: true, placeholder: t("amount_idr") }),
    el("input", { type: "date", name: "given_on", value: todayStr, required: true }),
    el("input", { name: "reason", maxlength: 300, placeholder: t("bonus_reason") }),
    el("button", { class: "primary", type: "submit" }, "🎁 " + t("give_bonus")));
  const msg = el("div", { class: "msg ok" });
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const s = staff.find((x) => x.id === +f.staff_id.value);
    const row = { staff_id: s.id, amount_idr: +f.amount.value, given_on: f.given_on.value, reason: f.reason.value.trim() || null };
    const { error } = await sb.from("staff_bonuses").insert(row);
    if (error) return (msg.textContent = t("refused", { e: error.message }));
    // Message WhatsApp prêt à envoyer (en indonésien).
    const text = `Halo ${s.name}! 🎁 Kamu dapat bonus khusus ${fmtIDR(row.amount_idr)}${row.reason ? " – " + row.reason : ""}. Terima kasih atas kerja kerasmu! 🌙`;
    msg.replaceChildren(t("bonus_done", { n: s.name }), " ",
      s.phone ? el("a", { class: "btn wa", target: "_blank", rel: "noopener", href: `https://wa.me/${s.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}` }, "💬 " + t("notify_wa")) : "");
    f.reset(); f.given_on.value = todayStr;
    setTimeout(loadAll, 300);
  });
  card.append(el("p", { class: "muted small" }, t("bonus_hint")), f, msg);
  for (const b of (state.bonuses || []).slice(0, 10)) card.append(el("div", { class: "shop-row" },
    el("div", { class: "grow" }, el("div", { class: "who" }, `🎁 ${staffName(b.staff_id) || ""} · ${fmtIDR(+b.amount_idr)}`),
      el("div", { class: "muted small" }, [fmtDate(b.given_on, { day: "numeric", month: "short", year: "numeric" }), b.reason, b.seen_at ? "👀 " + t("bonus_seen") : t("bonus_unseen")].filter(Boolean).join(" · "))),
    el("button", { class: "link", "aria-label": t("delete"), onclick: async () => {
      if (!confirm(t("confirm_delete"))) return;
      await sb.from("staff_bonuses").delete().eq("id", b.id); loadAll();
    } }, "🗑")));
  return card;
}
// Côté ménage : la prime apparaît en grand dans Travail jusqu'à ce qu'elle soit vue.
function bonusBanner() {
  const mine = (state.bonuses || []).filter((b) => b.staff_id === state.myStaffId && !b.seen_at);
  if (!mine.length) return null;
  return el("div", { class: "bonus-banner" }, ...mine.map((b) => el("div", { class: "row" },
    el("span", { class: "medal big", style: "--c:#e8c46c" }, "🎁"),
    el("div", { class: "grow" }, el("div", { class: "who" }, t("bonus_for_you", { a: fmtIDR(+b.amount_idr) })), b.reason ? el("div", {}, b.reason) : null),
    el("button", { class: "primary", onclick: async () => { await sb.rpc("mark_bonus_seen", { p_id: b.id }); loadAll(); } }, t("thanks")))));
}
function balanceCards(staff) {
  const box = el("div", { class: "kpis" });
  for (const s of staff) {
    const b = staffBalance(s);
    box.append(el("div", { class: "kpi balance" },
      el("div", { class: "muted small" }, t("rest_to_pay_month", { n: s.name, m: monthName(now.getFullYear(), now.getMonth()) })),
      el("div", { class: "big" + (b.rest < 0 ? " neg" : "") }, fmtIDR(b.rest)),
      el("div", { class: "small" }, `${t("this_month")} : ${t("salary")} ${fmtIDR(b.salaryMonth)} (${b.jobsMonth} ${t("jobs_count")}) + ${t("advances")} ${fmtIDR(b.advMonth)}`
        + (b.bonusMonth ? ` + 🎁 ${fmtIDR(b.bonusMonth)}` : "")),
      el("div", { class: "muted small" }, `${t("due_month")} ${fmtIDR(b.dueMonth)} · ${t("already_paid")} ${fmtIDR(b.paidMonth)}`
        + (b.lastPay ? ` · ${t("last_pay")} ${fmtDate(b.lastPay.paid_on, { day: "numeric", month: "short" })}` : "")),
      // Un clic : le reste du mois est marqué payé (et disparaît du reste à payer).
      el("div", { class: "row" },
        b.rest > 0 ? el("button", { class: "btn ok", onclick: async () => {
          if (!confirm(t("confirm_paid", { n: s.name, a: fmtIDR(b.rest) }))) return;
          const { error } = await sb.from("staff_payments").insert({ staff_id: s.id, paid_on: todayStr, amount_idr: Math.round(b.rest),
            note: t("pay_note_month", { m: monthName(now.getFullYear(), now.getMonth()) }) });
          if (error) return alert(t("refused", { e: error.message }));
          loadAll();
        } }, "✓ " + t("mark_paid")) : el("span", { class: "badge ok" }, "✓ " + t("all_paid")),
        el("button", { class: "link small", onclick: () => openPayment(s, b) }, t("other_amount")))));
  }
  return box;
}
// Bilan de l'année (repliable) : salaires, achats avancés, primes, payé, et reste cumulé.
function yearSummary(staff, y) {
  const box = el("details", { class: "card" }, el("summary", {}, "📊 " + t("year_summary", { y })));
  const { rows } = computeYear(y);
  const pref = String(y);
  const tb = el("tbody");
  for (const s of staff) {
    const sal = rows.reduce((a, r) => a + (r.salaryBy?.[s.id] || 0), 0);
    const jobs = rows.reduce((a, r) => a + (r.interventions?.[s.id] || 0), 0);
    const adv = state.daily.filter((d) => d.paid_by === s.name && d.bought_on.startsWith(pref)).reduce((a, d) => a + (+d.cost_idr || 0), 0);
    const bon = (state.bonuses || []).filter((x) => x.staff_id === s.id && x.given_on.startsWith(pref)).reduce((a, x) => a + (+x.amount_idr || 0), 0);
    const paid = (state.staffPayments || []).filter((x) => x.staff_id === s.id && x.paid_on.startsWith(pref)).reduce((a, x) => a + (+x.amount_idr || 0), 0);
    const all = staffBalance(s);
    tb.append(el("tr", {}, el("td", {}, s.name), el("td", { class: "num-c" }, jobs), el("td", {}, fmtIDR(sal)), el("td", {}, adv ? fmtIDR(adv) : "–"),
      el("td", {}, bon ? fmtIDR(bon) : "–"), el("td", {}, fmtIDR(sal + adv + bon)), el("td", {}, fmtIDR(paid)),
      el("td", {}, el("b", {}, fmtIDR(all.due - all.paid)))));
  }
  const tot = rows.reduce((a, r) => a + r.chargesIdr, 0);
  box.append(el("div", { class: "table-wrap" }, el("table", { class: "rev" },
    el("thead", {}, el("tr", {}, ...[t("staff"), t("jobs_count"), t("salaries"), t("advances"), t("bonuses"), t("total_due"), t("already_paid"), t("rest_cumul")].map((h) => el("th", {}, h)))), tb)),
    el("p", { class: "small" }, `${t("charges_year_total", { y })} : `, el("b", {}, fmtIDR(tot))));
  return box;
}
function openPayment(s, b) {
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    const f = el("form", { class: "form" }, el("h3", {}, t("record_payment") + " · " + s.name),
      el("p", { class: "muted small" }, `${t("rest_to_pay", { n: s.name })} : ${fmtIDR(b.rest)}`),
      el("div", { class: "grid" },
        el("label", {}, t("date"), el("input", { type: "date", name: "paid_on", value: todayStr, required: true })),
        el("label", {}, t("amount_idr"), el("input", { type: "number", name: "amount", min: 1, step: 1000, required: true, value: b.rest > 0 ? Math.round(b.rest) : "" }))),
      el("label", {}, t("daily_note"), el("input", { name: "note", maxlength: 500 })));
    const list = (state.staffPayments || []).filter((p) => p.staff_id === s.id).slice(0, 10);
    const msg = el("p", { class: "msg" });
    f.append(msg, el("div", { class: "row" }, el("span", { class: "spacer" }),
      el("button", { type: "button", class: "ghost", onclick: closePanel }, t("close")),
      el("button", { type: "submit", class: "primary" }, t("save"))));
    if (list.length) f.append(el("h4", {}, t("payments_history")), ...list.map((p) => el("div", { class: "shop-row" },
      el("div", { class: "grow" }, fmtDate(p.paid_on, { day: "numeric", month: "short", year: "numeric" }), p.note ? el("div", { class: "muted small" }, p.note) : null),
      el("b", {}, fmtIDR(+p.amount_idr)),
      el("button", { type: "button", class: "link", "aria-label": t("delete"), onclick: async () => {
        if (!confirm(t("confirm_delete"))) return;
        await sb.from("staff_payments").delete().eq("id", p.id); closePanel(); loadAll();
      } }, "🗑"))));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const { error } = await sb.from("staff_payments").insert({ staff_id: s.id, paid_on: f.paid_on.value, amount_idr: +f.amount.value, note: f.note.value.trim() || null });
      if (error) return (msg.textContent = t("refused", { e: error.message }));
      closePanel(); loadAll();
    });
    body.append(f);
  });
}

// Abonnements annuels (dépenses de catégorie « Abonnement ») : la dernière ligne payée de chacun.
function yearlySubs() {
  const last = new Map();
  for (const p of [...state.purchases].sort((a, b) => String(a.bought_on).localeCompare(String(b.bought_on))))
    if (p.status === "Confirmé" && /^(abonnement|subscription|langganan)$/i.test((p.category || "").trim())) last.set(p.label, p);
  return [...last.values()];
}

// Hypothèses de charges (en bas de l'onglet Charges) : coûts fixes, investissement, tarif par intervention, impôts.
function chargesSettings(staff) {
  const s = state.settings, fixed = s.fixed_salaries || {};
  const ro = !isFinance();
  const num = (name, value, step = 1000, extra = {}) => el("input", { type: "number", name, min: 0, step, value, disabled: ro, ...extra });
  const f = el("form", { class: "card form" }, el("h3", {}, t("fixed_charges")),
    el("h4", {}, t("fixed_costs_month")), el("div", { class: "grid" },
      el("label", {}, t("electricity") + " (IDR / " + t("per_month") + ")", num("elec", +s.electricity_idr || 0)),
      el("label", {}, t("internet") + " (IDR / " + t("per_month") + ")", num("internet", +s.internet_idr || 0))),
    ...yearlySubs().map((p) => el("p", { class: "small" }, `${p.label} : `, el("b", {}, fmtIDR(+p.cost_idr || 0)), ` / ${t("per_year")}`)),
    el("h4", {}, t("fixed_salary_title")), el("div", { class: "grid" },
      ...staff.map((x) => el("label", {}, `${x.name} (IDR / ${t("per_job")})`, num("fx_" + x.id, fixed[x.id] ?? "", 10000)))),
    el("h4", {}, t("pay_start_title")), el("p", { class: "muted small" }, t("pay_start_hint")), el("div", { class: "grid" },
      el("label", {}, t("pay_start_label"), el("input", { type: "month", name: "pay_start", value: s.pay_start || todayStr.slice(0, 7), disabled: ro }))),
    el("h4", {}, t("monthly_salary_title")), el("p", { class: "muted small" }, t("monthly_salary_hint")), el("div", { class: "grid" },
      ...staff.map((x) => el("label", {}, `${x.name} (IDR / ${t("per_month")})`, num("mo_" + x.id, (s.monthly_salaries || {})[x.id] ?? "", 10000)))),
    el("h4", {}, t("taxes")), el("p", { class: "muted small" }, t("tax_hint")), el("div", { class: "grid" },
      el("label", {}, t("tax_rate"), num("tax", +s.tax_rate_pct || 0, "0.1", { max: 100 }))));
  const msg = el("p", { class: "msg ok" });
  f.append(msg, ro ? el("p", { class: "muted small" }, t("admin_only")) : el("button", { class: "primary", type: "submit" }, t("save")));
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = {};
    for (const x of staff) { const v = f["fx_" + x.id].value; if (v !== "") val[x.id] = +v; }
    const { error } = await sb.from("settings").upsert([
      { key: "electricity_idr", value: +f.elec.value || 0 }, { key: "internet_idr", value: +f.internet.value || 0 },
      { key: "fixed_salaries", value: { ...fixed, ...val } }, { key: "tax_rate_pct", value: +f.tax.value || 0 },
      { key: "pay_start", value: f.pay_start.value || todayStr.slice(0, 7) },
      { key: "monthly_salaries", value: Object.fromEntries(staff.map((x) => [x.id, +f["mo_" + x.id].value || 0])) }]);
    msg.textContent = error ? t("refused", { e: error.message }) : t("saved");
    if (!error) setTimeout(loadAll, 400);
  });
  return f;
}

// Colonnes de la liste Dépenses : affichées ou non, et leur ordre. Mémorisé sur cet appareil.
const PURCH_COLS = ["label", "cost", "status", "date", "category", "link"];
const purchColLabel = (k) => ({ label: t("label"), cost: t("cost"), status: t("status"), date: t("date"), category: t("category"), link: t("link") })[k];
function purchPrefs() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem("purch_cols2") || "{}") || {}; } catch (e) { p = {}; }
  const saved = Array.isArray(p.order) ? p.order.filter((k) => PURCH_COLS.includes(k)) : [];
  const order = [...new Set([...saved, ...PURCH_COLS])];
  // Par défaut : date, type (catégorie) et lien sont masqués.
  const hidden = Array.isArray(p.hidden) ? p.hidden.filter((k) => PURCH_COLS.includes(k)) : ["date", "category", "link"];
  return { order, hidden };
}
function savePurchPrefs(p) { try { localStorage.setItem("purch_cols2", JSON.stringify(p)); } catch (e) { /* stockage indisponible : pas de mémorisation */ } }
function purchColsPanel(prefs) {
  const move = (i, d) => { const order = [...prefs.order]; [order[i], order[i + d]] = [order[i + d], order[i]]; savePurchPrefs({ ...prefs, order }); state.purchColsOpen = true; renderAll(); };
  const box = el("details", { class: "colpick" }, el("summary", {}, "☰ " + t("columns")), el("div", { class: "colpanel" },
    el("p", { class: "muted small" }, t("columns_hint")),
    ...prefs.order.map((k, i) => el("div", { class: "colrow" },
      el("label", { class: "inline" }, el("input", { type: "checkbox", checked: !prefs.hidden.includes(k), onchange: (e) => {
        const hidden = e.target.checked ? prefs.hidden.filter((x) => x !== k) : [...prefs.hidden, k];
        savePurchPrefs({ ...prefs, hidden }); state.purchColsOpen = true; renderAll(); } }), purchColLabel(k)),
      el("span", { class: "spacer" }),
      el("button", { type: "button", class: "mini", disabled: i === 0, "aria-label": "↑", onclick: () => move(i, -1) }, "↑"),
      el("button", { type: "button", class: "mini", disabled: i === prefs.order.length - 1, "aria-label": "↓", onclick: () => move(i, 1) }, "↓"))),
    el("button", { type: "button", class: "link", onclick: () => { try { localStorage.removeItem("purch_cols2"); } catch (e) {} state.purchColsOpen = true; renderAll(); } }, t("reset_cols"))));
  if (state.purchColsOpen) { box.open = true; state.purchColsOpen = false; }
  return box;
}
// =====================================================================
// Dépenses (gérées par l'admin)
// =====================================================================
function viewPurchases() {
  const wrap = el("section", { class: "tab" });
  wrap.append(el("div", { class: "toolbar" }, el("h2", {}, t("purchases_title")), el("span", { class: "spacer" }),
    isAdmin() ? el("button", { class: "primary", onclick: () => openPurchase(null) }, t("add_purchase")) : null));
  const prefs = purchPrefs();
  const flt = state.purchFilter = state.purchFilter || { status: "all", cat: "" };
  const cats = [...new Set(state.purchases.map((p) => p.category).filter(Boolean))].sort();
  wrap.append(el("div", { class: "row purch-filter" },
    el("label", {}, t("filter_status"), el("select", { onchange: (e) => { flt.status = e.currentTarget.value; renderAll(); } },
      ...[["all", t("filter_all")], ["todo", t("todo")], ["done", t("done_p")]].map(([v, l]) => el("option", { value: v, selected: flt.status === v }, l)))),
    el("label", {}, t("category"), el("select", { onchange: (e) => { flt.cat = e.currentTarget.value; renderAll(); } },
      el("option", { value: "", selected: !flt.cat }, t("filter_all_cats")),
      ...cats.map((c) => el("option", { value: c, selected: flt.cat === c }, c)))),
    el("span", { class: "spacer" }), purchColsPanel(prefs)));
  let done = 0, todo = 0, doneE = 0, todoE = 0;
  const byYear = {};
  const eurOf = (p) => (p.cost_idr ? +p.cost_idr / (+p.fx_eur_idr || state.fallbackRate) : 0);
  // « À faire » d'abord, puis « Confirmé ». Dans chaque groupe, la plus récente en premier.
  const sorted = [...state.purchases].sort((a, b) => (a.status === "Confirmé") - (b.status === "Confirmé") || String(b.bought_on || "").localeCompare(String(a.bought_on || "")));
  for (const p of sorted) {
    if (p.status === "Confirmé") {
      done += +p.cost_idr || 0; doneE += eurOf(p);
      const yy = p.bought_on ? p.bought_on.slice(0, 4) : "–";
      byYear[yy] = byYear[yy] || { idr: 0, eur: 0, n: 0 }; byYear[yy].idr += +p.cost_idr || 0; byYear[yy].eur += eurOf(p); byYear[yy].n++;
    } else { todo += +p.cost_idr || 0; todoE += eurOf(p); }
  }
  const visible = sorted.filter((p) => (flt.status === "all" || (flt.status === "done") === (p.status === "Confirmé")) && (!flt.cat || p.category === flt.cat));
  const cell = {
    label: (p) => el("td", { class: "wrap" }, p.label, p.notes ? el("div", { class: "muted small" }, p.notes) : null),
    cost: (p) => el("td", {}, el("span", { class: "two" }, el("span", {}, p.cost_idr ? fmtIDR(+p.cost_idr) : "–"), p.cost_idr ? el("b", {}, fmtEUR(eurOf(p))) : null)),
    status: (p) => el("td", {}, el("span", { class: "badge" + (p.status === "Confirmé" ? "" : " warn") }, p.status === "Confirmé" ? t("done_p") : t("todo"))),
    date: (p) => el("td", {}, p.bought_on ? fmtDate(p.bought_on, { day: "numeric", month: "short", year: "numeric" }) : "–"),
    category: (p) => el("td", {}, p.category),
    link: (p) => { const href = safeUrl(p.url); return el("td", {}, href ? el("a", { href, target: "_blank", rel: "noopener noreferrer", onclick: (e) => e.stopPropagation() }, t("open_link") + " ↗") : ""); },
  };
  const shown = prefs.order.filter((k) => !prefs.hidden.includes(k));
  const tb = el("tbody", {}, ...visible.map((p) => el("tr", { class: p.status === "Confirmé" ? "" : "todo", onclick: isAdmin() ? () => openPurchase(p) : null }, ...shown.map((k) => cell[k](p)))));
  // Investissement total (ce n'est pas une charge) : sert au rendement locatif dans Revenus.
  const inv = +(state.settings.investment?.amount) || 0;
  const invInput = el("input", { type: "number", min: 0, step: 100, value: inv, disabled: !isAdmin(), "aria-label": t("invest_eur") });
  const invMsg = el("span", { class: "msg ok small" });
  const investBlock = el("div", { class: "invest-bottom" },
    el("div", { class: "kpi invest-kpi" }, el("div", { class: "muted small" }, t("invest_total")), el("div", { class: "big" }, fmtEUR(inv)),
      isAdmin() ? el("div", { class: "row" }, invInput, el("button", { class: "ghost small-btn", onclick: async () => {
        const { error } = await sb.from("settings").upsert({ key: "investment", value: { amount: +invInput.value || 0, currency: "EUR" } });
        invMsg.textContent = error ? t("refused", { e: error.message }) : "✓"; if (!error) setTimeout(loadAll, 300);
      } }, t("save")), invMsg) : null,
      el("div", { class: "muted small" }, t("invest_hint"))));
  if (!isAdmin()) wrap.append(el("p", { class: "muted small" }, t("admin_only")));
  // Téléphone : une carte par dépense (description, montants, puis date / catégorie / lien) au lieu d'un tableau à 7 colonnes.
  const cards = el("div", { class: "purch-cards" }, ...visible.map((p) => {
    const on = (k) => shown.includes(k), href = safeUrl(p.url);
    const amts = on("cost") ? [el("span", {}, p.cost_idr ? fmtIDR(+p.cost_idr) : "–"), el("b", {}, p.cost_idr ? fmtEUR(eurOf(p)) : "")] : [];
    const meta = [on("date") && p.bought_on ? fmtDate(p.bought_on, { day: "numeric", month: "short", year: "numeric" }) : "", on("category") ? p.category : ""].filter(Boolean).join(" · ");
    return el("div", { class: "pcard" + (p.status === "Confirmé" ? "" : " todo"), onclick: isAdmin() ? () => openPurchase(p) : null },
      el("div", { class: "pc-top" }, el("b", {}, p.label), on("status") ? el("span", { class: "badge" + (p.status === "Confirmé" ? "" : " warn") }, p.status === "Confirmé" ? t("done_p") : t("todo")) : null),
      amts.length ? el("div", { class: "pc-amt" }, ...amts) : null,
      meta || (on("link") && href) ? el("div", { class: "muted small" }, meta, on("link") && href ? el("a", { href, target: "_blank", rel: "noopener noreferrer", onclick: (e) => e.stopPropagation() }, (meta ? " · " : "") + t("open_link") + " ↗") : null) : null);
  }));
  wrap.append(el("h3", {}, t("all_expenses")), cards, el("div", { class: "table-wrap purch-table" }, el("table", { class: "rev" + (isAdmin() ? " clickable" : "") },
    el("thead", {}, el("tr", {}, ...shown.map((k) => el("th", {}, purchColLabel(k))))), tb)));
  const years = Object.keys(byYear).sort().reverse();
  if (years.length) wrap.append(el("h3", {}, t("confirmed_by_year")), el("div", { class: "table-wrap" }, el("table", { class: "rev" },
    el("thead", {}, el("tr", {}, ...[t("year"), t("count"), "IDR", "EUR"].map((h) => el("th", {}, h)))),
    el("tbody", {}, ...years.map((yy) => el("tr", {}, el("td", {}, yy), el("td", {}, byYear[yy].n), el("td", {}, fmtIDR(byYear[yy].idr)), el("td", {}, el("b", {}, fmtEUR(byYear[yy].eur)))))))));
  // Totaux tout en bas : confirmés, restants à faire, puis le total général.
  wrap.append(el("div", { class: "kpis" },
    kpi(t("costs_confirmed_total"), fmtIDR(done), fmtEUR(doneE)),
    kpi(t("costs_todo_total"), fmtIDR(todo), fmtEUR(todoE)),
    kpi(t("costs_grand_total"), fmtIDR(done + todo), fmtEUR(doneE + todoE))));
  wrap.append(investBlock);
  return wrap;
}
function openPurchase(p) {
  if (!isAdmin()) return;
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    const cats = t("cats");
    const f = el("form", { class: "form" }, el("h3", {}, p ? p.label : t("add_purchase")), el("div", { class: "grid" },
      el("label", {}, t("date"), el("input", { type: "date", name: "bought_on", value: p?.bought_on || todayStr })),
      el("label", {}, t("category"), el("input", { name: "category", list: "cats", required: true, value: p?.category || "", maxlength: 40 })),
      el("label", {}, t("label"), el("input", { name: "label", required: true, value: p?.label || "", maxlength: 200 })),
      el("label", {}, t("cost"), el("input", { type: "number", name: "cost_idr", min: 0, step: 1, value: p?.cost_idr ?? "" })),
      el("label", {}, t("cost_eur"), el("input", { type: "number", name: "cost_eur", min: 0, step: "0.01",
        value: p?.cost_idr && p?.fx_eur_idr ? (+p.cost_idr / +p.fx_eur_idr).toFixed(2) : "" })),
      el("label", {}, t("fx"), el("input", { type: "number", name: "fx_eur_idr", min: 0, step: "0.0001", value: p?.fx_eur_idr ?? "" })),
      el("label", {}, t("status"), el("select", { name: "status" },
        el("option", { value: "À faire", selected: p?.status !== "Confirmé" }, t("todo")),
        el("option", { value: "Confirmé", selected: p?.status === "Confirmé" }, t("done_p")))),
      el("label", {}, t("link"), el("input", { type: "url", name: "url", value: p?.url || "", placeholder: "https://" }))),
      el("datalist", { id: "cats" }, ...cats.map((c) => el("option", { value: c }))),
      el("label", {}, t("notes"), el("textarea", { name: "notes", rows: 3, maxlength: 2000 }, p?.notes || "")));
    const loadRate = async () => { try { f.fx_eur_idr.value = await fetchRate(f.bought_on.value || todayStr); } catch { f.fx_eur_idr.value = state.fallbackRate; } };
    const toEur = () => { const fx = +f.fx_eur_idr.value; f.cost_eur.value = f.cost_idr.value && fx ? (+f.cost_idr.value / fx).toFixed(2) : ""; };
    const toIdr = () => { const fx = +f.fx_eur_idr.value; f.cost_idr.value = f.cost_eur.value && fx ? Math.round(+f.cost_eur.value * fx) : ""; };
    f.cost_idr.addEventListener("input", toEur);
    f.cost_eur.addEventListener("input", toIdr);
    f.fx_eur_idr.addEventListener("input", toEur);
    f.bought_on.addEventListener("change", async () => { await loadRate(); toEur(); });
    if (!p?.fx_eur_idr) loadRate().then(toEur);
    const msg = el("p", { class: "msg" });
    f.append(msg, el("div", { class: "row" },
      p ? el("button", { type: "button", class: "danger", onclick: async () => {
        if (!confirm(t("confirm_delete"))) return;
        await sb.from("purchases").delete().eq("id", p.id); closePanel(); loadAll();
      } }, t("delete")) : null, el("span", { class: "spacer" }),
      el("button", { type: "button", class: "ghost", onclick: closePanel }, t("close")),
      el("button", { type: "submit", class: "primary" }, t("save"))));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      const url = (fd.get("url") || "").trim();
      const row = { bought_on: fd.get("bought_on") || null, category: fd.get("category").trim(), label: fd.get("label").trim(),
        cost_idr: fd.get("cost_idr") === "" ? null : +fd.get("cost_idr"), status: fd.get("status"),
        fx_eur_idr: fd.get("fx_eur_idr") === "" ? null : +fd.get("fx_eur_idr"),
        url: safeUrl(url) || null, notes: fd.get("notes") || null };
      const { error } = p ? await sb.from("purchases").update(row).eq("id", p.id) : await sb.from("purchases").insert(row);
      if (error) return (msg.textContent = t("refused", { e: error.message }));
      closePanel(); loadAll();
    });
    body.append(f);
  });
}

// =====================================================================
// Achats quotidiens (ménage + admin)
// =====================================================================
// Achat quotidien : un seul formulaire (« À acheter » ou « Payé »), la liste à acheter, puis les achats du mois.
// Traduction en indonésien (message WhatsApp au personnel) : pastilles rapides + mots courants ; le reste reste tel quel.
const normTxt = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const ID_WORDS = { "savon": "sabun", "liquide vaisselle": "sabun cuci piring", "papier toilette": "tisu toilet", "papier wc": "tisu toilet", "sopalin": "tisu dapur",
  "essuie-tout": "tisu dapur", "sucre": "gula", "sel": "garam", "poivre": "merica", "huile": "minyak goreng", "riz": "beras", "farine": "tepung", "beurre": "mentega",
  "fromage": "keju", "yaourt": "yogurt", "the": "teh", "thé": "teh", "jus": "jus", "biere": "bir", "bière": "bir", "vin": "anggur", "bananes": "pisang", "banane": "pisang",
  "pommes": "apel", "oranges": "jeruk", "citrons": "lemon", "tomates": "tomat", "oignons": "bawang merah", "ail": "bawang putih", "legumes": "sayuran", "légumes": "sayuran",
  "poulet": "ayam", "poisson": "ikan", "viande": "daging", "oeufs": "telur", "œufs": "telur", "lessive": "deterjen", "eponge": "spons", "éponge": "spons", "sacs poubelle": "kantong sampah",
  "gaz": "gas", "ampoule": "bola lampu", "piles": "baterai", "shampoing": "sampo", "dentifrice": "pasta gigi", "serviettes": "handuk", "draps": "sprei", "gros": "besar", "petit": "kecil",
  "petits": "kecil", "grands": "besar", "bouteilles": "botol", "bouteille": "botol", "paquets": "bungkus", "paquet": "bungkus", "boites": "kotak", "boîtes": "kotak", "pour": "untuk",
  "urgent": "mendesak", "demain": "besok", "aujourd'hui": "hari ini", "de": "", "du": "", "des": "", "et": "dan", "avec": "dengan", "sans": "tanpa", "marque": "merek", "bleu": "biru",
  "rouge": "merah", "blanc": "putih", "noir": "hitam", "vert": "hijau", "frais": "segar", "fraiche": "segar", "fraîche": "segar", "bio": "organik", "x": "x", "eau": "air", "d'eau": "air", "cafe": "kopi", "café": "kopi", "lait": "susu", "pain": "roti", "fruits": "buah", "fruit": "buah", "confiture": "selai", "blanc": "putih", "complet": "gandum" };
function toIndo(text) {
  if (!text) return text;
  const raw = String(text).trim(), n = normTxt(raw);
  for (const lg of ["fr", "en"]) {
    const arr = window.I18N[lg].daily_quick, idArr = window.I18N.id.daily_quick;
    const i = arr.findIndex((q) => normTxt(q) === n);
    if (i >= 0 && idArr[i]) return idArr[i];
  }
  const key = (w) => normTxt(w);
  const dict = Object.fromEntries(Object.entries(ID_WORDS).map(([k, v]) => [key(k), v]));
  const phrase = dict[n]; if (phrase != null && phrase !== "") return phrase;
  return raw.split(/(\s+)/).map((w) => { if (/^\s+$/.test(w)) return w; const m = w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u); const d = dict[key(m[2])]; return d === undefined ? w : m[1] + d + m[3]; })
    .join("").replace(/\s{2,}/g, " ").trim();
}
// Affichage : un article saisi en indonésien est montré dans la langue de l'interface (le texte enregistré ne change pas).
const FROM_ID = [ // [indonésien, français, anglais]
  ["air galon", "eau (bidon)", "water jug"], ["sabun cuci piring", "liquide vaisselle", "dish soap"], ["sabun & pembersih", "produits ménagers", "cleaning products"],
  ["lainnya", "autre", "other"], ["leinia", "autre", "other"], ["lain", "autre", "other"], ["telo", "patate douce", "sweet potato"], ["ubi", "patate douce", "sweet potato"],
  ["roti", "pain", "bread"], ["telur", "œufs", "eggs"], ["kopi", "café", "coffee"], ["susu", "lait", "milk"], ["teh", "thé", "tea"], ["gula", "sucre", "sugar"], ["garam", "sel", "salt"],
  ["merica", "poivre", "pepper"], ["beras", "riz", "rice"], ["minyak goreng", "huile", "cooking oil"], ["minyak", "huile", "oil"], ["sabun", "savon", "soap"], ["tisu toilet", "papier toilette", "toilet paper"],
  ["tisu dapur", "essuie-tout", "paper towels"], ["buah", "fruits", "fruit"], ["selai", "confiture", "jam"], ["ayam", "poulet", "chicken"], ["ikan", "poisson", "fish"], ["daging", "viande", "meat"],
  ["sayuran", "légumes", "vegetables"], ["sayur", "légumes", "vegetables"], ["pisang", "bananes", "bananas"], ["apel", "pommes", "apples"], ["jeruk", "oranges", "oranges"], ["tomat", "tomates", "tomatoes"],
  ["bawang merah", "oignons", "onions"], ["bawang putih", "ail", "garlic"], ["mentega", "beurre", "butter"], ["keju", "fromage", "cheese"], ["tepung", "farine", "flour"], ["deterjen", "lessive", "detergent"],
  ["spons", "éponge", "sponge"], ["kantong sampah", "sacs poubelle", "trash bags"], ["bola lampu", "ampoule", "light bulb"], ["baterai", "piles", "batteries"], ["sampo", "shampoing", "shampoo"],
  ["pasta gigi", "dentifrice", "toothpaste"], ["handuk", "serviettes", "towels"], ["sprei", "draps", "sheets"], ["botol", "bouteille", "bottle"], ["besar", "grand", "big"], ["kecil", "petit", "small"],
  ["bir", "bière", "beer"], ["anggur", "vin", "wine"], ["gas", "gaz", "gas"], ["air", "eau", "water"], ["dan", "et", "and"], ["untuk", "pour", "for"], ["mendesak", "urgent", "urgent"] ];
function fromIndo(text) {
  const lg = loc().slice(0, 2);
  if (!text || lg === "id") return text;
  const col = lg === "fr" ? 1 : 2;
  const raw = String(text), n = normTxt(raw);
  const idArr = window.I18N.id.daily_quick, myArr = window.I18N[lg]?.daily_quick;
  const i = idArr.findIndex((q) => normTxt(q) === n);
  if (i >= 0 && myArr?.[i]) return myArr[i];
  const dict = new Map(FROM_ID.map((r) => [normTxt(r[0]), r[col]]));
  if (dict.has(n)) { const v = dict.get(n); return v.charAt(0).toUpperCase() + v.slice(1); }
  const words = raw.split(/(\s+)/).map((w) => { if (/^\s+$/.test(w)) return w; const m = w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u); const d = dict.get(normTxt(m[2])); return d === undefined ? w : m[1] + d + m[3]; }).join("");
  return words;
}
function viewDaily() {
  const wrap = el("section", { class: "tab" });
  const seeCost = isFinance() || isMenage();
  // Le ménage ne voit que le mois en cours ; l'admin et l'associé peuvent remonter l'historique.
  if (!isFinance()) state.dailyMonth = todayStr.slice(0, 7);
  const m = state.dailyMonth || (state.dailyMonth = todayStr.slice(0, 7));
  const [yy, mm] = m.split("-").map(Number);
  const shift = (d) => { const x = new Date(yy, mm - 1 + d, 1); state.dailyMonth = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`; renderAll(); };
  const monthTitle = new Date(yy, mm - 1, 1).toLocaleDateString(loc(), { month: "long", year: "numeric" });
  const list = state.daily.filter((d) => d.bought_on.startsWith(m));
  const total = list.reduce((a, d) => a + (+d.cost_idr || 0), 0);
  const open = state.shopping.filter((x) => !x.done_at).sort((a, b) => a.created_at.localeCompare(b.created_at));
  wrap.append(el("div", { class: "toolbar" },
    isFinance() ? el("button", { onclick: () => shift(-1), "aria-label": "‹" }, "‹") : null,
    el("h2", {}, t("tab_daily") + " · " + monthTitle),
    isFinance() ? el("button", { onclick: () => shift(1), "aria-label": "›" }, "›") : null));
  // Total en haut
  wrap.append(el("div", { class: "kpis" },
    seeCost ? kpi(t("daily_total"), fmtIDR(total) + (state.fallbackRate ? " ≈ " + fmtEUR(total / state.fallbackRate) : ""), `${list.length} ${t("items")}`) : null,
    kpi(t("to_buy_count"), open.length, open.length ? open.slice(0, 3).map((x) => fromIndo(x.label)).join(", ") + (open.length > 3 ? "…" : "") : t("shop_empty"))));
  wrap.append(el("p", {}, el("button", { class: "primary", type: "button", onclick: () => openPanel(() => $("#panel-body").replaceChildren(addPurchaseForm())) }, "➕ " + t("add_purchase_title"))));
  // À acheter
  const card = el("div", { class: "card shop" }, el("h3", {}, "🛒 " + t("shop_title") + (open.length ? ` (${open.length})` : "")));
  if (!open.length) card.append(el("p", { class: "muted small" }, t("shop_empty")));
  const groupBtn = el("button", { class: "btn todo", disabled: true, onclick: () => {
    const ids = [...card.querySelectorAll("input.pick:checked")].map((c) => +c.value);
    openShopValidate(open.filter((x) => ids.includes(x.id)));
  } }, "🛒 " + t("shop_buy_selected", { n: 0 }));
  const refreshGroup = () => {
    const n = card.querySelectorAll("input.pick:checked").length;
    groupBtn.disabled = n < 1; groupBtn.textContent = "🛒 " + t("shop_buy_selected", { n });
  };
  const allBtn = el("button", { class: "ghost small", type: "button", onclick: () => {
    const boxes = [...card.querySelectorAll("input.pick")];
    const all = boxes.every((c) => c.checked);
    boxes.forEach((c) => (c.checked = !all)); refreshGroup();
  } }, "☑ " + t("shop_select_all"));
  if (open.length > 1 && !isFinance()) card.append(el("div", { class: "row group-bar" }, el("span", { class: "muted small" }, t("shop_group_hint")), el("span", { class: "spacer" }), allBtn, groupBtn));
  // Envoi de la liste de courses par WhatsApp à la personne choisie (admin et associé).
  if (isFinance() && open.length) {
    const team = state.staff.filter((s) => s.active);
    const sel = el("select", { "aria-label": t("shop_wa_who") }, ...team.map((s) => el("option", { value: s.id }, s.name + (s.phone ? "" : " · " + t("no_phone")))));
    if (state.shopWaStaff && team.some((s) => s.id === state.shopWaStaff)) sel.value = state.shopWaStaff;
    const info = el("span", { class: "muted small" });
    const send = el("button", { class: "btn wa", type: "button", onclick: () => {
      const s = team.find((z) => z.id === +sel.value); state.shopWaStaff = s?.id;
      if (!s) return;
      if (!s.phone) { info.textContent = s.name + " : " + t("no_phone"); return; }
      const picked = [...card.querySelectorAll("input.pick:checked")].map((c) => +c.value);
      const items = picked.length ? open.filter((x) => picked.includes(x.id)) : open;
      const text = [`Halo ${s.name},`, "Daftar belanja untuk Villa:", ...items.map((x) => `- ${toIndo(x.label)}${x.note ? " (" + toIndo(x.note) + ")" : ""}`), "Terima kasih!"].join("\n");
      window.open(`https://wa.me/${s.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    } }, "💬 " + t("shop_wa_send"));
    // 1) choisir la personne, 2) sélectionner, 3) envoyer la liste ou acheter la sélection.
    card.append(el("div", { class: "row group-bar" }, el("span", { class: "muted small" }, t("shop_wa_to")), sel, open.length > 1 ? allBtn : null, send, groupBtn, info));
  }
  for (const x of open) card.append(el("div", { class: "shop-row" },
    open.length > 1 ? el("input", { type: "checkbox", class: "pick", value: x.id, "aria-label": fromIndo(x.label), onchange: refreshGroup }) : null,
    el("div", { class: "grow" }, el("div", { class: "who" }, fromIndo(x.label)), x.note ? el("div", { class: "small" }, x.note) : null,
      el("div", { class: "muted small" }, t("shop_added_by", { n: x.created_by_name || "?", d: fmtStamp(x.created_at) }))),
    el("button", { class: "btn todo", title: t("shop_to_buy_hint"), onclick: () => openShopValidate([x]) }, "🛒 " + t("shop_to_buy")),
    el("button", { class: "link", title: t("edit"), "aria-label": t("edit"), onclick: () => openShopEdit(x) }, "✎")));
  wrap.append(card);
  if (!seeCost) return wrap; // gestionnaire : pas de montants
  // Achats du mois (payés)
  const mine = (d) => isAdmin() || (isMenage() && d.created_by === state.profile.id);
  wrap.append(el("h3", {}, "✓ " + t("paid_this_month")));
  const box = el("div", { class: "stay-list" }), olderBox = el("div", { class: "stay-list" });
  if (!list.length) box.append(el("p", { class: "muted" }, t("daily_empty")));
  [...list].sort((p, q) => (q.bought_on || "").localeCompare(p.bought_on || "") || (q.id || 0) - (p.id || 0)).forEach((d, idx) => (idx < 4 ? box : olderBox).append(el("div", { class: "stay static" },
    el("span", { class: "bar", style: "background:var(--ok)" }),
    el("div", {}, el("div", { class: "who" }, fromIndo(d.label)), el("div", { class: "muted small" }, fmtDate(d.bought_on), d.paid_by ? ` · ${t("paid_by_n", { n: d.paid_by })}` : "", d.notes ? ` · ${d.notes}` : "")),
    el("div", { class: "right" }, el("b", {}, fmtIDR(+d.cost_idr)), +d.cost_idr && state.fallbackRate ? el("div", { class: "muted small" }, "≈ " + fmtEUR(+d.cost_idr / state.fallbackRate)) : null,
      mine(d) ? el("button", { class: "link", onclick: () => openPanel(() => { const b = $("#panel-body"); b.replaceChildren(dailyForm(d)); }) }, "✎") : null))));
  wrap.append(box);
  if (olderBox.children.length) wrap.append(el("details", { class: "fold" }, el("summary", {}, t("see_more") + ` (${olderBox.children.length})`), olderBox));
  return wrap;
}
// Cases à cocher en pastilles (plusieurs articles d'un coup).
const checkChips = (items, onchange) => el("div", { class: "quick" }, ...items.map((q) =>
  el("label", { class: "chip check" }, el("input", { type: "checkbox", value: q, onchange }), q)));
const checkedOf = (box) => [...box.querySelectorAll("input[type=checkbox]:checked")].map((c) => c.value);
const fmtStamp = (ts) => new Date(ts).toLocaleString(loc(), { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Formulaire unique : on coche / tape les articles, puis « À acheter » ou « Payé » (prix + qui a payé).
function addPurchaseForm() {
  const chips = checkChips(t("daily_quick").filter((q) => q !== t("other_item")));
  const payBox = el("div", { class: "grid pay-box", hidden: true },
    el("label", {}, t("price_total_idr"), el("input", { type: "number", name: "cost", min: 0, step: 500, inputmode: "numeric" })),
    el("label", {}, t("paid_by"), payerSelect(null)));
  const f = el("form", { class: "card form add-purchase" }, el("h3", {}, "➕ " + t("add_purchase_title")),
    el("div", { class: "seg status-seg" },
      el("label", {}, el("input", { type: "radio", name: "status", value: "todo", checked: true, onchange: () => sync() }), "🛒 " + t("shop_to_buy")),
      el("label", {}, el("input", { type: "radio", name: "status", value: "paid", onchange: () => sync() }), "✓ " + t("status_paid"))),
    chips,
    el("div", { class: "grid" },
      el("label", {}, t("shop_item"), el("input", { name: "label", maxlength: 200, placeholder: t("shop_placeholder"), list: "daily-list-shop" })),
      el("label", {}, t("daily_note"), el("input", { name: "note", maxlength: 500, placeholder: t("shop_note_ph") }))),
    el("datalist", { id: "daily-list-shop" }, ...t("daily_quick").map((q) => el("option", { value: q }))),
    payBox);
  const sync = () => {
    const paid = f.querySelector("input[name=status]:checked").value === "paid";
    payBox.hidden = !paid; f.cost.required = paid; f.paid_by.required = paid;
    btn.textContent = paid ? "✓ " + t("save_paid") : "🛒 " + t("shop_add");
  };
  const msg = el("p", { class: "msg" });
  const btn = el("button", { class: "primary", type: "submit" }, "🛒 " + t("shop_add"));
  f.append(msg, el("div", { class: "row" }, el("span", { class: "spacer" }), el("button", { class: "ghost", type: "button", onclick: closePanel }, t("close")), btn));
  sync();
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const labels = [...checkedOf(chips), ...(f.label.value.trim() ? [f.label.value.trim()] : [])];
    if (!labels.length) return (msg.textContent = t("shop_pick"));
    const note = f.note.value.trim() || null;
    const paid = f.querySelector("input[name=status]:checked").value === "paid";
    const { data, error } = await sb.from("shopping_list").insert(labels.map((label) => ({ label, note }))).select("id");
    if (error) return (msg.textContent = t("refused", { e: error.message }));
    if (paid) {
      // Payé tout de suite : un seul achat pour tous les articles cochés, avec l'heure et la personne.
      const { error: e2 } = await sb.rpc("validate_shopping_items", { p_ids: data.map((x) => x.id), p_cost: +f.cost.value, p_note: note, p_paid_by: f.paid_by.value || null });
      if (e2) return (msg.textContent = t("refused", { e: e2.message }));
    }
    closePanel(); loadAll();
  });
  return f;
}
// Qui a payé : le ménage ou un administrateur. Par défaut, la personne connectée si elle est dans la liste.
function payerSelect(current) {
  const names = state.payers || [];
  const me = state.staff.find((s) => s.id === state.myStaffId)?.name;
  // Nom affiché d'un admin / associé : nom complet, sinon le prénom tiré de l'e-mail (comme côté base).
  const pr = state.profile || {};
  const myName = me || pr.full_name || (pr.email ? (([w]) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())(pr.email.split("@")[0].split(".")) : "");
  // Par défaut : Madé pour l'admin et l'associé ; le ménage reste sur son propre nom.
  const made = isFinance() ? names.find((n) => normTxt(n.name) === "made")?.name : null;
  const def = current || made || (names.some((n) => n.name === myName) ? myName : "") || "";
  return el("select", { name: "paid_by", required: true },
    el("option", { value: "" }, "—"),
    ...names.map((n) => el("option", { value: n.name, selected: n.name === def }, (n.kind === "menage" ? "🧹 " : "👤 ") + n.name)),
    current && !names.some((n) => n.name === current) ? el("option", { value: current, selected: true }, current) : null);
}
function openShopValidate(items) {
  const x = items[0], many = items.length > 1;
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    const f = el("form", { class: "form" }, el("h3", {}, "✓ " + items.map((i) => i.label).join(", ")),
      many ? el("p", { class: "muted small" }, t("shop_group_total", { n: items.length }))
        : el("p", { class: "muted small" }, t("shop_added_by", { n: x.created_by_name || "?", d: fmtStamp(x.created_at) })),
      el("label", {}, many ? t("price_total_idr") : t("price_idr"), el("input", { type: "number", name: "cost", min: 0, step: 500, required: true, inputmode: "numeric" })),
      el("label", {}, t("paid_by"), payerSelect(null)),
      el("label", {}, t("shop_desc"), el("textarea", { name: "note", rows: 3, maxlength: 500 }, many ? "" : x.note || "")),
      el("p", { class: "muted small" }, t("shop_validate_hint")));
    const msg = el("p", { class: "msg" });
    f.append(msg, el("div", { class: "row" }, el("span", { class: "spacer" }),
      el("button", { type: "button", class: "ghost", onclick: closePanel }, t("close")),
      el("button", { type: "submit", class: "primary" }, "✓ " + t("shop_bought"))));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const common = { p_cost: +f.cost.value, p_note: f.note.value.trim() || null, p_paid_by: f.paid_by.value || null };
      const { error } = many ? await sb.rpc("validate_shopping_items", { p_ids: items.map((i) => i.id), ...common })
        : await sb.rpc("validate_shopping_item", { p_id: x.id, ...common });
      if (error) return (msg.textContent = t("refused", { e: error.message }));
      closePanel(); loadAll();
    });
    body.append(f);
  });
}
function openShopEdit(x) {
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    const f = el("form", { class: "form" }, el("h3", {}, t("edit")),
      el("label", {}, t("shop_item"), el("input", { name: "label", required: true, maxlength: 200, value: x.label })),
      el("label", {}, t("daily_note"), el("input", { name: "note", maxlength: 500, value: x.note || "" })));
    const msg = el("p", { class: "msg" });
    f.append(msg, el("div", { class: "row" },
      el("button", { type: "button", class: "danger", onclick: async () => {
        if (!confirm(t("confirm_delete"))) return;
        const { error } = await sb.from("shopping_list").delete().eq("id", x.id);
        if (error) return (msg.textContent = t("refused", { e: error.message }));
        closePanel(); loadAll();
      } }, t("delete")), el("span", { class: "spacer" }),
      el("button", { type: "button", class: "ghost", onclick: closePanel }, t("close")),
      el("button", { type: "submit", class: "primary" }, t("save"))));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const { error } = await sb.from("shopping_list").update({ label: f.label.value.trim(), note: f.note.value.trim() || null }).eq("id", x.id);
      if (error) return (msg.textContent = t("refused", { e: error.message }));
      closePanel(); loadAll();
    });
    body.append(f);
  });
}
function dailyForm(d) {
  const quick = t("daily_quick");
  // Cocher plusieurs articles achetés ensemble : ils forment le libellé (ex. « Lait, Café »), pour un prix total.
  const chips = checkChips(quick, () => { f.label.value = checkedOf(chips).join(", "); });
  const f = el("form", { class: "card form" }, el("h3", {}, d ? t("edit") : t("daily_add")),
    d ? null : el("p", { class: "muted small" }, t("daily_tick_hint")), d ? null : chips,
    el("div", { class: "grid" },
      el("label", {}, t("date"), el("input", { type: "date", name: "bought_on", value: d?.bought_on || todayStr, required: true })),
      el("label", {}, t("daily_item"), el("input", { name: "label", required: true, maxlength: 200, value: d?.label || "", list: "daily-list" })),
      el("label", {}, t("price_idr"), el("input", { type: "number", name: "cost_idr", min: 0, step: 500, required: true, value: d?.cost_idr ?? "", inputmode: "numeric" })),
      el("label", {}, t("paid_by"), payerSelect(d?.paid_by)),
      el("label", {}, t("daily_note"), el("input", { name: "notes", maxlength: 1000, value: d?.notes || "" }))),
    el("datalist", { id: "daily-list" }, ...quick.map((q) => el("option", { value: q }))));
  const msg = el("p", { class: "msg" });
  f.append(msg, el("div", { class: "row" },
    d ? el("button", { type: "button", class: "danger", onclick: async () => {
      if (!confirm(t("confirm_delete"))) return;
      const { error } = await sb.from("daily_purchases").delete().eq("id", d.id);
      if (error) return (msg.textContent = t("refused", { e: error.message }));
      closePanel(); loadAll();
    } }, t("delete")) : null, el("span", { class: "spacer" }),
    d ? el("button", { type: "button", class: "ghost", onclick: closePanel }, t("close")) : null,
    el("button", { type: "submit", class: "primary" }, t("save"))));
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const row = { bought_on: f.bought_on.value, label: f.label.value.trim(), cost_idr: +f.cost_idr.value, notes: f.notes.value.trim() || null, paid_by: f.paid_by.value || null };
    const { error } = d ? await sb.from("daily_purchases").update(row).eq("id", d.id) : await sb.from("daily_purchases").insert(row);
    msg.classList.toggle("ok", !error);
    msg.textContent = error ? t("refused", { e: error.message }) : t("saved");
    if (error) return;
    if (d) closePanel(); else f.reset(), (f.bought_on.value = todayStr), chips.querySelectorAll("input").forEach((c) => (c.checked = false));
    state.dailyMonth = row.bought_on.slice(0, 7);
    loadAll();
  });
  return f;
}

// =====================================================================
// Statistiques
// =====================================================================
// Années couvertes par les données (du premier séjour à l'année en cours).
function dataYears() {
  const first = state.reservations.filter((r) => !r.is_block).map((r) => +r.start_date.slice(0, 4));
  const y0 = Math.min(now.getFullYear(), ...first);
  return Array.from({ length: now.getFullYear() - y0 + 1 }, (_, i) => y0 + i);
}
// Taux d'occupation depuis le premier séjour jusqu'à aujourd'hui.
function occupancySinceStart() {
  const starts = state.items.filter((it) => it.status !== "Annulée" && !it.block).map((it) => it.start).sort();
  if (!starts.length) return { nights: 0, days: 0, pct: 0, all: 0 };
  const set = new Set(), all = new Set();
  for (const it of state.items) {
    if (it.status === "Annulée" || it.block) continue;
    for (let d = it.start; d < it.end; d = addDays(d, 1)) { all.add(d); if (d <= todayStr) set.add(d); }
  }
  const days = Math.max(1, Math.round((parse(todayStr) - parse(starts[0])) / 864e5) + 1);
  return { nights: set.size, days, pct: set.size / days, all: all.size, from: starts[0] };
}
// Drapeau à partir du code pays à deux lettres (ex. "fr" → 🇫🇷). Vide si le code est inconnu.
const flagOf = (code) => /^[a-z]{2}$/i.test(code || "") ? String.fromCodePoint(...[...code.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : "";
const countryName = (code) => { try { return new Intl.DisplayNames([loc()], { type: "region" }).of(code.toUpperCase()); } catch { return code.toUpperCase(); } };
// Revenus mensuels de toutes les plateformes : année choisie contre l'année précédente, deux couleurs.
function monthlyCompareSection(y) {
  const cur = computeYear(y).rows, prev = computeYear(y - 1).rows;
  const today = new Date();
  const lastM = y === today.getFullYear() ? today.getMonth() : y < today.getFullYear() ? 11 : -1;
  const estOf = (r, i) => (i <= lastM ? r.estEur || 0 : 0);
  const max = Math.max(1, ...cur.map((r, i) => (i <= lastM ? (r.eur || 0) + estOf(r, i) : 0)), ...prev.map((r, i) => (r.eur || 0) + (r.estEur || 0)));
  const small = window.innerWidth < 600, W = small ? 340 : 640, H = small ? 200 : 240, P = small ? 4 : 8, L = small ? 34 : 44, gw = (W - L - P) / 12, bw = gw * 0.36, base = H - 26;
  // Échelle verticale : 4 graduations « rondes » en euros.
  const rough = max / 4, mag = Math.pow(10, Math.floor(Math.log10(rough))), step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((v) => v >= rough);
  const top = Math.ceil(max / step) * step;
  const hOf = (v) => (base - 10) * (v / top);
  const lab = (v) => (v >= 1000 ? (v / 1000).toLocaleString(loc(), { maximumFractionDigits: 1 }) + " k€" : Math.round(v) + " €");
  let grid = "";
  for (let v = 0; v <= top + 1e-6; v += step) {
    const yy = (base - hOf(v)).toFixed(1);
    grid += `<line x1="${L}" x2="${W - P}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-opacity="${v === 0 ? 0.45 : 0.15}"/><text x="${L - 4}" y="${(+yy + 3.5).toFixed(1)}" font-size="${small ? 9 : 10}" text-anchor="end" fill="currentColor" fill-opacity="0.75">${lab(v)}</text>`;
  }
  const mName = (m) => new Date(2026, m, 1).toLocaleDateString(loc(), { month: "short" });
  const mLab = (m) => (small ? new Date(2026, m, 1).toLocaleDateString(loc(), { month: "narrow" }) : mName(m));
  const colCur = "#2e7d6b", colPrev = "#9aa5b1", colEst = "#e08a1e";
  let bars = grid;
  for (let m = 0; m < 12; m++) {
    const x0 = L + m * gw + gw * 0.12;
    const pv = prev[m].eur || 0, cv = m <= lastM ? cur[m].eur || 0 : 0;
    const pe = prev[m].estEur || 0, ce = estOf(cur[m], m);
    bars += `<rect x="${x0.toFixed(1)}" y="${(base - hOf(pv)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(pv).toFixed(1)}" fill="${colPrev}"><title>${y - 1} · ${mName(m)} : ${fmtEUR(pv)}</title></rect>`;
    if (pe) bars += `<rect x="${x0.toFixed(1)}" y="${(base - hOf(pv + pe)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(pe).toFixed(1)}" fill="${colEst}" fill-opacity="0.55" stroke="${colEst}" stroke-dasharray="3 2"><title>${y - 1} · ${mName(m)} : ${t("est_title", { v: fmtEUR(pe) })}</title></rect>`;
    bars += `<rect x="${(x0 + bw + 2).toFixed(1)}" y="${(base - hOf(cv)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(cv).toFixed(1)}" fill="${colCur}"><title>${y} · ${mName(m)} : ${fmtEUR(cv)}</title></rect>`;
    if (ce) bars += `<rect x="${(x0 + bw + 2).toFixed(1)}" y="${(base - hOf(cv + ce)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(ce).toFixed(1)}" fill="${colEst}" fill-opacity="0.55" stroke="${colEst}" stroke-dasharray="3 2"><title>${y} · ${mName(m)} : ${t("est_title", { v: fmtEUR(ce) })}</title></rect>`;
    bars += `<text x="${(x0 + bw + 1).toFixed(1)}" y="${H - 8}" font-size="${small ? 10 : 11}" text-anchor="middle" fill="currentColor">${mLab(m)}</text>`;
  }
  const sumTo = (rows, last) => rows.slice(0, Math.max(last, 0) + 1).reduce((a, r) => a + (r.eur || 0), 0);
  const totCur = sumTo(cur, lastM), totPrev = sumTo(prev, lastM < 0 ? 11 : lastM);
  const pct = totPrev ? Math.round((totCur / totPrev - 1) * 100) : null;
  const box = el("section", { class: "card" }, el("h3", {}, t("monthly_compare_title", { y, p: y - 1 })));
  const chart = el("div", { class: "mc-wrap" });
  chart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${t("monthly_compare_title", { y, p: y - 1 })}">${bars}</svg>`;
  box.append(chart,
    el("div", { class: "mc-legend" }, el("span", { class: "pie-sw", style: `background:${colCur}` }), ` ${y}`,
      el("span", { class: "pie-sw", style: `background:${colPrev}` }), ` ${y - 1}`,
      cur.some((r, i) => estOf(r, i)) || prev.some((r) => r.estEur) ? [el("span", { class: "pie-sw", style: `background:${colEst};opacity:.7` }), " " + t("est_legend")] : null),
    el("p", { class: "muted small" }, t("monthly_compare_note")),
    el("p", {}, t("monthly_compare_totals", { a: fmtEUR(totCur), b: fmtEUR(totPrev), p: y - 1,
      pct: pct == null ? "–" : (pct > 0 ? "+" : "") + pct + " %" })));
  return box;
}

// Camembert des pays des réservants : séjours confirmés, sur l'année choisie ou depuis le début.
function countrySection(year, platform) {
  const counts = {};
  for (const r of state.reservations) {
    if (r.is_block || r.status !== "Confirmée") continue;
    if (platform && r.platform !== platform) continue;
    // Par plateforme : les séjours sans pays connu forment une part « Inconnu ».
    if (!/^[a-z]{2}$/i.test(r.booker_country || "")) { if ((platform || r.platform !== "Direct") && (!year || +r.start_date.slice(0, 4) === year)) counts["?"] = (counts["?"] || 0) + 1; continue; }
    if (year && +r.start_date.slice(0, 4) !== year) continue;
    const c = r.booker_country.toLowerCase();
    counts[c] = (counts[c] || 0) + 1;
  }
  const entries = Object.entries(counts).sort((a, b) => (a[0] === "?") - (b[0] === "?") || b[1] - a[1]);
  const total = entries.reduce((a, e) => a + e[1], 0);
  const curY = new Date().getFullYear();
  const title = platform ? t("country_title_p") : year ? (year === curY ? t("country_title_cur") + ` (${year})` : t("country_title_y", { y: year })) : t("country_title");
  let head = platform ? el("h4", {}, title) : el("h3", {}, title);
  let box;
  if (!platform) {
    // Un seul camembert : case « Depuis le début » (par défaut) ou flèches pour passer d'une année à l'autre.
    const years = state.reservations.filter((r) => !r.is_block && r.start_date).map((r) => +r.start_date.slice(0, 4));
    const minY = Math.min(curY, ...years), maxY = Math.max(curY + 1, ...years);
    const yy = year || state.countryYear || curY;
    const redraw = () => box.replaceWith(countrySection(state.countryAll === false ? yy : null));
    const check = el("input", { type: "checkbox", checked: !year, onchange: (e) => { state.countryAll = e.target.checked; state.countryYear = yy; box.replaceWith(countrySection(e.target.checked ? null : yy)); } });
    const go = (d) => { state.countryYear = yy + d; state.countryAll = false; box.replaceWith(countrySection(yy + d)); };
    head = el("div", {}, el("h3", {}, t("country_heading")),
      el("div", { class: "year-nav" },
        el("label", { class: "inline" }, check, t("country_since_start")),
        el("button", { class: "link", type: "button", disabled: !year || yy <= minY, "aria-label": "◀", onclick: () => go(-1) }, "◀"),
        el("b", { class: "year-label" + (!year ? " dim" : "") }, yy === curY ? t("country_cur_year", { y: yy }) : String(yy)),
        el("button", { class: "link", type: "button", disabled: !year || yy >= maxY, "aria-label": "▶", onclick: () => go(1) }, "▶")));
  }
  box = el("section", { class: platform ? "country-in-card" : "card" }, head);
  if (platform && !entries.some((e) => e[0] !== "?")) return null;
  if (!total) { if (platform) return null; box.append(el("p", { class: "muted" }, t("country_none"))); return box; }
  const colors = ["#2e7d6b", "#d9822b", "#4a6fa5", "#b5485d", "#7c6bb0", "#8a9a2b", "#c25e9a", "#3b8ea5", "#9c6644", "#5f6b7a", "#e0b31b", "#1f5f8b", "#6aa84f", "#a64d79", "#45818e", "#cc4125"];
  const R = 80, C = 90;
  let a0 = -Math.PI / 2;
  // Même couleur pour un pays dans tous les camemberts : rang du pays sur l'ensemble des séjours.
  const rank = {};
  for (const r of state.reservations) if (!r.is_block && r.status === "Confirmée" && /^[a-z]{2}$/i.test(r.booker_country || "")) { const c = r.booker_country.toLowerCase(); rank[c] = (rank[c] || 0) + 1; }
  const order = Object.keys(rank).sort((a, b) => rank[b] - rank[a] || a.localeCompare(b));
  // Palette de 16 couleurs franches, puis teintes espacées d'un « angle d'or » : jamais deux pays avec la même couleur.
  const colorOf = (code) => {
    if (code === "?") return "#c8ccd2";
    const i = Math.max(0, order.indexOf(code));
    if (i < colors.length) return colors[i];
    const k = i - colors.length;
    return `hsl(${Math.round((k * 137.508 + 20) % 360)} ${58 + (k % 3) * 8}% ${38 + (k % 4) * 7}%)`;
  };
  const slices = entries.map(([code, n], i) => {
    const color = colorOf(code, i);
    let shape;
    if (entries.length === 1) shape = `<circle cx="${C}" cy="${C}" r="${R}" fill="${color}"/>`;
    else {
      const a1 = a0 + (n / total) * 2 * Math.PI;
      const x0 = C + R * Math.cos(a0), y0 = C + R * Math.sin(a0), x1 = C + R * Math.cos(a1), y1 = C + R * Math.sin(a1);
      shape = `<path d="M${C} ${C} L${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${color}"/>`;
      a0 = a1;
    }
    return shape;
  });
  const legend = entries.map(([code, n], i) => el("li", {},
    el("span", { class: "pie-sw", style: `background:${colorOf(code, i)}` }), code === "?" ? "❔ " + t("country_unknown") : flagOf(code) + " " + countryName(code),
    el("span", { class: "muted" }, ` · ${n} (${Math.round((n / total) * 100)} %)`)));
  const pie = el("div", { class: "pie-wrap" + (platform ? "" : " pie-big") });
  pie.innerHTML = `<svg class="pie-svg" viewBox="0 0 180 180" role="img" aria-label="${title}">${slices.join("")}</svg>`;
  pie.append(el("ul", { class: "pie-legend" }, ...legend));
  box.append(pie);
  return box;
}

// Section repliable : fermée par défaut, une petite flèche l'ouvre. L'état reste mémorisé pendant la session.
function foldSection(key, title, content) {
  state.foldOpen = state.foldOpen || {};
  return el("details", { class: "fold", open: !!state.foldOpen[key], ontoggle: (e) => { state.foldOpen[key] = e.currentTarget.open; } },
    el("summary", {}, title), content);
}

// Prévision indicative des 3 prochains mois : réservé (plein) + ce qu'on peut encore espérer (pointillé, d'après l'occupation du même mois l'an dernier).
function forecastSection() {
  const now0 = new Date(), cy = now0.getFullYear(), cm = now0.getMonth();
  const rate = state.fallbackRate || 17000;
  // Prix moyen par nuit vendue sur les 12 derniers mois.
  let rev = 0, nts = 0;
  for (let k = 1; k <= 12; k++) {
    const d = new Date(cy, cm - k, 1), yy = d.getFullYear(), mo = d.getMonth();
    const row = computeYear(yy).rows[mo];
    rev += (row.totalIdr || 0) + (row.estIdr || 0);
    nts += occupancy(state.items, yy).months[mo].nights;
  }
  const adr = nts ? rev / nts : 0;
  const box = el("section", { class: "card" }, el("h3", {}, "🔮 " + t("fc_title")));
  if (!adr) { box.append(el("p", { class: "muted" }, t("fc_nodata"))); return box; }
  const stays = state.reservations.filter((r) => r.status !== "Annulée" && !r.is_block);
  const avgOcc = nts / 365;
  const data = [];
  for (let k = 0; k < 12; k++) {
    const d = new Date(cy, cm + k, 1), yy = d.getFullYear(), mo = d.getMonth();
    const days = new Date(yy, mo + 1, 0).getDate();
    const first = iso(d), last = iso(new Date(yy, mo + 1, 1));
    let booked = 0, bookedNights = new Set();
    for (const r of stays) {
      if (r.end_date <= first || r.start_date >= last) continue;
      const s = r.start_date > first ? r.start_date : first, e = r.end_date < last ? r.end_date : last;
      const n = nights(s, e); if (n <= 0) continue;
      for (let x = s; x < e; x = addDays(x, 1)) bookedNights.add(x);
      const f = state.finances.get(r.id), tot = nights(r.start_date, r.end_date);
      booked += n * (r.platform !== "Booking.com" && f?.payout_idr && tot ? +f.payout_idr / tot : adr);
    }
    const ly = occupancy(state.items, yy - 1).months[mo];
    const refPct = ly.nights ? ly.pct : avgOcc;
    const todayIso = iso(now0);
    let freeFuture = 0;
    for (let x = first; x < last; x = addDays(x, 1)) if (x >= todayIso && !bookedNights.has(x)) freeFuture++;
    const extraNights = Math.max(0, Math.min(freeFuture, Math.round(refPct * days) - bookedNights.size));
    const lyRow = computeYear(yy - 1).rows[mo], lyEur = (lyRow.eur || 0) + (lyRow.estEur || 0);
    data.push({ d, booked: booked / rate, extra: extraNights * adr / rate, nightsB: bookedNights.size, extraNights, days, refPct, lyEur });
  }
  const max = Math.max(1, ...data.map((x) => x.booked + x.extra));
  const small = window.innerWidth < 600, W = small ? 340 : 640, H = small ? 200 : 240, P = small ? 4 : 8, L = small ? 34 : 44, gw = (W - L - P) / 12, bw = gw * 0.62, base = H - 26;
  const rough = max / 4, mag = Math.pow(10, Math.floor(Math.log10(rough))), step = [1, 2, 2.5, 5, 10].map((q) => q * mag).find((v) => v >= rough);
  const top = Math.ceil(max / step) * step;
  const hOf = (v) => (base - 10) * (v / top);
  const lab = (v) => (v >= 1000 ? (v / 1000).toLocaleString(loc(), { maximumFractionDigits: 1 }) + " k€" : Math.round(v) + " €");
  let bars = "";
  for (let v = 0; v <= top + 1e-6; v += step) {
    const yy = (base - hOf(v)).toFixed(1);
    bars += `<line x1="${L}" x2="${W - P}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-opacity="${v === 0 ? 0.45 : 0.15}"/><text x="${L - 4}" y="${(+yy + 3.5).toFixed(1)}" font-size="${small ? 9 : 10}" text-anchor="end" fill="currentColor" fill-opacity="0.7">${lab(v)}</text>`;
  }
  data.forEach((x, i) => {
    const x0 = L + i * gw + (gw - bw) / 2, mn = x.d.toLocaleDateString(loc(), { month: small ? "narrow" : "short" });
    const tip = `${x.d.toLocaleDateString(loc(), { month: "long", year: "numeric" })} : ${fmtEUR(x.booked)} → ${fmtEUR(x.booked + x.extra)}`;
    bars += `<rect x="${x0.toFixed(1)}" y="${(base - hOf(x.booked)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(x.booked).toFixed(1)}" fill="#2e7d6b"><title>${tip}</title></rect>`;
    if (x.extra) bars += `<rect x="${x0.toFixed(1)}" y="${(base - hOf(x.booked + x.extra)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(x.extra).toFixed(1)}" fill="#4f7fd9" fill-opacity="0.45" stroke="#4f7fd9" stroke-dasharray="3 2"><title>${tip}</title></rect>`;
    bars += `<text x="${(x0 + bw / 2).toFixed(1)}" y="${H - 8}" font-size="${small ? 10 : 11}" text-anchor="middle" fill="currentColor">${mn}</text>`;
    if (x.lyEur > 0 && x.booked > x.lyEur) { const yl = (base - hOf(x.lyEur)).toFixed(1); bars += `<line x1="${(x0 - 3).toFixed(1)}" x2="${(x0 + bw + 3).toFixed(1)}" y1="${yl}" y2="${yl}" stroke="#f2b705" stroke-width="2.5" stroke-dasharray="4 2"><title>${t("fc_ly_tip", { v: fmtEUR(x.lyEur) })}</title></line>`; }
  });
  const anyLy = data.some((x) => x.lyEur > 0 && x.booked > x.lyEur);
  const chart = el("div", { class: "mc-wrap" }); chart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${t("fc_title")}">${bars}</svg>`;
  const totB = data.reduce((q, x) => q + x.booked, 0), totH = data.reduce((q, x) => q + x.booked + x.extra, 0);
  box.append(chart,
    el("div", { class: "mc-legend" }, el("span", { class: "pie-sw", style: "background:#2e7d6b" }), " " + t("fc_booked"),
      el("span", { class: "pie-sw", style: "background:#4f7fd9;opacity:.6" }), " " + t("fc_hope"),
      ...(anyLy ? [el("span", { class: "pie-sw", style: "background:#f2b705;height:3px;align-self:center" }), " " + t("fc_ly")] : [])),
    el("p", {}, t("fc_total", { lo: fmtEUR(totB), hi: fmtEUR(totH) })),
    el("p", { class: "muted small" }, t("fc_note", { adr: fmtEUR(adr / rate) })));
  return box;
}
// Revenus mensuels sur 12 mois glissants (le mois actuel en dernier), comparés aux mêmes mois un an avant ;
// la flèche de droite fait défiler vers la prévision des 12 prochains mois (même tableau).
function rollingSection() {
  const now0 = new Date(), cy = now0.getFullYear(), cm = now0.getMonth();
  const fin = isFinance();
  state.rollView = fin ? state.rollView || 0 : 0;
  const box = el("section", { class: "card" });
  const go = (v) => { state.rollView = v; box.replaceWith(rollingSection()); };
  const head = (title) => el("div", { class: "roll-head" },
    el("button", { class: "ghost small", type: "button", disabled: !fin || state.rollView === 0, "aria-label": "‹", onclick: () => go(0) }, "‹"),
    el("h3", {}, title),
    el("button", { class: "ghost small", type: "button", disabled: !fin || state.rollView === 1, "aria-label": "›", onclick: () => go(1) }, "›"));
  if (state.rollView === 1) {
    const fc = forecastSection();
    fc.querySelector("h3")?.remove();
    box.append(head("🔮 " + t("roll_title_fc")), ...fc.childNodes);
    return box;
  }
  const data = [];
  for (let k = 11; k >= 0; k--) {
    const d = new Date(cy, cm - k, 1), yy = d.getFullYear(), mo = d.getMonth();
    data.push({ d, cur: computeYear(yy).rows[mo], prev: computeYear(yy - 1).rows[mo] });
  }
  const y0 = data[0].d.getFullYear(), y1 = data[data.length - 1].d.getFullYear();
  const lblCur = y0 === y1 ? `${y1}` : `${y0}/${y1}`, lblPrev = y0 === y1 ? `${y1 - 1}` : `${y0 - 1}/${y1 - 1}`;
  const max = Math.max(1, ...data.map((x) => (x.cur.eur || 0) + (x.cur.estEur || 0)), ...data.map((x) => (x.prev.eur || 0) + (x.prev.estEur || 0)));
  const small = window.innerWidth < 600, W = small ? 340 : 640, H = small ? 200 : 240, P = small ? 4 : 8, L = small ? 34 : 44, gw = (W - L - P) / 12, bw = gw * 0.36, base = H - 26;
  const rough = max / 4, mag = Math.pow(10, Math.floor(Math.log10(rough))), step = [1, 2, 2.5, 5, 10].map((q) => q * mag).find((v) => v >= rough);
  const top = Math.ceil(max / step) * step;
  const hOf = (v) => (base - 10) * (v / top);
  const lab = (v) => (v >= 1000 ? (v / 1000).toLocaleString(loc(), { maximumFractionDigits: 1 }) + " k€" : Math.round(v) + " €");
  const colCur = "#2e7d6b", colPrev = "#9aa5b1", colEst = "#e08a1e";
  let bars = "";
  for (let v = 0; v <= top + 1e-6; v += step) {
    const yy = (base - hOf(v)).toFixed(1);
    bars += `<line x1="${L}" x2="${W - P}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-opacity="${v === 0 ? 0.45 : 0.15}"/><text x="${L - 4}" y="${(+yy + 3.5).toFixed(1)}" font-size="${small ? 9 : 10}" text-anchor="end" fill="currentColor" fill-opacity="0.75">${lab(v)}</text>`;
  }
  data.forEach((x, i) => {
    const x0 = L + i * gw + gw * 0.12, yy = x.d.getFullYear();
    const mn = x.d.toLocaleDateString(loc(), { month: small ? "narrow" : "short" }), full = x.d.toLocaleDateString(loc(), { month: "long" });
    const pv = x.prev.eur || 0, cv = x.cur.eur || 0, pe = x.prev.estEur || 0, ce = x.cur.estEur || 0;
    bars += `<rect x="${x0.toFixed(1)}" y="${(base - hOf(pv)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(pv).toFixed(1)}" fill="${colPrev}"><title>${full} ${yy - 1} : ${fmtEUR(pv)}</title></rect>`;
    if (pe) bars += `<rect x="${x0.toFixed(1)}" y="${(base - hOf(pv + pe)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(pe).toFixed(1)}" fill="${colEst}" fill-opacity="0.55" stroke="${colEst}" stroke-dasharray="3 2"><title>${full} ${yy - 1} : ${t("est_title", { v: fmtEUR(pe) })}</title></rect>`;
    bars += `<rect x="${(x0 + bw + 2).toFixed(1)}" y="${(base - hOf(cv)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(cv).toFixed(1)}" fill="${colCur}"><title>${full} ${yy} : ${fmtEUR(cv)}</title></rect>`;
    if (ce) bars += `<rect x="${(x0 + bw + 2).toFixed(1)}" y="${(base - hOf(cv + ce)).toFixed(1)}" width="${bw.toFixed(1)}" height="${hOf(ce).toFixed(1)}" fill="${colEst}" fill-opacity="0.55" stroke="${colEst}" stroke-dasharray="3 2"><title>${full} ${yy} : ${t("est_title", { v: fmtEUR(ce) })}</title></rect>`;
    bars += `<text x="${(x0 + bw + 1).toFixed(1)}" y="${H - 8}" font-size="${small ? 10 : 11}" text-anchor="middle" fill="currentColor">${mn}</text>`;
  });
  const totCur = data.reduce((q, x) => q + (x.cur.eur || 0), 0), totPrev = data.reduce((q, x) => q + (x.prev.eur || 0), 0);
  const pct = totPrev ? Math.round((totCur / totPrev - 1) * 100) : null;
  const chart = el("div", { class: "mc-wrap" });
  chart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${t("roll_title")}">${bars}</svg>`;
  box.append(head(t("roll_title")), chart,
    el("div", { class: "mc-legend" }, el("span", { class: "pie-sw", style: `background:${colCur}` }), " " + lblCur,
      el("span", { class: "pie-sw", style: `background:${colPrev}` }), " " + lblPrev,
      data.some((x) => x.cur.estEur || x.prev.estEur) ? [el("span", { class: "pie-sw", style: `background:${colEst};opacity:.7` }), " " + t("est_legend")] : null),
    el("p", {}, t("roll_totals", { a: fmtEUR(totCur), b: fmtEUR(totPrev), pct: pct == null ? "–" : (pct > 0 ? "+" : "") + pct + " %" })),
    fin ? el("p", { class: "muted small" }, t("roll_hint")) : null);
  return box;
}
function viewStats() {
  const y = state.year, all = !!state.statsAll;
  const wrap = el("section", { class: "tab" });
  const years = dataYears();
  wrap.append(el("div", { class: "toolbar" },
    all ? null : el("button", { onclick: () => { state.year--; renderAll(); } }, "‹"),
    el("h2", { style: all ? "text-transform:none" : null }, all ? t("stats_all_title") : t("stats_title", { y })),
    all ? null : el("button", { onclick: () => { state.year++; renderAll(); } }, "›"),
    el("span", { class: "spacer" }),
    el("div", { class: "seg" },
      el("button", { class: all ? "" : "on", onclick: () => { state.statsAll = false; renderAll(); } }, t("stats_by_year")),
      el("button", { class: all ? "on" : "", onclick: () => { state.statsAll = true; renderAll(); } }, t("stats_since_start")))));
  // Statistiques par plateforme, sur une année ou cumulées sur toutes les années.
  const st = Object.fromEntries(PLATFORMS.map((p) => [p, { stays: 0, nights: 0, revenue: 0, nightsWithRevenue: 0, ratings: [] }]));
  const rows = [];
  for (const yy of all ? years : [y]) {
    const one = platformStats(state.reservations, state.finances, yy);
    for (const p of PLATFORMS) for (const k of ["stays", "nights", "revenue", "nightsWithRevenue"]) st[p][k] += one[p][k];
    for (const p of PLATFORMS) st[p].ratings.push(...one[p].ratings);
    rows.push(...computeYear(yy).rows);
  }
  const totalRev = rows.reduce((a, r) => a + r.totalIdr, 0);
  // Revenus Booking estimés (factures mensuelles pas encore reçues) : affichés à part, en rouge, jamais ajoutés au total réel.
  const estTotIdr = rows.reduce((a, r) => a + (r.estIdr || 0), 0), estTotEur = rows.reduce((a, r) => a + (r.estEur || 0), 0);
  const allRatings = Object.values(st).flatMap((s) => s.ratings);
  const occ = all ? null : occupancy(state.items, y);
  const oa = all ? occupancySinceStart() : null;
  wrap.append(el("div", { class: "kpis" },
    all ? kpi(t("occupancy"), fmtPct(oa.pct), oa.from ? t("since_date", { d: fmtDate(oa.from, { day: "numeric", month: "short", year: "numeric" }) }) : "")
      : kpi(t("occupancy"), fmtPct(occ.year.pct), `${occ.year.nights} ${t("nights")}`),
    kpi(t("stays"), Object.values(st).reduce((a, s) => a + s.stays, 0), ""),
    kpi(t("nights_total"), all ? oa.all : occ.year.nights, all ? t("nights_hint_all") : t("nights_hint")),
    kpi(t("total_both"), fmtIDR(totalRev), el("span", {}, fmtEUR(rows.reduce((a, r) => a + r.eur, 0)),
      estTotIdr ? el("div", { class: "est-red" }, t("est_total", { idr: fmtIDR(estTotIdr), eur: fmtEUR(estTotEur) })) : null)),
    kpi(t("avg_rating"), allRatings.length ? stars(allRatings.reduce((a, b) => a + b, 0) / allRatings.length) : "–", allRatings.length ? `${allRatings.length}` : "")));
  // Booking.com : pas de montant par séjour, seulement les factures mensuelles.
  // Estimation = revenu net des factures / nuits Booking des mêmes mois.
  const ys = (all ? years : [y]).map(String);
  const invM = new Set(state.invoices.filter((x) => ys.includes(x.month.slice(0, 4))).map((x) => x.month.slice(0, 7)));
  const bkNights = state.reservations.filter((r) => r.platform === "Booking.com" && r.status !== "Annulée" && !r.is_block && invM.has(r.start_date.slice(0, 7)))
    .reduce((a, r) => a + nights(r.start_date, r.end_date), 0);
  const bkRev = state.invoices.filter((x) => invM.has(x.month.slice(0, 7))).reduce((a, x) => a + (+x.sales_idr || 0) - (+x.fees_idr || 0), 0);
  const bkEst = bkNights && bkRev ? bkRev / bkNights : 0;
  const tb = el("tbody");
  // Classement dynamique : part de revenu décroissante (puis nombre de séjours), pour l'année ou la période affichée.
  const revOf = Object.fromEntries(PLATFORMS.map((p) => [p, rows.reduce((a, r) => a + r.by[p], 0)]));
  const ordered = [...PLATFORMS].sort((a, b) => revOf[b] - revOf[a] || st[b].stays - st[a].stays || PLATFORMS.indexOf(a) - PLATFORMS.indexOf(b));
  for (const p of ordered) {
    const s = st[p];
    const rev = revOf[p];
    // Toutes les plateformes sont affichées, Direct compris, même sans séjour.
    tb.append(el("tr", {}, el("td", {}, platformChip(p, false)), el("td", {}, s.stays), el("td", {}, s.nights),
      el("td", {}, s.stays ? (s.nights / s.stays).toLocaleString(loc(), { maximumFractionDigits: 1 }) + " " + t("nights") : "–"),
      el("td", {}, s.nightsWithRevenue ? fmtIDR(s.revenue / s.nightsWithRevenue)
        : p === "Booking.com" && bkEst ? el("span", { title: t("adr_est_hint") }, "≈ " + fmtIDR(bkEst) + " ", el("span", { class: "muted small" }, t("estimated"))) : "–"),
      el("td", {}, totalRev ? fmtPct(rev / totalRev) : "–"),
      el("td", {}, s.ratings.length ? stars(s.ratings.reduce((a, b) => a + b, 0) / s.ratings.length) : "–")));
  }
  wrap.append(el("h3", {}, t("by_platform")), el("div", { class: "table-wrap" }, el("table", { class: "rev" },
    el("thead", {}, el("tr", {}, ...[t("platform"), t("stays"), t("nights"), t("avg_stay"), t("adr"), t("share"), t("avg_rating")].map((h) => el("th", {}, h)))), tb)));
  // Occupation : par mois (une année) ou par année (depuis le début)
  wrap.append(el("h3", {}, all ? t("occ_by_year") : t("occ_by_month")));
  const bars = el("div", { class: "bars" });
  // Années à venir qui ont déjà des réservations (ex. 2027) : affichées aussi, en « déjà réservé ».
  const lastBooked = Math.max(0, ...state.reservations.filter((r) => !r.is_block && r.status !== "Annulée").map((r) => +r.end_date.slice(0, 4)));
  const occYears = [...years]; for (let q = now.getFullYear() + 1; q <= lastBooked; q++) occYears.push(q);
  const series = all ? occYears.map((yy) => ({ lab: String(yy) + (yy > now.getFullYear() ? "*" : ""), pct: occupancy(state.items, yy).year.pct }))
    : occ.months.map((m, i) => ({ lab: monthName(y, i).slice(0, 3), pct: m.pct }));
  series.forEach((m) => bars.append(el("div", { class: "barcol", title: fmtPct(m.pct) },
    el("div", { class: "barval" }, Math.round(m.pct * 100) + "%"),
    el("div", { class: "barfill", style: `height:${Math.max(2, m.pct * 100)}%` }),
    el("div", { class: "barlab" }, m.lab))));
  wrap.append(bars);
  if (all && occYears.length > years.length) wrap.append(el("p", { class: "muted small" }, "* " + t("occ_future_note")));
  if (all) {
    // Récapitulatif par année
    const tby = el("tbody");
    for (const yy of occYears) {
      const r = computeYear(yy).rows, o = occupancy(state.items, yy).year;
      const ps = platformStats(state.reservations, state.finances, yy);
      tby.append(el("tr", {}, el("td", {}, String(yy)), el("td", {}, PLATFORMS.reduce((a, p) => a + ps[p].stays, 0)),
        el("td", {}, o.nights), el("td", {}, fmtPct(o.pct)), el("td", {}, fmtIDR(r.reduce((a, x) => a + x.totalIdr, 0))),
        el("td", {}, fmtIDR(r.reduce((a, x) => a + x.netIdr, 0))), el("td", {}, el("b", {}, fmtEUR(r.reduce((a, x) => a + x.netEur, 0))))));
    }
    wrap.append(el("h3", {}, t("by_year")), el("div", { class: "table-wrap" }, el("table", { class: "rev" },
      el("thead", {}, el("tr", {}, ...[t("year"), t("stays"), t("nights"), t("occupancy"), t("total_idr"), t("net_after"), t("net_after_eur")].map((h) => el("th", {}, h)))), tby)));
  }
  // Statistiques envoyées par les plateformes (e-mails de performance), sur une période au choix.
  wrap.append(rollingSection());
  wrap.append(countrySection(state.countryAll === false ? (state.countryYear || new Date().getFullYear()) : null));
  wrap.append(foldSection("plat", t("platform_reports"), platformReportsSection()));
  wrap.append(foldSection("gmb", t("gmb_title"), gmbSection(all ? null : y)));
  return wrap;
}

// ---------- Statistiques des plateformes : période réglable ----------
// Les rapports arrivent par semaine (Trip.com), par mois (Booking) ou par 30 jours (Agoda).
// On cumule ceux qui se terminent dans la période choisie, et on compare à la période d'avant, de même durée.
const REP_PRESETS = [["4w", 28], ["3m", 91], ["6m", 182], ["12m", 365], ["all", 0], ["custom", -1]];
function repRange() {
  if (!state.repRange) state.repRange = { k: "3m", from: addDays(todayStr, -91), to: todayStr };
  const r = state.repRange;
  if (r.k === "all") {
    const starts = (state.platformReports || []).map((x) => x.period_start).sort();
    return { from: starts[0] || todayStr, to: todayStr, prevFrom: null, prevTo: null };
  }
  const days = nights(r.from, r.to) + 1;
  return { from: r.from, to: r.to, prevFrom: addDays(r.from, -days), prevTo: addDays(r.from, -1) };
}
const isRank = (m) => m.unit === "rang";
const isAvgMetric = (m) => m.unit === "%" || m.unit === "rang" || /moyen|average|rata/i.test(m.metric);
function aggMetric(rows, metric, all) {
  if (!rows.length) return null;
  if (/prix moyen|average price|harga rata/i.test(metric)) {
    // Prix moyen = chiffre d'affaires ÷ nuits sur la période, quand les deux sont connus.
    const keys = new Set(rows.map((r) => r.period_start + r.period_end));
    const same = (re) => all.filter((r) => re.test(r.metric) && keys.has(r.period_start + r.period_end)).reduce((a, r) => a + (+r.value || 0), 0);
    const n = same(/^nuits r|nights booked|malam/i);
    if (n) return same(/chiffre|revenue|pendapatan/i) / n;
  }
  const vals = rows.filter((r) => r.value != null).map((r) => +r.value);
  if (!vals.length) return null;
  const sum = vals.reduce((a, b) => a + b, 0);
  return isAvgMetric(rows[0]) ? sum / vals.length : sum;
}
// Estimation de la prochaine réception d'un rapport, d'après le rythme des rapports déjà reçus (semaine, mois ou 30 jours).
function nextReportDate(mine) {
  const len = (x) => nights(x.period_start, x.period_end) + 1;
  const regular = mine.filter((x) => len(x) <= 8 || (len(x) >= 25 && len(x) <= 32));
  if (!regular.length) return null;
  const last = regular.reduce((m, x) => (x.period_end > m.period_end ? x : m));
  const L = len(last);
  let lag = last.received_on ? nights(last.period_end, last.received_on) : 1;
  if (lag < 0 || lag > 10) lag = L <= 8 ? 1 : 8; // date de réception peu fiable (import groupé) : valeur habituelle
  let end = last.period_end, d;
  const step = (e) => (L <= 8 ? addDays(e, L) : (L >= 29 && L <= 31 && last.platform === "Agoda") ? addDays(e, 30) : endOfMonth(addDays(e, 1)));
  do { end = step(end); d = addDays(end, lag); } while (d < todayStr);
  return d;
}
const endOfMonth = (s) => { const x = parse(s); return iso(new Date(x.getFullYear(), x.getMonth() + 1, 0)); };
function platformReportsSection() {
  const box = el("div", {});
  const reps = state.platformReports || [];
  const R = repRange(), rr = state.repRange;
  const seg = el("div", { class: "seg rep-seg" }, ...REP_PRESETS.map(([k, d]) => el("button", { class: rr.k === k ? "on" : "",
    onclick: () => { state.repRange = { k, from: d > 0 ? addDays(todayStr, -d) : rr.from, to: d > 0 ? todayStr : rr.to }; renderAll(); } }, t("rep_" + k))));
  box.append(el("div", { class: "toolbar" }, el("span", { class: "spacer" }), seg));
  if (rr.k === "custom") {
    const upd = (k) => (e) => { const n = { ...state.repRange, [k]: e.target.value }; if (n.from && n.to && n.from <= n.to) { state.repRange = n; renderAll(); } };
    box.append(el("div", { class: "row rep-dates" },
      el("label", {}, t("rep_from"), el("input", { type: "date", value: rr.from, max: rr.to, onchange: upd("from") })),
      el("label", {}, t("rep_to"), el("input", { type: "date", value: rr.to, min: rr.from, onchange: upd("to") }))));
  }
  const D = (d, y) => fmtDate(d, y ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" });
  box.append(el("p", { class: "muted small" }, `${D(R.from, 1)} → ${D(R.to, 1)}` + (R.prevFrom ? " · " + t("rep_vs", { a: D(R.prevFrom), b: D(R.prevTo, 1) }) : "")));
  if (!reps.length) { box.append(el("p", { class: "muted small" }, t("stats_note"))); return box; }
  // Un rapport qui couvre une période plus longue que la fenêtre choisie (ex. 365 jours en vue 4 semaines) n'est pas compté.
  const inR = (x, a, b) => !!a && x.period_end >= a && x.period_end <= b && nights(x.period_start, x.period_end) <= nights(a, b) + 7;
  for (const p of PLATFORMS) {
    const mine = reps.filter((r) => r.platform === p);
    if (!mine.length) continue;
    const cur = mine.filter((x) => inR(x, R.from, R.to)), prev = mine.filter((x) => inR(x, R.prevFrom, R.prevTo));
    // Carte repliable : on garde en mémoire l'état ouvert/fermé de chaque plateforme.
    const card = el("details", { class: "card rep-card", open: (state.repOpen || {})[p] !== false,
      ontoggle: (e) => { state.repOpen = { ...(state.repOpen || {}), [p]: e.currentTarget.open }; } });
    // Période réellement couverte par les rapports comptés (du premier jour du plus ancien au dernier jour du plus récent).
    const cover = (rows) => rows.length ? `${D(rows.map((x) => x.period_start).sort()[0], 1)} → ${D(rows.map((x) => x.period_end).sort().pop(), 1)}` : "";
    card.append(el("summary", { class: "toolbar rep-summary" }, platformChip(p, false),
      el("span", { class: "muted small" }, t("rep_count", { n: new Set(cur.map((x) => x.period_start + x.period_end)).size }) + (cur.length ? " · " + cover(cur) : ""))));
    const nx = nextReportDate(mine);
    if (nx) card.append(el("div", { class: "rep-next" }, "📅 " + t("rep_next", { d: fmtDate(nx, { day: "numeric", month: "long", year: "numeric" }) })));
    if (!cur.length) {
      card.append(el("p", { class: "muted small" }, t("rep_none", { d: D(mine.map((x) => x.period_end).sort().pop(), 1) })));
      const pc = countrySection(null, p); if (pc) card.append(pc);
      box.append(card); continue;
    }
    const tb = el("tbody");
    for (const m of [...new Set(mine.map((r) => r.metric))]) {
      const cm = cur.filter((r) => r.metric === m);
      if (!cm.length) continue;
      const u = cm[0];
      const v = aggMetric(cm, m, cur), pv = aggMetric(prev.filter((r) => r.metric === m), m, prev);
      const fmtV = (x) => x == null ? "–" : u.unit === "IDR" ? fmtIDR(x)
        : x.toLocaleString(loc(), { maximumFractionDigits: isAvgMetric(u) ? 1 : 0 }) + (u.unit ? " " + u.unit : "");
      let trend = "", cls = "muted";
      if (v != null && pv != null) {
        if (v === pv) trend = "=";
        else { trend = v > pv ? "▲" : "▼"; cls = (isRank(u) ? v < pv : v > pv) ? "up" : "down"; } // un rang plus petit est meilleur
      }
      tb.append(el("tr", {}, el("td", { class: "wrap" }, m, " ", el("span", { class: "muted small" }, isAvgMetric(u) ? t("rep_avg") : t("rep_sum"))),
        el("td", {}, el("b", {}, fmtV(v)), " ", el("span", { class: cls }, trend)), el("td", {}, fmtV(pv))));
    }
    card.append(el("div", { class: "table-wrap" }, el("table", { class: "rev" },
      el("thead", {}, el("tr", {}, el("th", {}, t("metric")),
        el("th", {}, t("rep_period"), el("div", { class: "muted small" }, cover(cur))),
        el("th", {}, t("rep_prev"), el("div", { class: "muted small" }, cover(prev) || "–")))), tb)));
    const pc = countrySection(null, p); if (pc) card.append(pc);
    box.append(card);
  }
  return box;
}

// ---------- Google Maps (fiche d'établissement) ----------
const GMB = ["profile_views", "searches", "directions", "website_clicks", "calls", "chat_clicks", "interactions"];
function gmbSection(y) {
  const box = el("div", { class: "card" });
  box.append(el("div", { class: "toolbar" }, el("span", { class: "spacer" }),
    el("a", { class: "chip", href: "https://www.google.com/maps/search/?api=1&query=Le+Nid+du+Clair+de+Lune+Wanagiri+Bali", target: "_blank", rel: "noopener noreferrer" }, t("gmb_open") + " ↗"),
    isAdmin() ? el("button", { class: "ghost", onclick: () => openGmb(null) }, t("gmb_add")) : null));
  const rows = state.gmb.filter((g) => y == null || g.month.startsWith(String(y))).sort((a, b) => a.month.localeCompare(b.month));
  const per = y == null ? t("stats_since_start") : String(y);
  const revs = state.gmbReviews;
  const avg = revs.filter((r) => r.rating != null);
  const sum = (k) => rows.reduce((a, r) => a + (+r[k] || 0), 0);
  box.append(el("div", { class: "kpis" },
    kpi(t("gmb_rating"), avg.length ? stars(avg.reduce((a, r) => a + +r.rating, 0) / avg.length) : "–", `${revs.length} ${t("gmb_reviews_n")}`),
    kpi(t("gmb_profile_views"), sum("profile_views"), per),
    kpi(t("gmb_website_clicks"), sum("website_clicks"), per),
    kpi(t("gmb_calls"), sum("calls"), per)));
  if (!rows.length) box.append(el("p", { class: "muted small" }, t("gmb_empty")));
  else box.append(el("div", { class: "table-wrap" }, el("table", { class: "rev" + (isAdmin() ? " clickable" : "") },
    el("thead", {}, el("tr", {}, el("th", {}, t("month")), ...GMB.map((k) => el("th", {}, t("gmb_" + k))))),
    el("tbody", {}, ...rows.map((r) => el("tr", { onclick: isAdmin() ? () => openGmb(r) : null },
      el("td", {}, parse(r.month).toLocaleDateString(loc(), { month: "short", year: y == null ? "numeric" : undefined })), ...GMB.map((k) => el("td", {}, r[k] ?? "–"))))),
    el("tfoot", {}, el("tr", {}, el("td", {}, t("total")), ...GMB.map((k) => el("td", {}, sum(k))))))));
  if (revs.length) {
    box.append(el("h4", {}, t("gmb_reviews")));
    for (const r of revs.slice(0, 10)) box.append(el("div", { class: "bubble" },
      el("div", { class: "muted small" }, [r.author, r.review_date ? fmtDate(r.review_date, { day: "numeric", month: "short", year: "numeric" }) : "", stars(r.rating)].filter(Boolean).join(" · ")),
      r.body ? el("div", {}, r.body) : null));
  }
  box.append(el("p", { class: "muted small" }, t("gmb_note")));
  return box;
}
function openGmb(g) {
  openPanel(() => {
    const body = $("#panel-body"); body.replaceChildren();
    const f = el("form", { class: "form" }, el("h3", {}, t("gmb_title")), el("div", { class: "grid" },
      el("label", {}, t("month"), el("input", { type: "month", name: "month", required: true, value: g ? g.month.slice(0, 7) : todayStr.slice(0, 7), readonly: !!g })),
      ...GMB.map((k) => el("label", {}, t("gmb_" + k), el("input", { type: "number", min: 0, step: 1, name: k, value: g?.[k] ?? "" })))));
    const msg = el("p", { class: "msg" });
    f.append(msg, el("div", { class: "row" }, el("span", { class: "spacer" }),
      el("button", { type: "button", class: "ghost", onclick: closePanel }, t("close")),
      el("button", { type: "submit", class: "primary" }, t("save"))));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const row = { month: f.month.value + "-01", source: "manuel", updated_at: new Date().toISOString() };
      for (const k of GMB) row[k] = f[k].value === "" ? null : +f[k].value;
      const { error } = await sb.from("gmb_stats").upsert(row);
      if (error) return (msg.textContent = t("refused", { e: error.message }));
      closePanel(); loadAll();
    });
    body.append(f);
  });
}

// =====================================================================
// Équipe
// =====================================================================
function viewTeam() {
  const wrap = el("section", { class: "tab" });
  wrap.append(el("h2", {}, t("team_title")), el("p", { class: "muted small" }, t("team_hint")));
  const tb = el("tbody");
  const rows = [];      // comptes : { p, name, sel }
  const forms = [];     // fiches du personnel
  const tableWrap = el("div", { class: "table-wrap" }, el("table", { class: "rev" },
    el("thead", {}, el("tr", {}, ...[t("name"), t("email"), t("role"), t("last_seen")].map((h) => el("th", {}, h)))), tb));
  const staffBox = el("div");
  const msg = el("p", { class: "msg ok" });
  // Un seul bouton pour tout l'onglet : noms, rôles et fiches du personnel.
  const saveAll = async () => {
    msg.classList.add("ok"); msg.textContent = "…";
    const errs = [];
    for (const r of rows) {
      const patch = { full_name: r.name.value.trim() || null };
      if (r.p.id !== state.profile.id) patch.role = r.sel.value;
      if (patch.full_name === (r.p.full_name || null) && (patch.role ?? r.p.role) === r.p.role) continue;
      const { error } = await sb.from("profiles").update(patch).eq("id", r.p.id);
      if (error) errs.push(error.message); else Object.assign(r.p, patch);
    }
    for (const f of forms) {
      const { error } = await sb.from("staff").update({ name: f.name.value.trim() || "?", phone: f.phone.value.replace(/\D/g, "").replace(/^0/, "62") || null,
        email: f.email.value.trim() || null, profile_id: f.profile_id.value || null, active: f.active.checked }).eq("id", +f.dataset.id);
      if (error) errs.push(error.message);
    }
    if (errs.length) { msg.classList.remove("ok"); msg.textContent = t("refused", { e: errs.join(" / ") }); return; }
    msg.textContent = "✓ " + t("saved");
    setTimeout(loadAll, 400);
  };
  const saveBtn = el("button", { class: "primary", onclick: saveAll }, t("save_all"));
  const seenCells = {};
  sb.from("profiles").select("*").order("created_at").then(({ data }) => {
    state.profiles = data ?? [];
    for (const p of state.profiles) {
      const name = el("input", { value: p.full_name || "", placeholder: t("name"), maxlength: 60 });
      const sel = el("select", { disabled: p.id === state.profile.id },
        ...["admin", "associe", "gestionnaire", "menage", "en_attente"].map((r) => el("option", { value: r, selected: r === p.role }, t("r_" + r))));
      name.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); saveAll(); } });
      rows.push({ p, name, sel });
      const seen = el("td", {}, "…");
      seenCells[p.id] = seen;
      tb.append(el("tr", {}, el("td", {}, name), el("td", {}, p.email || ""), el("td", {}, sel), seen));
    }
    // Dernière connexion : fonction réservée à l'admin (lit auth.users côté serveur).
    sb.rpc("team_last_seen").then(({ data: seen, error }) => {
      const at = Object.fromEntries((Array.isArray(seen) ? seen : []).map((r) => [r.id, r.last_sign_in_at]));
      for (const [id, cell] of Object.entries(seenCells)) {
        cell.textContent = error ? "–" : at[id] ? new Date(at[id]).toLocaleString(loc(), { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : t("never_seen");
      }
    });
    staffBox.replaceChildren();
    for (const st of state.staff) { const f = staffForm(st); forms.push(f); staffBox.append(f); }
  });
  wrap.append(tableWrap, el("h3", {}, t("housekeepers")), el("p", { class: "muted small" }, t("autolink_hint")), staffBox,
    el("div", { class: "row save-bar" }, el("button", { class: "ghost", onclick: async () => {
      await saveAll(); await sb.from("staff").insert({ name: "?" }); loadAll();
    } }, t("add_staff")), el("span", { class: "spacer" }), msg, saveBtn));
  return wrap;
}
function staffForm(s) {
  const acc = el("select", { name: "profile_id" }, el("option", { value: "" }, t("no_account")),
    ...state.profiles.map((p) => el("option", { value: p.id, selected: p.id === s.profile_id }, p.full_name || p.email)));
  const email = el("input", { type: "email", name: "email", value: s.email || "" });
  // Même e-mail qu'un compte de connexion : le compte est choisi tout seul.
  email.addEventListener("input", () => {
    const p = state.profiles.find((x) => x.email && x.email.toLowerCase() === email.value.trim().toLowerCase());
    if (p) acc.value = p.id;
  });
  const f = el("form", { class: "card form", "data-id": s.id }, el("div", { class: "grid" },
    el("label", {}, t("name"), el("input", { name: "name", value: s.name, required: true, maxlength: 60 })),
    el("label", {}, t("phone"), el("input", { name: "phone", value: s.phone || "", inputmode: "numeric", maxlength: 20 })),
    el("label", {}, t("email"), email),
    el("label", {}, t("account"), acc),
    el("label", { class: "inline" }, el("input", { type: "checkbox", name: "active", checked: s.active }), t("active"))));
  f.addEventListener("submit", (e) => e.preventDefault());
  return f;
}

boot();

// Téléphone/tablette ouvert dans le navigateur : au premier toucher, passe en plein écran (sans barre d'adresse).
// Dans l'appli installée (écran d'accueil), le mode plein écran est déjà actif ; iPhone ne permet pas cette API.
(function autoFullscreen() {
  try {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches || navigator.standalone;
    if (standalone || !window.matchMedia("(pointer: coarse)").matches) return;
    const root = document.documentElement; if (!root.requestFullscreen || document.fullscreenElement) return;
    const go = () => { document.removeEventListener("click", go, true); root.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); };
    document.addEventListener("click", go, true);
  } catch (e) {}
})();
