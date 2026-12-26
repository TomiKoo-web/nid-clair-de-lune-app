// Traductions : français, anglais, bahasa indonesia.
// Utilisation : t("cle") ou t("cle", {n: 3}) pour remplacer {n}.
window.I18N = {
  fr: {
    locale: "fr-FR", lang_name: "Français",
    login: "Se connecter", email: "E-mail", password: "Mot de passe", forgot: "Mot de passe oublié ?",
    set_pw: "Choisis ton mot de passe (12 caractères minimum).", new_pw: "Nouveau mot de passe", save: "Enregistrer",
    bad_login: "Identifiants incorrects.", no_access: "Ce compte n'a pas encore d'accès. Demande à l'administrateur.",
    enter_email_first: "Saisis d'abord ton e-mail.", reset_sent: "Si ce compte existe, un e-mail vient d'être envoyé.",
    logout: "Déconnexion",
    tab_cal: "Calendrier", tab_list: "Séjours", tab_work: "Travail", tab_rev: "Revenus", tab_charges: "Charges",
    tab_purchases: "Achats", tab_stats: "Statistiques", tab_team: "Équipe",
    today: "Aujourd'hui", add_res: "+ Réservation", overlap_legend: "⚠ = dates qui se chevauchent",
    days_short: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    arrivals: "Arrivée(s)", departures: "Départ(s)", in_house: "Sur place", none: "aucun",
    synced: "Calendriers synchronisés le {d}", not_synced: "Calendriers pas encore synchronisés.",
    reserved_airbnb: "Réservé Airbnb", blocked_airbnb: "Bloqué sur Airbnb", occupied: "Occupé ({p})",
    nights: "nuit(s)", adults_s: "ad.", children_s: "enf.", adults: "Adultes", children: "Enfants",
    guests: "Voyageurs", guest: "Voyageur", platform: "Plateforme", arrival: "Arrivée", departure: "Départ",
    ref: "N° de réservation", status: "Statut", notes: "Notes (ménage, arrivée, clés…)",
    st_Reçue: "Reçue", st_Confirmée: "Confirmée", st_Annulée: "Annulée",
    amounts: "Montants (visible par toi et ton associé seulement)", payout: "Versement net (IDR)",
    booked_on: "Date de réservation", fx: "Taux EUR→IDR", payout_eur: "Versement net (EUR)",
    gross: "Prix payé par le voyageur (IDR)", commission: "Commission (IDR)",
    get_rate: "Récupérer le taux du jour de réservation", rate_error: "Impossible de récupérer le taux.",
    delete: "Supprimer", close: "Fermer", confirm_delete: "Supprimer définitivement ?",
    new_res: "Nouvelle réservation", detected: "Séjour détecté par les calendriers",
    blocked_on: "Bloqué sur : {p}. Complète le nom et la plateforme puis enregistre pour en faire une réservation.",
    overlap_warn: "⚠ Ces dates chevauchent un autre séjour : vérifie qu'il n'y a pas de double réservation.",
    est_departure: "départ estimé", end_after_start: "Le départ doit être après l'arrivée.",
    refused: "Enregistrement refusé : {e}",
    cleaning_by: "Ménage par", nobody: "— personne —", notify_wa: "Prévenir sur WhatsApp", notify_mail: "Prévenir par e-mail",
    no_phone: "Ajoute son numéro WhatsApp dans l'onglet Équipe.", no_email: "Ajoute son e-mail dans l'onglet Équipe.",
    messages: "Messages du voyageur", no_messages: "Aucun message récupéré pour l'instant.",
    review: "Commentaire du voyageur", rating: "Note",
    day_title: "{d}", day_empty: "Aucun séjour ce jour-là.", new_here: "+ Réservation à cette date",
    show_past: "Afficher les séjours passés", upcoming: "Séjours", cancelled: "annulée", no_stays: "Aucun séjour.",
    year: "Année", month: "Mois", stays: "Séjours", occupancy: "Occupation",
    total_idr: "Total (IDR)", total_eur: "Total (EUR)", commissions: "Commissions", charges: "Charges",
    net_after: "Net après charges (IDR)", net_after_eur: "Net après charges (EUR)",
    rev_hint: "Versements nets par mois d'arrivée. Booking.com : net de la facture mensuelle (comptée sur les départs).",
    export_xls: "⬇ Exporter pour Excel", booking_invoices: "Factures Booking.com", add_invoice: "+ Ajouter une facture Booking",
    invoice_no: "N° de facture", sales: "Ventes (IDR)", fees: "Commission + frais + TVA (IDR)", invoice_date: "Date de facture",
    month_departures: "Mois des départs", net: "Net",
    commission_by_platform: "Commissions par plateforme", comm_na: "pas encore disponible",
    comm_trip_note: "Trip.com n'indique que le montant net : sa commission n'est pas connue.",
    yield_title: "Rendement locatif ({y}, à ce jour)", yield_gross: "Brut", yield_net: "Net après charges",
    invest: "Investissement", settings_title: "Hypothèses de charges", cleaning_cost: "Coût ménage / séjour (IDR)",
    tax_rate: "Impôts (% du revenu)", invest_eur: "Investissement total (EUR)", saved: "Enregistré ✓",
    charges_title: "Charges {y}", salaries: "Salaires", cleaning_est: "Produits ménage (estimation)", taxes: "Impôts (estimation)",
    total: "Total", salary_hint: "Chaque séjour affecté à une personne compte une intervention, au mois du départ. Salaire du mois = interventions × tarif. La case du mois sert à un ajustement (prime, retenue) et s'enregistre automatiquement.", fixed_salary_title: "Tarif par intervention de ménage", per_job: "intervention", jobs: "ménages", adjustment: "ajustement",
    purchases_title: "Achats et dépenses", add_purchase: "+ Ajouter une ligne", category: "Type", label: "Description",
    cost: "Coût (IDR)", cost_eur: "Coût (EUR)", date: "Date", link: "Lien (e-shop)", todo: "À faire", done_p: "Confirmé", open_link: "Ouvrir",
    cats: ["Réparation", "Décoration", "Meuble", "Plantes", "Linge", "Équipement", "Abonnement", "Autre"],
    total_confirmed: "Total confirmé", total_todo: "Total à faire",
    work_title: "Travail du ménage", my_jobs: "Mes ménages", report_today: "Rapport du jour", staff: "Personne",
    stay: "Séjour", none_stay: "— aucun —", villa_state: "État de la villa", guest_mood: "Voyageurs",
    vs_tres_propre: "Très propre", vs_peu_sale: "Un peu de saleté", vs_sale: "Sale", vs_tres_sale: "Très sale",
    gm_discret: "Discrets", gm_sympa: "Sympas", gm_froid: "Froids", gm_desagreable: "Désagréables",
    beds: "Lits préparés / draps changés", b_lit: "Lit", b_sofabed: "Canapé-lit", b_matelas: "Matelas d'appoint", b_lit_bebe: "Lit bébé",
    cleaning: "Ménage intérieur", c_room: "Chambre", c_living: "Salon", c_kitchen: "Cuisine", c_bathroom: "Salle de bain",
    outdoor: "Entretien extérieur", o_arrosage: "Arrosage", o_terrasse: "Terrasse", o_vitres: "Vitres nettoyées",
    report_notes: "Remarques (objet cassé, cafard, problème…)", send_report: "Valider le rapport",
    report_saved: "Rapport enregistré ✓", recent_reports: "Rapports récents", no_reports: "Aucun rapport.",
    assigned: "Affectations à venir", unassigned: "non affecté",
    stats_title: "Statistiques {y}", by_platform: "Par plateforme", avg_stay: "Durée moyenne",
    adr: "Revenu moyen / nuit", share: "Part du revenu", occ_by_month: "Taux d'occupation par mois",
    avg_rating: "Note moyenne", nights_total: "Nuits réservées", nights_hint: "nuits occupées dans l'année", stats_note: "Aucune statistique de plateforme récupérée pour l'instant.",
    team_title: "Équipe", team_hint: "Pour ajouter quelqu'un : Supabase > Authentication > Users > Add user > Create new user (cocher Auto Confirm). La personne apparaît ici : choisis son rôle.",
    name: "Nom", role: "Rôle", r_admin: "Administrateur", r_associe: "Associé (tout voir)",
    r_gestionnaire: "Gestionnaire (sans montants)", r_menage: "Ménage (ses séjours seulement)", r_en_attente: "En attente (aucun accès)",
    housekeepers: "Personnel de ménage", phone: "WhatsApp (ex. 6281234567890)", account: "Compte de connexion",
    add_staff: "+ Ajouter une personne", active: "Actif", no_account: "— aucun —",
    language: "Langue", read_only: "Consultation seule : seul l'administrateur peut modifier les séjours.", theme_dark: "Mode sombre", theme_light: "Mode clair",
    platform_reports: "Statistiques envoyées par les plateformes", metric: "Indicateur", latest: "Dernière valeur", previous: "Précédente", period: "Période",
    block_btn: "🚫 Bloquer des dates", block_here: "🚫 Bloquer cette date", blocked: "Bloqué", block_title: "Bloquer des dates", block_comment: "Commentaire (motif du blocage)", block_hint: "Ces dates seront fermées sur Airbnb, Booking, Agoda et Trip.com via les calendriers d'export. Un blocage ne compte ni dans les revenus ni dans le taux d'occupation.", unblock: "Débloquer", unblock_confirm: "Supprimer ce blocage et rouvrir ces dates ?",
    not_linked: "Ton compte n'est pas encore relié à une fiche de ménage. Demande à l'administrateur de choisir ton compte dans l'onglet Équipe.",
  },
  en: {
    locale: "en-GB", lang_name: "English",
    login: "Sign in", email: "Email", password: "Password", forgot: "Forgot password?",
    set_pw: "Choose your password (at least 12 characters).", new_pw: "New password", save: "Save",
    bad_login: "Wrong email or password.", no_access: "This account has no access yet. Ask the administrator.",
    enter_email_first: "Enter your email first.", reset_sent: "If this account exists, an email has been sent.",
    logout: "Sign out",
    tab_cal: "Calendar", tab_list: "Stays", tab_work: "Work", tab_rev: "Revenue", tab_charges: "Costs",
    tab_purchases: "Purchases", tab_stats: "Statistics", tab_team: "Team",
    today: "Today", add_res: "+ Booking", overlap_legend: "⚠ = overlapping dates",
    days_short: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    arrivals: "Arrival(s)", departures: "Departure(s)", in_house: "In house", none: "none",
    synced: "Calendars synced on {d}", not_synced: "Calendars not synced yet.",
    reserved_airbnb: "Airbnb booking", blocked_airbnb: "Blocked on Airbnb", occupied: "Occupied ({p})",
    nights: "night(s)", adults_s: "ad.", children_s: "ch.", adults: "Adults", children: "Children",
    guests: "Guests", guest: "Guest", platform: "Platform", arrival: "Check-in", departure: "Check-out",
    ref: "Booking number", status: "Status", notes: "Notes (cleaning, arrival, keys…)",
    st_Reçue: "Received", st_Confirmée: "Confirmed", st_Annulée: "Cancelled",
    amounts: "Amounts (visible to you and your partner only)", payout: "Net payout (IDR)",
    booked_on: "Booking date", fx: "EUR→IDR rate", payout_eur: "Net payout (EUR)",
    gross: "Price paid by guest (IDR)", commission: "Commission (IDR)",
    get_rate: "Get the rate of the booking date", rate_error: "Could not get the rate.",
    delete: "Delete", close: "Close", confirm_delete: "Delete permanently?",
    new_res: "New booking", detected: "Stay detected from the calendars",
    blocked_on: "Blocked on: {p}. Add the name and platform, then save to turn it into a booking.",
    overlap_warn: "⚠ These dates overlap another stay: check for a double booking.",
    est_departure: "estimated check-out", end_after_start: "Check-out must be after check-in.",
    refused: "Save refused: {e}",
    cleaning_by: "Cleaning by", nobody: "— nobody —", notify_wa: "Notify on WhatsApp", notify_mail: "Notify by email",
    no_phone: "Add their WhatsApp number in the Team tab.", no_email: "Add their email in the Team tab.",
    messages: "Guest messages", no_messages: "No messages retrieved yet.",
    review: "Guest review", rating: "Rating",
    day_title: "{d}", day_empty: "No stay on this day.", new_here: "+ Booking on this date",
    show_past: "Show past stays", upcoming: "Stays", cancelled: "cancelled", no_stays: "No stays.",
    year: "Year", month: "Month", stays: "Stays", occupancy: "Occupancy",
    total_idr: "Total (IDR)", total_eur: "Total (EUR)", commissions: "Commissions", charges: "Costs",
    net_after: "Net after costs (IDR)", net_after_eur: "Net after costs (EUR)",
    rev_hint: "Net payouts by check-in month. Booking.com: net from the monthly invoice (by check-out).",
    export_xls: "⬇ Export for Excel", booking_invoices: "Booking.com invoices", add_invoice: "+ Add a Booking invoice",
    invoice_no: "Invoice number", sales: "Sales (IDR)", fees: "Commission + fees + VAT (IDR)", invoice_date: "Invoice date",
    month_departures: "Check-out month", net: "Net",
    commission_by_platform: "Commission by platform", comm_na: "not available yet",
    comm_trip_note: "Trip.com only shows the net amount: its commission is unknown.",
    yield_title: "Rental yield ({y}, year to date)", yield_gross: "Gross", yield_net: "Net after costs",
    invest: "Investment", settings_title: "Cost assumptions", cleaning_cost: "Cleaning cost / stay (IDR)",
    tax_rate: "Taxes (% of revenue)", invest_eur: "Total investment (EUR)", saved: "Saved ✓",
    charges_title: "Costs {y}", salaries: "Salaries", cleaning_est: "Cleaning supplies (estimate)", taxes: "Taxes (estimate)",
    total: "Total", salary_hint: "Each stay assigned to a person counts as one job, in the check-out month. Monthly pay = jobs × rate. The month cell is for an adjustment (bonus, deduction) and saves automatically.", fixed_salary_title: "Rate per cleaning job", per_job: "job", jobs: "cleanings", adjustment: "adjustment",
    purchases_title: "Purchases and expenses", add_purchase: "+ Add a line", category: "Type", label: "Description",
    cost: "Cost (IDR)", cost_eur: "Cost (EUR)", date: "Date", link: "Link (shop)", todo: "To do", done_p: "Confirmed", open_link: "Open",
    cats: ["Repair", "Decoration", "Furniture", "Plants", "Linen", "Equipment", "Subscription", "Other"],
    total_confirmed: "Total confirmed", total_todo: "Total to do",
    work_title: "Housekeeping", my_jobs: "My cleanings", report_today: "Today's report", staff: "Person",
    stay: "Stay", none_stay: "— none —", villa_state: "Villa condition", guest_mood: "Guests",
    vs_tres_propre: "Very clean", vs_peu_sale: "A bit dirty", vs_sale: "Dirty", vs_tres_sale: "Very dirty",
    gm_discret: "Discreet", gm_sympa: "Friendly", gm_froid: "Cold", gm_desagreable: "Unpleasant",
    beds: "Beds made / sheets changed", b_lit: "Bed", b_sofabed: "Sofa bed", b_matelas: "Extra mattress", b_lit_bebe: "Baby cot",
    cleaning: "Indoor cleaning", c_room: "Bedroom", c_living: "Living room", c_kitchen: "Kitchen", c_bathroom: "Bathroom",
    outdoor: "Outdoor", o_arrosage: "Watering", o_terrasse: "Terrace", o_vitres: "Windows cleaned",
    report_notes: "Notes (broken item, cockroach, problem…)", send_report: "Submit report",
    report_saved: "Report saved ✓", recent_reports: "Recent reports", no_reports: "No reports.",
    assigned: "Upcoming assignments", unassigned: "not assigned",
    stats_title: "Statistics {y}", by_platform: "By platform", avg_stay: "Average stay",
    adr: "Average revenue / night", share: "Share of revenue", occ_by_month: "Occupancy by month",
    avg_rating: "Average rating", nights_total: "Nights booked", nights_hint: "occupied nights this year", stats_note: "No platform statistics retrieved yet.",
    team_title: "Team", team_hint: "To add someone: Supabase > Authentication > Users > Add user > Create new user (tick Auto Confirm). They then appear here: choose their role.",
    name: "Name", role: "Role", r_admin: "Administrator", r_associe: "Partner (sees everything)",
    r_gestionnaire: "Manager (no amounts)", r_menage: "Housekeeping (own stays only)", r_en_attente: "Pending (no access)",
    housekeepers: "Housekeeping staff", phone: "WhatsApp (e.g. 6281234567890)", account: "Login account",
    add_staff: "+ Add a person", active: "Active", no_account: "— none —",
    language: "Language", read_only: "View only: only the administrator can change stays.", theme_dark: "Dark mode", theme_light: "Light mode",
    platform_reports: "Statistics sent by the platforms", metric: "Metric", latest: "Latest", previous: "Previous", period: "Period",
    block_btn: "🚫 Block dates", block_here: "🚫 Block this date", blocked: "Blocked", block_title: "Block dates", block_comment: "Comment (reason for blocking)", block_hint: "These dates will be closed on Airbnb, Booking, Agoda and Trip.com through the export calendars. A block counts neither in revenue nor in occupancy.", unblock: "Unblock", unblock_confirm: "Remove this block and reopen these dates?",
    not_linked: "Your account is not linked to a housekeeping profile yet. Ask the administrator to select your account in the Team tab.",
  },
  id: {
    locale: "id-ID", lang_name: "Bahasa Indonesia",
    login: "Masuk", email: "Email", password: "Kata sandi", forgot: "Lupa kata sandi?",
    set_pw: "Buat kata sandi (minimal 12 karakter).", new_pw: "Kata sandi baru", save: "Simpan",
    bad_login: "Email atau kata sandi salah.", no_access: "Akun ini belum punya akses. Hubungi administrator.",
    enter_email_first: "Masukkan email terlebih dahulu.", reset_sent: "Jika akun ini ada, email telah dikirim.",
    logout: "Keluar",
    tab_cal: "Kalender", tab_list: "Menginap", tab_work: "Pekerjaan", tab_rev: "Pendapatan", tab_charges: "Biaya",
    tab_purchases: "Pembelian", tab_stats: "Statistik", tab_team: "Tim",
    today: "Hari ini", add_res: "+ Reservasi", overlap_legend: "⚠ = tanggal bertabrakan",
    days_short: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
    arrivals: "Kedatangan", departures: "Keberangkatan", in_house: "Sedang menginap", none: "tidak ada",
    synced: "Kalender disinkronkan pada {d}", not_synced: "Kalender belum disinkronkan.",
    reserved_airbnb: "Reservasi Airbnb", blocked_airbnb: "Diblokir di Airbnb", occupied: "Terisi ({p})",
    nights: "malam", adults_s: "dws", children_s: "anak", adults: "Dewasa", children: "Anak",
    guests: "Tamu", guest: "Tamu", platform: "Platform", arrival: "Check-in", departure: "Check-out",
    ref: "Nomor reservasi", status: "Status", notes: "Catatan (kebersihan, kedatangan, kunci…)",
    st_Reçue: "Diterima", st_Confirmée: "Dikonfirmasi", st_Annulée: "Dibatalkan",
    amounts: "Jumlah (hanya terlihat oleh Anda dan mitra)", payout: "Pembayaran bersih (IDR)",
    booked_on: "Tanggal pemesanan", fx: "Kurs EUR→IDR", payout_eur: "Pembayaran bersih (EUR)",
    gross: "Harga dibayar tamu (IDR)", commission: "Komisi (IDR)",
    get_rate: "Ambil kurs tanggal pemesanan", rate_error: "Gagal mengambil kurs.",
    delete: "Hapus", close: "Tutup", confirm_delete: "Hapus permanen?",
    new_res: "Reservasi baru", detected: "Menginap terdeteksi dari kalender",
    blocked_on: "Diblokir di: {p}. Isi nama dan platform, lalu simpan untuk menjadikannya reservasi.",
    overlap_warn: "⚠ Tanggal ini bertabrakan dengan menginap lain: periksa pemesanan ganda.",
    est_departure: "check-out perkiraan", end_after_start: "Check-out harus setelah check-in.",
    refused: "Gagal menyimpan: {e}",
    cleaning_by: "Dibersihkan oleh", nobody: "— tidak ada —", notify_wa: "Kirim lewat WhatsApp", notify_mail: "Kirim lewat email",
    no_phone: "Tambahkan nomor WhatsApp di tab Tim.", no_email: "Tambahkan email di tab Tim.",
    messages: "Pesan tamu", no_messages: "Belum ada pesan.",
    review: "Ulasan tamu", rating: "Nilai",
    day_title: "{d}", day_empty: "Tidak ada tamu hari ini.", new_here: "+ Reservasi di tanggal ini",
    show_past: "Tampilkan yang sudah lewat", upcoming: "Menginap", cancelled: "dibatalkan", no_stays: "Tidak ada.",
    year: "Tahun", month: "Bulan", stays: "Menginap", occupancy: "Okupansi",
    total_idr: "Total (IDR)", total_eur: "Total (EUR)", commissions: "Komisi", charges: "Biaya",
    net_after: "Bersih setelah biaya (IDR)", net_after_eur: "Bersih setelah biaya (EUR)",
    rev_hint: "Pembayaran bersih per bulan check-in. Booking.com: bersih dari tagihan bulanan (berdasarkan check-out).",
    export_xls: "⬇ Ekspor ke Excel", booking_invoices: "Tagihan Booking.com", add_invoice: "+ Tambah tagihan Booking",
    invoice_no: "Nomor tagihan", sales: "Penjualan (IDR)", fees: "Komisi + biaya + PPN (IDR)", invoice_date: "Tanggal tagihan",
    month_departures: "Bulan check-out", net: "Bersih",
    commission_by_platform: "Komisi per platform", comm_na: "belum tersedia",
    comm_trip_note: "Trip.com hanya menampilkan jumlah bersih: komisinya tidak diketahui.",
    yield_title: "Imbal hasil sewa ({y}, sampai hari ini)", yield_gross: "Kotor", yield_net: "Bersih setelah biaya",
    invest: "Investasi", settings_title: "Asumsi biaya", cleaning_cost: "Biaya kebersihan / menginap (IDR)",
    tax_rate: "Pajak (% pendapatan)", invest_eur: "Total investasi (EUR)", saved: "Tersimpan ✓",
    charges_title: "Biaya {y}", salaries: "Gaji", cleaning_est: "Perlengkapan kebersihan (perkiraan)", taxes: "Pajak (perkiraan)",
    total: "Total", salary_hint: "Setiap menginap yang ditugaskan dihitung satu pekerjaan, pada bulan check-out. Gaji bulan = pekerjaan × tarif. Kolom bulan untuk penyesuaian (bonus, potongan), otomatis tersimpan.", fixed_salary_title: "Tarif per pekerjaan kebersihan", per_job: "pekerjaan", jobs: "kebersihan", adjustment: "penyesuaian",
    purchases_title: "Pembelian dan pengeluaran", add_purchase: "+ Tambah baris", category: "Jenis", label: "Keterangan",
    cost: "Biaya (IDR)", cost_eur: "Biaya (EUR)", date: "Tanggal", link: "Tautan (toko)", todo: "Akan dibeli", done_p: "Sudah dibeli", open_link: "Buka",
    cats: ["Perbaikan", "Dekorasi", "Mebel", "Tanaman", "Linen", "Peralatan", "Langganan", "Lainnya"],
    total_confirmed: "Total sudah dibeli", total_todo: "Total akan dibeli",
    work_title: "Pekerjaan kebersihan", my_jobs: "Tugas saya", report_today: "Laporan hari ini", staff: "Petugas",
    stay: "Menginap", none_stay: "— tidak ada —", villa_state: "Kondisi vila", guest_mood: "Tamu",
    vs_tres_propre: "Sangat bersih", vs_peu_sale: "Sedikit kotor", vs_sale: "Kotor", vs_tres_sale: "Sangat kotor",
    gm_discret: "Pendiam", gm_sympa: "Ramah", gm_froid: "Dingin", gm_desagreable: "Tidak menyenangkan",
    beds: "Tempat tidur disiapkan / sprei diganti", b_lit: "Tempat tidur", b_sofabed: "Sofa bed", b_matelas: "Kasur tambahan", b_lit_bebe: "Tempat tidur bayi",
    cleaning: "Kebersihan dalam", c_room: "Kamar", c_living: "Ruang tamu", c_kitchen: "Dapur", c_bathroom: "Kamar mandi",
    outdoor: "Perawatan luar", o_arrosage: "Menyiram", o_terrasse: "Teras", o_vitres: "Kaca dibersihkan",
    report_notes: "Catatan (barang rusak, kecoa, masalah…)", send_report: "Kirim laporan",
    report_saved: "Laporan tersimpan ✓", recent_reports: "Laporan terbaru", no_reports: "Belum ada laporan.",
    assigned: "Tugas berikutnya", unassigned: "belum ditugaskan",
    stats_title: "Statistik {y}", by_platform: "Per platform", avg_stay: "Rata-rata menginap",
    adr: "Pendapatan rata-rata / malam", share: "Bagian pendapatan", occ_by_month: "Okupansi per bulan",
    avg_rating: "Nilai rata-rata", nights_total: "Malam terpesan", nights_hint: "malam terisi tahun ini", stats_note: "Belum ada statistik platform.",
    team_title: "Tim", team_hint: "Untuk menambah orang: Supabase > Authentication > Users > Add user > Create new user (centang Auto Confirm). Lalu pilih perannya di sini.",
    name: "Nama", role: "Peran", r_admin: "Administrator", r_associe: "Mitra (lihat semua)",
    r_gestionnaire: "Pengelola (tanpa jumlah)", r_menage: "Kebersihan (tugasnya saja)", r_en_attente: "Menunggu (tanpa akses)",
    housekeepers: "Petugas kebersihan", phone: "WhatsApp (mis. 6281234567890)", account: "Akun login",
    add_staff: "+ Tambah petugas", active: "Aktif", no_account: "— tidak ada —",
    language: "Bahasa", read_only: "Hanya lihat: hanya administrator yang bisa mengubah data menginap.", theme_dark: "Mode gelap", theme_light: "Mode terang",
    platform_reports: "Statistik dari platform", metric: "Indikator", latest: "Terbaru", previous: "Sebelumnya", period: "Periode",
    block_btn: "🚫 Blokir tanggal", block_here: "🚫 Blokir tanggal ini", blocked: "Diblokir", block_title: "Blokir tanggal", block_comment: "Komentar (alasan blokir)", block_hint: "Tanggal ini akan ditutup di Airbnb, Booking, Agoda dan Trip.com melalui kalender ekspor. Blokir tidak dihitung dalam pendapatan maupun okupansi.", unblock: "Buka blokir", unblock_confirm: "Hapus blokir ini dan buka kembali tanggalnya?",
    not_linked: "Akun Anda belum terhubung ke data petugas. Minta administrator memilih akun Anda di tab Tim.",
  },
};

