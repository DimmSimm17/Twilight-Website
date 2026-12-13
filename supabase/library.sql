-- Run once in the Supabase SQL Editor, after the other scripts.
-- Games an account owns or was granted, including games hidden from the store.

-- Full details for games that are not in games.ts (hidden / early access).
-- `data` holds the LibraryGame fields: imageUrl, banner, tagline, description, genres, etc.
create table public.games (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  data jsonb not null default '{}'
);
-- No policies: the table is only reachable through the functions below.
alter table public.games enable row level security;

create table public.entitlements (
  account uuid not null references public.profiles on delete cascade,
  game text not null references public.games on delete cascade,
  source text not null check (source in ('purchase', 'gift', 'early_access', 'promo')),
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  primary key (account, game)
);
-- No policies: players can never read or edit this table directly.
alter table public.entitlements enable row level security;

-- What the launcher calls. Only ever returns the signed-in account's own games.
create function public.library_list() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(
    jsonb_agg(
      jsonb_strip_nulls(g.data || jsonb_build_object(
        'id', g.id, 'name', g.name, 'source', e.source, 'expiresAt', e.expires_at
      )) order by lower(g.name)
    ),
    '[]'::jsonb)
  from public.entitlements e
  join public.games g on g.id = e.game
  where e.account = auth.uid() and (e.expires_at is null or e.expires_at > now());
$$;

-- For the download / launch step later: does this account currently own this game?
create function public.owns_game(game_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.entitlements e
    where e.account = auth.uid() and e.game = game_id and (e.expires_at is null or e.expires_at > now())
  );
$$;

revoke execute on function public.library_list(), public.owns_game(text) from public, anon;
grant execute on function public.library_list(), public.owns_game(text) to authenticated;

-- Owner tools. Players cannot run these; you can, from the SQL Editor.
create function public.grant_game(p_username text, p_game text, p_source text default 'gift', p_until timestamptz default null)
returns text language plpgsql security definer set search_path = '' as $$
declare who uuid;
begin
  select id into who from public.profiles where lower(username) = lower(p_username);
  if who is null then return 'No player has that name.'; end if;
  if not exists (select 1 from public.games where id = p_game) then return 'No such game.'; end if;
  insert into public.entitlements (account, game, source, expires_at) values (who, p_game, p_source, p_until)
    on conflict (account, game) do update set source = excluded.source, expires_at = excluded.expires_at, granted_at = now();
  return 'Granted.';
end $$;

create function public.revoke_game(p_username text, p_game text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.entitlements where game = p_game
    and account = (select id from public.profiles where lower(username) = lower(p_username));
  return 'Removed.';
end $$;

revoke execute on function public.grant_game(text, text, text, timestamptz), public.revoke_game(text, text)
  from public, anon, authenticated;

-- ---------- How to use (run these as separate queries) ----------
-- Add a hidden game:
--   insert into public.games (id, name, data) values
--     ('stryke', 'Stryke', '{"imageUrl": "https://YOUR-PROJECT.supabase.co/storage/v1/object/public/art/stryke.png",
--                            "tagline": "Early build"}');
-- Give someone early access for a month:
--   select public.grant_game('alice', 'stryke', 'early_access', now() + interval '30 days');
-- Give someone a game for good:
--   select public.grant_game('bob', 'stryke', 'gift');
-- Take it back:
--   select public.revoke_game('alice', 'stryke');