-- Partner view, part 2: her partner can see everything she sees (if she
-- chooses), Abide follows her theme on his phone, and both of them can send
-- pokes, hugs and compliments.
--
-- Privacy stays the same: she decides each item, the server blanks anything
-- she hasn't switched on, and only adults in an active, Premium-backed link
-- can see or send anything.

-- ---------------------------------------------------------------------------
-- 1. More sharing choices
-- ---------------------------------------------------------------------------
alter table public.partner_shares
  add column if not exists share_calendar boolean not null default false,
  add column if not exists share_today boolean not null default false,
  add column if not exists share_theme boolean not null default true,
  add column if not exists share_nudges boolean not null default true;

-- What his app needs to draw her calendar and theme.
alter table public.partner_snapshots
  add column if not exists period_days date[] check (period_days is null or cardinality(period_days) <= 400),
  add column if not exists logged_days date[] check (logged_days is null or cardinality(logged_days) <= 400),
  add column if not exists today_shared boolean not null default false,
  add column if not exists theme jsonb check (theme is null or (jsonb_typeof(theme) = 'object' and pg_column_size(theme) <= 4096));

-- Blank every snapshot field she hasn't chosen to share.
create or replace function public.enforce_partner_shares()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.partner_shares%rowtype;
  cycle_on boolean;
begin
  select * into s from public.partner_shares where owner_id = new.owner_id;
  cycle_on := found and s.share_phase;
  if not cycle_on then
    new.cycle_start := null;
    new.cycle_length := null;
    new.period_length := null;
  end if;
  new.fertile_shared := cycle_on and coalesce(s.share_fertile, false);
  new.today_shared := cycle_on and coalesce(s.share_today, false);
  if not (cycle_on and coalesce(s.share_calendar, false)) then
    new.period_days := null;
    new.logged_days := null;
  end if;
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
  if found and not s.share_theme then
    new.theme := null;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.enforce_partner_shares() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Pokes, hugs and compliments (both directions)
-- ---------------------------------------------------------------------------
create table if not exists public.partner_nudges (
  id bigint generated always as identity primary key,
  from_id uuid not null references auth.users (id) on delete cascade,
  to_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('poke', 'hug', 'compliment', 'prayer')),
  message text check (message is null or char_length(message) between 1 and 140),
  created_at timestamptz not null default now(),
  seen_at timestamptz,
  pushed_at timestamptz,
  check (from_id <> to_id)
);
create index if not exists partner_nudges_to on public.partner_nudges (to_id, created_at desc);
create index if not exists partner_nudges_from on public.partner_nudges (from_id, created_at desc);

alter table public.partner_nudges enable row level security;
revoke all on public.partner_nudges from public, anon, authenticated;
grant select on public.partner_nudges to authenticated;
drop policy if exists "nudges: sender or recipient reads" on public.partner_nudges;
create policy "nudges: sender or recipient reads" on public.partner_nudges
  for select to authenticated
  using ((select auth.uid()) in (from_id, to_id));

-- The other person in an active link (either side), or null. Active means:
-- not removed, she's in a relationship, her Premium is on, both are adults,
-- and she hasn't switched pokes and compliments off.
create or replace function public.nudge_partner_of(me uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select case when l.owner_id = me then l.partner_id else l.owner_id end
  from public.partner_links l
  join public.profiles p on p.id = l.owner_id
  left join public.partner_shares s on s.owner_id = l.owner_id
  where l.revoked_at is null
    and (l.owner_id = me or l.partner_id = me)
    and p.relationship_status in ('dating', 'engaged', 'married')
    and public.has_premium(l.owner_id)
    and public.is_adult(l.owner_id)
    and public.is_adult(l.partner_id)
    and coalesce(s.share_nudges, true)
  order by l.created_at desc
  limit 1
$$;
revoke all on function public.nudge_partner_of(uuid) from public, anon, authenticated;

create or replace function public.send_partner_nudge(nudge_kind text, nudge_message text default null)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  other uuid;
  msg text := nullif(btrim(regexp_replace(coalesce(nudge_message, ''), '[[:cntrl:]]', ' ', 'g')), '');
  new_id bigint;
begin
  if me is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if nudge_kind not in ('poke', 'hug', 'compliment', 'prayer') then
    raise exception 'unknown kind' using errcode = '22023';
  end if;
  if nudge_kind = 'compliment' and msg is null then
    raise exception 'a compliment needs a message' using errcode = '22023';
  end if;
  if msg is not null and char_length(msg) > 140 then
    raise exception 'please keep it under 140 characters' using errcode = '22023';
  end if;
  other := public.nudge_partner_of(me);
  if other is null then
    raise exception 'pokes and compliments are for linked partners' using errcode = '42501';
  end if;
  -- A gentle limit so it stays fun: 40 a day.
  if (select count(*) from public.partner_nudges where from_id = me and created_at > now() - interval '24 hours') >= 40 then
    raise exception 'that''s a lot of love for one day, try again tomorrow' using errcode = '54000';
  end if;
  insert into public.partner_nudges (from_id, to_id, kind, message)
  values (me, other, nudge_kind, msg)
  returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.send_partner_nudge(text, text) from public, anon;
grant execute on function public.send_partner_nudge(text, text) to authenticated;

create or replace function public.mark_partner_nudges_seen()
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.partner_nudges set seen_at = now()
  where to_id = (select auth.uid()) and seen_at is null
$$;
revoke all on function public.mark_partner_nudges_seen() from public, anon;
grant execute on function public.mark_partner_nudges_seen() to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Push for pokes and compliments (her phone can register too now)
-- ---------------------------------------------------------------------------
alter table public.push_tokens
  add column if not exists nudges_enabled boolean not null default true;
