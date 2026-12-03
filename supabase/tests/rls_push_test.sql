-- Push tokens are private to each person; the send log is server-only.
begin;

create or replace function pg_temp.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'PUSH TEST FAILED: %', msg; end if;
end $$;

create or replace function pg_temp.as_user(id uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', id::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', id, 'role', 'authenticated')::text, true);
end $$;

insert into auth.users (id, email) values
  ('dddddddd-0000-0000-0000-000000000001', 'a@example.com'),
  ('dddddddd-0000-0000-0000-000000000002', 'b@example.com');
-- Everyone here is an adult (partner sharing is 18+).
update public.profiles set birth_date = date '1990-01-01' where birth_date is null;

select pg_temp.as_user('dddddddd-0000-0000-0000-000000000001');
insert into public.push_tokens (user_id, token, platform) values ('dddddddd-0000-0000-0000-000000000001', 'ExponentPushToken[abc123]', 'ios');
select pg_temp.assert((select count(*) from public.push_tokens) = 1, 'she sees her own token');

do $$ begin
  insert into public.push_tokens (user_id, token) values ('dddddddd-0000-0000-0000-000000000002', 'ExponentPushToken[x]');
  raise exception 'PUSH TEST FAILED: wrote a token for someone else';
exception when insufficient_privilege then null; end $$;

do $$ begin
  update public.push_tokens set token = 'https://evil.example' where user_id = 'dddddddd-0000-0000-0000-000000000001';
  raise exception 'PUSH TEST FAILED: accepted a non-Expo token';
exception when check_violation then null; end $$;

do $$ begin
  perform count(*) from public.partner_notify_log;
  raise exception 'PUSH TEST FAILED: user can read the send log';
exception when insufficient_privilege then null; end $$;

select pg_temp.as_user('dddddddd-0000-0000-0000-000000000002');
select pg_temp.assert((select count(*) from public.push_tokens) = 0, 'cannot see someone else''s token');

select 'All push tests passed' as result;
rollback;
