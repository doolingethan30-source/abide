-- Age rules
--
--  * Abide is for people aged 13 and older.
--  * Under 18s need a parent or guardian's permission (POPIA s35: a child's
--    information may only be processed with a competent person's consent).
--    The guardian's name, email, relationship and the time they agreed are
--    kept as the record of that consent.
--  * Partner sharing is for adults (18+) only, on both sides, even with
--    Premium. A partner link stops working if either person is under 18.
--
-- The date of birth arrives with sign-up (in the sign-up metadata) and is
-- checked here, before the account exists, so the rules can't be skipped by
-- an old app or a modified one. Accounts made before this asked once, in the
-- app, through set_my_birth_date(). It can be set once; support can correct it.

alter table public.profiles
  add column birth_date date check (birth_date >= date '1900-01-01');

create table public.guardian_consents (
  user_id uuid primary key references auth.users (id) on delete cascade,
  guardian_name text not null check (char_length(trim(guardian_name)) between 2 and 100),
  guardian_email text not null check (char_length(guardian_email) <= 254 and guardian_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  relationship text not null check (relationship in ('parent', 'guardian')),
  policy_version text check (char_length(policy_version) <= 40),
  consented_at timestamptz not null default now()
);
alter table public.guardian_consents enable row level security;
create policy "own guardian consent: read" on public.guardian_consents
  for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.guardian_consents to authenticated;
-- No client writes: the record is made by sign-up or set_my_birth_date().

-- ---------------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------------
create or replace function public.age_years(birth date)
returns int
language sql
stable
set search_path = ''
as $$
  select extract(year from age(current_date, birth))::int
$$;

create or replace function public.is_adult(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and birth_date is not null and public.age_years(birth_date) >= 18
  )
$$;
revoke all on function public.is_adult(uuid) from public, anon, authenticated;

/** Checks a date of birth and guardian details; raises with a plain message if they don't meet the rules. */
create or replace function public.check_age_rules(
  birth date, g_name text, g_email text, g_relationship text, g_consent boolean
)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if birth is null or birth < date '1900-01-01' or birth > current_date then
    raise exception 'Please enter a valid date of birth.' using errcode = '22007';
  end if;
  if public.age_years(birth) < 13 then
    raise exception 'Abide is for people aged 13 and older.' using errcode = '42501';
  end if;
  if public.age_years(birth) < 18 and not (
    coalesce(g_consent, false)
    and char_length(trim(coalesce(g_name, ''))) between 2 and 100
    and coalesce(g_email, '') ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    and g_relationship in ('parent', 'guardian')
  ) then
    raise exception 'Under 18s need a parent or guardian''s permission.' using errcode = '42501';
  end if;
end;
$$;
revoke all on function public.check_age_rules(date, text, text, text, boolean) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- sign-up: check the age before the account is created, then keep the date
-- of birth on her profile (not in her sign-in details, which travel with
-- every request).
-- ---------------------------------------------------------------------------
create or replace function public.check_new_user_age()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  birth date;
begin
  if meta ? 'birth_date' then
    begin
      birth := (meta ->> 'birth_date')::date;
    exception when others then
      raise exception 'Please enter a valid date of birth.' using errcode = '22007';
    end;
    perform public.check_age_rules(
      birth, meta ->> 'guardian_name', meta ->> 'guardian_email', meta ->> 'guardian_relationship',
      coalesce((meta ->> 'guardian_consent')::boolean, false)
    );
    -- Kept per account for the rest of this transaction, for handle_new_user().
    perform set_config('abide.signup_age', (
      coalesce(nullif(current_setting('abide.signup_age', true), '')::jsonb, '{}'::jsonb)
      || jsonb_build_object(new.id::text, jsonb_build_object(
      'birth_date', birth,
      'minor', public.age_years(birth) < 18,
      'guardian_name', trim(meta ->> 'guardian_name'),
      'guardian_email', lower(trim(meta ->> 'guardian_email')),
      'guardian_relationship', meta ->> 'guardian_relationship',
      'policy_version', left(meta ->> 'policy_version', 40)
    )))::text, true);
  end if;
  new.raw_user_meta_data := meta - 'birth_date' - 'guardian_name' - 'guardian_email' - 'guardian_relationship' - 'guardian_consent' - 'policy_version';
  return new;
end;
$$;
revoke all on function public.check_new_user_age() from public, anon, authenticated;

create trigger before_auth_user_created
  before insert on auth.users
  for each row execute function public.check_new_user_age();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  pending jsonb := coalesce(nullif(current_setting('abide.signup_age', true), '')::jsonb, '{}'::jsonb);
  s jsonb := pending -> new.id::text;
  mine boolean := s is not null;
begin
  insert into public.profiles (id, birth_date)
  values (new.id, case when mine then (s ->> 'birth_date')::date end)
  on conflict (id) do nothing;
  if mine and (s ->> 'minor')::boolean then
    insert into public.guardian_consents (user_id, guardian_name, guardian_email, relationship, policy_version)
    values (new.id, s ->> 'guardian_name', s ->> 'guardian_email', s ->> 'guardian_relationship', s ->> 'policy_version')
    on conflict (user_id) do nothing;
  end if;
  if mine then
    perform set_config('abide.signup_age', (pending - new.id::text)::text, true);
  end if;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- accounts made before the age question: answer it once
-- ---------------------------------------------------------------------------
create or replace function public.set_my_birth_date(
  birth date,
  guardian_name text default null,
  guardian_email text default null,
  guardian_relationship text default null,
  guardian_consent boolean default false,
  policy_version text default null
)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if exists (select 1 from public.profiles where id = me and birth_date is not null) then
    raise exception 'Your date of birth is already saved. Contact us to correct it.' using errcode = '42501';
  end if;
  perform public.check_age_rules(birth, guardian_name, guardian_email, guardian_relationship, guardian_consent);
  update public.profiles set birth_date = birth where id = me;
  if public.age_years(birth) < 18 then
    insert into public.guardian_consents (user_id, guardian_name, guardian_email, relationship, policy_version)
    values (me, trim(guardian_name), lower(trim(guardian_email)), guardian_relationship, left(policy_version, 40))
    on conflict (user_id) do update set
      guardian_name = excluded.guardian_name, guardian_email = excluded.guardian_email,
      relationship = excluded.relationship, policy_version = excluded.policy_version, consented_at = now();
    -- Partner sharing is for adults: end any existing link.
    update public.partner_links set revoked_at = now()
    where revoked_at is null and (owner_id = me or partner_id = me);
  end if;
end;
$$;
revoke all on function public.set_my_birth_date(date, text, text, text, boolean, text) from public, anon;
grant execute on function public.set_my_birth_date(date, text, text, text, boolean, text) to authenticated;

-- The date of birth can't be changed from the app (that would let anyone
-- skip the age rules); set_my_birth_date() and support can set it.
create or replace function public.protect_birth_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.birth_date is distinct from old.birth_date and current_user in ('authenticated', 'anon') then
    raise exception 'Your date of birth can''t be changed in the app. Contact us to correct it.' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger profiles_protect_birth_date before update on public.profiles
  for each row execute function public.protect_birth_date();

