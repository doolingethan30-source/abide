-- Partner updates: a gentle push notification to her partner when she logs,
-- only if she has switched it on. The notification never contains her
-- moods, symptoms or cycle details; it only invites him to open Abide, where
-- he sees just what she already shares.

-- Her consent (off until she turns it on).
alter table public.partner_shares
  add column if not exists notify_partner boolean not null default false;

-- His device's push address and his preferences for these updates.
create table if not exists public.push_tokens (
  user_id uuid primary key references auth.users (id) on delete cascade,
  token text not null check (char_length(token) <= 200 and token like 'ExponentPushToken[%]'),
  platform text check (platform in ('ios', 'android')),
  updates_enabled boolean not null default true,
  -- quiet hours, in minutes after midnight in his local time
  quiet_start smallint not null default 1290 check (quiet_start between 0 and 1439),
  quiet_end smallint not null default 420 check (quiet_end between 0 and 1439),
  utc_offset_minutes smallint not null default 120 check (utc_offset_minutes between -840 and 840),
  updated_at timestamptz not null default now()
);

alter table public.push_tokens enable row level security;
revoke all on public.push_tokens from public, anon, authenticated;
grant select, insert, update, delete on public.push_tokens to authenticated;

drop policy if exists "push tokens: own" on public.push_tokens;
create policy "push tokens: own" on public.push_tokens
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- When updates were sent, for gentle rate limiting. Written only by the server.
create table if not exists public.partner_notify_log (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  sent_at timestamptz not null default now()
);
create index if not exists partner_notify_log_owner on public.partner_notify_log (owner_id, sent_at desc);
alter table public.partner_notify_log enable row level security;
revoke all on public.partner_notify_log from public, anon, authenticated;
