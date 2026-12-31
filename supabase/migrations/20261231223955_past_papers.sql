-- The app also keeps the marks of real past papers. They are one more kind of piece.
alter table public.items drop constraint items_kind_check;
alter table public.items add constraint items_kind_check check (kind in ('attempt', 'review', 'topic', 'report', 'approved', 'mistake', 'saved', 'mock', 'score', 'method', 'card', 'owncard', 'plan', 'setting', 'code', 'paper', 'work'));
