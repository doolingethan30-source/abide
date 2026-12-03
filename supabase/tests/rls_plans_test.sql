-- Reading plan progress is private to each user.
begin;

create or replace function pg_temp.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'PLANS TEST FAILED: %', msg; end if;
end $$;

create or replace function pg_temp.as_user(id uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', id::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', id, 'role', 'authenticated')::text, true);
end $$;

insert into auth.users (id, email) values
  ('bbbbbbbb-0000-0000-0000-000000000001', 'a@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'b@example.com');

select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000001');
insert into public.reading_plan_progress (user_id, plan_id, day_index) values
  ('bbbbbbbb-0000-0000-0000-000000000001', 'rest', 0),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'rest', 1);
select pg_temp.assert((select count(*) from public.reading_plan_progress) = 2, 'she sees her progress');

-- she can't record progress for someone else
do $$ begin
  insert into public.reading_plan_progress (user_id, plan_id, day_index) values ('bbbbbbbb-0000-0000-0000-000000000002', 'rest', 0);
  raise exception 'PLANS TEST FAILED: wrote progress for another user';
exception when insufficient_privilege then null; end $$;

-- bad values are rejected
do $$ begin
  insert into public.reading_plan_progress (user_id, plan_id, day_index) values ('bbbbbbbb-0000-0000-0000-000000000001', 'DROP TABLE', 0);
  raise exception 'PLANS TEST FAILED: bad plan id accepted';
exception when check_violation then null; end $$;

select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.reading_plan_progress) = 0, 'another user sees nothing');
delete from public.reading_plan_progress;
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000001');
select pg_temp.assert((select count(*) from public.reading_plan_progress) = 2, 'another user cannot delete her progress');

-- un-ticking a day
delete from public.reading_plan_progress where plan_id = 'rest' and day_index = 1;
select pg_temp.assert((select count(*) from public.reading_plan_progress) = 1, 'she can un-tick a day');

-- deleting the account removes progress
reset role;
delete from auth.users where id = 'bbbbbbbb-0000-0000-0000-000000000001';
select pg_temp.assert((select count(*) from public.reading_plan_progress) = 0, 'progress removed with the account');

select 'All plan tests passed' as result;
rollback;
