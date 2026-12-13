-- Run once in the Supabase SQL Editor, after the other scripts.
alter table public.profiles add column name_changed_at timestamptz, add column email_changed_at timestamptz;

create function public.name_cooldown() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.username is distinct from old.username then
    if old.name_changed_at > now() - interval '14 days' then raise exception 'name_cooldown'; end if;
    new.name_changed_at := now();
  end if;
  return new;
end $$;
create trigger name_cooldown before update of username on public.profiles
  for each row execute function public.name_cooldown();

create function public.email_cooldown() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email is distinct from old.email then
    if exists (select 1 from public.profiles where id = old.id and email_changed_at > now() - interval '90 days') then
      raise exception 'email_cooldown';
    end if;
    update public.profiles set email_changed_at = now() where id = old.id;
  end if;
  return new;
end $$;
create trigger email_cooldown before update of email on auth.users
  for each row execute function public.email_cooldown();
