-- =====================================================================
-- Le Nid du Clair de Lune : schéma de la base Supabase
-- À coller dans Supabase > SQL Editor > New query, puis "Run".
-- Peut être relancé sans risque (idempotent).
-- =====================================================================

-- ---------- Profils et rôles ----------
-- admin        : toi. Tout voir, tout modifier, gérer l'équipe.
-- associe      : tout voir et modifier, montants compris.
-- gestionnaire : calendrier, noms, dates, notes. Aucun montant.
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  role       text not null default 'gestionnaire'
             check (role in ('admin','associe','gestionnaire')),
  created_at timestamptz not null default now()
);

-- Crée automatiquement un profil "gestionnaire" pour chaque nouveau compte.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Fonctions de contrôle utilisées par les règles de sécurité (RLS).
create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid())
$$;

create or replace function public.is_finance()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','associe'), false)
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'admin', false)
$$;

-- ---------- Liens iCal (secrets : lisibles par personne côté appli) ----------
create table if not exists public.ical_feeds (
  id         bigint generated always as identity primary key,
  platform   text not null unique
             check (platform in ('Airbnb','Booking.com','Agoda','Trip.com')),
  url        text not null,
  last_sync  timestamptz,
  last_error text
);

-- ---------- Événements bruts des calendriers iCal ----------
create table if not exists public.ical_events (
  id         bigint generated always as identity primary key,
  platform   text not null,
  uid        text not null,
  summary    text,
  start_date date not null,
  end_date   date not null,
  active     boolean not null default true,  -- false = disparu du flux (annulé)
  first_seen timestamptz not null default now(),
  last_seen  timestamptz not null default now(),
  unique (platform, uid)
);

-- ---------- Réservations (sans aucun montant) ----------
create table if not exists public.reservations (
  id          bigint generated always as identity primary key,
  platform    text not null
              check (platform in ('Airbnb','Booking.com','Agoda','Trip.com','Direct')),
  booking_ref text,
  guest_name  text,
  start_date  date not null,
  end_date    date not null,
  status      text not null default 'Confirmée'
              check (status in ('Reçue','Confirmée','Annulée')),
  notes       text,
  source      text not null default 'manuel' check (source in ('email','manuel')),
  updated_at  timestamptz not null default now(),
  check (end_date > start_date)
);
create unique index if not exists reservations_ref_uniq
  on public.reservations (platform, booking_ref) where booking_ref is not null;

-- ---------- Montants (table séparée : invisible pour les gestionnaires) ----------
create table if not exists public.reservation_finances (
  reservation_id bigint primary key references public.reservations(id) on delete cascade,
  payout_idr     numeric(14,2),   -- versement net à l'hôte, en roupies
  fx_eur_idr     numeric(12,4),   -- taux EUR->IDR du jour de la réservation
  booked_on      date,            -- date de la réservation
  updated_at     timestamptz not null default now()
);

-- ---------- Factures mensuelles Booking (montants par mois) ----------
create table if not exists public.booking_invoices (
  month        date primary key,  -- 1er jour du mois des départs
  invoice_no   text,
  sales_idr    numeric(14,2),
  fees_idr     numeric(14,2),     -- commission + frais + TVA
  fx_eur_idr   numeric(12,4),
  invoice_date date
);

-- =====================================================================
-- Sécurité : Row Level Security
-- =====================================================================
alter table public.profiles             enable row level security;
alter table public.ical_feeds           enable row level security;
alter table public.ical_events          enable row level security;
alter table public.reservations         enable row level security;
alter table public.reservation_finances enable row level security;
alter table public.booking_invoices     enable row level security;

-- Supprime les anciennes règles pour pouvoir relancer le script.
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public'
             and tablename in ('profiles','ical_feeds','ical_events','reservations',
                               'reservation_finances','booking_invoices')
  loop execute format('drop policy %I on public.%I', r.policyname, r.tablename); end loop;
end $$;

-- profiles : chacun voit son profil ; l'admin voit et gère tout le monde.
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy profiles_admin_update on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());
create policy profiles_admin_delete on public.profiles for delete
  using (public.is_admin() and id <> auth.uid());

-- ical_feeds : aucune règle = personne ne lit les liens depuis l'appli.
-- Seule la fonction de synchro (clé service) y accède.

-- ical_events : lecture pour tous les membres. Écriture : synchro uniquement.
create policy ical_events_read on public.ical_events for select
  using (public.is_member());

-- reservations : les membres lisent, créent et corrigent (noms, notes, statut).
create policy reservations_read on public.reservations for select
  using (public.is_member());
create policy reservations_insert on public.reservations for insert
  with check (public.is_member());
create policy reservations_update on public.reservations for update
  using (public.is_member()) with check (public.is_member());
create policy reservations_delete on public.reservations for delete
  using (public.is_finance());

-- Montants : admin et associé uniquement.
create policy finances_all on public.reservation_finances for all
  using (public.is_finance()) with check (public.is_finance());
create policy invoices_all on public.booking_invoices for all
  using (public.is_finance()) with check (public.is_finance());

-- Les fonctions ne doivent pas être appelables anonymement.
revoke execute on function public.my_role(), public.is_member(),
  public.is_finance(), public.is_admin() from anon;

-- Horodatage automatique.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists reservations_touch on public.reservations;
create trigger reservations_touch before update on public.reservations
  for each row execute function public.touch_updated_at();
drop trigger if exists finances_touch on public.reservation_finances;
create trigger finances_touch before update on public.reservation_finances
  for each row execute function public.touch_updated_at();
