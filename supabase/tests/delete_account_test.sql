-- Deleting an account removes her data everywhere in the database:
-- every table linked to a user, her partner's copies, and the sign-in history.
begin;

create or replace function pg_temp.assert(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'DELETE TEST FAILED: %', msg; end if;
end $$;

-- 1. Every link from a public table to auth.users must cascade.
select pg_temp.assert(
  not exists (select 1 from pg_constraint where contype = 'f' and confrelid = 'auth.users'::regclass and confdeltype <> 'c'),
  'every foreign key to auth.users must be ON DELETE CASCADE');

-- 2. Every public table is either linked to a user or is shared, non-personal content.
select pg_temp.assert(
  not exists (
    select 1 from pg_class t join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public' and t.relkind = 'r'
      and t.relname not in ('song_library')
      and not exists (select 1 from pg_constraint c where c.conrelid = t.oid and c.contype = 'f' and c.confrelid = 'auth.users'::regclass)),
  'a new table holds data that is not deleted with the account (add a cascading link, or list it as shared content)');

-- 3. A real deletion: she has data in many places, including with her partner.
insert into auth.users (id, email) values
  ('dddddddd-0000-0000-0000-000000000001', 'gone@example.com'),
  ('dddddddd-0000-0000-0000-000000000002', 'partner@example.com');
update public.profiles set birth_date = '1990-01-01', relationship_status = 'married' where id = 'dddddddd-0000-0000-0000-000000000001';
update public.profiles set birth_date = '1990-01-01', app_role = 'partner' where id = 'dddddddd-0000-0000-0000-000000000002';
insert into public.daily_logs (user_id, log_date, flow) values ('dddddddd-0000-0000-0000-000000000001', '2026-11-01', 'medium');
insert into public.prayer_requests (user_id, title) values ('dddddddd-0000-0000-0000-000000000001', 'Peace');
insert into public.subscription_state (user_id, active, will_renew, expires_at) values ('dddddddd-0000-0000-0000-000000000001', true, true, now() + interval '30 days');
insert into public.partner_links (owner_id, partner_id) values ('dddddddd-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000002');
insert into public.partner_shares (owner_id) values ('dddddddd-0000-0000-0000-000000000001') on conflict do nothing;
insert into public.partner_snapshots (owner_id, display_name) values ('dddddddd-0000-0000-0000-000000000001', 'Gone');
insert into public.partner_nudges (from_id, to_id, kind) values
  ('dddddddd-0000-0000-0000-000000000002', 'dddddddd-0000-0000-0000-000000000001', 'hug'),
  ('dddddddd-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000002', 'poke');
insert into auth.audit_log_entries (id, payload) values
  (gen_random_uuid(), json_build_object('actor_id', 'dddddddd-0000-0000-0000-000000000001', 'actor_username', 'gone@example.com', 'action', 'login')),
  (gen_random_uuid(), json_build_object('actor_id', '00000000-0000-0000-0000-000000000000', 'action', 'user_deleted', 'traits', json_build_object('user_id', 'dddddddd-0000-0000-0000-000000000001', 'user_email', 'gone@example.com'))),
  (gen_random_uuid(), json_build_object('actor_id', 'dddddddd-0000-0000-0000-000000000002', 'action', 'login'));

-- Clients can't call the admin helpers.
do $$ begin
  perform set_config('role', 'authenticated', true);
  perform public.admin_delete_account('gone@example.com');
  raise exception 'DELETE TEST FAILED: a signed-in user could call admin_delete_account';
exception when insufficient_privilege then null; end $$;
reset role;
do $$ begin
  perform set_config('role', 'authenticated', true);
  perform public.purge_auth_audit('dddddddd-0000-0000-0000-000000000002');
  raise exception 'DELETE TEST FAILED: a signed-in user could purge sign-in history';
exception when insufficient_privilege then null; end $$;
reset role;

select pg_temp.assert(public.admin_delete_account('GONE@example.com ') like 'Deleted account%', 'deletes by email, any case');
select pg_temp.assert(public.admin_delete_account('nobody@example.com') like 'No Abide account%', 'unknown email is reported, not an error');

-- Nothing of hers remains in any linked table.
do $$
declare r record; n bigint;
begin
  for r in
    select c.conrelid::regclass as tbl, a.attname as col
    from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any(c.conkey)
    where c.contype = 'f' and c.confrelid = 'auth.users'::regclass
  loop
    execute format('select count(*) from %s where %I = %L', r.tbl, r.col, 'dddddddd-0000-0000-0000-000000000001') into n;
    if n > 0 then raise exception 'DELETE TEST FAILED: % row(s) left in %.%', n, r.tbl, r.col; end if;
  end loop;
end $$;
select pg_temp.assert((select count(*) = 0 from auth.audit_log_entries where payload::text like '%dddddddd-0000-0000-0000-000000000001%' or payload::text like '%gone@example.com%'), 'her sign-in history is gone');
-- Her partner keeps his own account and history; their link and shared pokes are gone.
select pg_temp.assert((select count(*) = 1 from auth.users where id = 'dddddddd-0000-0000-0000-000000000002'), 'partner account untouched');
select pg_temp.assert((select count(*) = 1 from auth.audit_log_entries where payload->>'actor_id' = 'dddddddd-0000-0000-0000-000000000002'), 'partner history untouched');
select pg_temp.assert((select count(*) = 0 from public.partner_links where partner_id = 'dddddddd-0000-0000-0000-000000000002'), 'link removed for partner');
select pg_temp.assert((select count(*) = 0 from public.partner_nudges where to_id = 'dddddddd-0000-0000-0000-000000000002' or from_id = 'dddddddd-0000-0000-0000-000000000002'), 'pokes between them removed');

rollback;
