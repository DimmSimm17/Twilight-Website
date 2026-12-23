-- Run in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run more than once, so you can run it again on your existing database to add the new columns.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null check (char_length(username) between 3 and 20 and username ~ '^[A-Za-z0-9_]+( [A-Za-z0-9_]+)*$')
);

-- Account details copied from auth.users, so you can see them next to the username in the Table Editor.
-- Supabase keeps the real values in auth.users; these are kept in step automatically (see the triggers below).
-- Passwords are NOT stored here: Supabase only keeps a scrambled version, and nobody can read it.
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists created_at timestamptz;
alter table public.profiles add column if not exists email_confirmed_at timestamptz;
alter table public.profiles add column if not exists last_sign_in_at timestamptz;

create unique index if not exists profiles_username_key on public.profiles (lower(username));
alter table public.profiles enable row level security;
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
grant select on public.profiles to authenticated;

-- A new account gets its profile (and details) automatically.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, email, created_at, email_confirmed_at, last_sign_in_at)
  values (new.id, new.raw_user_meta_data ->> 'username', new.email, new.created_at, new.email_confirmed_at, new.last_sign_in_at);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Later changes (a new email, verifying, signing in) are copied across too.
create or replace function public.sync_profile_info() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles
  set email = new.email, email_confirmed_at = new.email_confirmed_at, last_sign_in_at = new.last_sign_in_at
  where id = new.id;
  return new;
end $$;
drop trigger if exists sync_profile_info on auth.users;
create trigger sync_profile_info after update of email, email_confirmed_at, last_sign_in_at on auth.users
  for each row execute function public.sync_profile_info();
revoke execute on function public.sync_profile_info() from public, anon, authenticated;

-- Fill in the accounts that already exist.
update public.profiles p
set email = u.email, created_at = u.created_at, email_confirmed_at = u.email_confirmed_at, last_sign_in_at = u.last_sign_in_at
from auth.users u
where u.id = p.id;

create or replace function public.username_taken(name text) returns boolean
language sql security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where lower(username) = lower(name));
$$;
grant execute on function public.username_taken(text) to anon;

-- The overview view is no longer needed, since profiles now holds these details.
drop view if exists public.account_overview;