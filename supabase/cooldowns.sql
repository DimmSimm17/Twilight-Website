-- Run in the Supabase SQL Editor, after the other scripts. Safe to run more than once.
alter table public.profiles add column if not exists name_changed_at timestamptz;
alter table public.profiles add column if not exists email_changed_at timestamptz;

-- Username: 14 days between changes made by the player on the website.
-- A change made by you in the dashboard (the SQL Editor or Table Editor has no player login) skips the cooldown
-- and does not start the timer.
create or replace function public.name_cooldown() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.username is distinct from old.username then
    if auth.uid() is null then return new; end if;
    if old.name_changed_at > now() - interval '14 days' then raise exception 'name_cooldown'; end if;
    new.name_changed_at := now();
  end if;
  return new;
end $$;
drop trigger if exists name_cooldown on public.profiles;
create trigger name_cooldown before update of username on public.profiles
  for each row execute function public.name_cooldown();

-- Email: 90 days between changes (unchanged).
create or replace function public.email_cooldown() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email is distinct from old.email then
    if exists (select 1 from public.profiles where id = old.id and email_changed_at > now() - interval '90 days') then
      raise exception 'email_cooldown';
    end if;
    update public.profiles set email_changed_at = now() where id = old.id;
  end if;
  return new;
end $$;
drop trigger if exists email_cooldown on auth.users;
create trigger email_cooldown before update of email on auth.users
  for each row execute function public.email_cooldown();

-- ---------- How to use (run as its own query) ----------
-- Let a player change their name again straight away:
--   update public.profiles set name_changed_at = null where lower(username) = lower('TheirName');