-- StudyScout: favorites table (PLAN.md section 6)
-- Run this once in the Supabase SQL Editor. It is safe to run again: nothing is created twice.

-- One row per saved location per student.
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  -- The student who saved it. If their account is deleted, their favorites go too.
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Matches Location.id in data/locations.ts, e.g. 'owen-library'.
  location_id text not null,
  created_at timestamptz not null default now(),
  -- The same location can't be saved twice by the same student.
  unique (user_id, location_id)
);

-- Row Level Security: by default nobody can read or change any row.
-- The policies below then let each logged-in student see, add and remove only their own rows.
alter table public.favorites enable row level security;

drop policy if exists "Students can see their own favorites" on public.favorites;
create policy "Students can see their own favorites"
  on public.favorites for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students can save their own favorites" on public.favorites;
create policy "Students can save their own favorites"
  on public.favorites for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can remove their own favorites" on public.favorites;
create policy "Students can remove their own favorites"
  on public.favorites for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Logged-in students may use the table (the policies above still limit them to their own rows).
-- Logged-out visitors get no access at all.
grant select, insert, delete on public.favorites to authenticated;
revoke all on public.favorites from anon;
