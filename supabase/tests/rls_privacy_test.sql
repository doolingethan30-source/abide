-- Privacy controls: she can clear her own data, and only her own.
begin;

create or replace function pg_temp.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'PRIVACY TEST FAILED: %', msg; end if;
end $$;

create or replace function pg_temp.as_user(id uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', id::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', id, 'role', 'authenticated')::text, true);
end $$;

insert into auth.users (id, email) values
  ('eeeeeeee-0000-0000-0000-000000000001', 'a@example.com'),
  ('eeeeeeee-0000-0000-0000-000000000002', 'b@example.com');
-- Everyone here is an adult (partner sharing is 18+).
update public.profiles set birth_date = date '1990-01-01' where birth_date is null;
insert into public.daily_logs (user_id, log_date, notes, prayer_journal, soul_peace) values
  ('eeeeeeee-0000-0000-0000-000000000001', '2026-10-01', 'mine', 'my prayer', 4),
  ('eeeeeeee-0000-0000-0000-000000000002', '2026-10-01', 'theirs', 'their prayer', 3);
insert into public.song_rotation_history (user_id, mood, song_id, shown_on)
  select u, 'calm', (select id from public.song_library limit 1), '2026-10-01'
  from (values ('eeeeeeee-0000-0000-0000-000000000001'::uuid), ('eeeeeeee-0000-0000-0000-000000000002'::uuid)) v(u)
  where exists (select 1 from public.song_library);

select pg_temp.as_user('eeeeeeee-0000-0000-0000-000000000001');
-- clearing journal and soul fields only touches her rows
update public.daily_logs set notes = null, prayer_journal = null, soul_peace = null;
select pg_temp.as_user('eeeeeeee-0000-0000-0000-000000000002');
select pg_temp.assert((select notes from public.daily_logs) = 'theirs', 'someone else''s notes untouched');

select pg_temp.as_user('eeeeeeee-0000-0000-0000-000000000001');
delete from public.song_rotation_history;
delete from public.daily_logs;
select pg_temp.assert((select count(*) from public.daily_logs) = 0, 'her history is gone');

reset role;
select pg_temp.assert((select count(*) from public.daily_logs where user_id = 'eeeeeeee-0000-0000-0000-000000000002') = 1, 'other history kept');
select pg_temp.assert(
  (select count(*) from public.song_rotation_history where user_id = 'eeeeeeee-0000-0000-0000-000000000001') = 0, 'her song history cleared');
select pg_temp.assert(
  (select count(*) from public.song_rotation_history where user_id = 'eeeeeeee-0000-0000-0000-000000000002')
    = (select least(count(*), 1) from public.song_library), 'other song history kept');

select 'All privacy tests passed' as result;
rollback;
