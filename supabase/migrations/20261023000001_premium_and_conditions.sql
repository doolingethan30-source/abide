-- Premium personalisation: endometriosis / PCOS support, and partner sharing
-- as a Premium feature enforced by the database (not only by the app).

-- ---------------------------------------------------------------------------
-- Conditions she has chosen to get support for.
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column conditions text[] not null default '{}'
  check (conditions <@ array['endometriosis', 'pcos']::text[]);

-- ---------------------------------------------------------------------------
-- Premium, as recorded by the RevenueCat webhook (the client can't write
-- subscription_state). Active and not past its expiry.
-- ---------------------------------------------------------------------------
create or replace function public.has_premium(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscription_state s
    where s.user_id = uid
      and s.active
      and (s.expires_at is null or s.expires_at > now())
  )
$$;
revoke all on function public.has_premium(uuid) from public, anon, authenticated;

-- Her husband only sees what she shares while she is married AND subscribed.
-- If her subscription lapses, his access pauses; it resumes when she renews.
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
      and p.relationship_status = 'married'
  ) and public.has_premium(owner)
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
  if not exists (select 1 from public.profiles where id = me and relationship_status = 'married' and app_role = 'tracker') then
    raise exception 'partner sharing is for married couples' using errcode = '42501';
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
  if not exists (select 1 from public.profiles where id = inv.owner_id and relationship_status = 'married') then
    raise exception 'partner sharing is for married couples' using errcode = '42501';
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

drop function public.my_partner_link();
create function public.my_partner_link()
returns table (role text, other_name text, linked_at timestamptz, owner_married boolean, owner_premium boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select
    case when l.owner_id = (select auth.uid()) then 'owner' else 'partner' end,
    case when l.owner_id = (select auth.uid()) then pp.display_name else op.display_name end,
    l.created_at,
    op.relationship_status = 'married',
    public.has_premium(l.owner_id)
  from public.partner_links l
  join public.profiles op on op.id = l.owner_id
  join public.profiles pp on pp.id = l.partner_id
  where l.revoked_at is null
    and (l.owner_id = (select auth.uid()) or l.partner_id = (select auth.uid()))
  limit 1
$$;
revoke all on function public.my_partner_link() from public, anon;
grant execute on function public.my_partner_link() to authenticated;
