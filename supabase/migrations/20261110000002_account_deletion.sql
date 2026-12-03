-- Account deletion, everywhere.
--
-- Deleting the auth user already removes every row of her data: all 21 links
-- from public tables to auth.users are ON DELETE CASCADE (a test checks this
-- stays true). Two things remained:
--   1. Supabase's sign-in history (auth.audit_log_entries) keeps her email and
--      account id and has no link to auth.users, so it is purged explicitly.
--   2. Requests that arrive by email need a safe way to delete an account
--      from the SQL editor in one step.

-- Removes her entries from Supabase's sign-in history. Server only.
create or replace function public.purge_auth_audit(target uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from auth.audit_log_entries
  where payload->>'actor_id' = target::text
     or payload->'traits'->>'user_id' = target::text;
$$;
revoke all on function public.purge_auth_audit(uuid) from public, anon, authenticated;
grant execute on function public.purge_auth_audit(uuid) to service_role;

-- For deletion requests by email. Run in the Supabase SQL editor:
--   select public.admin_delete_account('her@example.com');
-- Then delete the same customer in RevenueCat (Customers → search the id it returns).
create or replace function public.admin_delete_account(target_email text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid;
begin
  select id into uid from auth.users where lower(email) = lower(btrim(target_email));
  if uid is null then
    return 'No Abide account uses that email address.';
  end if;
  perform public.purge_auth_audit(uid);
  delete from auth.users where id = uid;  -- removes every row of her data (cascade)
  perform public.purge_auth_audit(uid);
  return 'Deleted account ' || uid::text || ' and all its data. Now delete this id in RevenueCat → Customers.';
end;
$$;
revoke all on function public.admin_delete_account(text) from public, anon, authenticated, service_role;
