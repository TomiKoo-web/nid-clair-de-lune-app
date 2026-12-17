-- Bouton « Synchroniser les calendriers maintenant » (page Calendrier) : lance la fonction sync-ical à la demande.
create or replace function public.force_ical_sync()
returns void language plpgsql security definer set search_path = public, vault, net as $$
begin
  if not public.is_member() then raise exception 'not allowed'; end if;
  perform net.http_post(
    url     := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/sync-ical',
    headers := jsonb_build_object('Content-Type', 'application/json',
                 'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    body    := '{}'::jsonb,
    timeout_milliseconds := 60000);
end $$;
revoke execute on function public.force_ical_sync() from anon, public;
grant execute on function public.force_ical_sync() to authenticated;
