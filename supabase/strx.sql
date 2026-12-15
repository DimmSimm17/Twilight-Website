-- Run once in the Supabase SQL Editor, after stryke_admin.sql.
-- STRX is Stryke's currency. Only you (and later your server) can change it.
alter table public.stryke_players add column strx int not null default 0 check (strx >= 0);

-- A positive amount adds STRX, a negative amount removes it. The balance stops at 0.
create function public.stryke_strx(p_username text, p_amount int) returns text
language plpgsql security definer set search_path = '' as $$
declare total int; who uuid := public.stryke_player(p_username);
begin
  update public.stryke_players set strx = greatest(strx + p_amount, 0) where id = who returning strx into total;
  return p_username || ' now has ' || total || ' STRX.';
end $$;
revoke execute on function public.stryke_strx(text, int) from public, anon, authenticated;

-- ---------- How to use (run each as its own query) ----------
-- select public.stryke_strx('YourName', 500);    -- add
-- select public.stryke_strx('YourName', -200);   -- remove