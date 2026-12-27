-- Accounts and sync for the revision app (upgrade stage 3).
--
-- public.items     everything that belongs to a person's progress, one row for each piece (one answer, one repeat, one flashcard ...)
-- public.profiles  the name that a person chose. The email address stays in auth.users.
-- private.heads    the last change number and the space used, for each person
--
-- People can only read their own rows (Row Level Security). They cannot write to the tables directly:
-- every change goes through sync_push, which checks it and refuses to replace anything newer than the device knew about.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null default '' check (char_length(username) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.items (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('attempt', 'review', 'topic', 'report', 'approved', 'mistake', 'saved', 'mock', 'score', 'method', 'card', 'owncard', 'plan', 'setting', 'work')),
  id text not null check (char_length(id) between 1 and 300),
  data jsonb,                          -- empty when the piece was deleted
  deleted boolean not null default false,
  changed timestamptz not null,        -- when it was changed on the device. Never in the future.
  size integer not null default 0,     -- characters of data
  rev bigint not null,                 -- change number: 1, 2, 3 ... for each person
  saved_at timestamptz not null default now(),
  primary key (user_id, kind, id),
  check (deleted = (data is null))
);
create unique index items_by_rev on public.items (user_id, rev);

create table private.heads (
  user_id uuid primary key references auth.users (id) on delete cascade,
  rev bigint not null default 0,
  rows integer not null default 0,
  bytes bigint not null default 0
);

alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table private.heads enable row level security;   -- no policy: only the functions below use it

revoke all on public.profiles, public.items from public, anon, authenticated;
grant select on public.profiles, public.items to authenticated;
create policy "Read your own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Read your own progress" on public.items for select to authenticated using ((select auth.uid()) = user_id);

-- Sending changes -------------------------------------------------------------------------------
-- p_items: [{ k: kind, i: id, d: data or null, c: time of the change in ms, b: the change number that the device knew, or 0 }]
-- Gives back { from, rev, ok: [[k, i, rev]], conflict: [[k, i]], full: [[k, i]] }.
-- A piece is refused as a conflict if someone else changed it since the device last read it. The device then reads the
-- new version, decides, and sends again. Sending the same thing twice is harmless.
create function private.sync_push(p_items jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); h private.heads; e jsonb; v_kind text; v_id text; v_data jsonb; v_size integer; v_base bigint; v_changed timestamptz; cur public.items; first bigint;
  ok jsonb := '[]'; conflict jsonb := '[]'; full_ jsonb := '[]';
  max_items constant integer := 500; max_size constant integer := 2000000; max_rows constant integer := 150000; max_bytes constant bigint := 100000000;
begin
  if uid is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > max_items then raise exception 'Not a list of at most % changes', max_items using errcode = '22023'; end if;
  insert into private.heads (user_id) values (uid) on conflict do nothing;
  select * into h from private.heads where user_id = uid for update;  -- one device of a person at a time, so the change numbers are never out of order
  first := h.rev;
  for e in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(e) <> 'object' or jsonb_typeof(e -> 'k') <> 'string' or jsonb_typeof(e -> 'i') <> 'string' or coalesce(jsonb_typeof(e -> 'c'), '') <> 'number' or coalesce(jsonb_typeof(e -> 'b'), '') <> 'number' then raise exception 'A change is not complete' using errcode = '22023'; end if;
    v_kind := e ->> 'k'; v_id := e ->> 'i'; v_data := nullif(e -> 'd', 'null'::jsonb); v_base := trunc((e ->> 'b')::numeric)::bigint;
    v_size := coalesce(char_length(v_data::text), 0);
    v_changed := least(to_timestamp(least(greatest((e ->> 'c')::numeric, 0), 1e14) / 1000.0), now());
    if v_size > max_size then full_ := full_ || jsonb_build_array(jsonb_build_array(v_kind, v_id)); continue; end if;
    select * into cur from public.items where user_id = uid and kind = v_kind and id = v_id;
    if found and cur.data is not distinct from v_data then ok := ok || jsonb_build_array(jsonb_build_array(v_kind, v_id, cur.rev)); continue; end if;
    if coalesce(cur.rev, 0) <> v_base then conflict := conflict || jsonb_build_array(jsonb_build_array(v_kind, v_id)); continue; end if;
    if v_data is not null and (h.bytes + v_size - coalesce(cur.size, 0) > max_bytes or (cur.rev is null and h.rows >= max_rows)) then full_ := full_ || jsonb_build_array(jsonb_build_array(v_kind, v_id)); continue; end if;
    h.rev := h.rev + 1; h.bytes := h.bytes + v_size - coalesce(cur.size, 0); if cur.rev is null then h.rows := h.rows + 1; end if;
    insert into public.items (user_id, kind, id, data, deleted, changed, size, rev) values (uid, v_kind, v_id, v_data, v_data is null, v_changed, v_size, h.rev)
      on conflict (user_id, kind, id) do update set data = excluded.data, deleted = excluded.deleted, changed = excluded.changed, size = excluded.size, rev = excluded.rev, saved_at = now();
    ok := ok || jsonb_build_array(jsonb_build_array(v_kind, v_id, h.rev));
  end loop;
  update private.heads set rev = h.rev, rows = h.rows, bytes = h.bytes where user_id = uid;
  return jsonb_build_object('from', first, 'rev', h.rev, 'ok', ok, 'conflict', conflict, 'full', full_);
