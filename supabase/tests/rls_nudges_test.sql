-- Partner view part 2: new share options are enforced, and pokes/compliments
-- only flow between active, adult, linked partners.
begin;

create or replace function pg_temp.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'NUDGE TEST FAILED: %', msg; end if;
end $$;

create or replace function pg_temp.as_user(id uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', id::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', id, 'role', 'authenticated')::text, true);
end $$;

insert into auth.users (id, email) values
  ('cccccccc-0000-0000-0000-000000000001', 'her@example.com'),
  ('cccccccc-0000-0000-0000-000000000002', 'him@example.com'),
  ('cccccccc-0000-0000-0000-000000000003', 'other@example.com');
update public.profiles set birth_date = date '1992-05-05'
  where id in ('cccccccc-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000002', 'cccccccc-0000-0000-0000-000000000003');
update public.profiles set display_name = 'Ruth', relationship_status = 'married' where id = 'cccccccc-0000-0000-0000-000000000001';
update public.profiles set display_name = 'Boaz', app_role = 'partner' where id = 'cccccccc-0000-0000-0000-000000000002';
insert into public.subscription_state (user_id, active, will_renew, expires_at)
values ('cccccccc-0000-0000-0000-000000000001', true, true, now() + interval '20 days')
on conflict (user_id) do update set active = true, expires_at = now() + interval '20 days';
insert into public.partner_links (owner_id, partner_id) values ('cccccccc-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000002');
insert into public.partner_shares (owner_id) values ('cccccccc-0000-0000-0000-000000000001') on conflict do nothing;

-- ------------------------------------------------ with nothing shared, calendar and guide are blank, theme is kept
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000001');
insert into public.partner_snapshots (owner_id, cycle_start, cycle_length, period_length, period_days, logged_days, theme)
values ('cccccccc-0000-0000-0000-000000000001', '2026-11-01', 28, 5, '{2026-11-01,2026-11-02}', '{2026-11-03}', '{"id":"rose"}');
select pg_temp.assert((select period_days is null and logged_days is null and not today_shared and cycle_start is null
  from public.partner_snapshots where owner_id = 'cccccccc-0000-0000-0000-000000000001'), 'calendar hidden until shared');
select pg_temp.assert((select theme is not null from public.partner_snapshots where owner_id = 'cccccccc-0000-0000-0000-000000000001'), 'theme shared by default');

-- calendar without the cycle is still hidden
update public.partner_shares set share_calendar = true, share_today = true where owner_id = 'cccccccc-0000-0000-0000-000000000001';
update public.partner_snapshots set period_days = '{2026-11-01,2026-11-02}', cycle_start = '2026-11-01', cycle_length = 28, period_length = 5
  where owner_id = 'cccccccc-0000-0000-0000-000000000001';
select pg_temp.assert((select period_days is null and not today_shared from public.partner_snapshots
  where owner_id = 'cccccccc-0000-0000-0000-000000000001'), 'calendar needs cycle sharing');

update public.partner_shares set share_phase = true where owner_id = 'cccccccc-0000-0000-0000-000000000001';
update public.partner_snapshots set period_days = '{2026-11-01,2026-11-02}', logged_days = '{2026-11-03}', cycle_start = '2026-11-01', cycle_length = 28, period_length = 5
  where owner_id = 'cccccccc-0000-0000-0000-000000000001';
select pg_temp.assert((select cardinality(period_days) = 2 and today_shared from public.partner_snapshots
  where owner_id = 'cccccccc-0000-0000-0000-000000000001'), 'calendar shared when both on');

-- theme off blanks it
update public.partner_shares set share_theme = false where owner_id = 'cccccccc-0000-0000-0000-000000000001';
select pg_temp.assert((select theme is null from public.partner_snapshots where owner_id = 'cccccccc-0000-0000-0000-000000000001'), 'theme off blanks it');

-- he can read her snapshot
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) = 1 from public.partner_snapshots), 'partner reads snapshot');

-- ------------------------------------------------ nudges both ways
create temp table ids (id bigint);
grant all on ids to authenticated;
insert into ids select public.send_partner_nudge('poke');
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000001');
insert into ids select public.send_partner_nudge('compliment', '  Proud of you  ');
select pg_temp.assert((select count(*) = 2 from public.partner_nudges), 'she sees both nudges');
select pg_temp.assert((select message = 'Proud of you' from public.partner_nudges where kind = 'compliment'), 'message trimmed');
select pg_temp.assert((select count(*) = 1 from public.partner_nudges where seen_at is null and to_id = 'cccccccc-0000-0000-0000-000000000001'), 'unseen poke for her');
select public.mark_partner_nudges_seen();
select pg_temp.assert((select count(*) = 0 from public.partner_nudges where seen_at is null and to_id = 'cccccccc-0000-0000-0000-000000000001'), 'marked seen');

-- a compliment needs words; unknown kinds rejected
do $$ begin
  perform public.send_partner_nudge('compliment', '   ');
  raise exception 'NUDGE TEST FAILED: empty compliment sent';
exception when invalid_parameter_value then null; end $$;
do $$ begin
  perform public.send_partner_nudge('slap');
  raise exception 'NUDGE TEST FAILED: unknown kind sent';
exception when invalid_parameter_value then null; end $$;

-- clients can't write nudges directly
do $$ begin
  insert into public.partner_nudges (from_id, to_id, kind) values ('cccccccc-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000003', 'poke');
  raise exception 'NUDGE TEST FAILED: direct insert allowed';
exception when insufficient_privilege then null; end $$;

-- a stranger can't send or read
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000003');
select pg_temp.assert((select count(*) = 0 from public.partner_nudges), 'stranger reads nothing');
do $$ begin
  perform public.send_partner_nudge('poke');
  raise exception 'NUDGE TEST FAILED: stranger sent a nudge';
exception when insufficient_privilege then null; end $$;

-- she switches pokes off: nobody can send
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000001');
update public.partner_shares set share_nudges = false where owner_id = 'cccccccc-0000-0000-0000-000000000001';
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000002');
do $$ begin
  perform public.send_partner_nudge('hug');
  raise exception 'NUDGE TEST FAILED: sent while switched off';
exception when insufficient_privilege then null; end $$;

-- Premium lapses: no nudges either
reset role;
update public.partner_shares set share_nudges = true where owner_id = 'cccccccc-0000-0000-0000-000000000001';
update public.subscription_state set active = false, expires_at = now() - interval '1 day' where user_id = 'cccccccc-0000-0000-0000-000000000001';
select pg_temp.as_user('cccccccc-0000-0000-0000-000000000002');
do $$ begin
  perform public.send_partner_nudge('poke');
  raise exception 'NUDGE TEST FAILED: sent without her Premium';
exception when insufficient_privilege then null; end $$;

reset role;
rollback;
