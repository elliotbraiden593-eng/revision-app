-- A sign-in stays valid for up to an hour after the account was deleted on another device. Without this, that other device
-- would read "nothing new" and say that everything is synced. Now it gets the answer 401 ("sign in again") at once.
create function private.must_exist() returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from auth.users where id = auth.uid()) then raise exception 'This account does not exist any more' using errcode = 'PT401'; end if;
end $$;

create or replace function public.sync_pull(p_after bigint default 0, p_bytes integer default 2000000) returns jsonb language plpgsql stable security invoker set search_path = '' as $$
begin
  perform private.must_exist();
  return (
    with near as (
      select i.kind, i.id, i.rev, i.changed, sum(i.size + 200) over (order by i.rev) as total, row_number() over (order by i.rev) as n
      from (select kind, id, rev, changed, size from public.items where user_id = (select auth.uid()) and rev > coalesce(p_after, 0) order by rev limit 2001) i
    ), page as (select * from near where n <= 2000 and (n = 1 or total <= least(greatest(coalesce(p_bytes, 0), 1000), 5000000)))
    select jsonb_build_object(
      'items', coalesce((select jsonb_agg(jsonb_build_object('k', p.kind, 'i', p.id, 'r', p.rev, 'c', floor(extract(epoch from p.changed) * 1000), 'd', t.data) order by p.rev)
        from page p join public.items t on t.user_id = (select auth.uid()) and t.kind = p.kind and t.id = p.id), '[]'::jsonb),
      'more', (select count(*) from near) > (select count(*) from page)));
end $$;

create or replace function public.sync_push(p_items jsonb) returns jsonb language plpgsql security invoker set search_path = '' as $$
begin
  perform private.must_exist(); return private.sync_push(p_items);
end $$;

revoke all on function private.must_exist() from public, anon, authenticated;
grant execute on function private.must_exist() to authenticated;
