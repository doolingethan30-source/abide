-- The retired server free week: users can't start one any more, and any
-- free week already running still counts until it ends (read-only to her).
begin;

create or replace function pg_temp.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'TRIAL TEST FAILED: %', msg; end if;
end $$;

create or replace function pg_temp.as_user(id uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', id::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', id, 'role', 'authenticated')::text, true);
end $$;

insert into auth.users (id, email) values
  ('cccccccc-0000-0000-0000-000000000001', 'a@example.com'),
  ('cccccccc-0000-0000-0000-000000000002', 'b@example.com');
insert into public.profiles (id) values ('cccccccc-0000-0000-0000-000000000001'), ('cccccccc-0000-0000-0000-000000000002')
  on conflict (id) do nothing;
update public.profiles set app_role = 'partner' where id = 'cccccccc-0000-0000-0000-000000000002';

select pg_temp.assert(not public.has_premium('cccccccc-0000-0000-0000-000000000001'), 'no premium before the trial');

select pg_temp.as_user('cccccccc-0000-0000-0000-000000000001');
do $$ begin
  perform public.start_trial();
  raise exception 'TRIAL TEST FAILED: app can still start a server free week';
exception when insufficient_privilege then null; end $$;

-- a free week that was already running (created before the change)
reset role;
insert into public.premium_trials (user_id, started_at, ends_at) values ('cccccccc-0000-0000-0000-000000000001', now() - interval '2 days', now() + interval '5 days');
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000001');
select pg_temp.assert((select count(*) from public.premium_trials) = 1, 'she can see her trial');

-- she can't extend, restart, or delete it
do $$ begin
  update public.premium_trials set ends_at = now() + interval '1 year';
  raise exception 'TRIAL TEST FAILED: trial extended';
exception when insufficient_privilege then null; end $$;
do $$ begin
  delete from public.premium_trials;
  raise exception 'TRIAL TEST FAILED: trial deleted';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.premium_trials (user_id, ends_at) values ('cccccccc-0000-0000-0000-000000000001', now() + interval '7 days');
  raise exception 'TRIAL TEST FAILED: trial inserted directly';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.has_premium('cccccccc-0000-0000-0000-000000000001');
  raise exception 'TRIAL TEST FAILED: has_premium callable by users';
exception when insufficient_privilege then null; end $$;

select pg_temp.as_user('cccccccc-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.premium_trials) = 0, 'cannot see someone else''s trial');

reset role;
select pg_temp.assert(public.has_premium('cccccccc-0000-0000-0000-000000000001'), 'trial gives premium');

-- an ended free week gives nothing
update public.premium_trials set started_at = now() - interval '8 days', ends_at = now() - interval '1 day'
  where user_id = 'cccccccc-0000-0000-0000-000000000001';
select pg_temp.assert(not public.has_premium('cccccccc-0000-0000-0000-000000000001'), 'ended trial gives no premium');

delete from auth.users where id = 'cccccccc-0000-0000-0000-000000000001';
select pg_temp.assert((select count(*) from public.premium_trials) = 0, 'trial removed with the account');

select 'All trial tests passed' as result;
rollback;