end $$;

-- Reading changes -------------------------------------------------------------------------------
-- Everything after change number p_after, oldest first, up to about p_bytes characters. Works with the rights of the person who asks.
create function public.sync_pull(p_after bigint default 0, p_bytes integer default 2000000) returns jsonb language sql stable security invoker set search_path = '' as $$
  with near as (
    select i.kind, i.id, i.rev, i.changed, sum(i.size + 200) over (order by i.rev) as total, row_number() over (order by i.rev) as n
    from (select kind, id, rev, changed, size from public.items where user_id = (select auth.uid()) and rev > coalesce(p_after, 0) order by rev limit 2001) i
  ), page as (select * from near where n <= 2000 and (n = 1 or total <= least(greatest(coalesce(p_bytes, 0), 1000), 5000000)))
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('k', p.kind, 'i', p.id, 'r', p.rev, 'c', floor(extract(epoch from p.changed) * 1000), 'd', t.data) order by p.rev)
      from page p join public.items t on t.user_id = (select auth.uid()) and t.kind = p.kind and t.id = p.id), '[]'::jsonb),
    'more', (select count(*) from near) > (select count(*) from page));
$$;

-- The profile and the account -------------------------------------------------------------------
create function private.save_profile(p_username text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  insert into public.profiles (id, username) values (auth.uid(), left(btrim(coalesce(p_username, '')), 40))
    on conflict (id) do update set username = excluded.username, updated_at = now();
end $$;

-- Deletes the account of the person who asks, with everything in it. Only within ten minutes of typing the password.
create function private.delete_account() returns void language plpgsql security definer set search_path = '' as $$
declare last_login numeric;
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  select max((a ->> 'timestamp')::numeric) into last_login from jsonb_array_elements(case when jsonb_typeof(auth.jwt() -> 'amr') = 'array' then auth.jwt() -> 'amr' else '[]'::jsonb end) a where a ->> 'method' = 'password';
  if last_login is null or last_login < extract(epoch from now()) - 600 then raise exception 'Type your password again first' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- The app calls these. They have no rights of their own, and the functions with rights are not reachable from outside.
grant usage on schema private to authenticated;
create function public.sync_push(p_items jsonb) returns jsonb language sql security invoker set search_path = '' as $$ select private.sync_push(p_items) $$;
create function public.save_profile(p_username text) returns void language sql security invoker set search_path = '' as $$ select private.save_profile(p_username) $$;
create function public.delete_account() returns void language sql security invoker set search_path = '' as $$ select private.delete_account() $$;

revoke all on function private.sync_push(jsonb), private.save_profile(text), private.delete_account(), public.sync_push(jsonb), public.sync_pull(bigint, integer), public.save_profile(text), public.delete_account() from public, anon, authenticated;
grant execute on function private.sync_push(jsonb), private.save_profile(text), private.delete_account(), public.sync_push(jsonb), public.sync_pull(bigint, integer), public.save_profile(text), public.delete_account() to authenticated;
