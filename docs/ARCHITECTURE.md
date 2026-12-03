# Architecture and decisions

## Stack

| Layer | Choice | Why |
|---|---|---|
| App | Expo SDK 57 · React Native 0.86 · React 19.2 · TypeScript 6 | Current stable Expo; one codebase for iOS and Android |
| Navigation | Expo Router (file-based) with `Stack.Protected` guards | Signed-out, onboarding and app areas can't be reached out of order |
| Server data | TanStack Query | Caching, offline-first reads, retry, pull-to-refresh |
| Backend | Supabase (Postgres, Auth, Edge Functions) | Real database with Row Level Security enforced on the server |
| Billing | RevenueCat over StoreKit / Google Play Billing | Receipt validation, cross-platform entitlements, webhooks |
| Secure storage | expo-secure-store (keychain/keystore, this-device-only) + AES-encrypted session | Session tokens and PIN hash never sit in plain storage |
| PIN | PBKDF2-HMAC-SHA256, 60k iterations, random 16-byte salt (`@noble/hashes`) | Raw PINs are never stored; tested against Node's PBKDF2 |

## Folders

```
app/                     screens (Expo Router)
  (auth)/                sign in, sign up, forgot password
  (app)/(tabs)/          Today, Prayer, Log (+), Insights, Me
  (app)/…                log, results, encouragement, songs, devotional, prayer, subscription, settings
src/domain/              pure business logic — no React, fully unit-tested
src/data/                Supabase queries and mutations (React Query hooks)
src/billing/             RevenueCat wrapper: plans, free trials, purchases
src/security/            PIN policy (pure) and device storage
src/providers/           Auth, Lock, Subscription contexts
src/components/          design-system components
src/theme/               tokens (colours, type, spacing)
src/content/             bundled public-domain scripture
supabase/migrations/     schema + Row Level Security
supabase/functions/      revenuecat-webhook, delete-account, scripture
supabase/tests/          RLS tests
__tests__/               Jest tests for src/domain and src/security
```

## Key decisions

- **Dates are calendar strings, not timestamps.** A log for the 3rd stays on
  the 3rd in every time zone; arithmetic is done in UTC day numbers so
  daylight-saving changes can't move a day.
- **Predictions are a pure function of logs** (`summarizeCycle`). Editing an
  old log, missing logs, irregular cycles and late periods are handled and
  tested. Medians, not means; implausible gaps are ignored.
- **Free vs Premium** (`src/domain/features.ts`): tracking, predictions,
  calendar, logging, verse of the day, the daily encouragement, symptom
  guides, prayer requests, reminders, PIN and all wellbeing and safety support
  are free. Premium: relationship and life-stage guidance, endometriosis/PCOS
  support, partner sharing, devotionals, tailored prayers, journaling prompts,
  insights, resources, songs, saved verses, translations. Change the set in
  one place. Locked screens use `PremiumLock`; safety lists use `SafetyCard`
  and are rendered whether or not she subscribes. Partner sharing is also
  enforced in the database: `has_premium()` reads the webhook-maintained
  `subscription_state`, and `is_active_partner()` requires it, so a lapsed
  subscription pauses her husband's access even if the app is modified.
- **Daily encouragement** (`src/domain/dailyEncouragement.ts`): each loggable
  symptom/mood has hand-written acknowledgements and a theme; each theme has
  truths, verses, tips, prayers and prompts. Every part advances by one per
  day (plus a per-user seed), so nothing repeats from yesterday and the list
  lengths (3, 8, 9) give a 72-day cycle before a combination repeats. No AI.
- **Server is the source of truth for anything that matters**: who owns which
  row (RLS), subscription state (webhook only), account deletion (cascading
  delete in an edge function).
- **No sharing exists yet**, so no policy grants anyone but the owner access.
  The `visibility` column on prayers is ready for future sharing.
- **Adults only (18+) for now.** POPIA treats under-18s as children whose
  health data needs a parent's consent; that belongs with Teen mode.

## Adding the later features (no rebuild needed)

