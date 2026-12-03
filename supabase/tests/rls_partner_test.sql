-- Partner sharing tests: linking, what a husband can and cannot see, and revoking.
begin;

create or replace function pg_temp.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'PARTNER TEST FAILED: %', msg; end if;
end $$;

create or replace function pg_temp.as_user(id uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', id::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', id, 'role', 'authenticated')::text, true);
end $$;

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'wife@example.com'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'husband@example.com'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'stranger@example.com');
-- Everyone here is an adult (partner sharing is 18+).
update public.profiles set birth_date = date '1990-01-01' where birth_date is null;
update public.profiles set display_name = 'Grace', relationship_status = 'married' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
update public.profiles set display_name = 'Daniel' where id = 'aaaaaaaa-0000-0000-0000-000000000002';

insert into public.daily_logs (user_id, log_date, flow, moods, notes) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '2026-10-20', 'medium', '{anxious}', 'private note');
insert into public.prayer_requests (user_id, title, visibility) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Shared prayer', 'partner'),
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Private prayer', 'private');

-- ------------------------------------------------ someone not in a relationship can't invite
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000003');
do $$ begin
  perform public.create_partner_invite();
  raise exception 'PARTNER TEST FAILED: user not in a relationship created an invite';
exception when insufficient_privilege then null; end $$;

-- ------------------------------------------------ married but not Premium: can't invite
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
do $$ begin
  perform public.create_partner_invite();
  raise exception 'PARTNER TEST FAILED: invite created without Premium';
exception when insufficient_privilege then null; end $$;

-- she can't make herself Premium from the app
do $$ begin
  insert into public.subscription_state (user_id, active) values ('aaaaaaaa-0000-0000-0000-000000000001', true);
  raise exception 'PARTNER TEST FAILED: client wrote subscription state';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.has_premium('aaaaaaaa-0000-0000-0000-000000000001');
  raise exception 'PARTNER TEST FAILED: has_premium callable by clients';
exception when insufficient_privilege then null; end $$;

-- the store webhook records her subscription (as the server)
reset role;
insert into public.subscription_state (user_id, active, will_renew, expires_at)
values ('aaaaaaaa-0000-0000-0000-000000000001', true, true, now() + interval '20 days')
on conflict (user_id) do update set active = true, will_renew = true, expires_at = now() + interval '20 days';

-- ------------------------------------------------ wife creates an invite
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
create temp table code_holder as select public.create_partner_invite() as code;
grant all on code_holder to authenticated;
select pg_temp.assert((select code from code_holder) ~ '^[2-9A-Z]{4}-[2-9A-Z]{4}$', 'invite code format');

-- she can't redeem her own code
do $$ begin
  perform public.redeem_partner_invite((select code from code_holder));
  raise exception 'PARTNER TEST FAILED: redeemed own invite';
exception when insufficient_privilege then null; end $$;

-- ------------------------------------------------ wrong codes are rejected and rate limited
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000003');
do $$
declare i int;
begin
  for i in 1..10 loop
    if public.redeem_partner_invite('ZZZZ-ZZZZ') is not null then
      raise exception 'PARTNER TEST FAILED: wrong code accepted';
    end if;
  end loop;
end $$;
do $$ begin
  perform public.redeem_partner_invite((select code from code_holder));
  raise exception 'PARTNER TEST FAILED: brute force not rate limited';
exception when program_limit_exceeded then null; end $$;

-- ------------------------------------------------ husband redeems (lower case, no dash is fine)
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select public.redeem_partner_invite(lower(replace((select code from code_holder), '-', '')));
select pg_temp.assert((select role from public.my_partner_link()) = 'partner', 'husband sees he is linked');
select pg_temp.assert((select other_name from public.my_partner_link()) = 'Grace', 'husband sees her name');
select pg_temp.assert((select owner_premium from public.my_partner_link()), 'link reports her Premium is active');

-- the code can't be used twice
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000003');
do $$ begin
  if public.redeem_partner_invite((select code from code_holder)) is not null then
    raise exception 'PARTNER TEST FAILED: code reused';
  end if;
exception when program_limit_exceeded then null; end $$;

-- ------------------------------------------------ wife writes a snapshot with nothing shared yet
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
insert into public.partner_snapshots (owner_id, display_name, cycle_start, cycle_length, period_length, logged_on, moods, symptoms, life_stage, due_date)
values ('aaaaaaaa-0000-0000-0000-000000000001', 'Grace', '2026-10-07', 28, 5, '2026-10-20', '{anxious}', '{cramps}', 'pregnancy', '2027-05-01');
select pg_temp.assert((select cycle_start is null and moods is null and symptoms is null and life_stage is null and due_date is null
  from public.partner_snapshots), 'unshared fields are blanked by the server');