// ---------- Version 3 : charges, dépenses, achats quotidiens, Google Maps ----------
Object.assign(window.I18N.fr, {
  tab_purchases: "Dépenses", tab_daily: "Achat quotidien", purchases_title: "Dépenses",
  total_todo: "Total estimé", confirmed_by_year: "Coût confirmé par année", year: "Année", count: "Lignes", all_expenses: "Toutes les dépenses",
  admin_only: "Seul l'administrateur peut modifier.",
  payout_eur: "Versement (EUR)", payout_hint: "Saisis le versement en IDR ou en EUR : l'autre montant se calcule avec le taux du jour de réservation.",
  yield_gross: "Rendement locatif brut", yield_net: "Rendement locatif net", yield_title: "{y} · {n} mois écoulés",
  projection: "sur 12 mois :", no_invest: "Saisis l'investissement dans Charges",
  salaries: "Salaires", fixed_costs: "Électricité + Internet", columns: "Colonnes", columns_hint: "Coche les colonnes à afficher. Sur ordinateur, tu peux aussi glisser les en-têtes du tableau.",
  reset_cols: "Rétablir les colonnes", from_month: "De", to_month: "À", hide_empty: "Masquer les mois vides",
  clear_filters: "Effacer les filtres", drag_hint: "Glisser pour déplacer la colonne", no_rows: "Aucun mois pour ces filtres.",
  charges_title: "Charges {y}", jobs_count: "interventions", salary: "salaire", electricity: "Électricité", internet: "Internet",
  fixed_costs_month: "Coûts fixes mensuels", per_month: "mois", settings_title: "Hypothèses de charges",
  salary_hint: "Chaque « Travail terminé » compte une intervention, au mois du rapport. Salaire = interventions × tarif (réglé en bas de page). La case du mois sert à un ajustement (prime, retenue) et s'enregistre seule.",
  send_report: "Travail terminé", report_saved: "Travail terminé enregistré ✓ Le salaire du mois est mis à jour.",
  done_hint: "En validant, l'intervention est comptée dans le salaire du mois, et la personne devient « Ménage par » du séjour choisi.",
  job_done: "fait", jobs_this_month: "Mes interventions ce mois",
  daily_total: "Total du mois", items: "achats", daily_add: "Ajouter un achat", daily_note: "Remarque", daily_item: "Article", price_idr: "Prix (IDR)",
  daily_empty: "Aucun achat ce mois-ci.", daily_ro: "Lecture seule : le ménage et l'administrateur saisissent les achats.", edit: "Modifier",
  daily_quick: ["Produits ménagers", "Œufs", "Café", "Lait", "Pain", "Eau", "Fruits", "Autre"],
  gmb_title: "Google Maps · fiche d'établissement", gmb_open: "Ouvrir la fiche", gmb_add: "+ Mois",
  gmb_rating: "Note Google", gmb_reviews_n: "avis", gmb_reviews: "Derniers avis Google",
  gmb_profile_views: "Vues du profil", gmb_searches: "Recherches", gmb_directions: "Itinéraires", gmb_website_clicks: "Clics site web",
  gmb_calls: "Appels", gmb_chat_clicks: "Clics chat", gmb_interactions: "Interactions",
  gmb_empty: "Pas encore de chiffres pour cette année.", gmb_note: "Chiffres repris automatiquement des rapports mensuels envoyés par Google à la boîte de la villa. L'admin peut corriger un mois en cliquant dessus.",
});
Object.assign(window.I18N.en, {
  tab_purchases: "Expenses", tab_daily: "Daily shopping", purchases_title: "Expenses",
  total_todo: "Estimated total", confirmed_by_year: "Confirmed cost by year", year: "Year", count: "Lines", all_expenses: "All expenses",
  admin_only: "Only the administrator can edit.",
  payout_eur: "Payout (EUR)", payout_hint: "Enter the payout in IDR or EUR: the other amount uses the booking-date rate.",
  yield_gross: "Gross rental yield", yield_net: "Net rental yield", yield_title: "{y} · {n} months elapsed",
  projection: "12-month pace:", no_invest: "Enter the investment in Costs",
  salaries: "Salaries", fixed_costs: "Electricity + Internet", columns: "Columns", columns_hint: "Tick the columns to show. On a computer you can also drag the table headers.",
  reset_cols: "Reset columns", from_month: "From", to_month: "To", hide_empty: "Hide empty months",
  clear_filters: "Clear filters", drag_hint: "Drag to move the column", no_rows: "No month matches these filters.",
  charges_title: "Costs {y}", jobs_count: "jobs", salary: "pay", electricity: "Electricity", internet: "Internet",
  fixed_costs_month: "Monthly fixed costs", per_month: "month", settings_title: "Cost assumptions",
  salary_hint: "Each “Job done” counts as one job, in the report month. Pay = jobs × rate (set at the bottom). The month cell is for an adjustment (bonus, deduction) and saves automatically.",
  send_report: "Job done", report_saved: "Job done saved ✓ This month's pay is updated.",
  done_hint: "Confirming counts the job in this month's pay, and sets this person as “Cleaning by” for the chosen stay.",
  job_done: "done", jobs_this_month: "My jobs this month",
  daily_total: "Month total", items: "items", daily_add: "Add a purchase", daily_note: "Note", daily_item: "Item", price_idr: "Price (IDR)",
  daily_empty: "No purchases this month.", daily_ro: "Read only: housekeeping and the administrator enter purchases.", edit: "Edit",
  daily_quick: ["Cleaning products", "Eggs", "Coffee", "Milk", "Bread", "Water", "Fruit", "Other"],
  gmb_title: "Google Maps · Business Profile", gmb_open: "Open profile", gmb_add: "+ Month",
  gmb_rating: "Google rating", gmb_reviews_n: "reviews", gmb_reviews: "Latest Google reviews",
  gmb_profile_views: "Profile views", gmb_searches: "Searches", gmb_directions: "Directions", gmb_website_clicks: "Website clicks",
  gmb_calls: "Calls", gmb_chat_clicks: "Chat clicks", gmb_interactions: "Interactions",
  gmb_empty: "No figures for this year yet.", gmb_note: "Figures are taken automatically from the monthly reports Google sends to the villa mailbox. The admin can correct a month by clicking it.",
});
Object.assign(window.I18N.id, {
  tab_purchases: "Pengeluaran", tab_daily: "Belanja harian", purchases_title: "Pengeluaran",
  total_todo: "Total perkiraan", confirmed_by_year: "Biaya pasti per tahun", year: "Tahun", count: "Baris", all_expenses: "Semua pengeluaran",
  admin_only: "Hanya administrator yang bisa mengubah.",
  payout_eur: "Pembayaran (EUR)", payout_hint: "Isi pembayaran dalam IDR atau EUR: yang lain dihitung dengan kurs tanggal pemesanan.",
  yield_gross: "Imbal hasil sewa kotor", yield_net: "Imbal hasil sewa bersih", yield_title: "{y} · {n} bulan berjalan",
  projection: "laju 12 bulan:", no_invest: "Isi investasi di Biaya",
  salaries: "Gaji", fixed_costs: "Listrik + Internet", columns: "Kolom", columns_hint: "Centang kolom yang ditampilkan. Di komputer, judul tabel juga bisa digeser.",
  reset_cols: "Atur ulang kolom", from_month: "Dari", to_month: "Sampai", hide_empty: "Sembunyikan bulan kosong",
  clear_filters: "Hapus filter", drag_hint: "Geser untuk memindahkan kolom", no_rows: "Tidak ada bulan untuk filter ini.",
  charges_title: "Biaya {y}", jobs_count: "pekerjaan", salary: "gaji", electricity: "Listrik", internet: "Internet",
  fixed_costs_month: "Biaya tetap bulanan", per_month: "bulan", settings_title: "Asumsi biaya",
  salary_hint: "Setiap « Pekerjaan selesai » dihitung satu pekerjaan, pada bulan laporan. Gaji = pekerjaan × tarif (diatur di bawah). Kolom bulan untuk penyesuaian (bonus, potongan), otomatis tersimpan.",
  send_report: "Pekerjaan selesai", report_saved: "Pekerjaan selesai tersimpan ✓ Gaji bulan ini diperbarui.",
  done_hint: "Setelah dikonfirmasi, pekerjaan dihitung dalam gaji bulan ini, dan orang ini menjadi « Dibersihkan oleh » untuk tamu yang dipilih.",
  job_done: "selesai", jobs_this_month: "Pekerjaan saya bulan ini",
  daily_total: "Total bulan ini", items: "barang", daily_add: "Tambah belanja", daily_note: "Catatan", daily_item: "Barang", price_idr: "Harga (IDR)",
  daily_empty: "Belum ada belanja bulan ini.", daily_ro: "Hanya baca: petugas kebersihan dan administrator yang mengisi belanja.", edit: "Ubah",
  daily_quick: ["Sabun & pembersih", "Telur", "Kopi", "Susu", "Roti", "Air galon", "Buah", "Lainnya"],
  gmb_title: "Google Maps · Profil Bisnis", gmb_open: "Buka profil", gmb_add: "+ Bulan",
  gmb_rating: "Nilai Google", gmb_reviews_n: "ulasan", gmb_reviews: "Ulasan Google terbaru",
  gmb_profile_views: "Dilihat", gmb_searches: "Pencarian", gmb_directions: "Rute", gmb_website_clicks: "Klik situs",
  gmb_calls: "Panggilan", gmb_chat_clicks: "Klik chat", gmb_interactions: "Interaksi",
  gmb_empty: "Belum ada angka untuk tahun ini.", gmb_note: "Angka diambil otomatis dari laporan bulanan Google ke email vila. Admin bisa memperbaiki bulan dengan mengkliknya.",
});