| Feature | Where it plugs in |
|---|---|
| Discharge, digestion, tests, BBT, water, weight, activity | `daily_logs.extras` (JSONB) now; promote to columns when queried often. Add chips/fields to the log screen |
| Health conditions | Endometriosis and PCOS **built**: `profiles.conditions`, `src/domain/conditions.ts`, condition symptom guides, log chips, insights. Add others (e.g. IBS, thyroid) the same way |
| PDF doctor report | `expo-print` from the export data; content from `insights.ts` |
| Relationship section | Stage guidance is built (`src/domain/relationship.ts`, `app/(app)/relationship.tsx`). Still to add: `relationship_logs` table (owner-only) for the daily "with him today" check-ins |
| Partner view | **Built** — see "Partner sharing" below |
| Private Space | Separate `private_logs` table, never referenced by any sharing policy; extra biometric gate reusing `LockScreen` |
| NFP / TTC modes | `profiles.tracking_mode` exists; BBT/mucus in `extras`; mode-specific screens and copy. Pregnancy, after birth and menopause are **built** (`src/domain/pregnancy.ts`, `postpartum.ts`, `menopause.ts`, `lifeStage.ts`) |
| Teen mode | Parent account + child profile with parental consent records; a child's journals excluded from parental access by RLS |
| Circles | `circles`, `circle_members` (role, invited_by, status), `circle_posts`, `reports`, `blocks`; RLS by membership; nothing from logs is referenced |
| Reminders | Built: local notifications scheduled on the device from `src/domain/notifications.ts`; three weeks ahead, refreshed on launch and when predictions change |
| Fasting tracker | `fasts` table; caution copy alongside phase info |
| Monthly reflection | `reflections` table keyed by cycle start |

## Life stages

`profiles.tracking_mode` is `cycle`, `pregnancy`, `postpartum` or `menopause`
(older `ttc`/`nfp` values read as cycle), with `due_date`, `baby_birth_date`,
`birth_year` and `mother_menopause_age`. `lifeStageFrom()` turns these into the
stage the app uses; a stage missing its date falls back to cycle tracking.
`useCycle()` hides predictions outside cycle/menopause. The after-birth daily
check-up is stored in `daily_logs.extras.postpartum` and read defensively by
`checkInFromLog()`. Today, the log screen, the symptom library and reminders
all branch on the stage.

## Partner sharing

Married women only (`is_active_partner` checks the link **and** that her
profile says married, so changing her stage pauses access instantly).

- She calls `create_partner_invite()` → an 8-character code (stored only as a
  SHA-256 hash), valid 24 hours, single use.
- He signs up, chooses "I'm supporting my wife" (`profiles.app_role =
  'partner'`, which routes him to `app/(partner)`), and calls
  `redeem_partner_invite(code)`. Attempts are rate-limited to 10 an hour, and
  a wrong code returns null so the attempt is still counted.
- He can **never** read her profile, logs, journal or prayers table directly.
  Her app writes a small `partner_snapshots` row (phase inputs, today's
  moods/symptoms, stage and dates). The `enforce_partner_shares` trigger blanks
  every field she hasn't switched on in `partner_shares`, and turning a share
  off re-blanks the snapshot immediately.
- Prayers are visible to him only when `visibility = 'partner'` **and** she
  has prayer sharing on.
- `unlink_partner()` (either side) ends access at once. Tests:
  `supabase/tests/rls_partner_test.sql`.

His advice is computed on his phone from the snapshot
(`src/domain/partnerAdvice.ts`); his reminders never mention her body.

## Reading plans

Plan content lives in `src/domain/readingPlans.ts`; each day points at a
passage in `references.ts`, so it is available offline in all four bundled
translations. Progress is one row per finished day in
`reading_plan_progress` (owner-only RLS). The first plan is free; the rest
use the `reading_plans` Premium feature.

## Importing history

`src/domain/importers.ts` is pure and tested. It recognises Clue's
`measurements.json`, older Clue backups, and (by searching the file for
period dates and dated symptom entries) Flo's data file. `planImport` drops
any day she has already logged, and `saveImportedDays` uses
`upsert … ignoreDuplicates` so the database never overwrites her own logs
either. Imported days carry `extras.imported = 'clue' | 'flo' | 'manual'`.

## Home-screen widget

The widget shows only the verse of the day (`src/domain/widgetVerse.ts`).

- **iPhone**: `expo-widgets` (`src/widgets/VerseWidget.ios.tsx`). The app
  schedules a 14-day timeline on launch, so the verse changes at midnight
  without opening Abide. Prebuild adds an `ExpoWidgetsTarget` extension and
  the App Group `group.com.eloraconsulting.abide`; EAS signs both.
- **Android**: `react-native-android-widget` (`src/widgets/*android*`),
  registered in the root `index.ts`. Android refreshes it hourly and the
  task handler works out the day's verse itself. (`expo-widgets` Android
  support arrives in SDK 58; switch over when upgrading.)
- Her translation is copied to AsyncStorage for the widget; copyrighted
  translations fall back to the BSB.

## Security notes

- Only the Supabase **anon** key and RevenueCat **public** keys are in the app.
- RLS uses `(select auth.uid())` for every user table; clients have no write
  access to subscription tables and no access at all to raw events.
- The webhook authenticates RevenueCat with a shared secret compared in
  constant time, is idempotent, and re-checks entitlement with RevenueCat.
- `android.allowBackup = false`; secure-store items are this-device-only.
- The app is covered whenever it isn't in the foreground (no data in the app
  switcher) and relocks after 60 seconds in the background.
- PIN lockout: delays from the 5th wrong attempt; after 10, sign-in is
  required. Every completed entry counts (no unlimited silent guessing).
