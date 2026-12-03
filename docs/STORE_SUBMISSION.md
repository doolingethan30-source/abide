# Building and submitting Abide

## Before the first upload — decide these (they can't be changed later)

- **Bundle identifier / package name.** Currently `com.eloraconsulting.abide`
  (set by `APP_IDENTIFIER` in `.env` / EAS environment, read in
  `app.config.ts`). Use a reverse-domain name you control.
- **Which developer account publishes it.** Publishing as an organisation
  (e.g. Elora Consulting (Pty) Ltd) needs a D-U-N-S number for both Apple and
  Google, but shows the company as the developer and — on Google Play —
  avoids the closed-testing rule below. A personal account is quicker to open.

## Accounts you need

1. **Expo** account → `eas login`, then `eas init` in the project and put the
   project ID in `EAS_PROJECT_ID`.
2. **Apple Developer Program** (individual or organisation).
3. **Google Play Console** developer account.
4. Supabase and RevenueCat set up as in `SETUP.md` and `BILLING.md`.

## Build

```bash
npm run check                    # types, lint, tests, expo-doctor
npm run build:production         # EAS Build: Android App Bundle (.aab) + iOS build (.ipa)
```

- EAS manages signing. On the first iOS build it asks you to log in to your
  Apple account and creates certificates and provisioning profiles; on the
  first Android build it creates an upload keystore and stores it securely.
  **Back up the Android keystore** from expo.dev — losing it means you can't
  update the app (unless you use Play App Signing, which is recommended).
- `appVersionSource: remote` and `autoIncrement` mean build numbers increase
  automatically; change the user-facing `version` in `app.config.ts`.
- Google Play requires new apps and updates to target **Android 16 (API 36)**
  from 31 August 2026. Expo SDK 57 / React Native 0.86 targets it; confirm in
  the build log (`targetSdkVersion`).

## Submit

```bash
npm run submit:android   # uploads the .aab to the internal testing track as a draft
npm run submit:ios       # uploads to App Store Connect / TestFlight
```

For Android, EAS Submit needs a Google service account JSON key with release
permissions (Play Console → Users and permissions). The **very first** Android
upload must be done manually in Play Console; after that EAS Submit works.

### Google Play: testing rule for new personal accounts

Personal developer accounts created after 13 November 2023 must run a
**closed test with at least 12 testers for 14 continuous days** before they can
apply for production access, and Google now checks that testers really used
the app. Recruit testers early (church women's group, friends). Organisation
accounts are exempt.

## Store listing checklist

### Both stores
- App name: **Abide** (check availability; you may need "Abide: Cycle & Faith").
- Short description, full description, keywords (Apple), category
  (**Health & Fitness**).
- Screenshots: iPhone 6.9" and 6.5" (and iPad only if you enable tablets),
  Android phone screenshots. Use test data, never a real person's logs.
- App icon is in `assets/images/icon.png` (1024×1024).
- Support URL, marketing URL (optional) and **privacy policy URL** — required.
- Subscription details: "Abide Premium" with three plans (R90 a month, R400
  for 6 months, R750 a year), each with a 7-day free trial, and the terms from
  `src/domain/subscriptionCopy.ts`.

### Apple App Store Connect
- **App Privacy ("nutrition labels")**: declare Health & Fitness data, email
  address, other user content (journal, prayers), purchase history — all
  *linked to the user*, *not used for tracking*, purpose *App Functionality*.
  This matches `ios.privacyManifests` in `app.config.ts`.
- **Age rating**: answer the questionnaire honestly (medical/treatment
  information: infrequent/mild). Abide's sign-up requires users to be 18+.
- **Review notes**: provide a demo account (email + password) with some logs,
  plus a second linked "husband" demo account so the reviewer can see partner
  sharing,
  explain the three plans and their 7-day introductory free trial,
  and that the app doesn't diagnose.
- Health data must not be used for advertising or shared with third parties
  for that purpose (App Review Guideline 5.1.3) — Abide doesn't.
- In-app account deletion is required — it's in Me → Privacy and your data.

### Google Play Console
- **Health apps declaration**: select *Period Tracking* (and, when those
  features ship, any others that apply). Required for every app, even those in
  testing.
- **Data safety form**: data collected — health info (including pregnancy,
  after-birth and menopause information), email, app activity
  (user-generated content), other personal info (relationship and life
  stage), purchase history; encrypted in transit; users can request deletion
  (in-app); not shared with third parties; not sold. Partner sharing is
  **user-initiated sharing with another user she chooses**, which Google
  doesn't count as "sharing" with third parties — describe it in the form's
  notes and the privacy policy anyway.
- **Health apps declaration**: also tick *Pregnancy* and *Menopause* (or the
  closest current categories), and disease/condition management if Google
  lists it (endometriosis and PCOS support).
- **Subscription description**: say clearly what is free (period tracking,
  calendar, symptoms, daily verse and encouragement, all safety information)
  and what Premium adds. Both stores reject listings that imply core features
  are free when they are paid.
- **Content rating** questionnaire (IARC).
- **Target audience**: 18+.
- **Ads**: none.
- **Financial features**: none.
- **Account deletion URL**: Google also asks for a web link where users can
  request deletion without the app — host a simple page (or an email address
  process) and give its URL.

## After launch
- Watch RevenueCat for webhook failures and Supabase function logs.
- Re-check the helpline numbers in `src/domain/encouragement.ts` before every
  release (`RELEASE_CHECKLIST.md`).
