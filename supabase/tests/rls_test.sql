-- Row Level Security tests for Abide.
-- Run against a database with the migrations applied (e.g. `supabase db reset`
-- then `npm run test:db`, or scripts/test-db-local.sh for a plain Postgres).
-- Any failed check raises an exception and stops the script with an error.

begin;

-- Two women with accounts, plus the data each of them owns.
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'anna@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'beth@example.com');

insert into public.daily_logs (user_id, log_date, flow, moods, notes) values
  ('11111111-1111-1111-1111-111111111111', '2026-10-20', 'medium', '{anxious}', 'Anna private note'),
  ('22222222-2222-2222-2222-222222222222', '2026-10-20', 'light', '{calm}', 'Beth private note');
insert into public.prayer_requests (user_id, title) values
  ('11111111-1111-1111-1111-111111111111', 'Anna prayer'),
  ('22222222-2222-2222-2222-222222222222', 'Beth prayer');
insert into public.subscription_state (user_id, active, paid_months) values
  ('11111111-1111-1111-1111-111111111111', true, 3);

create or replace function pg_temp.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'RLS TEST FAILED: %', msg; end if;
end $$;

-- the trigger created profiles for both users
select pg_temp.assert((select count(*) from public.profiles) = 2, 'profiles created by trigger');

-- ---------------------------------------------------------------- as Anna
set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

select pg_temp.assert((select count(*) from public.daily_logs) = 1, 'Anna sees only her own logs');
select pg_temp.assert((select notes from public.daily_logs) = 'Anna private note', 'Anna sees her own note');
select pg_temp.assert((select count(*) from public.prayer_requests) = 1, 'Anna sees only her own prayers');
select pg_temp.assert((select count(*) from public.profiles) = 1, 'Anna sees only her own profile');
select pg_temp.assert((select paid_months from public.subscription_state) = 3, 'Anna can read her subscription state');

-- cannot read Beth's rows even by id
select pg_temp.assert(
  (select count(*) from public.daily_logs where user_id = '22222222-2222-2222-2222-222222222222') = 0,
  'Anna cannot read Beth logs by filtering');

-- cannot change Beth's rows (silently affects 0 rows)
update public.daily_logs set notes = 'hacked' where user_id = '22222222-2222-2222-2222-222222222222';
delete from public.prayer_requests where user_id = '22222222-2222-2222-2222-222222222222';

-- cannot insert rows that belong to Beth
do $$
begin
  insert into public.daily_logs (user_id, log_date) values ('22222222-2222-2222-2222-222222222222', '2026-10-21');
  raise exception 'RLS TEST FAILED: Anna inserted a log for Beth';
exception when insufficient_privilege then null;
end $$;

-- cannot move her own row to Beth
do $$
begin
  update public.daily_logs set user_id = '22222222-2222-2222-2222-222222222222' where log_date = '2026-10-20';
  raise exception 'RLS TEST FAILED: Anna reassigned a log to Beth';
exception when insufficient_privilege then null;
end $$;

-- cannot grant herself premium
do $$
begin
  update public.subscription_state set active = true, paid_months = 99;
  raise exception 'RLS TEST FAILED: client wrote subscription state';
exception when insufficient_privilege then null;
end $$;
do $$
begin
  insert into public.subscription_state (user_id, active) values ('11111111-1111-1111-1111-111111111111', true);
  raise exception 'RLS TEST FAILED: client inserted subscription state';
exception when insufficient_privilege or unique_violation then null;
end $$;

-- cannot read raw subscription events at all
do $$
begin
  perform count(*) from public.subscription_events;
  raise exception 'RLS TEST FAILED: client read subscription events';
exception when insufficient_privilege then null;
end $$;

-- cannot add songs to the shared library
do $$
begin
  insert into public.song_library (id, title, artist, moods) values ('fake', 'Fake Song', 'Nobody', '{anxious}');
  raise exception 'RLS TEST FAILED: client added a song';
exception when insufficient_privilege then null;
end $$;

-- can create, update and delete her own data
insert into public.daily_logs (user_id, log_date, flow) values ('11111111-1111-1111-1111-111111111111', '2026-10-21', 'heavy');
update public.daily_logs set moods = '{calm}' where log_date = '2026-10-21';
insert into public.saved_verses (user_id, passage_id) values ('11111111-1111-1111-1111-111111111111', 'ps_46_10');
select pg_temp.assert((select count(*) from public.daily_logs) = 2, 'Anna can add her own log');

-- ---------------------------------------------------------------- as Beth
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);

select pg_temp.assert((select notes from public.daily_logs) = 'Beth private note', 'Beth note untouched by Anna');
select pg_temp.assert((select count(*) from public.prayer_requests) = 1, 'Beth prayer not deleted by Anna');
select pg_temp.assert((select count(*) from public.saved_verses) = 0, 'Beth cannot see Anna saved verses');
select pg_temp.assert((select count(*) from public.subscription_state) = 0, 'Beth cannot see Anna subscription');

-- ---------------------------------------------------------------- anonymous
reset role;
set local role anon;
do $$
begin
  perform count(*) from public.daily_logs;
  raise exception 'RLS TEST FAILED: anonymous read logs';
exception when insufficient_privilege then null;
end $$;

-- ---------------------------------------------------------------- account deletion
reset role;
delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
select pg_temp.assert((select count(*) from public.daily_logs where user_id = '11111111-1111-1111-1111-111111111111') = 0, 'deleting the account removes logs');
select pg_temp.assert((select count(*) from public.prayer_requests where user_id = '11111111-1111-1111-1111-111111111111') = 0, 'deleting the account removes prayers');
select pg_temp.assert((select count(*) from public.profiles where id = '11111111-1111-1111-1111-111111111111') = 0, 'deleting the account removes the profile');
select pg_temp.assert((select count(*) from public.subscription_state where user_id = '11111111-1111-1111-1111-111111111111') = 0, 'deleting the account removes subscription state');

select 'All RLS tests passed' as result;
rollback;
