-- Run once in the Supabase SQL Editor to allow spaces in usernames.
alter table public.profiles drop constraint profiles_username_check;
alter table public.profiles add constraint profiles_username_check
  check (char_length(username) between 3 and 20 and username ~ '^[A-Za-z0-9_]+( [A-Za-z0-9_]+)*$');
