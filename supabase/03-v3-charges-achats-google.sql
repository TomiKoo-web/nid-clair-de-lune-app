-- Version 3 (déjà appliquée sur Supabase, ce fichier sert de référence).
-- Achats quotidiens (ménage + admin), dépenses gérées par l'admin, statistiques Google Maps,
-- "Travail terminé" qui affecte la personne au séjour, coûts fixes électricité / internet.
create table if not exists public.daily_purchases (
  id bigint generated always as identity primary key,
  bought_on date not null default current_date,
  label text not null check (length(label) <= 200),
  cost_idr numeric not null check (cost_idr >= 0),
  notes text check (length(notes) <= 1000),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now());
alter table public.daily_purchases enable row level security;
create policy daily_read on public.daily_purchases for select to authenticated using (is_finance() or my_role() = 'menage');
create policy daily_insert on public.daily_purchases for insert to authenticated with check (is_admin() or (my_role() = 'menage' and created_by = auth.uid()));
create policy daily_update on public.daily_purchases for update to authenticated using (is_admin() or (my_role() = 'menage' and created_by = auth.uid())) with check (is_admin() or (my_role() = 'menage' and created_by = auth.uid()));
create policy daily_delete on public.daily_purchases for delete to authenticated using (is_admin() or (my_role() = 'menage' and created_by = auth.uid()));
drop policy if exists purchases_all on public.purchases;
create policy purchases_read on public.purchases for select to authenticated using (is_finance());
create policy purchases_write on public.purchases for all to authenticated using (is_admin()) with check (is_admin());
create table if not exists public.gmb_stats (month date primary key, profile_views int, searches int, directions int, website_clicks int,
  calls int, chat_clicks int, interactions int, source text default 'email', updated_at timestamptz default now());
create table if not exists public.gmb_reviews (id bigint generated always as identity primary key, author text, rating numeric(2,1),
  body text, review_date date, unique (author, review_date));
-- (RLS : lecture admin + associé, écriture admin ; trigger report_assigns_staff sur work_reports)

-- Liste de courses : tout le monde ajoute / modifie ; "Acheté" (fonction validate_shopping_item)
-- enregistre le coût, la description, l'heure et la personne, et crée la ligne dans daily_purchases.
create table if not exists public.shopping_list (id bigint generated always as identity primary key,
  label text not null, note text, created_at timestamptz not null default now(), created_by uuid, created_by_name text,
  done_at timestamptz, done_by uuid, done_by_name text, cost_idr numeric, daily_purchase_id bigint references public.daily_purchases(id));