Object.assign(window.I18N.fr, {
  shop_title: "Liste de courses", shop_placeholder: "Chose à acheter (ex. café)", shop_note_ph: "Précision (quantité, marque…)",
  shop_item: "Article", shop_add: "Ajouter", shop_empty: "Rien à acheter pour l'instant.", shop_bought: "Acheté",
  shop_added_by: "Ajouté par {n} · {d}", shop_done_by: "Acheté par {n} · {d}", shop_done_title: "Achetés récemment",
  shop_desc: "Description (facultatif)", shop_validate_hint: "Le coût est ajouté aux achats quotidiens du jour, donc aux charges du mois.",
});
Object.assign(window.I18N.en, {
  shop_title: "Shopping list", shop_placeholder: "Thing to buy (e.g. coffee)", shop_note_ph: "Detail (quantity, brand…)",
  shop_item: "Item", shop_add: "Add", shop_empty: "Nothing to buy right now.", shop_bought: "Bought",
  shop_added_by: "Added by {n} · {d}", shop_done_by: "Bought by {n} · {d}", shop_done_title: "Recently bought",
  shop_desc: "Description (optional)", shop_validate_hint: "The cost is added to today's daily shopping, so to this month's costs.",
});
Object.assign(window.I18N.id, {
  shop_title: "Daftar belanja", shop_placeholder: "Barang yang perlu dibeli (mis. kopi)", shop_note_ph: "Keterangan (jumlah, merek…)",
  shop_item: "Barang", shop_add: "Tambah", shop_empty: "Belum ada yang perlu dibeli.", shop_bought: "Sudah dibeli",
  shop_added_by: "Ditambahkan oleh {n} · {d}", shop_done_by: "Dibeli oleh {n} · {d}", shop_done_title: "Baru dibeli",
  shop_desc: "Keterangan (opsional)", shop_validate_hint: "Harga ditambahkan ke belanja harian hari ini, jadi masuk biaya bulan ini.",
});

