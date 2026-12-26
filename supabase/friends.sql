-- Friends for the game. Run in the Supabase SQL Editor after friends.sql, stryke.sql and equipped.sql. Safe to run again.
-- Uses the same friendships table as the launcher, so both always show the same list.
-- The game only holds a game token, so this does what friend_list/friend_add/friend_accept/friend_remove do,
-- but finds the account from the token instead of from a website sign-in.

create or replace function public.stryke_friends(token text, p_op text default 'list', p_name text default null, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare who uuid; other uuid; msg text := '';
begin
  select account into who from public.stryke_tokens where hash = sha256(convert_to(token, 'UTF8')) and expires_at > now();
  if who is null then raise exception 'bad_token'; end if;

  if p_op = 'add' then
    select id into other from public.profiles where lower(username) = lower(coalesce(p_name, ''));
    if other is null then msg := 'No player has that name.';
    elsif other = who then msg := 'That is you.';
    elsif (select count(*) from public.friendships where requester = who and not accepted) >= 50 then msg := 'You have too many pending requests.';
    else
      -- If they already asked you, this accepts it.
      update public.friendships set accepted = true where requester = other and addressee = who;
      if not found then
        insert into public.friendships (requester, addressee) values (who, other) on conflict do nothing;
      end if;
    end if;
  elsif p_op = 'accept' then
    update public.friendships set accepted = true where requester = p_id and addressee = who;
  elsif p_op = 'remove' then
    delete from public.friendships where (requester = p_id and addressee = who) or (addressee = p_id and requester = who);
  end if;

  return jsonb_build_object('message', msg, 'friends', coalesce((
    select jsonb_agg(jsonb_build_object('id', x.id, 'username', x.username, 'status', x.status) order by lower(x.username))
    from (
      select p.id, p.username,
        case when f.accepted then 'friend' when f.requester = who then 'outgoing' else 'incoming' end as status
      from public.friendships f
      join public.profiles p on p.id = case when f.requester = who then f.addressee else f.requester end
      where who in (f.requester, f.addressee)
    ) x), '[]'::jsonb));
end $$;
revoke execute on function public.stryke_friends(text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.stryke_friends(text, text, text, uuid) to anon;