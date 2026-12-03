# Going live: subscriptions and server functions

The app code for subscriptions and the server is finished and tested. What's
left needs your accounts. Do these in order; each part says how long it
usually takes.

Your Supabase project ref is `ifxchefkvuqvgreltvgs`.

## Part 1 — Database updates (5 minutes)

In Supabase → SQL Editor → New query, paste and run each update file you
haven't run yet, in order:

1. `supabase/migrations/20261024000001_bundled_translations.sql` (Bible translations)
2. `supabase/migrations/20261025000001_reading_plans.sql` (reading plans)
3. `supabase/migrations/20261029000001_premium_trial.sql` (security hardening;
   its old free week is retired by step 7). After running it, redeploy the scripture function so
   it reads Premium from the server: `npx supabase functions deploy scripture --project-ref ifxchefkvuqvgreltvgs`
4. `supabase/migrations/20261102000001_partner_any_relationship.sql` (sharing
   with a partner for anyone dating, engaged or married)
5. `supabase/migrations/20261102000002_partner_updates.sql` (optional "she
   checked in" notifications to her partner). Then deploy the function:
   `npx supabase functions deploy notify-partner --project-ref ifxchefkvuqvgreltvgs`
6. `supabase/migrations/20261102000003_privacy_controls.sql` (lets her clear
   her own song history when she deletes her day history)
7. `supabase/migrations/20261103000001_store_trials.sql` (Premium's free trial
   now comes from the app stores; stops the old server free week)

Each should say "Success".

## Part 2 — Server functions (15 minutes, on your computer)

In the `abide` folder:

```
npx supabase login
npx supabase link --project-ref ifxchefkvuqvgreltvgs
npx supabase functions deploy delete-account
npx supabase functions deploy scripture
npx supabase functions deploy revenuecat-webhook --no-verify-jwt
```

`link` asks for your database password (the one you saved when creating the
project). Then create the webhook password and save it as a secret:

```
npx supabase secrets set REVENUECAT_WEBHOOK_AUTH=<a long random password>
```

Optional: if you turn on "Enhanced push security" in your Expo account
(expo.dev → Account → Access tokens), save the token as a secret so
partner updates can be sent: `npx supabase secrets set EXPO_ACCESS_TOKEN=<token>`.

Keep that password: RevenueCat needs it in Part 5. Account deletion works as
soon as `delete-account` is deployed (both stores require it).

## Part 3 — Google Play developer account (1–3 days)

1. Register at play.google.com/console (once-off US$25). Choose
   **Organisation** if you'll publish as Elora Consulting (needs a free
   D-U-N-S number) or **Personal**.
2. **New personal accounts** must run a **closed test with at least 12
   testers who stay opted in for 14 days in a row** before the app can go
   live to the public. Start recruiting testers early (church friends, your
   YA group). Internal testing has no such requirement.
3. Set up a **payments profile** (merchant account) so you can sell
   subscriptions.

## Part 4 — The app in Play Console (1 hour)

1. Create the app: name Abide, package `com.eloraconsulting.abide`.
2. Build the store version and upload it to **Internal testing**:
   ```
   eas build --platform android --profile production
   eas submit --platform android
   ```
   (Or download the .aab from Expo and upload it in Play Console.)
3. **Monetise → Subscriptions**: create the three subscriptions
   (`abide_premium_1m` R90, `abide_premium_6m` R400, `abide_premium_12m` R750),
   each with a 7-day `free-trial` offer, exactly as in `docs/BILLING.md` §1.
4. Create a Google Cloud **service account** for RevenueCat and invite it in
   Play Console (RevenueCat's "Google Play service credentials" guide walks
   through this; allow up to 36 hours for Google to activate it).

## Part 5 — RevenueCat (30 minutes)

1. Sign up at revenuecat.com and create a project "Abide".
2. Add an **Android app** (package `com.eloraconsulting.abide`) and upload the
   service account JSON from Part 4.
3. Import the three products (`abide_premium_1m`, `abide_premium_6m`,
   `abide_premium_12m`), create the entitlement **`premium`** (exactly this
   id) with all of them attached, and the **`default`** offering with the
   Monthly, Six month and Annual packages. Full steps: `docs/BILLING.md`.
4. **Integrations → Webhooks**: URL
   `https://ifxchefkvuqvgreltvgs.supabase.co/functions/v1/revenuecat-webhook`,
   Authorization header `Bearer <the password from Part 2>`.
5. Copy the **secret API key** (starts `sk_`) into Supabase:
   `npx supabase secrets set REVENUECAT_SECRET_API_KEY=sk_...`
6. Copy the **public Android SDK key** (starts `goog_`) into Expo:
   ```
   eas env:create --environment production --name EXPO_PUBLIC_REVENUECAT_ANDROID_KEY --value goog_... --visibility plaintext
   eas env:create --environment preview --name EXPO_PUBLIC_REVENUECAT_ANDROID_KEY --value goog_... --visibility plaintext
   ```
   Also add the Supabase URL and anon key to the **production** environment
   (you added them to preview already).

## Part 6 — Test and launch

1. Build again (`eas build --platform android --profile production`) and
   upload to internal testing.
2. Add yourself as a **licence tester** in Play Console (Settings → Licence
   testing) so purchases are free test purchases.
3. Test free → trial → paid → cancel → expired (see `docs/BILLING.md`).
4. Move to closed testing with your 12+ testers; after 14 days apply for
   production access, complete the store listing (`docs/STORE_SUBMISSION.md`)
   and release.

## Security

Work through the Supabase checklist in `docs/SECURITY.md` before launch.

## iPhone (after Apple approves your developer account)

Follow `docs/BILLING.md` §5 "Apple", add an **iOS app** in RevenueCat, then add
`EXPO_PUBLIC_REVENUECAT_IOS_KEY` to Expo and run
`eas build --platform ios --profile production` and `eas submit --platform ios`.
EAS sets up the home-screen widget's extension and App Group automatically.

## Push notifications for partner updates

Her own daily notes are created on her phone and need nothing extra. The
"she checked in" note to her partner is sent by the server, so each phone
needs push set up once:

- iPhone: run `eas credentials`, choose iOS → production → Push Notifications:
  Manage your Apple Push Notifications Key → Set up (let EAS create it). Then
  build again (`eas build -p ios`).
- Android: in Firebase (console.firebase.google.com) add an Android app with
  the package name, download `google-services.json` into the `abide` folder,
  and upload a service-account key under `eas credentials` → Android → FCM V1.
  Then build again.
