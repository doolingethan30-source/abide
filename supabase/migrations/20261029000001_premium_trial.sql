-- 7-day free trial of everything in Premium, once per account.
--
-- The trial is started and timed by the server, so changing the phone's clock
-- or reinstalling the app can't extend or restart it. When it ends, Abide goes
-- back to the free version; nothing she logged is lost.

create table if not exists public.premium_trials (
  user_id uuid primary key references auth.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  check (ends_at > started_at and ends_at <= started_at + interval '7 days')
);

alter table public.premium_trials enable row level security;

drop policy if exists "trial: read own" on public.premium_trials;
create policy "trial: read own" on public.premium_trials
  for select to authenticated using (user_id = (select auth.uid()));

-- No insert/update/delete policies: only start_trial() can write.
revoke all on public.premium_trials from public, anon, authenticated;
grant select on public.premium_trials to authenticated;

-- Starts her trial the first time it's called; afterwards just reports it.
-- Husband (partner) accounts don't get a trial.
create or replace function public.start_trial()
returns table (started_at timestamptz, ends_at timestamptz, server_now timestamptz)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;
  if exists (select 1 from public.profiles p where p.id = me and p.app_role = 'tracker') then
    insert into public.premium_trials (user_id, started_at, ends_at)
    values (me, now(), now() + interval '7 days')
    on conflict (user_id) do nothing;
  end if;
  return query
    select t.started_at, t.ends_at, now() from public.premium_trials t where t.user_id = me;
end
$$;

revoke all on function public.start_trial() from public, anon;
grant execute on function public.start_trial() to authenticated;

-- Premium on the server now means: an active subscription OR a trial that
-- hasn't ended. Sharing with her husband follows this automatically.
create or replace function public.has_premium(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscription_state s
    where s.user_id = uid
      and s.active
      and (s.expires_at is null or s.expires_at > now())
  ) or exists (
    select 1 from public.premium_trials t
    where t.user_id = uid and t.ends_at > now()
  )
$$;

revoke all on function public.has_premium(uuid) from public, anon, authenticated;

-- Hardening: the sign-up trigger function is never something a visitor
-- should call directly (it still runs automatically when an account is made).
revoke all on function public.handle_new_user() from public, anon, authenticated;
