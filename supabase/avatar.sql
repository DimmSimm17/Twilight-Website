-- Run once in the Supabase SQL Editor, after account.sql.
alter table public.profiles add column avatar text check (length(avatar) <= 60000 and avatar like 'data:image/jpeg;base64,%');
grant update (avatar) on public.profiles to authenticated;