-- ------------------------------------------------ husband: no access to her real data
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.daily_logs) = 0, 'husband cannot read her logs');
select pg_temp.assert((select count(*) from public.profiles) = 1, 'husband sees only his own profile');
select pg_temp.assert((select count(*) from public.prayer_requests) = 0, 'no prayers until she shares prayers');
select pg_temp.assert((select display_name from public.partner_snapshots) = 'Grace', 'husband sees her snapshot');
do $$ begin
  update public.partner_snapshots set moods = '{happy}';
  if (select moods from public.partner_snapshots) is not null then raise exception 'PARTNER TEST FAILED: husband edited snapshot'; end if;
end $$;
do $$ begin
  insert into public.partner_shares (owner_id, share_mood) values ('aaaaaaaa-0000-0000-0000-000000000001', true)
  on conflict (owner_id) do update set share_mood = true;
  raise exception 'PARTNER TEST FAILED: husband changed her sharing';
exception when insufficient_privilege then null; end $$;

-- ------------------------------------------------ she shares phase, mood and prayers
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
update public.partner_shares set share_phase = true, share_mood = true, share_prayers = true where owner_id = 'aaaaaaaa-0000-0000-0000-000000000001';
update public.partner_snapshots set cycle_start = '2026-10-07', cycle_length = 28, period_length = 5,
  logged_on = '2026-10-20', moods = '{anxious}', symptoms = '{cramps}', life_stage = 'pregnancy';

select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select cycle_start from public.partner_snapshots) = '2026-10-07', 'shared phase visible');
select pg_temp.assert((select moods from public.partner_snapshots) = '{anxious}', 'shared mood visible');
select pg_temp.assert((select symptoms is null and life_stage is null from public.partner_snapshots), 'unshared symptoms and life stage still hidden');
select pg_temp.assert((select count(*) from public.prayer_requests) = 1, 'only the shared prayer is visible');
select pg_temp.assert((select title from public.prayer_requests) = 'Shared prayer', 'the right prayer is visible');

-- a stranger sees nothing
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000003');
select pg_temp.assert((select count(*) from public.partner_snapshots) = 0, 'stranger cannot see snapshot');
select pg_temp.assert((select count(*) from public.prayer_requests) = 0, 'stranger cannot see prayers');

-- ------------------------------------------------ turning a share off blanks it immediately
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
update public.partner_shares set share_mood = false where owner_id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select moods is null from public.partner_snapshots), 'mood hidden as soon as she stops sharing');

-- ------------------------------------------------ dating or engaged: sharing still works
reset role;
update public.profiles set relationship_status = 'engaged' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.partner_snapshots) = 1, 'engaged couples can share');
reset role;
update public.profiles set relationship_status = 'dating' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.partner_snapshots) = 1, 'dating couples can share');

-- ------------------------------------------------ single again: access pauses
reset role;
update public.profiles set relationship_status = 'single' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.partner_snapshots) = 0, 'access pauses when she is single');
reset role;
update public.profiles set relationship_status = 'married' where id = 'aaaaaaaa-0000-0000-0000-000000000001';

-- ------------------------------------------------ her subscription lapses: access pauses, then resumes
reset role;
update public.subscription_state set expires_at = now() - interval '1 day' where user_id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.partner_snapshots) = 0, 'snapshot hidden when her Premium has expired');
select pg_temp.assert((select count(*) from public.prayer_requests) = 0, 'prayers hidden when her Premium has expired');
select pg_temp.assert((select not owner_premium from public.my_partner_link()), 'link reports Premium paused');
reset role;
update public.subscription_state set active = false, expires_at = now() + interval '5 days' where user_id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.partner_snapshots) = 0, 'snapshot hidden when her subscription is inactive');
reset role;
update public.subscription_state set active = true, expires_at = now() + interval '30 days' where user_id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.partner_snapshots) = 1, 'access resumes when she renews');

-- ------------------------------------------------ conditions are limited to known values
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
update public.profiles set conditions = '{endometriosis,pcos}' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.assert((select conditions from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000001') = '{endometriosis,pcos}', 'she can save her conditions');
do $$ begin
  update public.profiles set conditions = '{made_up}' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
  raise exception 'PARTNER TEST FAILED: unknown condition accepted';
exception when check_violation then null; end $$;

-- ------------------------------------------------ she unlinks: access ends
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
select public.unlink_partner();
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.partner_snapshots) = 0, 'snapshot hidden after unlinking');
select pg_temp.assert((select count(*) from public.prayer_requests) = 0, 'prayers hidden after unlinking');
select pg_temp.assert((select count(*) from public.my_partner_link()) = 0, 'no active link after unlinking');

-- tables behind the functions are not directly reachable
do $$ begin
  perform count(*) from public.partner_links;
  raise exception 'PARTNER TEST FAILED: links table readable';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform count(*) from public.partner_invites;
  raise exception 'PARTNER TEST FAILED: invites table readable';
exception when insufficient_privilege then null; end $$;

select 'All partner tests passed' as result;
rollback;
