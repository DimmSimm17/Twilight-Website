-- Run once in the Supabase SQL Editor, after stryke.sql.
create table public.stryke_items (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  slot text not null check (slot in ('Outfit', 'Backpack', 'Pickaxe', 'Glider', 'Trail', 'Emote', 'Banner', 'Loading screen'))
);
create table public.stryke_inventory (
  account uuid not null references auth.users on delete cascade,
  item text not null references public.stryke_items on delete cascade,
  granted_at timestamptz not null default now(),
  primary key (account, item)
);
-- No policies: players can't read or edit these directly.
alter table public.stryke_items enable row level security;
alter table public.stryke_inventory enable row level security;

create or replace function public.stryke_data(token text, new_prefs jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare who uuid;
begin
  select account into who from public.stryke_tokens where hash = sha256(convert_to(token, 'UTF8')) and expires_at > now();
  if who is null then raise exception 'bad_token'; end if;
  if new_prefs is not null then
    update public.stryke_players set prefs = prefs || jsonb_strip_nulls(jsonb_build_object(
      'mode', left(new_prefs ->> 'mode', 32), 'slot', left(new_prefs ->> 'slot', 32))) where id = who;
  end if;
  return (select to_jsonb(p) - 'id' || jsonb_build_object('items', coalesce((
      select jsonb_agg(jsonb_build_object('name', i.name, 'slot', i.slot) order by i.name)
      from public.stryke_inventory v join public.stryke_items i on i.id = v.item where v.account = who), '[]'::jsonb))
    from public.stryke_players p where p.id = who);
end $$;

-- ---------- Owner tools ----------
create function public.stryke_player(p_username text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare who uuid;
begin
  select id into who from public.profiles where lower(username) = lower(p_username);
  if who is null then raise exception 'No player has that name.'; end if;
  insert into public.stryke_players (id) values (who) on conflict do nothing;
  return who;
end $$;

-- Leave a value as null to keep it as it is.
create function public.stryke_set(p_username text, p_level int default null, p_xp int default null,
  p_matches int default null, p_wins int default null, p_eliminations int default null)
returns text language plpgsql security definer set search_path = '' as $$
declare who uuid := public.stryke_player(p_username);
begin
  update public.stryke_players set level = coalesce(p_level, level), xp = coalesce(p_xp, xp),
    matches = coalesce(p_matches, matches), wins = coalesce(p_wins, wins),
    eliminations = coalesce(p_eliminations, eliminations) where id = who;
  return 'Saved.';
end $$;

create function public.stryke_give(p_username text, p_item text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.stryke_inventory (account, item) values (public.stryke_player(p_username), p_item) on conflict do nothing;
  return 'Given.';
end $$;

create function public.stryke_take(p_username text, p_item text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.stryke_inventory where account = public.stryke_player(p_username) and item = p_item;
  return 'Removed.';
end $$;

revoke execute on function public.stryke_player(text), public.stryke_set(text, int, int, int, int, int),
  public.stryke_give(text, text), public.stryke_take(text, text) from public, anon, authenticated;

-- ---------- How to use (run each as its own query) ----------
-- insert into public.stryke_items (id, name, slot) values ('red-striker', 'Red Striker', 'Outfit');
-- select public.stryke_give('YourName', 'red-striker');
-- select public.stryke_take('YourName', 'red-striker');
-- select public.stryke_set('YourName', p_level => 25, p_xp => 400);