Object.assign(window.I18N.fr, { shop_to_buy: "À acheter", shop_to_buy_hint: "Clique quand c'est acheté pour saisir le prix" });
Object.assign(window.I18N.en, { shop_to_buy: "To buy", shop_to_buy_hint: "Click once bought to enter the price" });
Object.assign(window.I18N.id, { shop_to_buy: "Perlu dibeli", shop_to_buy_hint: "Klik setelah dibeli untuk mengisi harga" });
Object.assign(window.I18N.fr, { paid_by: "Payé par", paid_by_n: "payé par {n}" });
Object.assign(window.I18N.en, { paid_by: "Paid by", paid_by_n: "paid by {n}" });
Object.assign(window.I18N.id, { paid_by: "Dibayar oleh", paid_by_n: "dibayar oleh {n}" });
Object.assign(window.I18N.fr, { rest_to_pay: "Reste à payer à {n}", this_month: "Ce mois", advances: "achats quotidiens", total_due: "Dû au total", already_paid: "déjà payé", last_pay: "dernier paiement", record_payment: "Enregistrer un paiement", amount_idr: "Montant (IDR)", payments_history: "Paiements enregistrés" });
Object.assign(window.I18N.en, { rest_to_pay: "Left to pay {n}", this_month: "This month", advances: "daily purchases", total_due: "Total due", already_paid: "already paid", last_pay: "last payment", record_payment: "Record a payment", amount_idr: "Amount (IDR)", payments_history: "Recorded payments" });
Object.assign(window.I18N.id, { rest_to_pay: "Sisa bayar untuk {n}", this_month: "Bulan ini", advances: "belanja harian", total_due: "Total terutang", already_paid: "sudah dibayar", last_pay: "pembayaran terakhir", record_payment: "Catat pembayaran", amount_idr: "Jumlah (IDR)", payments_history: "Pembayaran tercatat" });
Object.assign(window.I18N.fr, { rev_this_month: "Revenu du mois en cours" });
Object.assign(window.I18N.en, { rev_this_month: "Revenue this month" });
Object.assign(window.I18N.id, { rev_this_month: "Pendapatan bulan ini" });
Object.assign(window.I18N.fr, { other_item: "Autre", shop_pick: "Coche au moins un article ou tape-en un.", shop_tick_hint: "Coche un ou plusieurs articles, ou tape le tien, puis « Ajouter ».",
  shop_buy_selected: "Acheter la sélection ({n})", shop_group_hint: "Achetés ensemble ? Coche-les pour saisir un seul prix total.", shop_grouped: "achat groupé",
  shop_group_total: "{n} articles achetés ensemble : un seul prix total.", price_total_idr: "Prix total (IDR)", daily_tick_hint: "Coche un ou plusieurs articles achetés ensemble, puis saisis le prix total." });
Object.assign(window.I18N.en, { other_item: "Other", shop_pick: "Tick at least one item or type one.", shop_tick_hint: "Tick one or more items, or type your own, then « Add ».",
  shop_buy_selected: "Buy selection ({n})", shop_group_hint: "Bought together? Tick them to enter one total price.", shop_grouped: "grouped purchase",
  shop_group_total: "{n} items bought together: one total price.", price_total_idr: "Total price (IDR)", daily_tick_hint: "Tick one or more items bought together, then enter the total price." });
Object.assign(window.I18N.id, { other_item: "Lainnya", shop_pick: "Centang minimal satu barang atau ketik.", shop_tick_hint: "Centang satu atau beberapa barang, atau ketik sendiri, lalu « Tambah ».",
  shop_buy_selected: "Beli pilihan ({n})", shop_group_hint: "Dibeli bersamaan? Centang untuk satu harga total.", shop_grouped: "belanja gabungan",
  shop_group_total: "{n} barang dibeli bersamaan: satu harga total.", price_total_idr: "Harga total (IDR)", daily_tick_hint: "Centang satu atau beberapa barang yang dibeli bersamaan, lalu isi harga total." });
Object.assign(window.I18N.fr, { rev_this_month: "Revenu net du mois en cours" });
Object.assign(window.I18N.en, { rev_this_month: "Net revenue this month" });
Object.assign(window.I18N.id, { rev_this_month: "Pendapatan bersih bulan ini" });
Object.assign(window.I18N.fr, { after_charges: "après charges" }); Object.assign(window.I18N.en, { after_charges: "after costs" }); Object.assign(window.I18N.id, { after_charges: "setelah biaya" });
Object.assign(window.I18N.fr, { stats_all_title: "Statistiques depuis le début", stats_by_year: "Par année", stats_since_start: "Depuis le début", since_date: "depuis le {d}", occ_by_year: "Occupation par année", by_year: "Par année" });
Object.assign(window.I18N.en, { stats_all_title: "Statistics since the start", stats_by_year: "By year", stats_since_start: "Since the start", since_date: "since {d}", occ_by_year: "Occupancy by year", by_year: "By year" });
Object.assign(window.I18N.id, { stats_all_title: "Statistik sejak awal", stats_by_year: "Per tahun", stats_since_start: "Sejak awal", since_date: "sejak {d}", occ_by_year: "Okupansi per tahun", by_year: "Per tahun" });
Object.assign(window.I18N.fr, { nights_hint_all: "nuits réservées au total", stays_title: "Séjours", today: "Aujourd'hui", arrives_today: "Arrivée aujourd'hui", leaves_today: "Départ aujourd'hui", in_progress: "En cours", nobody_today: "Personne aujourd'hui.", past_stays: "Passés" });
Object.assign(window.I18N.en, { nights_hint_all: "nights booked in total", stays_title: "Stays", today: "Today", arrives_today: "Arriving today", leaves_today: "Leaving today", in_progress: "In progress", nobody_today: "Nobody today.", past_stays: "Past" });
Object.assign(window.I18N.id, { nights_hint_all: "total malam dipesan", stays_title: "Tamu", today: "Hari ini", arrives_today: "Tiba hari ini", leaves_today: "Pergi hari ini", in_progress: "Sedang menginap", nobody_today: "Tidak ada tamu hari ini.", past_stays: "Sebelumnya" });
Object.assign(window.I18N.fr, { upcoming: "À venir" }); Object.assign(window.I18N.en, { upcoming: "Upcoming" }); Object.assign(window.I18N.id, { upcoming: "Akan datang" });
Object.assign(window.I18N.fr, { in_house: "Sur place ce soir" }); Object.assign(window.I18N.en, { in_house: "Staying tonight" }); Object.assign(window.I18N.id, { in_house: "Menginap malam ini" });
Object.assign(window.I18N.fr, { see_all_messages: "Voir tous les messages" }); Object.assign(window.I18N.en, { see_all_messages: "See all messages" }); Object.assign(window.I18N.id, { see_all_messages: "Lihat semua pesan" });
Object.assign(window.I18N.fr, { special_requests: "Demandes particulières", guests_count: "{a} adulte(s), {c} enfant(s)" });
Object.assign(window.I18N.en, { special_requests: "Special requests", guests_count: "{a} adult(s), {c} child(ren)" });
Object.assign(window.I18N.id, { special_requests: "Permintaan khusus", guests_count: "{a} dewasa, {c} anak" });
Object.assign(window.I18N.fr, { claim_hint: "Tu vois toutes les affectations. Si un séjour n'est pris par personne, clique sur « Je m'en occupe ».", claim: "Je m'en occupe", me: "moi", unclaim: "Me retirer", unclaim_confirm: "Te retirer de ce ménage ?" });
Object.assign(window.I18N.en, { claim_hint: "You see every assignment. If nobody has a stay, click « I'll take it ».", claim: "I'll take it", me: "me", unclaim: "Remove me", unclaim_confirm: "Remove yourself from this cleaning?" });
Object.assign(window.I18N.id, { claim_hint: "Kamu bisa lihat semua pembagian tugas. Kalau belum ada yang ambil, klik « Saya ambil ».", claim: "Saya ambil", me: "saya", unclaim: "Batal ambil", unclaim_confirm: "Batalkan tugas bersih-bersih ini?" });
Object.assign(window.I18N.fr, { cleaning_by2: "2e personne (facultatif)", second_person: "2e personne", same_person: "Choisis une autre personne.", join: "Je viens aussi" });
Object.assign(window.I18N.en, { cleaning_by2: "2nd person (optional)", second_person: "2nd person", same_person: "Pick a different person.", join: "I'll join" });
Object.assign(window.I18N.id, { cleaning_by2: "Orang ke-2 (opsional)", second_person: "Orang ke-2", same_person: "Pilih orang lain.", join: "Saya ikut" });
Object.assign(window.I18N.fr, { work_title: "Travail", my_jobs: "Mes travaux", report_today: "Travail terminé", k_menage: "Ménage", k_arrosage: "Arrosage", k_autre: "Autre",
  work_kind: "Type de travail", planning: "Planning", planning_hint: "Travaux prévus, même sans réservation (ex. arrosage). Chacun voit le planning de tous.", planning_empty: "Rien de prévu pour l'instant.", i_come: "Je viens" });
Object.assign(window.I18N.en, { work_title: "Work", my_jobs: "My jobs", report_today: "Job done", k_menage: "Cleaning", k_arrosage: "Watering", k_autre: "Other",
  work_kind: "Type of work", planning: "Schedule", planning_hint: "Planned work, even with no booking (e.g. watering). Everyone sees the whole schedule.", planning_empty: "Nothing planned yet.", i_come: "I'll come" });
Object.assign(window.I18N.id, { work_title: "Pekerjaan", my_jobs: "Tugas saya", report_today: "Pekerjaan selesai", k_menage: "Bersih-bersih", k_arrosage: "Menyiram", k_autre: "Lainnya",
  work_kind: "Jenis pekerjaan", planning: "Jadwal", planning_hint: "Pekerjaan yang direncanakan, walau tanpa tamu (mis. menyiram). Semua bisa lihat jadwal.", planning_empty: "Belum ada jadwal.", i_come: "Saya datang" });
Object.assign(window.I18N.fr, { points_title: "Points et badges", points_empty: "Pas encore de points.", points_rule: "Ménage +{m} · Arrosage +{a} · Autre +{o} · Séjour noté 5 étoiles +{s}",
  next_level: "Encore {n} pts pour {l}", max_level: "Niveau maximum atteint 🎉", points_settings: "Régler les points", pts_menage: "Ménage", pts_arrosage: "Arrosage", pts_autre: "Autre", pts_five_stars: "5 étoiles" });
Object.assign(window.I18N.en, { points_title: "Points and badges", points_empty: "No points yet.", points_rule: "Cleaning +{m} · Watering +{a} · Other +{o} · 5-star stay +{s}",
  next_level: "{n} pts to {l}", max_level: "Top level reached 🎉", points_settings: "Set points", pts_menage: "Cleaning", pts_arrosage: "Watering", pts_autre: "Other", pts_five_stars: "5 stars" });
Object.assign(window.I18N.id, { points_title: "Poin dan lencana", points_empty: "Belum ada poin.", points_rule: "Bersih-bersih +{m} · Menyiram +{a} · Lainnya +{o} · Tamu beri 5 bintang +{s}",
  next_level: "Kurang {n} poin untuk {l}", max_level: "Level tertinggi tercapai 🎉", points_settings: "Atur poin", pts_menage: "Bersih-bersih", pts_arrosage: "Menyiram", pts_autre: "Lainnya", pts_five_stars: "5 bintang" });
Object.assign(window.I18N.fr, { bonuses: "Primes", bonus_title: "Prime spéciale", bonus_hint: "Elle s'ajoute au reste à payer de la personne et aux charges du mois. La personne la voit en grand dans son onglet Travail et gagne un badge 🎁.",
  bonus_reason: "Motif (ex. merci pour le rush de Noël)", give_bonus: "Donner la prime", bonus_done: "Prime enregistrée pour {n}.", bonus_seen: "vue", bonus_unseen: "pas encore vue",
  bonus_for_you: "Prime spéciale pour toi : {a} !", thanks: "Merci !", level: "Niveau" });
Object.assign(window.I18N.en, { bonuses: "Bonuses", bonus_title: "Special bonus", bonus_hint: "It is added to the person's balance and to this month's costs. They see it big in their Work tab and earn a 🎁 badge.",
  bonus_reason: "Reason (e.g. thanks for the Christmas rush)", give_bonus: "Give bonus", bonus_done: "Bonus saved for {n}.", bonus_seen: "seen", bonus_unseen: "not seen yet",
  bonus_for_you: "Special bonus for you: {a}!", thanks: "Thank you!", level: "Level" });
Object.assign(window.I18N.id, { bonuses: "Bonus", bonus_title: "Bonus khusus", bonus_hint: "Ditambahkan ke sisa bayar dan biaya bulan ini. Penerima melihatnya di tab Pekerjaan dan mendapat lencana 🎁.",
  bonus_reason: "Alasan", give_bonus: "Beri bonus", bonus_done: "Bonus tersimpan untuk {n}.", bonus_seen: "sudah dilihat", bonus_unseen: "belum dilihat",
  bonus_for_you: "Bonus khusus untukmu: {a}!", thanks: "Terima kasih!", level: "Level" });
Object.assign(window.I18N.fr, { monthly_salary_title: "Salaire fixe mensuel", monthly_salary_hint: "Pour l'arrosage et l'entretien courant : compté chaque mois, en plus des ménages payés à l'intervention. Les arrosages ne sont pas payés à l'intervention (ils rapportent quand même des points).", fixed_short: "fixe",
  salary_hint: "Salaire = ménages « Travail terminé » × tarif + salaire fixe mensuel (réglés en bas de page). Les arrosages sont couverts par le salaire fixe. La case du mois sert à un ajustement (prime, retenue) et s'enregistre seule." });
Object.assign(window.I18N.en, { monthly_salary_title: "Fixed monthly salary", monthly_salary_hint: "For watering and upkeep: counted every month, on top of cleanings paid per job. Watering is not paid per job (it still earns points).", fixed_short: "fixed",
  salary_hint: "Pay = cleanings marked « Job done » × rate + fixed monthly salary (set at the bottom). Watering is covered by the fixed salary. The month cell is for an adjustment and saves automatically." });
