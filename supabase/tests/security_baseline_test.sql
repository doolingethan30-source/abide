-- Security baseline: every table in the public schema has row-level security,
-- and anonymous (signed-out) visitors can't call our functions or read tables.
begin;

do $$
declare r record;
begin
  for r in
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
  loop
    raise exception 'SECURITY TEST FAILED: table public.% has no row-level security', r.relname;
  end loop;
end $$;

-- Security-definer functions must pin search_path (prevents hijacking).
do $$
declare r record;
begin
  for r in
    select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef
      and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')
  loop
    raise exception 'SECURITY TEST FAILED: security definer function public.% has no fixed search_path', r.proname;
  end loop;
end $$;

-- Signed-out visitors can't run security-definer functions.
do $$
declare r record; bad int := 0;
begin
  for r in
    select p.oid::regprocedure as fn from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute')
  loop
    raise warning 'anon can execute %', r.fn;
    bad := bad + 1;
  end loop;
  if bad > 0 then raise exception 'SECURITY TEST FAILED: % functions callable while signed out', bad; end if;
end $$;

select 'Security baseline passed' as result;
rollback;
