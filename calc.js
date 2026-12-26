// Calculs purs (sans affichage) : testables séparément.

export const PLATFORMS = ["Airbnb", "Booking.com", "Agoda", "Trip.com", "Direct"];

// ---------- Dates "AAAA-MM-JJ" sans fuseau ----------
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const nights = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
export const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate(); // m : 0-11

// Réservation Booking dont la date de départ n'est qu'estimée.
export const isEstimatedEnd = (r) => r.platform === "Booking.com" && /Départ non précisé/i.test(r.notes || "");

// ---------- Fusion réservations + calendriers iCal ----------
export function buildItems(reservations, events, labels) {
  const items = [];
  const resKeys = new Set();
  const resStarts = new Set();
  for (const r of reservations) {
    items.push({ kind: "res", id: r.id, platform: r.is_block ? "Bloqué" : r.platform, start: r.start_date, end: r.end_date,
      status: r.status, res: r, platforms: [r.is_block ? "Bloqué" : r.platform], block: !!r.is_block });
    if (r.status !== "Annulée") { resKeys.add(`${r.start_date}|${r.end_date}`); resStarts.add(`${r.platform}|${r.start_date}`); }
  }
  // Nuits déjà prises par une réservation : Airbnb renvoie ces dates en « Not available » (écho de notre
  // calendrier), parfois raccourcies à partir d'aujourd'hui, donc sans correspondance exacte.
  const nightsOf = (start, end) => { const out = []; for (let d = new Date(start + "T00:00:00Z"); d.toISOString().slice(0, 10) < end; d.setUTCDate(d.getUTCDate() + 1)) out.push(d.toISOString().slice(0, 10)); return out; };
  const taken = new Set(reservations.filter((r) => r.status !== "Annulée" && !r.is_block).flatMap((r) => nightsOf(r.start_date, r.end_date)));
  const isEcho = (e) => e.platform === "Airbnb" && !/reserved/i.test(e.summary || "") && nightsOf(e.start_date, e.end_date).every((n) => taken.has(n));
  const groups = new Map();
  for (const e of events) {
    if (!e.active || isEcho(e)) continue;
    const key = `${e.start_date}|${e.end_date}`;
    if (resKeys.has(key)) continue;                        // déjà couvert par une réservation
    if (resStarts.has(`${e.platform}|${e.start_date}`)) continue; // même plateforme, même arrivée
    if (!groups.has(key)) groups.set(key, { start: e.start_date, end: e.end_date, evs: [] });
    groups.get(key).evs.push(e);
  }
  for (const g of groups.values()) {
    const plats = [...new Set(g.evs.map((e) => e.platform))];
    const airbnbReserved = g.evs.some((e) => e.platform === "Airbnb" && /reserved/i.test(e.summary || ""));
    const owner = airbnbReserved ? "Airbnb" : plats.length === 1 && plats[0] !== "Airbnb" ? plats[0] : "Plusieurs";
    const label = airbnbReserved ? labels.reservedAirbnb
      : plats.length === 1 && plats[0] === "Airbnb" ? labels.blockedAirbnb
      : labels.occupied(plats.join(", "));
    // Blocage Airbnb sans réservation : dates fermées par l'hôte, pas un séjour.
    const block = !airbnbReserved && plats.length === 1 && plats[0] === "Airbnb";
    items.push({ kind: "ical", id: `ical-${g.start}-${g.end}`, platform: owner, ical_label: label, block,
      start: g.start, end: g.end, status: "Confirmée", platforms: plats, evs: g.evs });
  }
  const live = items.filter((i) => i.status !== "Annulée");
  for (const i of items) i.overlap = false;
  // Un blocage volontaire ne compte pas comme chevauchement.
  for (let a = 0; a < live.length; a++) for (let b = a + 1; b < live.length; b++) {
    const x = live[a], y = live[b];
    if (x.block && x.kind === "res" || y.block && y.kind === "res") continue;
    if (x.start < y.end && y.start < x.end) { x.overlap = true; y.overlap = true; }
  }
  items.sort((a, b) => a.start.localeCompare(b.start));
  return items;
}