Object.assign(window.I18N.id, { monthly_salary_title: "Gaji tetap bulanan", monthly_salary_hint: "Untuk menyiram dan perawatan: dihitung tiap bulan, di luar bersih-bersih yang dibayar per tugas. Menyiram tidak dibayar per tugas (tetap dapat poin).", fixed_short: "tetap",
  salary_hint: "Gaji = bersih-bersih « Pekerjaan selesai » × tarif + gaji tetap bulanan. Menyiram termasuk gaji tetap. Kolom bulan untuk penyesuaian." });
Object.assign(window.I18N.fr, { previous_stay: "Séjour précédent", ended_on: "parti le {d}", cleaning_done: "ménage fait" });
Object.assign(window.I18N.en, { previous_stay: "Previous stay", ended_on: "left on {d}", cleaning_done: "cleaning done" });
Object.assign(window.I18N.id, { previous_stay: "Tamu sebelumnya", ended_on: "pergi {d}", cleaning_done: "sudah dibersihkan" });
Object.assign(window.I18N.fr, { points_rule: "Ménage +{m} · Arrosage +{a} · Autre +{o} · Achat quotidien payé +{d} · Séjour noté 5 étoiles +{s}", pts_daily: "Achat quotidien" });
Object.assign(window.I18N.en, { points_rule: "Cleaning +{m} · Watering +{a} · Other +{o} · Daily purchase paid +{d} · 5-star stay +{s}", pts_daily: "Daily purchase" });
Object.assign(window.I18N.id, { points_rule: "Bersih-bersih +{m} · Menyiram +{a} · Lainnya +{o} · Belanja harian dibayar +{d} · Tamu beri 5 bintang +{s}", pts_daily: "Belanja harian" });
Object.assign(window.I18N.fr, { congrats: "Félicitations !", won_points: "Tu as gagné {n} points", new_level: "Nouveau niveau : {l} ({n}/{t})", total_points: "Total : {n} points", great: "Super !" });
Object.assign(window.I18N.en, { congrats: "Congratulations!", won_points: "You earned {n} points", new_level: "New level: {l} ({n}/{t})", total_points: "Total: {n} points", great: "Great!" });
Object.assign(window.I18N.id, { congrats: "Selamat!", won_points: "Kamu dapat {n} poin", new_level: "Level baru: {l} ({n}/{t})", total_points: "Total: {n} poin", great: "Mantap!" });
Object.assign(window.I18N.fr, { save_all: "Enregistrer", autolink_hint: "Si l'e-mail d'une fiche est le même que celui d'un compte de connexion, le compte est relié automatiquement." });
Object.assign(window.I18N.en, { save_all: "Save", autolink_hint: "If a card's e-mail matches a login account, the account is linked automatically." });
Object.assign(window.I18N.id, { save_all: "Simpan", autolink_hint: "Jika e-mail sama dengan akun login, akun otomatis terhubung." });
// ---------- Version 4 : badges, travail accompli, check-in, arrosage ----------
Object.assign(window.I18N.fr, { tab_badges: "Badges", see_badges: "Voir les badges", all_levels: "Tous les niveaux",
  levels_hint: "Du plus doux au plus épicé, puis l'alcool et les légendes de Bali.", how_to_earn: "Comment gagner des points", rewards: "Récompenses",
  no_rewards: "Pas encore de récompense.", pts_checkin: "Check-in", pts_daily: "Achat quotidien payé", pts_five_stars: "Séjour noté 5 étoiles",
  send_report: "Travail accompli", report_today: "Travail accompli", report_saved: "Travail accompli enregistré ✓",
  k_checkin: "Check-in", my_jobs: "Mes séjours affectés", no_my_jobs: "Aucun séjour ne t'est affecté pour l'instant.",
  time: "Heure", adults: "Adultes", children: "Enfants", travellers: "Voyageurs", watered_zones: "Zones arrosées",
  gm_discret: "Discrets", gm_sympa: "Sympathiques", gm_froid: "Froids", gm_agace: "Agacés", gm_desagreable: "Désagréables",
  w_gazon: "Gazon", w_arbres: "Arbres", w_fleurs: "Fleurs", w_terrasse: "Plantes terrasse", w_balcon_haut: "Plantes balcon haut",
  w_terrasse_arriere: "Plantes terrasse arrière", w_sdb: "Plantes côté salle de bain", w_taille: "Coupe et taille des plantes",
  notes_menage: "Remarques (objet cassé, cafard, problème…)", notes_checkin: "Remarques (difficulté du voyageur, demandes particulières…)",
  notes_arrosage: "Remarques (plante malade, plante morte, coupure d'eau…)", notes_autre: "Remarques (réparation, travaux spéciaux…)",
  unknown_name_short: "Réservation {p} · nom inconnu" });
Object.assign(window.I18N.en, { tab_badges: "Badges", see_badges: "See badges", all_levels: "All levels",
  levels_hint: "From the mildest to the spiciest, then the drinks and Bali's legends.", how_to_earn: "How to earn points", rewards: "Rewards",
  no_rewards: "No reward yet.", pts_checkin: "Check-in", pts_daily: "Daily purchase paid", pts_five_stars: "5-star stay",
  send_report: "Work done", report_today: "Work done", report_saved: "Work saved ✓",
  k_checkin: "Check-in", my_jobs: "My assigned stays", no_my_jobs: "No stay assigned to you yet.",
  time: "Time", adults: "Adults", children: "Children", travellers: "Guests", watered_zones: "Watered areas",
  gm_discret: "Discreet", gm_sympa: "Friendly", gm_froid: "Cold", gm_agace: "Annoyed", gm_desagreable: "Unpleasant",
  w_gazon: "Lawn", w_arbres: "Trees", w_fleurs: "Flowers", w_terrasse: "Terrace plants", w_balcon_haut: "Upper balcony plants",
  w_terrasse_arriere: "Back terrace plants", w_sdb: "Bathroom-side plants", w_taille: "Cutting and pruning",
  notes_menage: "Notes (broken item, cockroach, problem…)", notes_checkin: "Notes (difficult guest, special requests…)",
  notes_arrosage: "Notes (sick plant, dead plant, water cut…)", notes_autre: "Notes (repair, special work…)",
  unknown_name_short: "{p} booking · name unknown" });
Object.assign(window.I18N.id, { tab_badges: "Lencana", see_badges: "Lihat lencana", all_levels: "Semua level",
  levels_hint: "Dari yang paling manis sampai paling pedas, lalu minuman dan legenda Bali.", how_to_earn: "Cara dapat poin", rewards: "Hadiah",
  no_rewards: "Belum ada hadiah.", pts_checkin: "Check-in", pts_daily: "Belanja harian dibayar", pts_five_stars: "Tamu beri 5 bintang",
  send_report: "Pekerjaan selesai", report_today: "Pekerjaan selesai", report_saved: "Pekerjaan tersimpan ✓",
  k_checkin: "Check-in", my_jobs: "Tugas saya", no_my_jobs: "Belum ada tugas untukmu.",
  time: "Jam", adults: "Dewasa", children: "Anak", travellers: "Tamu", watered_zones: "Area yang disiram",
  gm_discret: "Pendiam", gm_sympa: "Ramah", gm_froid: "Dingin", gm_agace: "Kesal", gm_desagreable: "Tidak sopan",
  w_gazon: "Rumput", w_arbres: "Pohon", w_fleurs: "Bunga", w_terrasse: "Tanaman teras", w_balcon_haut: "Tanaman balkon atas",
  w_terrasse_arriere: "Tanaman teras belakang", w_sdb: "Tanaman sisi kamar mandi", w_taille: "Potong dan pangkas tanaman",
  notes_menage: "Catatan (barang rusak, kecoa, masalah…)", notes_checkin: "Catatan (tamu sulit, permintaan khusus…)",
  notes_arrosage: "Catatan (tanaman sakit, mati, air mati…)", notes_autre: "Catatan (perbaikan, pekerjaan khusus…)",
  unknown_name_short: "Pesanan {p} · nama belum ada" });
Object.assign(window.I18N.fr, { occupied: "Réservation {p} · nom inconnu" }); Object.assign(window.I18N.en, { occupied: "{p} booking · name unknown" }); Object.assign(window.I18N.id, { occupied: "Pesanan {p} · nama belum ada" });
Object.assign(window.I18N.fr, { to_buy_count: "À acheter", paid_this_month: "Payés ce mois-ci", add_purchase_title: "Ajouter un achat", status_paid: "Payé", save_paid: "Enregistrer l'achat payé" });
Object.assign(window.I18N.en, { to_buy_count: "To buy", paid_this_month: "Paid this month", add_purchase_title: "Add a purchase", status_paid: "Paid", save_paid: "Save paid purchase" });
Object.assign(window.I18N.id, { to_buy_count: "Perlu dibeli", paid_this_month: "Dibayar bulan ini", add_purchase_title: "Tambah belanja", status_paid: "Sudah dibayar", save_paid: "Simpan belanja" });
Object.assign(window.I18N.fr, { gross_idr_h: "Brut IDR", gross_eur_h: "Brut EUR", net_idr_h: "Net IDR", net_eur_h: "Net EUR",
  fixed_charges: "Charges fixes", charges_by_month: "Charges par mois", zero_cols_hidden: "Les colonnes à zéro sont masquées automatiquement.",
  show_history: "Afficher l'historique de l'année", hide_history: "Masquer l'historique", tax_hint: "Estimation déduite du revenu net dans l'onglet Revenus (pas une charge).",
  invest_total: "Investissement total", invest_eur: "Investissement (EUR)", invest_hint: "Sert au calcul du rendement locatif (Revenus). Ce n'est pas une charge.",
  no_invest: "Saisis l'investissement dans Dépenses" });
Object.assign(window.I18N.en, { gross_idr_h: "Gross IDR", gross_eur_h: "Gross EUR", net_idr_h: "Net IDR", net_eur_h: "Net EUR",
  fixed_charges: "Fixed costs", charges_by_month: "Costs by month", zero_cols_hidden: "Columns that are all zero are hidden automatically.",
  show_history: "Show the year's history", hide_history: "Hide history", tax_hint: "Estimate deducted from net revenue in Revenue (not a cost).",
  invest_total: "Total investment", invest_eur: "Investment (EUR)", invest_hint: "Used for the rental yield (Revenue). Not a cost.",
  no_invest: "Enter the investment in Expenses" });
Object.assign(window.I18N.id, { gross_idr_h: "Kotor IDR", gross_eur_h: "Kotor EUR", net_idr_h: "Bersih IDR", net_eur_h: "Bersih EUR",
  fixed_charges: "Biaya tetap", charges_by_month: "Biaya per bulan", zero_cols_hidden: "Kolom yang semuanya nol disembunyikan otomatis.",
  show_history: "Tampilkan riwayat tahun ini", hide_history: "Sembunyikan riwayat", tax_hint: "Perkiraan dikurangkan dari pendapatan bersih (bukan biaya).",
  invest_total: "Total investasi", invest_eur: "Investasi (EUR)", invest_hint: "Untuk hitung imbal hasil sewa. Bukan biaya.",
  no_invest: "Isi investasi di Pengeluaran" });
Object.assign(window.I18N.fr, { extra_work: "En plus" }); Object.assign(window.I18N.en, { extra_work: "Extra" }); Object.assign(window.I18N.id, { extra_work: "Tambahan" });
Object.assign(window.I18N.fr, { pay_start_title: "Début du suivi des salaires", pay_start_label: "À partir du mois", pay_start_hint: "Les salaires (fixes et à l'intervention) ne sont comptés dans le reste à payer qu'à partir de ce mois-là." });
Object.assign(window.I18N.en, { pay_start_title: "Start of pay tracking", pay_start_label: "From month", pay_start_hint: "Salaries (fixed and per job) only count in the balance from this month on." });
Object.assign(window.I18N.id, { pay_start_title: "Mulai pencatatan gaji", pay_start_label: "Mulai bulan", pay_start_hint: "Gaji (tetap dan per tugas) dihitung dalam sisa bayar mulai bulan ini." });
Object.assign(window.I18N.fr, { rest_to_pay_month: "Reste à payer à {n} · {m}", due_month: "Dû ce mois" });
Object.assign(window.I18N.en, { rest_to_pay_month: "Left to pay {n} · {m}", due_month: "Due this month" });
Object.assign(window.I18N.id, { rest_to_pay_month: "Sisa bayar untuk {n} · {m}", due_month: "Terutang bulan ini" });
Object.assign(window.I18N.fr, { mark_paid: "Marquer comme payé", all_paid: "Tout est payé", other_amount: "Autre montant", confirm_paid: "Marquer {a} comme payés à {n} ?", pay_note_month: "Salaire de {m}",
  year_summary: "Bilan de l'année {y}", rest_cumul: "Reste (cumulé)", charges_year_total: "Total des charges {y}" });
Object.assign(window.I18N.en, { mark_paid: "Mark as paid", all_paid: "All paid", other_amount: "Other amount", confirm_paid: "Mark {a} as paid to {n}?", pay_note_month: "Pay for {m}",
  year_summary: "{y} summary", rest_cumul: "Left (cumulative)", charges_year_total: "Total costs {y}" });
