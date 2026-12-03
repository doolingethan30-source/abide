-- Progress through Bible reading plans (plan content lives in the app).
create table public.reading_plan_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id text not null check (plan_id ~ '^[a-z0-9_-]{1,40}$'),
  day_index smallint not null check (day_index between 0 and 59),
  completed_at timestamptz not null default now(),
  primary key (user_id, plan_id, day_index)
);

alter table public.reading_plan_progress enable row level security;

create policy "own plan progress: read" on public.reading_plan_progress
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own plan progress: add" on public.reading_plan_progress
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own plan progress: remove" on public.reading_plan_progress
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.reading_plan_progress to authenticated;