// ---------- Occupation : nuits UNIQUES par mois ----------
export function occupancy(items, year) {
  const nightsSet = new Set();
  for (const it of items) {
    if (it.status === "Annulée" || it.block) continue;
    for (let d = it.start; d < it.end; d = addDays(d, 1)) if (d.startsWith(String(year))) nightsSet.add(d);
  }
  const months = [];
  for (let m = 0; m < 12; m++) {
    const prefix = `${year}-${String(m + 1).padStart(2, "0")}`;
    const n = [...nightsSet].filter((d) => d.startsWith(prefix)).length;
    const days = daysInMonth(year, m);
    months.push({ nights: n, days, pct: n / days });
  }
  const yDays = months.reduce((a, x) => a + x.days, 0);
  return { months, year: { nights: nightsSet.size, days: yDays, pct: nightsSet.size / yDays } };
}

// ---------- Revenus, commissions, charges ----------
// finances : Map(reservation_id -> ligne) ; salaries : ajustements [{staff_id, month, amount_idr}]
// reports : rapports "travail terminé" [{staff_id, report_date}] ; daily : achats quotidiens ; expenses : dépenses
export function revenueRows({ year, reservations, finances, invoices, items, settings, salaries, fallbackRate,
  staffIds = [], reports = [], daily = [], expenses = [], bonuses = [], today = null }) {
  const fixed = settings.fixed_salaries || {}; // { staff_id: tarif par intervention IDR }
  const monthlyPay = settings.monthly_salaries || {}; // { staff_id: salaire fixe mensuel IDR }
  const occ = occupancy(items, year);
  const taxPct = +settings.tax_rate_pct || 0;
  const elec = +settings.electricity_idr || 0, net = +settings.internet_idr || 0;
  const t = today ? parse(today) : null;
  // Coûts fixes : comptés jusqu'au mois en cours seulement (pas sur les mois futurs).
  const lastFixed = !t ? 11 : year < t.getFullYear() ? 11 : year > t.getFullYear() ? -1 : t.getMonth();
  // Booking : le revenu n'arrive qu'avec la facture mensuelle (mois des départs). En attendant, on estime
  // toutes les réservations du mois des départs = nuits × net moyen par nuit des mois déjà facturés (affiché à part, jamais compté dans les totaux).
  const bkStays = reservations.filter((r) => r.platform === "Booking.com" && r.status !== "Annulée" && !r.is_block);
  let invNet = 0, invNights = 0;
  for (const inv of invoices) {
    const n = bkStays.filter((r) => r.end_date.startsWith(inv.month.slice(0, 7))).reduce((a, r) => a + nights(r.start_date, r.end_date), 0);
    if (n > 0) { invNet += (+inv.sales_idr || 0) - (+inv.fees_idr || 0); invNights += n; }
  }
  const bkPerNight = invNights ? invNet / invNights : 0;
  const rows = [];
  for (let mo = 0; mo < 12; mo++) {
    const prefix = `${year}-${String(mo + 1).padStart(2, "0")}`;
    const res = reservations.filter((r) => r.status !== "Annulée" && !r.is_block && r.start_date.startsWith(prefix));
    const icalOnly = items.filter((i) => i.kind === "ical" && !i.block && i.start.startsWith(prefix));
    const by = Object.fromEntries(PLATFORMS.map((p) => [p, 0]));
    const comm = Object.fromEntries(PLATFORMS.map((p) => [p, null]));
    const commBase = Object.fromEntries(PLATFORMS.map((p) => [p, 0])); // revenus des séjours dont la commission est connue

    let eur = 0, idrWithRate = 0;
    for (const r of res) {
      const f = finances.get(r.id);
      if (r.platform === "Booking.com" || !f?.payout_idr) continue;
      by[r.platform] += +f.payout_idr;
      if (f.fx_eur_idr) { eur += +f.payout_idr / +f.fx_eur_idr; idrWithRate += +f.payout_idr; }
      if (f.commission_idr != null) { comm[r.platform] = (comm[r.platform] || 0) + +f.commission_idr; commBase[r.platform] += +f.payout_idr; }
    }
    const inv = invoices.find((x) => x.month.startsWith(prefix));
    if (inv) {
      const bk = (+inv.sales_idr || 0) - (+inv.fees_idr || 0);
      by["Booking.com"] += bk;
      comm["Booking.com"] = +inv.fees_idr || 0; commBase["Booking.com"] = bk;
      if (inv.fx_eur_idr) { eur += bk / +inv.fx_eur_idr; idrWithRate += bk; }
    }
    let estIdr = 0, estNights = 0;
    if (!inv && bkPerNight) {
      estNights = bkStays.filter((r) => r.end_date.startsWith(prefix)).reduce((a, r) => a + nights(r.start_date, r.end_date), 0);
      estIdr = estNights * bkPerNight;
    }
    const totalIdr = PLATFORMS.reduce((a, p) => a + by[p], 0);
    const rate = idrWithRate > 0 && eur > 0 ? idrWithRate / eur : fallbackRate;
    if (totalIdr > idrWithRate && rate) eur += (totalIdr - idrWithRate) / rate;
    // Salaire du mois : (nombre de "travail terminé" du mois) × tarif par intervention + ajustement.
    const ids = new Set([...staffIds, ...Object.keys(monthlyPay).filter((k) => +monthlyPay[k]).map(Number), ...salaries.filter((s) => s.month.startsWith(prefix)).map((s) => s.staff_id),
      ...reports.filter((w) => w.report_date.startsWith(prefix)).map((w) => w.staff_id)]);
    let salaryIdr = 0;
    const interventions = {}, salaryBy = {};
    for (const id of ids) {
      // Payé à l'intervention : ménage et "autre". Arrosage et check-in : couverts par le salaire fixe mensuel.
      const n = reports.filter((w) => w.staff_id === id && w.report_date.startsWith(prefix) && ["menage", "autre"].includes(w.kind || "menage")).length;
      interventions[id] = n;
      const adj = salaries.find((s) => s.staff_id === id && s.month.startsWith(prefix));
      // Salaire fixe : seulement à partir du mois de début du suivi (réglage « pay_start »), jusqu'au mois en cours.
      const monthly = mo <= lastFixed && (!settings.pay_start || prefix >= settings.pay_start) ? (+monthlyPay[id] || 0) : 0;
      salaryBy[id] = n * (+fixed[id] || 0) + monthly + (adj ? (+adj.amount_idr || 0) : 0);
      salaryIdr += salaryBy[id];
    }
    const nStays = res.length + icalOnly.length;
    const dailyIdr = daily.filter((d) => d.bought_on?.startsWith(prefix)).reduce((a, d) => a + (+d.cost_idr || 0), 0);
    const isSub = (p) => /^(abonnement|subscription|langganan)$/i.test((p.category || "").trim());
    const paid = expenses.filter((p) => p.status === "Confirmé" && p.bought_on?.startsWith(prefix));
    const expensesIdr = paid.filter((p) => !isSub(p)).reduce((a, p) => a + (+p.cost_idr || 0), 0);
    // Les abonnements (domaine, services) sont des charges, comptées le mois du paiement.
    const subsIdr = paid.filter(isSub).reduce((a, p) => a + (+p.cost_idr || 0), 0);
    const elecIdr = mo <= lastFixed ? elec : 0, internetIdr = mo <= lastFixed ? net : 0;
    const bonusIdr = bonuses.filter((b) => b.given_on?.startsWith(prefix)).reduce((a, b) => a + (+b.amount_idr || 0), 0);
    // Pas d'impôt sur les réservations directes : elles sont déduites de la base de calcul.
    const taxIdr = (totalIdr - (by.Direct || 0)) * taxPct / 100;
    // Charges d'exploitation : salaires, primes, achats quotidiens, charges fixes. Les dépenses (investissements)
    // ne sont pas des charges ; l'impôt estimé est déduit du net, à part.
    const chargesIdr = salaryIdr + bonusIdr + dailyIdr + elecIdr + internetIdr + subsIdr;
    const netIdr = totalIdr - chargesIdr - taxIdr;
    rows.push({ month: mo, stays: nStays, nights: occ.months[mo].nights, occ: occ.months[mo].pct,
      by, comm, commBase, totalIdr, eur, rate, estIdr, estNights, estEur: estIdr && (rate || fallbackRate) ? estIdr / (rate || fallbackRate) : 0, salaryIdr, salaryBy, interventions, bonusIdr, dailyIdr, subsIdr, expensesIdr, elecIdr, internetIdr,
      taxIdr, chargesIdr, netIdr, netEur: rate ? netIdr / rate : 0 });
  }
  return { rows, occupancyYear: occ.year };
}