Object.assign(window.I18N.id, { mark_paid: "Tandai sudah dibayar", all_paid: "Sudah lunas", other_amount: "Jumlah lain", confirm_paid: "Tandai {a} sudah dibayar ke {n}?", pay_note_month: "Gaji {m}",
  year_summary: "Ringkasan {y}", rest_cumul: "Sisa (kumulatif)", charges_year_total: "Total biaya {y}" });
Object.assign(window.I18N.fr, { tab_salary: "Salaire", salary_title: "Mon salaire {y}", to_receive_month: "Reste à toucher · {m}", received_year: "Déjà touché en {y}", to_receive_year: "Reste à toucher en {y}",
  earned: "Gagné", received: "Touché", to_receive: "Reste", purchases_refund: "Achats à rembourser", salary_tab_hint: "Gagné = salaire + achats que tu as payés + primes. Touché = ce qui t'a déjà été versé." });
Object.assign(window.I18N.en, { tab_salary: "Pay", salary_title: "My pay {y}", to_receive_month: "Still to receive · {m}", received_year: "Received in {y}", to_receive_year: "Still to receive in {y}",
  earned: "Earned", received: "Received", to_receive: "Left", purchases_refund: "Purchases to refund", salary_tab_hint: "Earned = pay + purchases you paid + bonuses. Received = what has been paid to you." });
Object.assign(window.I18N.id, { tab_salary: "Gaji", salary_title: "Gaji saya {y}", to_receive_month: "Belum diterima · {m}", received_year: "Sudah diterima {y}", to_receive_year: "Belum diterima {y}",
  earned: "Hak", received: "Diterima", to_receive: "Sisa", purchases_refund: "Belanja diganti", salary_tab_hint: "Hak = gaji + belanja yang kamu bayar + bonus. Diterima = yang sudah dibayarkan." });
Object.assign(window.I18N.fr, { bonus_badges: "Badges prime", bonus_badges_hint: "Un badge doré à chaque prime reçue. 💎 dès la 5e, 🏆 dès la 10e.", bonus_badge_n: "Prime n°{n}" });
Object.assign(window.I18N.en, { bonus_badges: "Bonus badges", bonus_badges_hint: "A golden badge for every bonus received. 💎 from the 5th, 🏆 from the 10th.", bonus_badge_n: "Bonus #{n}" });
Object.assign(window.I18N.id, { bonus_badges: "Lencana bonus", bonus_badges_hint: "Lencana emas untuk setiap bonus. 💎 mulai ke-5, 🏆 mulai ke-10.", bonus_badge_n: "Bonus ke-{n}" });
Object.assign(window.I18N.fr, { bonus_badges: "Étoiles prime", bonus_badges_hint: "Une étoile dorée, à part des niveaux, pour chaque prime reçue. Elle s'ajoute à côté de ton niveau." });
Object.assign(window.I18N.en, { bonus_badges: "Bonus stars", bonus_badges_hint: "A golden star, separate from levels, for every bonus received. It shows next to your level." });
Object.assign(window.I18N.id, { bonus_badges: "Bintang bonus", bonus_badges_hint: "Bintang emas, terpisah dari level, untuk setiap bonus. Tampil di samping levelmu." });
Object.assign(window.I18N.fr, { see_level: "Voir ce niveau", level_unlocked: "Niveau débloqué !", level_locked_n: "Encore {n} points pour le débloquer.", level_locked: "Pas encore débloqué.",
  levels_hint: "Du plus doux au plus épicé, puis l'alcool et les légendes de Bali. Clique sur une icône pour la voir en grand." });
Object.assign(window.I18N.en, { see_level: "See this level", level_unlocked: "Level unlocked!", level_locked_n: "{n} more points to unlock it.", level_locked: "Not unlocked yet.",
  levels_hint: "From the mildest to the spiciest, then the drinks and Bali's legends. Tap an icon to see it big." });
Object.assign(window.I18N.id, { see_level: "Lihat level ini", level_unlocked: "Level terbuka!", level_locked_n: "Kurang {n} poin untuk membukanya.", level_locked: "Belum terbuka.",
  levels_hint: "Dari yang paling manis sampai paling pedas, lalu minuman dan legenda Bali. Klik ikon untuk melihat lebih besar." });
Object.assign(window.I18N.fr, { estimated: "(estimé)", adr_est_hint: "Booking ne donne pas le montant par séjour : revenu net des factures mensuelles divisé par les nuits Booking des mêmes mois." });
Object.assign(window.I18N.en, { estimated: "(estimated)", adr_est_hint: "Booking gives no amount per stay: net revenue from monthly invoices divided by Booking nights in the same months." });
Object.assign(window.I18N.id, { estimated: "(perkiraan)", adr_est_hint: "Booking tidak memberi jumlah per tamu: pendapatan bersih dari tagihan bulanan dibagi malam Booking di bulan yang sama." });
Object.assign(window.I18N.fr, { rep_4w: "4 semaines", rep_3m: "3 mois", rep_6m: "6 mois", rep_12m: "12 mois", rep_all: "Tout", rep_custom: "Dates…",
  rep_vs: "comparé au {a} → {b}", rep_count: "{n} rapport(s) dans la période", rep_none: "Aucun rapport dans cette période (dernier : {d}).",
  rep_avg: "(moy.)", rep_sum: "(total)", rep_period: "Période choisie", rep_prev: "Période précédente", rep_from: "Du", rep_to: "Au" });
Object.assign(window.I18N.en, { rep_4w: "4 weeks", rep_3m: "3 months", rep_6m: "6 months", rep_12m: "12 months", rep_all: "All", rep_custom: "Dates…",
  rep_vs: "vs {a} → {b}", rep_count: "{n} report(s) in period", rep_none: "No report in this period (latest: {d}).",
  rep_avg: "(avg)", rep_sum: "(total)", rep_period: "Selected period", rep_prev: "Previous period", rep_from: "From", rep_to: "To" });
Object.assign(window.I18N.id, { rep_4w: "4 minggu", rep_3m: "3 bulan", rep_6m: "6 bulan", rep_12m: "12 bulan", rep_all: "Semua", rep_custom: "Tanggal…",
  rep_vs: "dibanding {a} → {b}", rep_count: "{n} laporan dalam periode", rep_none: "Tidak ada laporan di periode ini (terakhir: {d}).",
  rep_avg: "(rata-rata)", rep_sum: "(total)", rep_period: "Periode dipilih", rep_prev: "Periode sebelumnya", rep_from: "Dari", rep_to: "Sampai" });
Object.assign(window.I18N.fr, { past_assigned: "Précédentes (travail accompli)" });
Object.assign(window.I18N.en, { past_assigned: "Past (work completed)" });
Object.assign(window.I18N.id, { past_assigned: "Sebelumnya (pekerjaan selesai)" });
Object.assign(window.I18N.fr, { undo_report: "Annuler cette déclaration", undo_report_confirm: "Annuler cette déclaration ? Le séjour repassera dans les affectations à venir." });
Object.assign(window.I18N.en, { undo_report: "Undo this report", undo_report_confirm: "Undo this report? The stay will go back to upcoming assignments." });
Object.assign(window.I18N.id, { undo_report: "Batalkan laporan ini", undo_report_confirm: "Batalkan laporan ini? Tamu akan kembali ke tugas mendatang." });
Object.assign(window.I18N.fr, { edit_report: "Modifier", edit_report_title: "Modifier la déclaration", cancel_edit: "Annuler la modification" });
Object.assign(window.I18N.en, { edit_report: "Edit", edit_report_title: "Edit report", cancel_edit: "Cancel edit" });
Object.assign(window.I18N.id, { edit_report: "Ubah", edit_report_title: "Ubah laporan", cancel_edit: "Batal ubah" });
Object.assign(window.I18N.fr, { done_by: "Fait par {n}" });
Object.assign(window.I18N.en, { done_by: "Done by {n}" });
Object.assign(window.I18N.id, { done_by: "Dikerjakan oleh {n}" });
Object.assign(window.I18N.fr, { country_title: "Pays des réservants (Booking)", country_none: "Pas encore de pays renseigné pour cette période." });
Object.assign(window.I18N.en, { country_title: "Booker countries (Booking)", country_none: "No country recorded for this period yet." });
Object.assign(window.I18N.id, { country_title: "Negara pemesan (Booking)", country_none: "Belum ada negara tercatat untuk periode ini." });
Object.assign(window.I18N.fr, { monthly_compare_title: "Revenus mensuels : {y} contre {p} (toutes plateformes, €)", monthly_compare_note: "Versements nets par mois d'arrivée des séjours, toutes plateformes confondues.", monthly_compare_totals: "Depuis janvier : {a} contre {b} sur la même période en {p}, soit {pct}." });
Object.assign(window.I18N.en, { monthly_compare_title: "Monthly revenue: {y} vs {p} (all platforms, €)", monthly_compare_note: "Net payouts by stay arrival month, all platforms combined.", monthly_compare_totals: "Since January: {a} vs {b} over the same period in {p}, i.e. {pct}." });
Object.assign(window.I18N.id, { monthly_compare_title: "Pendapatan bulanan: {y} vs {p} (semua platform, €)", monthly_compare_note: "Pembayaran bersih menurut bulan kedatangan menginap, semua platform.", monthly_compare_totals: "Sejak Januari: {a} vs {b} pada periode sama {p}, yaitu {pct}." });

Object.assign(window.I18N.fr, { filter_status: "Statut", filter_all: "Tous", filter_all_cats: "Toutes les catégories", columns_title: "Colonnes affichées et ordre", move_up: "Monter", move_down: "Descendre", costs_confirmed_total: "Coûts confirmés", costs_todo_total: "Coûts restants à faire", costs_grand_total: "Total général (confirmé + à faire)" });
Object.assign(window.I18N.en, { filter_status: "Status", filter_all: "All", filter_all_cats: "All categories", columns_title: "Visible columns and order", move_up: "Move up", move_down: "Move down", costs_confirmed_total: "Confirmed costs", costs_todo_total: "Costs left to do", costs_grand_total: "Grand total (confirmed + to do)" });
Object.assign(window.I18N.id, { filter_status: "Status", filter_all: "Semua", filter_all_cats: "Semua kategori", columns_title: "Kolom yang tampil dan urutannya", move_up: "Naikkan", move_down: "Turunkan", costs_confirmed_total: "Biaya terkonfirmasi", costs_todo_total: "Biaya belum dilakukan", costs_grand_total: "Total keseluruhan (terkonfirmasi + belum)" });

Object.assign(window.I18N.fr, { last_seen: "Dernière connexion", never_seen: "Jamais" });
Object.assign(window.I18N.en, { last_seen: "Last sign-in", never_seen: "Never" });
Object.assign(window.I18N.id, { last_seen: "Terakhir masuk", never_seen: "Belum pernah" });

Object.assign(window.I18N.fr, { booker_country: "Pays (code 2 lettres)", booker_city: "Ville" });
Object.assign(window.I18N.en, { booker_country: "Country (2-letter code)", booker_city: "City" });
Object.assign(window.I18N.id, { booker_country: "Negara (kode 2 huruf)", booker_city: "Kota" });

