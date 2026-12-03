-- Abide — life stages (pregnancy, postpartum, menopause) and partner sharing.
--
-- Partner sharing model (privacy first):
--  * She (the "owner") creates a one-time invite code. Her husband signs in to
--    his own Abide account and redeems it. Only married owners can invite,
--    and a partner can see anything only while she is marked as married.
--  * The partner NEVER reads her logs, journal or profile. He reads one row,
--    partner_snapshots, which her app writes and which contains only the
--    fields she has switched on. A trigger blanks any field she hasn't
--    shared, so a buggy or modified app still can't leak it.
--  * Prayer requests are visible to him only if she marks a request as
--    shared AND has prayer sharing switched on.
--  * Either of them can unlink at any time; access ends immediately.

-- ---------------------------------------------------------------------------
-- life stages
-- ---------------------------------------------------------------------------
alter table public.profiles drop constraint if exists profiles_tracking_mode_check;
alter table public.profiles add constraint profiles_tracking_mode_check
  check (tracking_mode in ('cycle', 'nfp', 'ttc', 'pregnancy', 'postpartum', 'menopause', 'teen'));

alter table public.profiles
  add column app_role text not null default 'tracker' check (app_role in ('tracker', 'partner')),
  add column due_date date,
  add column baby_birth_date date,
  add column birth_year smallint check (birth_year between 1900 and 2100),
  add column mother_menopause_age smallint check (mother_menopause_age between 30 and 65);

-- ---------------------------------------------------------------------------
-- partner tables
-- ---------------------------------------------------------------------------
create table public.partner_invites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  code_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.partner_links (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  partner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  check (owner_id <> partner_id)
);
create unique index partner_links_one_active_owner on public.partner_links (owner_id) where revoked_at is null;
create unique index partner_links_one_active_partner on public.partner_links (partner_id) where revoked_at is null;

create table public.partner_shares (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  share_phase boolean not null default false,
  share_mood boolean not null default false,
  share_symptoms boolean not null default false,
  share_life_stage boolean not null default false,
  share_prayers boolean not null default false,
  share_fertile boolean not null default false,
  updated_at timestamptz not null default now()
);
create trigger partner_shares_updated_at before update on public.partner_shares
  for each row execute function public.set_updated_at();

create table public.partner_snapshots (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  -- cycle (share_phase)
  cycle_start date,
  cycle_length smallint check (cycle_length between 15 and 60),
  period_length smallint check (period_length between 1 and 14),
  -- fertile window (share_fertile) is derived on his device from the cycle fields
  fertile_shared boolean not null default false,
  -- mood / symptoms (share_mood / share_symptoms), for one logged date
  logged_on date,
  moods text[],
  symptoms text[],
  -- life stage (share_life_stage)
  life_stage text check (life_stage in ('cycle', 'pregnancy', 'postpartum', 'menopause')),
  due_date date,
  baby_birth_date date,
  updated_at timestamptz not null default now()
);

create table public.partner_link_attempts (
  user_id uuid not null references auth.users (id) on delete cascade,
  attempted_at timestamptz not null default now()
);
create index partner_link_attempts_recent on public.partner_link_attempts (user_id, attempted_at desc);

-- ---------------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------------

-- True when the signed-in user is the active partner of `owner` and the
-- owner is currently married.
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
  )
$$;

