-- Run once in the Supabase SQL Editor, after the other scripts.
create table public.stryke_players (
  id uuid primary key references auth.users on delete cascade,
  level int not null default 1,
  xp int not null default 0,
  matches int not null default 0,
  wins int not null default 0,
  eliminations int not null default 0,
  prefs jsonb not null default '{}' check (pg_column_size(prefs) < 2000)
);
-- A game token only opens Stryke data. Only its hash is stored.
create table public.stryke_tokens (
  account uuid primary key references auth.users on delete cascade,
  hash bytea not null unique,
  expires_at timestamptz not null
);
-- No policies: both tables are only reachable through the functions below.
alter table public.stryke_players enable row level security;
alter table public.stryke_tokens enable row level security;

create function public.stryke_issue_token() returns text
language plpgsql security definer set search_path = '' as $$
declare t text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if auth.uid() is null then raise exception 'bad_token'; end if;
  insert into public.stryke_tokens values (auth.uid(), sha256(convert_to(t, 'UTF8')), now() + interval '24 hours')
    on conflict (account) do update set hash = excluded.hash, expires_at = excluded.expires_at;
  insert into public.stryke_players (id) values (auth.uid()) on conflict do nothing;
  return t;
end $$;

-- Loads, and saves preferences when given. Level, XP and stats can't be changed from here.
create function public.stryke_data(token text, new_prefs jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare who uuid;
begin
  select account into who from public.stryke_tokens where hash = sha256(convert_to(token, 'UTF8')) and expires_at > now();
  if who is null then raise exception 'bad_token'; end if;
  if new_prefs is not null then
    update public.stryke_players set prefs = prefs || jsonb_strip_nulls(jsonb_build_object(
      'mode', left(new_prefs ->> 'mode', 32), 'slot', left(new_prefs ->> 'slot', 32))) where id = who;
  end if;
  return (select to_jsonb(p) - 'id' from public.stryke_players p where p.id = who);
end $$;

revoke execute on function public.stryke_issue_token(), public.stryke_data(text, jsonb) from public, anon, authenticated;
grant execute on function public.stryke_issue_token() to authenticated;
grant execute on function public.stryke_data(text, jsonb) to anon;