Object.assign(window.I18N.fr, { tasks_title: "Demandes de travail en cours", my_tasks: "Mes demandes de travail", task_new: "Nouvelle demande de travail", task_kind: "Type de travail", task_note: "Consigne", task_create: "Créer la demande", task_created: "Demande créée ✓", task_none: "Aucune demande en cours.", tasks_done: "Demandes terminées", task_unassigned: "Non affectée", task_delete_confirm: "Supprimer cette demande de travail ?", task_link: "Demande de travail", task_none_link: "— sans demande —", checkin_needs_stay: "Choisis le séjour du check-in.", assigned: "Check-in à venir (séjours)", my_jobs: "Mes check-in", cleaning_by: "Check-in par", cleaning_by2: "2e personne (facultatif)" });
Object.assign(window.I18N.en, { tasks_title: "Open work requests", my_tasks: "My work requests", task_new: "New work request", task_kind: "Type of work", task_note: "Instructions", task_create: "Create request", task_created: "Request created ✓", task_none: "No open request.", tasks_done: "Completed requests", task_unassigned: "Not assigned", task_delete_confirm: "Delete this work request?", task_link: "Work request", task_none_link: "— no request —", checkin_needs_stay: "Pick the stay for this check-in.", assigned: "Upcoming check-ins (stays)", my_jobs: "My check-ins", cleaning_by: "Check-in by" });
Object.assign(window.I18N.id, { tasks_title: "Permintaan kerja aktif", my_tasks: "Permintaan kerja saya", task_new: "Permintaan kerja baru", task_kind: "Jenis pekerjaan", task_note: "Instruksi", task_create: "Buat permintaan", task_created: "Permintaan dibuat ✓", task_none: "Tidak ada permintaan aktif.", tasks_done: "Permintaan selesai", task_unassigned: "Belum ditugaskan", task_delete_confirm: "Hapus permintaan kerja ini?", task_link: "Permintaan kerja", task_none_link: "— tanpa permintaan —", checkin_needs_stay: "Pilih tamu untuk check-in ini.", assigned: "Check-in berikutnya (tamu)", my_jobs: "Check-in saya", cleaning_by: "Check-in oleh" });
Object.assign(window.I18N.fr, { k_checkin: "Check-in (préparation)", no_my_jobs: "Aucun check-in ne t'est affecté pour l'instant." });
Object.assign(window.I18N.en, { k_checkin: "Check-in (preparation)", no_my_jobs: "No check-in assigned to you yet." });
Object.assign(window.I18N.id, { k_checkin: "Check-in (persiapan)", no_my_jobs: "Belum ada check-in untukmu." });
Object.assign(window.I18N.fr, { kitchen_prep: "Cuisine prête", kp_oeufs: "Œufs", kp_pain: "Pain", kp_cafe: "Café", kp_the: "Thé", kp_confiture: "Confiture", kp_indomie: "Indomie", kp_energen: "Energen", kp_water_dispenser: "Fontaine à eau", kp_water_supply: "Réserve d'eau vérifiée" });
Object.assign(window.I18N.en, { kitchen_prep: "Kitchen ready", kp_oeufs: "Eggs", kp_pain: "Bread", kp_cafe: "Coffee", kp_the: "Tea", kp_confiture: "Jam", kp_indomie: "Indomie", kp_energen: "Energen", kp_water_dispenser: "Water dispenser", kp_water_supply: "Water supply checked" });
Object.assign(window.I18N.id, { kitchen_prep: "Dapur siap", kp_oeufs: "Telur", kp_pain: "Roti", kp_cafe: "Kopi", kp_the: "Teh", kp_confiture: "Selai", kp_indomie: "Indomie", kp_energen: "Energen", kp_water_dispenser: "Dispenser air", kp_water_supply: "Persediaan air dicek" });
Object.assign(window.I18N.fr, { o_terrasse: "Terrasse de devant", o_terrasse_arriere: "Terrasse de derrière", travellers_opt: "Voyageurs, si tu les as croisés (facultatif)" });
Object.assign(window.I18N.en, { o_terrasse: "Front terrace", o_terrasse_arriere: "Back terrace", travellers_opt: "Guests, if you met them (optional)" });
Object.assign(window.I18N.id, { o_terrasse: "Teras depan", o_terrasse_arriere: "Teras belakang", travellers_opt: "Tamu, jika bertemu (opsional)" });
Object.assign(window.I18N.fr, { task_new: "Nouvelle demande de ménage", tasks_title: "Demandes de ménage en cours", my_tasks: "Mes demandes de ménage", tasks_done: "Demandes de ménage terminées", task_link: "Demande de ménage", task_delete_confirm: "Supprimer cette demande de ménage ?" });
Object.assign(window.I18N.en, { task_new: "New cleaning request", tasks_title: "Open cleaning requests", my_tasks: "My cleaning requests", tasks_done: "Completed cleaning requests", task_link: "Cleaning request", task_delete_confirm: "Delete this cleaning request?" });
Object.assign(window.I18N.id, { task_new: "Permintaan bersih-bersih baru", tasks_title: "Permintaan bersih-bersih aktif", my_tasks: "Permintaan bersih-bersih saya", tasks_done: "Permintaan bersih-bersih selesai", task_link: "Permintaan bersih-bersih", task_delete_confirm: "Hapus permintaan bersih-bersih ini?" });
Object.assign(window.I18N.fr, { translate: "Traduire" }); Object.assign(window.I18N.en, { translate: "Translate" }); Object.assign(window.I18N.id, { translate: "Terjemahkan" });
Object.assign(window.I18N.fr, { villa_state: "État de la villa avant le ménage" }); Object.assign(window.I18N.en, { villa_state: "Villa condition before cleaning" }); Object.assign(window.I18N.id, { villa_state: "Kondisi vila sebelum dibersihkan" });
Object.assign(window.I18N.fr, { guests_unknown: "Nombre de voyageurs non renseigné dans le séjour" }); Object.assign(window.I18N.en, { guests_unknown: "Number of guests not set on the stay" }); Object.assign(window.I18N.id, { guests_unknown: "Jumlah tamu belum diisi di data menginap" });
Object.assign(window.I18N.fr, { task_new: "Nouvelle demande de travail", tasks_title: "Demandes de travail en cours", my_tasks: "Mes demandes de travail", tasks_done: "Demandes de travail terminées", task_link: "Demande de travail", task_delete_confirm: "Supprimer cette demande de travail ?" });
Object.assign(window.I18N.en, { task_new: "New work request", tasks_title: "Open work requests", my_tasks: "My work requests", tasks_done: "Completed work requests", task_link: "Work request", task_delete_confirm: "Delete this work request?" });
Object.assign(window.I18N.id, { task_new: "Permintaan kerja baru", tasks_title: "Permintaan kerja aktif", my_tasks: "Permintaan kerja saya", tasks_done: "Permintaan kerja selesai", task_link: "Permintaan kerja", task_delete_confirm: "Hapus permintaan kerja ini?" });
Object.assign(window.I18N.fr, { b_chaise_bebe: "Chaise bébé" }); Object.assign(window.I18N.en, { b_chaise_bebe: "High chair" }); Object.assign(window.I18N.id, { b_chaise_bebe: "Kursi makan bayi" });
Object.assign(window.I18N.fr, { kitchen_prep: "Cuisine" }); Object.assign(window.I18N.en, { kitchen_prep: "Kitchen" }); Object.assign(window.I18N.id, { kitchen_prep: "Dapur" });
Object.assign(window.I18N.fr, { to_prepare: "À préparer" }); Object.assign(window.I18N.en, { to_prepare: "To prepare" }); Object.assign(window.I18N.id, { to_prepare: "Perlu disiapkan" });
Object.assign(window.I18N.fr, { daily_quick: ["Produits ménagers", "Œufs", "Café", "Lait", "Pain", "Eau", "Fruits", "Indomie", "Energen", "Confiture", "Autre"] });
Object.assign(window.I18N.en, { daily_quick: ["Cleaning products", "Eggs", "Coffee", "Milk", "Bread", "Water", "Fruit", "Indomie", "Energen", "Jam", "Other"] });
Object.assign(window.I18N.id, { daily_quick: ["Sabun & pembersih", "Telur", "Kopi", "Susu", "Roti", "Air galon", "Buah", "Indomie", "Energen", "Selai", "Lainnya"] });
Object.assign(window.I18N.fr, { tax_estimate_title: "Estimation de l'impôt ({p} % du revenu)", tax_year: "Année {y}", tax_no_rate: "Saisis le taux d'impôt en bas de la page.", tax_estimate_note: "Calcul : taux × revenu brut des séjours du mois (par mois d'arrivée). Les mois à venir ne comptent que les séjours déjà enregistrés." });
Object.assign(window.I18N.en, { tax_estimate_title: "Estimated tax ({p}% of revenue)", tax_year: "Year {y}", tax_no_rate: "Enter the tax rate at the bottom of the page.", tax_estimate_note: "Rate × the month's revenue from stays (by arrival month). Future months only count stays already recorded." });
Object.assign(window.I18N.id, { tax_estimate_title: "Perkiraan pajak ({p}% dari pendapatan)", tax_year: "Tahun {y}", tax_no_rate: "Isi tarif pajak di bagian bawah halaman.", tax_estimate_note: "Tarif × pendapatan menginap bulan itu (berdasarkan bulan check-in)." });
Object.assign(window.I18N.fr, { tax_estimate_note: "Calcul : taux × revenus des séjours du mois (versements reçus des plateformes, par mois d'arrivée). Les mois à venir ne comptent que les séjours déjà enregistrés." });
Object.assign(window.I18N.en, { tax_estimate_note: "Rate × the month's stay revenue (payouts from platforms, by arrival month). Future months only count stays already recorded." });
Object.assign(window.I18N.id, { tax_estimate_note: "Tarif × pendapatan menginap bulan itu (pembayaran dari platform, berdasarkan bulan check-in)." });
Object.assign(window.I18N.fr, { country_title: "Pays des voyageurs (toutes plateformes)", country_title_p: "Pays des voyageurs (depuis le début)" });
Object.assign(window.I18N.en, { country_title: "Guest countries (all platforms)", country_title_p: "Guest countries (all time)" });
Object.assign(window.I18N.id, { country_title: "Negara tamu (semua platform)", country_title_p: "Negara tamu (sejak awal)" });
Object.assign(window.I18N.fr, { country_unknown: "Inconnu" }); Object.assign(window.I18N.en, { country_unknown: "Unknown" }); Object.assign(window.I18N.id, { country_unknown: "Tidak diketahui" });

Object.assign(window.I18N.fr, { country_title_y: "Pays des voyageurs en {y}", country_title: "Pays des voyageurs (global, toutes années et plateformes)" });
Object.assign(window.I18N.en, { country_title_y: "Guest countries in {y}", country_title: "Guest countries (overall, all years and platforms)" });
Object.assign(window.I18N.id, { country_title_y: "Negara tamu pada {y}", country_title: "Negara tamu (global, semua tahun dan platform)" });
Object.assign(window.I18N.fr, { country_title_cur: "Pays des voyageurs de l'année en cours" });
Object.assign(window.I18N.en, { country_title_cur: "Guest countries this year" });
Object.assign(window.I18N.id, { country_title_cur: "Negara tamu tahun ini" });
Object.assign(window.I18N.fr, { gross_h: "Brut", net_h: "Net" });
Object.assign(window.I18N.en, { gross_h: "Gross", net_h: "Net" });
Object.assign(window.I18N.id, { gross_h: "Kotor", net_h: "Bersih" });
Object.assign(window.I18N.fr, { country_heading: "Pays des voyageurs", country_since_start: "Depuis le début", country_cur_year: "Année en cours ({y})" });
Object.assign(window.I18N.en, { country_heading: "Guest countries", country_since_start: "Since the beginning", country_cur_year: "Current year ({y})" });
Object.assign(window.I18N.id, { country_heading: "Negara tamu", country_since_start: "Sejak awal", country_cur_year: "Tahun ini ({y})" });
Object.assign(window.I18N.fr, { total_both: "Total (IDR et EUR)" });
Object.assign(window.I18N.en, { total_both: "Total (IDR and EUR)" });
Object.assign(window.I18N.id, { total_both: "Total (IDR dan EUR)" });
Object.assign(window.I18N.fr, { tabs_short_daily: "Courses", tabs_short_salary: "Salaire" });
Object.assign(window.I18N.en, { tabs_short_daily: "Shopping", tabs_short_salary: "Pay" });
Object.assign(window.I18N.id, { tabs_short_daily: "Belanja", tabs_short_salary: "Gaji" });
Object.assign(window.I18N.fr, { tabs_short_stats: "Stats" });
Object.assign(window.I18N.en, { tabs_short_stats: "Stats" });
Object.assign(window.I18N.id, { tabs_short_stats: "Statistik" });

Object.assign(window.I18N.fr, { sync_now: "Synchroniser les calendriers maintenant", sync_running: "Synchronisation en cours… (environ 15 secondes)", sync_error: "La synchronisation a échoué :" });
Object.assign(window.I18N.en, { sync_now: "Sync calendars now", sync_running: "Syncing… (about 15 seconds)", sync_error: "Sync failed:" });
Object.assign(window.I18N.id, { sync_now: "Sinkronkan kalender sekarang", sync_running: "Sedang sinkronisasi… (sekitar 15 detik)", sync_error: "Sinkronisasi gagal:" });

Object.assign(window.I18N.fr, { rep_next: "Prochain rapport attendu vers le {d} (estimation)" });
Object.assign(window.I18N.en, { rep_next: "Next report expected around {d} (estimate)" });
Object.assign(window.I18N.id, { rep_next: "Laporan berikutnya diperkirakan sekitar {d} (perkiraan)" });

Object.assign(window.I18N.fr, { est_legend: "Estimé (Booking, facture pas encore reçue)", est_title: "≈ {v} estimés" });
Object.assign(window.I18N.en, { est_legend: "Estimated (Booking, invoice not received yet)", est_title: "≈ {v} estimated" });
Object.assign(window.I18N.id, { est_legend: "Perkiraan (Booking, faktur belum diterima)", est_title: "≈ {v} perkiraan" });

Object.assign(window.I18N.fr, { est_total: "+ estimé Booking : ≈ {idr} / ≈ {eur}" });
Object.assign(window.I18N.en, { est_total: "+ Booking estimate: ≈ {idr} / ≈ {eur}" });
Object.assign(window.I18N.id, { est_total: "+ perkiraan Booking: ≈ {idr} / ≈ {eur}" });

Object.assign(window.I18N.fr, { est_total: "estimé Booking ≈ {eur}" });
Object.assign(window.I18N.en, { est_total: "Booking est. ≈ {eur}" });
Object.assign(window.I18N.id, { est_total: "perkiraan Booking ≈ {eur}" });

Object.assign(window.I18N.fr, { shop_wa_to: "Envoyer la liste à :", shop_wa_send: "Envoyer la liste par WhatsApp", shop_wa_who: "Destinataire" });
Object.assign(window.I18N.en, { shop_wa_to: "Send the list to:", shop_wa_send: "Send the list on WhatsApp", shop_wa_who: "Recipient" });
Object.assign(window.I18N.id, { shop_wa_to: "Kirim daftar ke:", shop_wa_send: "Kirim daftar lewat WhatsApp", shop_wa_who: "Penerima" });

