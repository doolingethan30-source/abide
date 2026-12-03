-- Abide — initial schema
--
-- Principles
--  * Every user-owned row carries user_id and is protected by Row Level
--    Security: a signed-in user can only ever read or change her own rows.
--  * Nothing is shared by default. Sharing (partner view, circles) will be
--    added through explicit, per-field grant tables in later migrations;
--    no policy here grants access to anyone but the owner.
--  * Subscription state is written only by the server (RevenueCat webhook,
--    using the service role). Clients can read their own state, never write it.
--  * Deleting the auth user cascades to every row she owns.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  default_cycle_length smallint not null default 28 check (default_cycle_length between 21 and 45),
  default_period_length smallint not null default 5 check (default_period_length between 2 and 10),
  last_period_start_hint date,
  translation text not null default 'WEB' check (translation in ('WEB', 'NIV', 'NLT', 'ESV', 'MSG', 'TPT')),
  -- Reserved for later stages (relationship, NFP, TTC, pregnancy, teen modes).
  tracking_mode text not null default 'cycle' check (tracking_mode in ('cycle', 'nfp', 'ttc', 'pregnancy', 'teen')),
  relationship_status text check (relationship_status in ('single', 'dating', 'engaged', 'married')),
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create a profile automatically when an account is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- daily logs
-- ---------------------------------------------------------------------------
create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  log_date date not null,
  flow text check (flow in ('none', 'spotting', 'light', 'medium', 'heavy')),
  symptoms text[] not null default '{}' check (cardinality(symptoms) <= 40),
  moods text[] not null default '{}' check (cardinality(moods) <= 30),
  soul_closeness smallint check (soul_closeness between 1 and 5),
  soul_peace smallint check (soul_peace between 1 and 5),
  soul_prayer smallint check (soul_prayer between 1 and 5),
  soul_hunger smallint check (soul_hunger between 1 and 5),
  soul_chips text[] not null default '{}' check (cardinality(soul_chips) <= 10),
  prayer_journal text check (char_length(prayer_journal) <= 4000),
  notes text check (char_length(notes) <= 4000),
  -- Later features (discharge, BBT, water, weight, tests, conditions) store
  -- structured values here, keyed by name, until they earn their own columns.
  extras jsonb not null default '{}'::jsonb check (jsonb_typeof(extras) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create index daily_logs_user_date on public.daily_logs (user_id, log_date desc);
create trigger daily_logs_updated_at before update on public.daily_logs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- prayer requests
-- ---------------------------------------------------------------------------
create table public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  details text check (char_length(details) <= 4000),
  prayed_on date not null default current_date,
  -- 'private' is the only value used by the MVP. Partner/circle sharing will
  -- add grant tables; the column exists so the UI and data model are ready.
  visibility text not null default 'private' check (visibility in ('private', 'partner', 'circle')),
  answered_on date,
  answer_note text check (char_length(answer_note) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (answered_on is null or answered_on >= prayed_on)
);

create index prayer_requests_user on public.prayer_requests (user_id, prayed_on desc);
create index prayer_requests_answered on public.prayer_requests (user_id, answered_on desc) where answered_on is not null;
create trigger prayer_requests_updated_at before update on public.prayer_requests
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- saved verses and songs
-- ---------------------------------------------------------------------------
create table public.saved_verses (
  user_id uuid not null references auth.users (id) on delete cascade,
  passage_id text not null check (char_length(passage_id) <= 40),
  created_at timestamptz not null default now(),
  primary key (user_id, passage_id)
);

create table public.song_library (
  id text primary key check (char_length(id) <= 200),
  title text not null,
  artist text not null,
  moods text[] not null check (
    cardinality(moods) > 0 and
    moods <@ array['anxious', 'heavy', 'weary', 'self_critical', 'energetic', 'grateful', 'spiritual_attack']
  ),
  active boolean not null default true,
  verified_note text,
  added_at timestamptz not null default now()
);

create table public.saved_songs (
  user_id uuid not null references auth.users (id) on delete cascade,
  song_id text not null references public.song_library (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, song_id)
);

create table public.song_rotation_history (
  user_id uuid not null references auth.users (id) on delete cascade,
  mood text not null,
  song_id text not null references public.song_library (id) on delete cascade,
  shown_on date not null,
  primary key (user_id, mood, song_id, shown_on)
);

create index song_rotation_recent on public.song_rotation_history (user_id, shown_on desc);

-- ---------------------------------------------------------------------------
-- subscriptions (server-written only)
-- ---------------------------------------------------------------------------
create table public.subscription_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  active boolean not null default false,
  will_renew boolean not null default false,
  paid_months integer not null default 0 check (paid_months >= 0),
  run_started_at timestamptz,
  expires_at timestamptz,
  billing_issue boolean not null default false,
  reset_pending boolean not null default false,
  store text,
  product_id text,
  last_charged_price numeric(10, 2),
  last_charged_currency text,
  last_event_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.subscription_events (
  id text primary key, -- RevenueCat event id (idempotency)
  user_id uuid references auth.users (id) on delete cascade,
  type text not null,
  event_at timestamptz not null,
  expires_at timestamptz,
  product_id text,
  store text,
  price numeric(10, 2),
  currency text,
  environment text,
  received_at timestamptz not null default now()
);

create index subscription_events_user on public.subscription_events (user_id, event_at);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.daily_logs enable row level security;
alter table public.prayer_requests enable row level security;
alter table public.saved_verses enable row level security;
alter table public.song_library enable row level security;
alter table public.saved_songs enable row level security;
alter table public.song_rotation_history enable row level security;
alter table public.subscription_state enable row level security;
alter table public.subscription_events enable row level security;

-- Nothing for anonymous visitors.
revoke all on all tables in schema public from anon;

-- profiles: her own row only (rows are created by the trigger)
create policy "own profile: read" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "own profile: update" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- owner-only CRUD for her own data
create policy "own logs" on public.daily_logs
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own prayers" on public.prayer_requests
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own saved verses" on public.saved_verses
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own saved songs" on public.saved_songs
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own song history: read" on public.song_rotation_history
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own song history: add" on public.song_rotation_history
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- song library: readable by signed-in users, written only by admins (service role)
create policy "songs: read active" on public.song_library
  for select to authenticated using (active);

-- subscription state: read-only for its owner; no client writes at all
create policy "own subscription: read" on public.subscription_state
  for select to authenticated using ((select auth.uid()) = user_id);
-- subscription_events: no policies → no client access

-- Table privileges (RLS still applies on top of these)
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.daily_logs to authenticated;
grant select, insert, update, delete on public.prayer_requests to authenticated;
grant select, insert, delete on public.saved_verses to authenticated;
grant select, insert, delete on public.saved_songs to authenticated;
grant select, insert on public.song_rotation_history to authenticated;
grant select on public.song_library to authenticated;
grant select on public.subscription_state to authenticated;
revoke all on public.subscription_events from authenticated;

-- Keep rotation history small: only the last 60 days are ever needed.
create or replace function public.prune_song_history()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.song_rotation_history where shown_on < current_date - 60;
$$;
revoke all on function public.prune_song_history() from public, anon, authenticated;
