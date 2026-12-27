-- The app also keeps C# exercises (the program, the best result, and when it was solved). They are one more kind of piece.
alter table public.items drop constraint items_kind_check;
alter table public.items add constraint items_kind_check check (kind in ('attempt', 'review', 'topic', 'report', 'approved', 'mistake', 'saved', 'mock', 'score', 'method', 'card', 'owncard', 'plan', 'setting', 'code', 'work'));