Object.assign(window.I18N.fr, { task_new_btn: "Créer une demande de travail", work_finished: "Terminé" });
Object.assign(window.I18N.en, { task_new_btn: "Create a work request", work_finished: "Done" });
Object.assign(window.I18N.id, { task_new_btn: "Buat permintaan kerja", work_finished: "Selesai" });
Object.assign(window.I18N.fr, { assigned: "Check-in à venir" });
Object.assign(window.I18N.en, { assigned: "Upcoming check-ins" });
Object.assign(window.I18N.id, { assigned: "Check-in mendatang" });
Object.assign(window.I18N.fr, { task_new_short: "Demande" });
Object.assign(window.I18N.en, { task_new_short: "Request" });
Object.assign(window.I18N.id, { task_new_short: "Permintaan" });
Object.assign(window.I18N.fr, { tomorrow: "Demain", tmr_arrival: "Arrivée demain : prévoir le check-in", tmr_departure: "Départ demain : prévoir le ménage" });
Object.assign(window.I18N.en, { tomorrow: "Tomorrow", tmr_arrival: "Arrival tomorrow: prepare check-in", tmr_departure: "Departure tomorrow: cleaning needed" });
Object.assign(window.I18N.id, { tomorrow: "Besok", tmr_arrival: "Tamu tiba besok: siapkan check-in", tmr_departure: "Tamu pergi besok: perlu bersih-bersih" });
Object.assign(window.I18N.fr, { older_reports: "Rapports plus anciens", shop_select_all: "Tout sélectionner" });
Object.assign(window.I18N.en, { older_reports: "Older reports", shop_select_all: "Select all" });
Object.assign(window.I18N.id, { older_reports: "Laporan lama", shop_select_all: "Pilih semua" });
Object.assign(window.I18N.fr, { stay_reports: "Rapports de ce séjour" });
Object.assign(window.I18N.en, { stay_reports: "Reports for this stay" });
Object.assign(window.I18N.id, { stay_reports: "Laporan untuk menginap ini" });
Object.assign(window.I18N.fr, { fc_title: "Prévision des 3 prochains mois", fc_nodata: "Pas assez de données pour estimer un prix moyen par nuit.", fc_booked: "Déjà réservé", fc_hope: "Encore possible",
  fc_line: "{n} nuits réservées sur {d} · entre {lo} et {hi} (jusqu'à {e} nuits de plus, selon {o} % d'occupation habituelle)",
  fc_note: "Indicatif : prix moyen par nuit sur 12 mois ≈ {adr}, occupation du même mois l'an dernier. Avec un an de données, c'est une fourchette, pas une promesse." });
Object.assign(window.I18N.en, { fc_title: "Next 3 months forecast", fc_nodata: "Not enough data to estimate an average nightly rate.", fc_booked: "Already booked", fc_hope: "Still possible",
  fc_line: "{n} nights booked of {d} · between {lo} and {hi} (up to {e} more nights, based on {o}% usual occupancy)",
  fc_note: "Indicative: 12-month average nightly rate ≈ {adr} and last year's occupancy for the same month. With one year of data, treat it as a range, not a promise." });
Object.assign(window.I18N.id, { fc_title: "Prakiraan 3 bulan ke depan", fc_nodata: "Data belum cukup untuk memperkirakan tarif rata-rata per malam.", fc_booked: "Sudah dipesan", fc_hope: "Masih mungkin",
  fc_line: "{n} malam dipesan dari {d} · antara {lo} dan {hi} (hingga {e} malam lagi, hunian biasa {o}%)",
  fc_note: "Perkiraan: tarif rata-rata per malam 12 bulan ≈ {adr}, hunian bulan yang sama tahun lalu. Dengan data satu tahun, ini hanya kisaran." });
Object.assign(window.I18N.fr, { see_more: "Voir la suite", fc_line: "{n} nuits réservées sur {d} · entre {lo} et {hi} (jusqu'à {e} nuit(s) de plus, selon {o} % d'occupation habituelle)" });
Object.assign(window.I18N.en, { see_more: "See more" });
Object.assign(window.I18N.id, { see_more: "Lihat selanjutnya" });
Object.assign(window.I18N.fr, { rev_total_sel: "Total (mois choisis)" });
Object.assign(window.I18N.en, { rev_total_sel: "Total (selected months)" });
Object.assign(window.I18N.id, { rev_total_sel: "Total (bulan dipilih)" });
Object.assign(window.I18N.fr, { fc_line: "{n}/{d} nuits · {lo} à {hi}", fc_note: "Indicatif (≈ {adr} la nuit, occupation de l'an dernier)." });
Object.assign(window.I18N.en, { fc_line: "{n}/{d} nights · {lo} to {hi}", fc_note: "Indicative (≈ {adr}/night, last year's occupancy)." });
Object.assign(window.I18N.id, { fc_line: "{n}/{d} malam · {lo} s/d {hi}", fc_note: "Perkiraan (≈ {adr}/malam, hunian tahun lalu)." });
Object.assign(window.I18N.fr, { fc_title: "Prévision des 12 prochains mois", fc_total: "Sur 12 mois : déjà réservé {lo}, jusqu'à {hi} avec l'occupation habituelle.", fc_note: "Indicatif : ≈ {adr} la nuit en moyenne, occupation des mêmes mois l'an dernier. Avec un an de données, c'est une fourchette." });
Object.assign(window.I18N.en, { fc_title: "Next 12 months forecast", fc_total: "Over 12 months: {lo} booked, up to {hi} at usual occupancy.", fc_note: "Indicative: ≈ {adr}/night average, last year's occupancy for the same months. With one year of data, it is a range." });
Object.assign(window.I18N.id, { fc_title: "Prakiraan 12 bulan ke depan", fc_total: "Selama 12 bulan: sudah dipesan {lo}, hingga {hi} dengan hunian biasa.", fc_note: "Perkiraan: ≈ {adr}/malam, hunian bulan yang sama tahun lalu. Dengan data satu tahun, ini hanya kisaran." });
Object.assign(window.I18N.fr, { pets: "Animaux", pet_chat: "Chat", pet_chien: "Chien", pet_autre: "Autre", pet_warning: "Attention : les animaux sont acceptés uniquement sur demande et doivent être annoncés avant l'arrivée.", pet_badge: "Animal signalé au check-in" });
Object.assign(window.I18N.en, { pets: "Pets", pet_chat: "Cat", pet_chien: "Dog", pet_autre: "Other", pet_warning: "Warning: pets are only accepted on request and must be announced before arrival.", pet_badge: "Pet reported at check-in" });
Object.assign(window.I18N.id, { pets: "Hewan", pet_chat: "Kucing", pet_chien: "Anjing", pet_autre: "Lainnya", pet_warning: "Perhatian: hewan hanya diterima atas permintaan dan harus diberitahukan sebelum kedatangan.", pet_badge: "Hewan dilaporkan saat check-in" });
Object.assign(window.I18N.fr, { pet_allowed: "Animal autorisé", pet_badge: "Animal signalé, non autorisé !" });
Object.assign(window.I18N.en, { pet_allowed: "Pet allowed", pet_badge: "Pet reported, not allowed!" });
Object.assign(window.I18N.id, { pet_allowed: "Hewan diizinkan", pet_badge: "Hewan dilaporkan, tidak diizinkan!" });
Object.assign(window.I18N.fr, { rev_total_year: "Total année" });
Object.assign(window.I18N.en, { rev_total_year: "Year total" });
Object.assign(window.I18N.id, { rev_total_year: "Total tahun" });
Object.assign(window.I18N.fr, { rev_months_shown: "Mois affichés", rev_months_n: "{n} mois" });
Object.assign(window.I18N.en, { rev_months_shown: "Months shown", rev_months_n: "{n} months" });
Object.assign(window.I18N.id, { rev_months_shown: "Bulan ditampilkan", rev_months_n: "{n} bulan" });
Object.assign(window.I18N.fr, { roll_title: "Revenus mensuels · 12 derniers mois", roll_title_fc: "Prévision · 12 prochains mois", roll_cur: "Récent", roll_prev: "An d'avant", roll_totals: "12 derniers mois : {a} · un an avant : {b} ({pct})", roll_hint: "Flèche › : prévision des 12 prochains mois." });
Object.assign(window.I18N.en, { roll_title: "Monthly revenue · last 12 months", roll_title_fc: "Forecast · next 12 months", roll_cur: "Recent", roll_prev: "Year before", roll_totals: "Last 12 months: {a} · a year earlier: {b} ({pct})", roll_hint: "Arrow ›: forecast for the next 12 months." });
Object.assign(window.I18N.id, { roll_title: "Pendapatan bulanan · 12 bulan terakhir", roll_title_fc: "Prakiraan · 12 bulan ke depan", roll_cur: "Terbaru", roll_prev: "Tahun lalu", roll_totals: "12 bulan terakhir: {a} · setahun lalu: {b} ({pct})", roll_hint: "Panah ›: prakiraan 12 bulan ke depan." });
Object.assign(window.I18N.fr, { occ_future_note: "Année à venir : seulement les réservations déjà planifiées." });
Object.assign(window.I18N.en, { occ_future_note: "Upcoming year: only the stays already booked." });
Object.assign(window.I18N.id, { occ_future_note: "Tahun mendatang: hanya reservasi yang sudah terjadwal." });
Object.assign(window.I18N.fr, { tax_estimate_note: "Calcul : taux × revenu brut des séjours du mois (par mois d'arrivée), hors séjours Direct (non imposés). Les mois à venir ne comptent que les séjours déjà enregistrés." });
Object.assign(window.I18N.en, { tax_estimate_note: "Rate × the month's revenue from stays (by arrival month), excluding Direct stays (not taxed). Future months only count stays already recorded." });
Object.assign(window.I18N.id, { tax_estimate_note: "Tarif × pendapatan menginap bulan itu (berdasarkan bulan check-in), tanpa reservasi Direct (tidak dikenai pajak)." });
Object.assign(window.I18N.fr, { tax_direct_line: "Réservations directes {y} déduites du calcul (non imposées) : {idr} ≈ {eur}" });
Object.assign(window.I18N.en, { tax_direct_line: "Direct bookings {y} deducted from the calculation (not taxed): {idr} ≈ {eur}" });
Object.assign(window.I18N.id, { tax_direct_line: "Reservasi Direct {y} dikurangkan dari perhitungan (tidak dikenai pajak): {idr} ≈ {eur}" });
Object.assign(window.I18N.fr, { report_hint: "(pour un travail fait en dehors des demandes en cours : choisissez ce que vous avez fait, puis validez)" });
Object.assign(window.I18N.en, { report_hint: "(for work done outside the current requests: choose what you did, then confirm)" });
Object.assign(window.I18N.id, { report_hint: "(untuk pekerjaan di luar permintaan yang sedang berjalan: pilih pekerjaan yang sudah Anda lakukan, lalu kirim)" });
Object.assign(window.I18N.fr, { est_legend: "Prévisionnel Booking", fc_ly: "Niveau de l'an dernier (déjà dépassé)", fc_ly_tip: "L'an dernier : {v}" });
Object.assign(window.I18N.en, { est_legend: "Booking forecast", fc_ly: "Last year's level (already exceeded)", fc_ly_tip: "Last year: {v}" });
Object.assign(window.I18N.id, { est_legend: "Prakiraan Booking", fc_ly: "Level tahun lalu (sudah terlampaui)", fc_ly_tip: "Tahun lalu: {v}" });
Object.assign(window.I18N.fr, { subscriptions: "Abonnement Cloudflare" }); Object.assign(window.I18N.en, { subscriptions: "Cloudflare subscription" }); Object.assign(window.I18N.id, { subscriptions: "Langganan Cloudflare" });
Object.assign(window.I18N.fr, { per_year: "an" }); Object.assign(window.I18N.en, { per_year: "year" }); Object.assign(window.I18N.id, { per_year: "tahun" });
Object.assign(window.I18N.fr, { est_title: "Rendement annuel estimé (12 mois)", est_charges: "Charges estimées / an", est_per_month: "par mois", est_hint: "Revenus réels des 12 derniers mois. Salaires, primes et achats quotidiens estimés sur la moyenne suivie ({m}), plus électricité, internet et abonnements annuels. La moyenne s'ajuste chaque mois.", est_booking: "Inclut Booking pas encore facturé, estimé à {v}." });
Object.assign(window.I18N.en, { est_title: "Estimated annual yield (12 months)", est_charges: "Estimated costs / year", est_per_month: "per month", est_hint: "Actual revenue of the last 12 months. Salaries, bonuses and daily purchases estimated from the tracked average ({m}), plus electricity, internet and yearly subscriptions. The average updates every month.", est_booking: "Includes Booking not yet invoiced, estimated at {v}." });
Object.assign(window.I18N.id, { est_title: "Perkiraan imbal hasil tahunan (12 bulan)", est_charges: "Perkiraan biaya / tahun", est_per_month: "per bulan", est_hint: "Pendapatan nyata 12 bulan terakhir. Gaji, bonus dan belanja harian diperkirakan dari rata-rata yang tercatat ({m}), ditambah listrik, internet dan langganan tahunan. Rata-rata diperbarui tiap bulan.", est_booking: "Termasuk Booking yang belum ditagih, diperkirakan {v}." });