create or replace function public.partner_may_see_prayers(owner uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_active_partner(owner)
     and coalesce((select s.share_prayers from public.partner_shares s where s.owner_id = owner), false)
$$;

-- Blank every snapshot field she hasn't chosen to share.
create or replace function public.enforce_partner_shares()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.partner_shares%rowtype;
begin
  select * into s from public.partner_shares where owner_id = new.owner_id;
  if not found or not s.share_phase then
    new.cycle_start := null;
    new.cycle_length := null;
    new.period_length := null;
  end if;
  new.fertile_shared := coalesce(s.share_fertile, false) and coalesce(s.share_phase, false);
  if not found or not s.share_mood then
    new.moods := null;
  end if;
  if not found or not s.share_symptoms then
    new.symptoms := null;
  end if;
  if (not found or not s.share_mood) and (not found or not s.share_symptoms) then
    new.logged_on := null;
  end if;
  if not found or not s.share_life_stage then
    new.life_stage := null;
    new.due_date := null;
    new.baby_birth_date := null;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger partner_snapshots_enforce before insert or update on public.partner_snapshots
  for each row execute function public.enforce_partner_shares();

-- When she turns a share off, blank the snapshot straight away.
create or replace function public.reapply_partner_shares()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.partner_snapshots set owner_id = owner_id where owner_id = new.owner_id;
  return new;
end;
$$;

create trigger partner_shares_reapply after insert or update on public.partner_shares
  for each row execute function public.reapply_partner_shares();

-- 8-character code from an unambiguous alphabet, e.g. "K7QM-3XRA".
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

-- Returns the new link id, or null when the code is wrong or has expired.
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

-- Either side ends the link; access stops immediately.
create or replace function public.unlink_partner()
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.partner_links set revoked_at = now()
  where revoked_at is null and (owner_id = (select auth.uid()) or partner_id = (select auth.uid()));
$$;

-- What each side may know about the other: names and when they linked.
create or replace function public.my_partner_link()
returns table (role text, other_name text, linked_at timestamptz, owner_married boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select
    case when l.owner_id = (select auth.uid()) then 'owner' else 'partner' end,
    case when l.owner_id = (select auth.uid()) then pp.display_name else op.display_name end,
    l.created_at,
    op.relationship_status = 'married'
  from public.partner_links l
  join public.profiles op on op.id = l.owner_id
  join public.profiles pp on pp.id = l.partner_id
  where l.revoked_at is null
    and (l.owner_id = (select auth.uid()) or l.partner_id = (select auth.uid()))
  limit 1
$$;

revoke all on function public.is_active_partner(uuid) from public, anon;
revoke all on function public.partner_may_see_prayers(uuid) from public, anon;
revoke all on function public.enforce_partner_shares() from public, anon, authenticated;
revoke all on function public.reapply_partner_shares() from public, anon, authenticated;
revoke all on function public.create_partner_invite() from public, anon;
revoke all on function public.redeem_partner_invite(text) from public, anon;
revoke all on function public.unlink_partner() from public, anon;
revoke all on function public.my_partner_link() from public, anon;
grant execute on function public.is_active_partner(uuid) to authenticated;
grant execute on function public.partner_may_see_prayers(uuid) to authenticated;
grant execute on function public.create_partner_invite() to authenticated;
grant execute on function public.redeem_partner_invite(text) to authenticated;
grant execute on function public.unlink_partner() to authenticated;
grant execute on function public.my_partner_link() to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.partner_invites enable row level security;
alter table public.partner_links enable row level security;
alter table public.partner_shares enable row level security;
alter table public.partner_snapshots enable row level security;
alter table public.partner_link_attempts enable row level security;

-- invites, links and attempts: only through the functions above
revoke all on public.partner_invites, public.partner_links, public.partner_link_attempts from anon, authenticated;

-- shares: she manages hers; her active partner may read them (to know what's shared)
create policy "own shares" on public.partner_shares
  for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "partner reads shares" on public.partner_shares
  for select to authenticated using (public.is_active_partner(owner_id));
grant select, insert, update on public.partner_shares to authenticated;

-- snapshot: she writes hers; her active partner reads it
create policy "own snapshot" on public.partner_snapshots
  for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "partner reads snapshot" on public.partner_snapshots
  for select to authenticated using (public.is_active_partner(owner_id));
grant select, insert, update, delete on public.partner_snapshots to authenticated;

-- prayers she marks as shared
create policy "partner reads shared prayers" on public.prayer_requests
  for select to authenticated
  using (visibility = 'partner' and public.partner_may_see_prayers(user_id));
