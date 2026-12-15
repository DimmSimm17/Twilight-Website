-- Run in the Supabase SQL Editor, after stryke_admin.sql. Safe to run more than once.
alter table public.stryke_players add column if not exists strx int not null default 0 check (strx >= 0);
alter table public.stryke_players add column if not exists pass_tier int not null default 1 check (pass_tier between 1 and 50);
alter table public.stryke_players add column if not exists has_pass boolean not null default false;

create table if not exists public.stryke_pass (
  tier int not null check (tier between 1 and 50),
  paid boolean not null,  -- false = free pass reward
  name text not null,
  strx int not null default 0,
  item text references public.stryke_items on delete set null,
  primary key (tier, paid)
);
create table if not exists public.stryke_claims (
  account uuid not null references auth.users on delete cascade,
  tier int not null, paid boolean not null,
  primary key (account, tier, paid)
);
alter table public.stryke_pass enable row level security;
alter table public.stryke_claims enable row level security;

-- Placeholder rewards. Edit them in the Table Editor.
insert into public.stryke_items (id, name, slot) values
  ('s1-outfit', 'Season 1 Outfit', 'Outfit'), ('s1-pickaxe', 'Season 1 Pickaxe', 'Pickaxe'),
  ('s1-backpack', 'Season 1 Backpack', 'Backpack'), ('s1-glider', 'Season 1 Glider', 'Glider'),
  ('s1-trail', 'Season 1 Trail', 'Trail'), ('s1-finale', 'Tier 50 Outfit', 'Outfit'),
  ('s1-banner', 'Season 1 Banner', 'Banner'), ('s1-screen', 'Season 1 Loading Screen', 'Loading screen')
on conflict do nothing;

insert into public.stryke_pass (tier, paid, name, strx, item)
select t, v.paid, coalesce(i.name, case when v.paid and t % 2 = 0 then '100 STRX' else '50 STRX' end),
  case when i.id is not null then 0 when v.paid and t % 2 = 0 then 100 else 50 end, i.id
from generate_series(1, 50) t
cross join (values (true), (false)) v(paid)
left join (values (1, true, 's1-outfit'), (10, true, 's1-pickaxe'), (20, true, 's1-backpack'), (30, true, 's1-glider'),
  (40, true, 's1-trail'), (50, true, 's1-finale'), (15, false, 's1-banner'), (35, false, 's1-screen')) x(tier, paid, id)
  on x.tier = t and x.paid = v.paid
left join public.stryke_items i on i.id = x.id
where v.paid or t % 5 = 0
on conflict do nothing;

-- Hands out each reward once, whenever a tier or the pass changes (also from the Table Editor).
create or replace function public.stryke_pass_grant() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in select * from public.stryke_pass where tier <= new.pass_tier and (not paid or new.has_pass) loop
    insert into public.stryke_claims values (new.id, r.tier, r.paid) on conflict do nothing;
    if found then
      new.strx := new.strx + r.strx;
      if r.item is not null then
        insert into public.stryke_inventory (account, item) values (new.id, r.item) on conflict do nothing;
      end if;
    end if;
  end loop;
  return new;
end $$;
drop trigger if exists stryke_pass_grant on public.stryke_players;
create trigger stryke_pass_grant before update of pass_tier, has_pass on public.stryke_players
  for each row execute function public.stryke_pass_grant();

create or replace function public.stryke_set_pass(p_username text, p_tier int default null, p_has_pass boolean default null)
returns text language plpgsql security definer set search_path = '' as $$
declare who uuid := public.stryke_player(p_username);
begin
  update public.stryke_players set pass_tier = coalesce(p_tier, pass_tier), has_pass = coalesce(p_has_pass, has_pass)
    where id = who;
  return 'Saved.';
end $$;
revoke execute on function public.stryke_pass_grant(), public.stryke_set_pass(text, int, boolean) from public, anon, authenticated;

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
  return (select to_jsonb(p) - 'id' || jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('name', i.name, 'slot', i.slot) order by i.name)
      from public.stryke_inventory v join public.stryke_items i on i.id = v.item where v.account = who), '[]'::jsonb),
    'pass', coalesce((select jsonb_agg(jsonb_build_object('tier', tier, 'paid', paid, 'name', name))
      from public.stryke_pass), '[]'::jsonb))
    from public.stryke_players p where p.id = who);
end $$;

-- ---------- How to use (run each as its own query) ----------
-- select public.stryke_set_pass('YourName', p_tier => 12);
-- select public.stryke_set_pass('YourName', p_has_pass => true);

-- ---------- XP ----------
alter table public.stryke_players add column if not exists pass_xp int not null default 0 check (pass_xp >= 0);

-- 100 XP is one level. 10000 XP is one Season Pass tier (up to 50).
create or replace function public.stryke_add_xp(p_username text, p_amount int) returns text
language plpgsql security definer set search_path = '' as $$
declare who uuid := public.stryke_player(p_username); p public.stryke_players;
begin
  if p_amount is null or p_amount <= 0 then return 'Give a positive amount.'; end if;
  update public.stryke_players set
    level = level + (xp + p_amount) / 100,
    xp = (xp + p_amount) % 100,
    pass_tier = least(50, pass_tier + (pass_xp + p_amount) / 10000),
    pass_xp = case when pass_tier + (pass_xp + p_amount) / 10000 >= 50 then 0 else (pass_xp + p_amount) % 10000 end
    where id = who returning * into p;
  return 'Level ' || p.level || ', tier ' || p.pass_tier || '.';
end $$;
revoke execute on function public.stryke_add_xp(text, int) from public, anon, authenticated;

-- How to use:
-- select public.stryke_add_xp('YourName', 2500);