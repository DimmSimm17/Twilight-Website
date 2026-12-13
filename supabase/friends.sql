-- Run once in the Supabase SQL Editor (after avatar.sql).
create table public.friendships (
  requester uuid not null references public.profiles on delete cascade,
  addressee uuid not null references public.profiles on delete cascade,
  accepted boolean not null default false,
  primary key (requester, addressee),
  check (requester <> addressee)
);
-- No policies: the table is only reachable through the functions below.
alter table public.friendships enable row level security;
create unique index friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));

create function public.friend_list() returns table (id uuid, username text, avatar text, status text)
language sql security definer set search_path = '' as $$
  select p.id, p.username, p.avatar,
    case when f.accepted then 'friend' when f.requester = auth.uid() then 'outgoing' else 'incoming' end
  from public.friendships f
  join public.profiles p on p.id = case when f.requester = auth.uid() then f.addressee else f.requester end
  where auth.uid() in (f.requester, f.addressee)
  order by lower(p.username);
$$;

create function public.friend_add(name text) returns text
language plpgsql security definer set search_path = '' as $$
declare other uuid;
begin
  select id into other from public.profiles where lower(username) = lower(name);
  if other is null then return 'No player has that name.'; end if;
  if other = auth.uid() then return 'That’s you.'; end if;
  if (select count(*) from public.friendships where requester = auth.uid() and not accepted) >= 50 then
    return 'You have too many pending requests.';
  end if;
  -- If they already asked you, this accepts it.
  update public.friendships set accepted = true where requester = other and addressee = auth.uid();
  if not found then
    insert into public.friendships (requester, addressee) values (auth.uid(), other) on conflict do nothing;
  end if;
  return '';
end $$;

create function public.friend_accept(other uuid) returns void language sql security definer set search_path = '' as $$
  update public.friendships set accepted = true where requester = other and addressee = auth.uid();
$$;
create function public.friend_remove(other uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.friendships where (requester = other and addressee = auth.uid()) or (addressee = other and requester = auth.uid());
$$;
revoke execute on function public.friend_list(), public.friend_add(text), public.friend_accept(uuid), public.friend_remove(uuid) from public, anon;
grant execute on function public.friend_list(), public.friend_add(text), public.friend_accept(uuid), public.friend_remove(uuid) to authenticated;
