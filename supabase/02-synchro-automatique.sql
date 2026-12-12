-- =====================================================================
-- Synchronisation iCal automatique toutes les 30 minutes (DÉJÀ INSTALLÉE).
-- Gardé ici pour référence / réinstallation. Les secrets ne sont PAS dans
-- ce fichier : ils sont dans le coffre chiffré (Vault) de Supabase.
-- =====================================================================

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net  with schema extensions;

-- Secrets (à créer une seule fois, valeurs à générer, jamais dans Git) :
--   select vault.create_secret('<longue-chaine-aleatoire>', 'cron_secret');
--   select vault.create_secret('https://<ref>.supabase.co',  'project_url');
--   select vault.create_secret('<autre-chaine-aleatoire>',  'export_key');

create or replace function public.check_cron_secret(s text)
returns boolean language sql stable security definer set search_path = public, vault as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'cron_secret' and decrypted_secret = s)
$$;
revoke execute on function public.check_cron_secret(text) from anon, authenticated, public;
grant execute on function public.check_cron_secret(text) to service_role;

create or replace function public.check_export_key(k text)
returns boolean language sql stable security definer set search_path = public, vault as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'export_key' and decrypted_secret = k)
$$;
revoke execute on function public.check_export_key(text) from anon, authenticated, public;
grant execute on function public.check_export_key(text) to service_role;

-- Droits explicites (les règles RLS s'appliquent en plus).
grant usage on schema public to authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
revoke all on public.profiles, public.ical_feeds, public.ical_events, public.reservations,
  public.reservation_finances, public.booking_invoices from anon;
grant select, update, delete on public.profiles to authenticated;
grant select on public.ical_events to authenticated;
grant select, insert, update, delete on public.reservations, public.reservation_finances,
  public.booking_invoices to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke all on public.ical_feeds from authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'sync-ical-30min';
select cron.schedule('sync-ical-30min', '*/30 * * * *', $$
  select net.http_post(
    url     := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/sync-ical',
    headers := jsonb_build_object('Content-Type', 'application/json',
                 'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    body    := '{}'::jsonb,
    timeout_milliseconds := 60000);
$$);
