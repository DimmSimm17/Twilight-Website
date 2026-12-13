-- Run once in the Supabase SQL Editor, after setup.sql.
create table public.account_details (
  id uuid primary key references auth.users on delete cascade,
  data jsonb not null check (pg_column_size(data) < 4000)
);
alter table public.account_details enable row level security;
create policy "own details" on public.account_details to authenticated using (auth.uid() = id) with check (auth.uid() = id);
grant select, insert, update on public.account_details to authenticated;

create function public.save_details(d jsonb) returns void language sql set search_path = '' as $$
  insert into public.account_details values (auth.uid(), d) on conflict (id) do update set data = excluded.data;
$$;

grant update (username) on public.profiles to authenticated;
create policy "rename own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create function public.delete_own_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
