-- Animaux déclarés au check-in (chat, chien, autre)
alter table public.work_reports add column if not exists pets text[] not null default '{}';
alter table public.reservations add column if not exists pets_allowed boolean not null default false;
