-- Equipped cosmetics, stored on the server. Run in the Supabase SQL Editor.
-- Run AFTER stryke.sql and seasonpass.sql. Safe to run again.

create table if not exists public.stryke_equipped (
  account uuid not null references auth.users(id) on delete cascade,
  slot    text not null check (slot in ('Outfit','Backpack','Pickaxe','Glider','Trail',
            'Emote 1','Emote 2','Emote 3','Emote 4','Emote 5','Emote 6','Banner','Loading screen')),
  item    uuid not null references public.stryke_items(id) on delete cascade,
  primary key (account, slot)
);
-- Row level security on with no policies: nobody can touch it directly, only the function below.
alter table public.stryke_equipped enable row level security;
revoke all on public.stryke_equipped from public, anon, authenticated;

alter table public.stryke_players add column if not exists banner_color int not null default 0 check (banner_color between 0 and 11);

-- Equip, unequip (empty p_item) or just read (empty p_slot).
-- The server checks that the account owns the item and that it fits the slot.
drop function if exists public.stryke_equip(text, text, text);
create or replace function public.stryke_equip(token text, p_slot text default null, p_item text default null, p_color int default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare who uuid; kind text; item_id uuid; msg text := null; ok boolean := true;
begin
  select account into who from public.stryke_tokens where hash = sha256(convert_to(token, 'UTF8')) and expires_at > now();
  if who is null then raise exception 'bad_token'; end if;

  if p_slot is not null and p_slot <> '' then
    if p_slot not in ('Outfit','Backpack','Pickaxe','Glider','Trail','Emote 1','Emote 2','Emote 3','Emote 4',
                      'Emote 5','Emote 6','Banner','Loading screen') then
      ok := false; msg := 'Unknown slot.';
    elsif p_item is null or p_item = '' then
      delete from public.stryke_equipped where account = who and slot = p_slot;
    else
      kind := case when p_slot like 'Emote %' then 'Emote' else p_slot end;
      select i.id into item_id
        from public.stryke_inventory v join public.stryke_items i on i.id = v.item
        where v.account = who and i.name = p_item and i.slot = kind;
      if item_id is null then
        ok := false; msg := 'You do not own that item.';
      else
        insert into public.stryke_equipped (account, slot, item) values (who, p_slot, item_id)
          on conflict (account, slot) do update set item = excluded.item;
      end if;
    end if;
  end if;

  if p_color is not null then
    if p_color between 0 and 11 then update public.stryke_players set banner_color = p_color where id = who;
    else ok := false; msg := 'Unknown colour.'; end if;
  end if;

  return jsonb_build_object('ok', ok, 'message', msg,
    'banner_color', coalesce((select banner_color from public.stryke_players where id = who), 0), 'equipped', coalesce(
    (select jsonb_object_agg(e.slot, i.name)
       from public.stryke_equipped e join public.stryke_items i on i.id = e.item
       where e.account = who), '{}'::jsonb));
end $$;
revoke execute on function public.stryke_equip(text, text, text, int) from public, anon, authenticated;
grant execute on function public.stryke_equip(text, text, text, int) to anon;