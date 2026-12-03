# Setting up Abide

This takes you from a fresh checkout to the app running on your phone,
connected to your own backend.

## What you need

| Thing | Why | Cost |
|---|---|---|
| A computer with **Node.js 22** (20.19.4 or newer) and Git | to install and run the project | free |
| An **Expo account** (expo.dev) | cloud builds (EAS Build) and store submission | free tier is enough to start |
| A **Supabase project** (supabase.com) | accounts, database, server functions | free tier for testing; a paid plan is recommended for production |
| A **RevenueCat account** | subscriptions on both stores | free until meaningful revenue |
| **Apple Developer Program** membership | iOS builds and the App Store | yearly fee |
| **Google Play Console** account | Android builds and Google Play | one-off fee |
| Supabase CLI (`npm i -g supabase`) | to run migrations and deploy functions | free |

Choose the Supabase region closest to your users (for South Africa, check
whether an African region is offered; otherwise a European region). Record the
region in the privacy policy.

## 1. Install

```bash
git clone <your repo> abide && cd abide
npm run setup        # npm install + aligns every package with Expo SDK 57
cp .env.example .env # then fill it in (step 3)
```

## 2. Create the backend (Supabase)

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push                 # creates tables, security rules, triggers
psql "$SUPABASE_DB_URL" -f supabase/seed.sql   # loads the worship-song library
```

Then in the Supabase dashboard:

1. **Authentication → URL Configuration**: add `abide://auth-callback` and
   `abide://reset-password` to *Redirect URLs*.
2. **Authentication → Providers → Email**: keep "Confirm email" on.
3. **Authentication → Emails**: set up custom SMTP (the built-in sender is
   rate-limited and meant only for testing), and edit the templates so they
   sound like Abide.
4. **Database → Backups**: confirm daily backups / point-in-time recovery
   on your plan.

Deploy the server functions and set their secrets:

```bash
supabase functions deploy revenuecat-webhook --no-verify-jwt
supabase functions deploy delete-account
supabase functions deploy scripture

supabase secrets set \
  REVENUECAT_WEBHOOK_AUTH="$(openssl rand -hex 32)" \
  REVENUECAT_SECRET_API_KEY="sk_..."
# Only once you hold Bible licences (see CONTENT_LICENSING.md):
# supabase secrets set SCRIPTURE_TRANSLATIONS='{"NIV":{"provider":"apibible","bibleId":"..."}}' API_BIBLE_KEY=...
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to functions
automatically. **Never** put the service-role key in `.env` or the app.

## 3. Fill in `.env`

| Variable | Where to find it |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | same page, "anon public" key |
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY` / `_ANDROID_KEY` | RevenueCat → Project → API keys (public, app-specific) |
| `EXPO_PUBLIC_PRIVACY_POLICY_URL` / `EXPO_PUBLIC_TERMS_URL` | where you host the final legal pages |
| `EXPO_PUBLIC_SUPPORT_EMAIL` | your support address |

For cloud builds, add the same `EXPO_PUBLIC_*` values as **EAS environment
variables** (expo.dev → your project → Environment variables) for the
`development`, `preview` and `production` environments.

## 4. Run it on a phone

Abide uses native modules (secure storage, Face ID, in-app purchases), so it
runs in a **development build**, not Expo Go.

```bash
npm i -g eas-cli && eas login
eas init                       # links the project; copy the projectId into EAS_PROJECT_ID
npm run build:dev              # builds a development app for iOS/Android
npm start                      # starts the bundler; open the dev app on your phone
```

Purchases only work with store test accounts (see `BILLING.md`). Without
RevenueCat keys the app still runs; subscription screens say subscriptions
aren't available.

### Trying Premium features before billing is set up

Without RevenueCat keys, the app reads Premium from the server. To try
Premium screens (and husband sharing, which the database also checks) on a
test account, run this in the Supabase SQL editor, using the test user's id
from Authentication → Users:

```sql
insert into public.subscription_state (user_id, active, will_renew, expires_at)
values ('<test-user-id>', true, true, now() + interval '30 days')
on conflict (user_id) do update set active = true, expires_at = now() + interval '30 days';
```

Never do this for real customers; their state comes only from the store
webhook.

## 5. Checks

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm test            # business-logic tests (cycle maths, pricing, rotation, security rules…)
npm run test:db     # migrations + Row Level Security tests on a throwaway local Postgres
npm run export:check  # bundles the app for Android and iOS
npx expo-doctor     # project health
```

`test:db` needs PostgreSQL 15+ binaries installed locally and must not be run
as root (initdb refuses). With the Supabase CLI you can instead run
`supabase db reset` and then `psql ... -f supabase/tests/rls_test.sql`.

## Changing content

- **Bible verses**: add a reference in `src/domain/scripture/references.ts`,
  then `git clone --depth 1 https://github.com/TehShrike/world-english-bible ../world-english-bible`
  and `npm run scripture:build -- ../world-english-bible`.
- **Worship songs**: see `SONG_LIBRARY.md`.
- **Devotionals and encouragement**: `src/domain/devotionals.ts` and
  `src/domain/encouragement.ts`.
- **Shared server logic**: if you edit `src/domain/pricing.ts` or
  `subscriptionStreak.ts`, run `npm run sync:shared` and redeploy the webhook.
