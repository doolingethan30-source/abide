-- Age rules: 13+, guardian consent for under 18s, partner sharing for adults only.
begin;

create or replace function pg_temp.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'AGE TEST FAILED: %', msg; end if;
end $$;

create or replace function pg_temp.as_user(id uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', id::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', id, 'role', 'authenticated')::text, true);
end $$;

-- ------------------------------------------------ under 13 can't sign up
do $$ begin
  insert into auth.users (id, email, raw_user_meta_data)
  values ('bbbbbbbb-0000-0000-0000-000000000001', 'kid@example.com', jsonb_build_object('birth_date', (current_date - interval '12 years')::date));
  raise exception 'AGE TEST FAILED: under-13 account created';
exception when insufficient_privilege then null; end $$;

-- ------------------------------------------------ 13–17 without a guardian can't sign up
do $$ begin
  insert into auth.users (id, email, raw_user_meta_data)
  values ('bbbbbbbb-0000-0000-0000-000000000002', 'teen@example.com', jsonb_build_object('birth_date', (current_date - interval '15 years')::date));
  raise exception 'AGE TEST FAILED: teen account created without guardian consent';
exception when insufficient_privilege then null; end $$;

-- ------------------------------------------------ 13–17 with a guardian can
insert into auth.users (id, email, raw_user_meta_data) values
  ('bbbbbbbb-0000-0000-0000-000000000003', 'teen2@example.com', jsonb_build_object(
    'birth_date', (current_date - interval '15 years')::date, 'guardian_name', 'Ruth Mokoena',
    'guardian_email', 'Ruth@Example.com', 'guardian_relationship', 'parent', 'guardian_consent', true,
    'policy_version', '9 November 2026', 'display_hint', 'kept'));
select pg_temp.assert((select birth_date from public.profiles where id = 'bbbbbbbb-0000-0000-0000-000000000003') = (current_date - interval '15 years')::date, 'teen birth date saved');
select pg_temp.assert((select guardian_email from public.guardian_consents where user_id = 'bbbbbbbb-0000-0000-0000-000000000003') = 'ruth@example.com', 'guardian consent recorded');
select pg_temp.assert(not ((select raw_user_meta_data from auth.users where id = 'bbbbbbbb-0000-0000-0000-000000000003') ?| array['birth_date', 'guardian_email', 'guardian_name']), 'age details removed from sign-in data');
select pg_temp.assert((select raw_user_meta_data ->> 'display_hint' from auth.users where id = 'bbbbbbbb-0000-0000-0000-000000000003') = 'kept', 'other sign-up data kept');

-- ------------------------------------------------ adults sign up without a guardian
insert into auth.users (id, email, raw_user_meta_data) values
  ('bbbbbbbb-0000-0000-0000-000000000004', 'adult@example.com', jsonb_build_object('birth_date', '1995-05-05')),
  ('bbbbbbbb-0000-0000-0000-000000000005', 'adult2@example.com', jsonb_build_object('birth_date', '1993-03-03')),
  ('bbbbbbbb-0000-0000-0000-000000000006', 'older-app@example.com', null);
select pg_temp.assert(not exists (select 1 from public.guardian_consents where user_id = 'bbbbbbbb-0000-0000-0000-000000000004'), 'no guardian record for adults');
select pg_temp.assert((select birth_date from public.profiles where id = 'bbbbbbbb-0000-0000-0000-000000000006') is null, 'older app: asked later');

-- ------------------------------------------------ she can't change her date of birth from the app
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000003');
do $$ begin
  update public.profiles set birth_date = date '1990-01-01' where id = 'bbbbbbbb-0000-0000-0000-000000000003';
  raise exception 'AGE TEST FAILED: birth date changed from the app';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.guardian_consents (user_id, guardian_name, guardian_email, relationship) values ('bbbbbbbb-0000-0000-0000-000000000003', 'Me', 'me@example.com', 'parent');
  raise exception 'AGE TEST FAILED: client wrote a guardian consent';
exception when insufficient_privilege then null; end $$;
select pg_temp.assert((select count(*) from public.guardian_consents) = 1, 'she can read only her own consent record');
do $$ begin
  perform public.set_my_birth_date(date '1990-01-01');
  raise exception 'AGE TEST FAILED: birth date set twice';
exception when insufficient_privilege then null; end $$;

-- ------------------------------------------------ an older account answers once
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000006');
do $$ begin
  perform public.set_my_birth_date((current_date - interval '10 years')::date);
  raise exception 'AGE TEST FAILED: under-13 date accepted';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.set_my_birth_date((current_date - interval '16 years')::date);
  raise exception 'AGE TEST FAILED: teen accepted without guardian';
exception when insufficient_privilege then null; end $$;
select public.set_my_birth_date((current_date - interval '16 years')::date, 'Sam Botha', 'sam@example.com', 'guardian', true, '9 November 2026');
select pg_temp.assert((select relationship from public.guardian_consents where user_id = 'bbbbbbbb-0000-0000-0000-000000000006') = 'guardian', 'consent saved for older account');

-- ------------------------------------------------ partner sharing: adults only, even with Premium
reset role;
update public.profiles set relationship_status = 'dating' where id in ('bbbbbbbb-0000-0000-0000-000000000003', 'bbbbbbbb-0000-0000-0000-000000000004');
insert into public.subscription_state (user_id, active, will_renew, expires_at) values
  ('bbbbbbbb-0000-0000-0000-000000000003', true, true, now() + interval '20 days'),
  ('bbbbbbbb-0000-0000-0000-000000000004', true, true, now() + interval '20 days');

select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000003');
do $$ begin
  perform public.create_partner_invite();
  raise exception 'AGE TEST FAILED: under-18 with Premium created an invite';
exception when insufficient_privilege then null; end $$;

-- an adult's invite can't be redeemed by someone under 18
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000004');
create temp table code_holder as select public.create_partner_invite() as code;
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000003');
do $$ begin
  perform public.redeem_partner_invite((select code from code_holder));
  raise exception 'AGE TEST FAILED: under-18 redeemed an invite';
exception when insufficient_privilege then null; end $$;

-- two adults can still link
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000005');
select pg_temp.assert(public.redeem_partner_invite((select code from code_holder)) is not null, 'adults can link');
select pg_temp.assert(public.is_active_partner('bbbbbbbb-0000-0000-0000-000000000004'), 'adult partner sees shared view');

reset role;
rollback;