-- ---------------------------------------------------------------------------
-- partner sharing: adults only, on both sides
-- ---------------------------------------------------------------------------
create or replace function public.is_active_partner(owner uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.partner_links l
    join public.profiles p on p.id = l.owner_id
    where l.owner_id = owner
      and l.partner_id = (select auth.uid())
      and l.revoked_at is null
      and p.relationship_status in ('dating', 'engaged', 'married')
  ) and public.has_premium(owner)
    and public.is_adult(owner)
    and public.is_adult((select auth.uid()))
$$;

create or replace function public.create_partner_invite()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  raw bytea;
  code text := '';
  i int;
begin
  if me is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if not public.is_adult(me) then
    raise exception 'partner sharing is for adults aged 18 and older' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = me and relationship_status in ('dating', 'engaged', 'married') and app_role = 'tracker') then
    raise exception 'partner sharing is for people in a relationship' using errcode = '42501';
  end if;
  if not public.has_premium(me) then
    raise exception 'partner sharing is part of Abide Premium' using errcode = '42501';
  end if;
  if exists (select 1 from public.partner_links where owner_id = me and revoked_at is null) then
    raise exception 'you already have a linked partner' using errcode = '23505';
  end if;

  raw := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex');
  for i in 0..7 loop
    code := code || substr(alphabet, (get_byte(raw, i * 3) % length(alphabet)) + 1, 1);
  end loop;

  delete from public.partner_invites where owner_id = me and used_at is null;
  insert into public.partner_invites (owner_id, code_hash, expires_at)
  values (me, encode(sha256(convert_to(code, 'UTF8')), 'hex'), now() + interval '24 hours');

  return substr(code, 1, 4) || '-' || substr(code, 5, 4);
end;
$$;

create or replace function public.redeem_partner_invite(invite_code text)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  normalised text := upper(regexp_replace(coalesce(invite_code, ''), '[^A-Za-z0-9]', '', 'g'));
  inv public.partner_invites%rowtype;
  link_id uuid;
begin
  if me is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if (select count(*) from public.partner_link_attempts
      where user_id = me and attempted_at > now() - interval '1 hour') >= 10 then
    raise exception 'too many attempts, try again later' using errcode = '54000';
  end if;
  insert into public.partner_link_attempts (user_id) values (me);

  select * into inv from public.partner_invites
  where code_hash = encode(sha256(convert_to(normalised, 'UTF8')), 'hex')
    and used_at is null
    and expires_at > now();
  if not found then
    -- Returned (not raised) so the failed attempt is kept for rate limiting.
    return null;
  end if;
  if inv.owner_id = me then
    raise exception 'you cannot link to yourself' using errcode = '42501';
  end if;
  if not public.is_adult(me) or not public.is_adult(inv.owner_id) then
    raise exception 'partner sharing is for adults aged 18 and older' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = inv.owner_id and relationship_status in ('dating', 'engaged', 'married')) then
    raise exception 'partner sharing is for people in a relationship' using errcode = '42501';
  end if;
  if not public.has_premium(inv.owner_id) then
    raise exception 'partner sharing is part of Abide Premium' using errcode = '42501';
  end if;
  if exists (select 1 from public.partner_links where revoked_at is null and (owner_id in (inv.owner_id, me) or partner_id in (inv.owner_id, me))) then
    raise exception 'one of you is already linked' using errcode = '23505';
  end if;

  update public.partner_invites set used_at = now() where id = inv.id;
  update public.profiles set app_role = 'partner' where id = me;
  insert into public.partner_links (owner_id, partner_id) values (inv.owner_id, me) returning id into link_id;
  insert into public.partner_shares (owner_id) values (inv.owner_id) on conflict (owner_id) do nothing;
  delete from public.partner_link_attempts where user_id = me;
  return link_id;
end;
$$;