// Rendement depuis le début de l'année jusqu'au mois en cours (inclus).
export function yieldToDate(rows, investEur, year, today) {
  const t = new Date(today);
  const lastMonth = year < t.getFullYear() ? 11 : year > t.getFullYear() ? -1 : t.getMonth();
  const upto = rows.slice(0, lastMonth + 1);
  const gross = upto.reduce((a, r) => a + r.eur, 0);
  const net = upto.reduce((a, r) => a + r.netEur, 0);
  const n = upto.length;
  return { gross, net, grossPct: investEur ? gross / investEur : 0, netPct: investEur ? net / investEur : 0, months: n,
    // Projection sur 12 mois à partir des mois écoulés.
    grossAnnualPct: investEur && n ? gross / n * 12 / investEur : 0, netAnnualPct: investEur && n ? net / n * 12 / investEur : 0 };
}

// Rendement annuel estimé sur 12 mois glissants (jusqu'au mois en cours) :
// revenus réels (+ Booking pas encore facturé, estimé) moins des charges annualisées.
// Salaires, primes et achats quotidiens : moyenne des mois suivis (depuis « pay_start »), terminés ;
// le mois en cours ne sert que tant qu'aucun mois complet n'existe. Elle se met à jour toute seule.
// allRows : [{ year, rows }] ; subsIdr : abonnements annuels.
export function estimatedYield(allRows, { today, settings, investEur, subsIdr = 0, fallbackRate = 0 }) {
  const cur = today.slice(0, 7);
  const months = allRows.flatMap((a) => a.rows.map((r) => ({ ...r, ym: `${a.year}-${String(r.month + 1).padStart(2, "0")}` })))
    .filter((r) => r.ym <= cur).sort((a, b) => a.ym.localeCompare(b.ym));
  const window12 = months.slice(-12);
  const tracked = months.filter((r) => !settings.pay_start || r.ym >= settings.pay_start);
  const done = tracked.filter((r) => r.ym < cur);
  const ref = (done.length ? done : tracked).slice(-12);
  const staffIdr = ref.length ? ref.reduce((a, r) => a + r.salaryIdr + r.bonusIdr + r.dailyIdr, 0) / ref.length : 0;
  const fixedIdr = (+settings.electricity_idr || 0) + (+settings.internet_idr || 0);
  const taxPct = +settings.tax_rate_pct || 0;
  const chargesIdr = (fixedIdr + staffIdr) * 12 + subsIdr;
  let grossIdr = 0, grossEur = 0, taxIdr = 0, bookingEstIdr = 0;
  for (const r of window12) {
    const rate = r.rate || fallbackRate;
    const total = r.totalIdr + (r.estIdr || 0);
    grossIdr += total; bookingEstIdr += r.estIdr || 0;
    grossEur += r.eur + (rate ? (r.estIdr || 0) / rate : 0);
    taxIdr += (total - (r.by.Direct || 0)) * taxPct / 100;
  }
  const rate = grossEur > 0 ? grossIdr / grossEur : fallbackRate;
  const netIdr = grossIdr - taxIdr - chargesIdr;
  const eur = (v) => (rate ? v / rate : 0);
  return { grossEur, netEur: eur(netIdr), chargesEur: eur(chargesIdr), taxEur: eur(taxIdr), chargesIdr,
    monthlyIdr: fixedIdr + staffIdr, bookingEstIdr, refMonths: ref.map((r) => r.ym),
    grossPct: investEur ? grossEur / investEur : 0, netPct: investEur ? eur(netIdr) / investEur : 0 };
}

// Statistiques par plateforme (réservations détaillées, non annulées).
export function platformStats(reservations, finances, year) {
  const out = {};
  for (const p of PLATFORMS) out[p] = { stays: 0, nights: 0, revenue: 0, nightsWithRevenue: 0, ratings: [] };
  for (const r of reservations) {
    if (r.status === "Annulée" || r.is_block || !r.start_date.startsWith(String(year))) continue;
    const s = out[r.platform]; if (!s) continue;
    const n = nights(r.start_date, r.end_date);
    s.stays++; s.nights += n;
    const f = finances.get(r.id);
    if (f?.payout_idr) { s.revenue += +f.payout_idr; s.nightsWithRevenue += n; }
    if (r.rating != null) s.ratings.push(+r.rating);
  }
  return out;
}
