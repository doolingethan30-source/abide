# Testing

## Automated — run and passing (22 October 2026)

| Check | Command | Result |
|---|---|---|
| TypeScript (app, typed routes, tests) | `npm run typecheck` | 0 errors |
| ESLint (expo config incl. React hooks rules) | `npm run lint` | 0 problems |
| Business-logic tests (Jest) | `npm test` | 174 tests, 17 suites, all passing |
| Database migrations + Row Level Security | `npm run test:db` | all three suites (`rls_test.sql`, `rls_partner_test.sql`, `rls_plans_test.sql`) pass on PostgreSQL 16 |
| Edge functions type-check (Deno) | `npx deno check supabase/functions/*/index.ts` | passing |
| Android + iOS JavaScript bundles | `npm run export:check` | both bundles build (Hermes bytecode) |
| Native project generation | `npx expo prebuild --no-install` | Android + iOS projects generate; permissions, Face ID text, `allowBackup=false` verified |
| Android release build | `expo prebuild` + `./gradlew assembleRelease` (local, arm64) | **Builds successfully**: 45 MB APK, package `com.eloraconsulting.abide`, target SDK 36, billing + biometric permissions present |
| Expo Doctor | `npx expo-doctor` | 19/21 — the two remaining checks need internet access to Expo's API and the React Native Directory, which the build environment couldn't reach |

### What the tests cover

- **Dates**: leap years, month/year boundaries, daylight-saving transitions,
  local date in different time zones, Monday-first month grid.
- **Cycle predictions**: no data, onboarding hint, regular history, median vs a
  single long cycle, missing logs (implausible gaps ignored), late periods,
  future-dated logs ignored, edits to earlier logs, very short cycles,
  in-progress periods, calendar markers.
- **Plans**: product IDs, prices, monthly equivalents, trial wording, and that
  no screen mentions old tiers or prices.
- **Subscription runs**: renewals, cancellation then expiry resets the run,
  cancel-then-resume keeps the run, lapsed subscriber returning, billing issue
  that recovers vs one that expires, duplicate and out-of-order webhooks,
  plan changes, reconciliation with store status.
- **Songs**: unique ids, minimum per mood, no repeats within the window,
  least-recently-shown first, stable within a day and topping up, variation
  between users, featured 5 + others 3, only library songs.
- **Scripture & content**: every referenced passage has bundled WEB text,
  verse-of-the-day rotation, the brief's verse matches, priority order, phase
  fallback, devotionals per phase.
- **Encouragement**: hard-log detection, rest nudge, reflective message,
  care check-in after three consecutive low-mood days (a gap breaks it).
- **Security**: weak PIN rejection, only a salted hash stored, different
  salts, PBKDF2 output identical to Node's implementation, lockout delays and
  forced sign-in, relock timing.
- **Privacy (database)**: users can't read, change, delete or insert other
  users' rows; can't move rows to someone else; can't write subscription state
  or read subscription events; can't add songs; anonymous users read nothing;
  deleting an account removes all of its data.
- **Symptom guidance**: a guide for every loggable symptom and the main
  emotions, each with causes, self-care, a real verse, a prayer and when to see
  a doctor; no medicine doses; urgent signs for pain, headaches, dizziness and
  low mood; phase fallback; personal patterns; persistence and
  pain-outside-period warnings.
- **Relationship guidance**: complete content for all four stages and phases;
  sexual-intimacy content only in the married guide; singleness affirmed.
- **Reminders**: off until turned on; at most one a day; her time and days;
  only her chosen kinds; period heads-up two days before; discreet mode never
  mentions anything private; short enough for a lock screen.
- **Pregnancy**: due date (LMP + 280), weeks/days/trimester boundaries,
  due date and overdue labels, out-of-range dates, a complete guide and real
  verse for every week 4–42.
- **After birth**: days since birth, guidance through the first year,
  defensive reading of the stored check-in (junk values ignored), heavy
  bleeding → urgent, baby blues in the first two weeks, "talk to your
  clinic" when low moods last beyond two weeks, never a diagnosis.
- **Menopause**: outlook for every age band and her mother's age; 12 months
  without a period confirms menopause only from 45; cycle swings, long gaps
  and symptoms read as signs only from 40.
- **Life stage**: fallbacks when dates are missing, predictions hidden in
  pregnancy/after birth, stage nudges, stage symptom lists keep previously
  logged items, a guide for every loggable symptom in every stage.
- **Husband view**: phase rolled forward from the shared start, fertile window
  only when shared, general advice when nothing is shared, pregnancy /
  after-birth / menopause advice with watch-for signs.
- **Stage reminders**: daily after-birth check-ups, weekly pregnancy update
  on the week change, no period/phase reminders outside cycle tracking,
  discreet mode clean in every stage, husband reminders never mention her body.
- **Partner privacy (database)**: only married women can invite; she can't
  redeem her own code; codes are single use; 10 wrong codes an hour then
  blocked; unshared fields blanked by the database; he can't read her logs,
  profile, unshared prayers or change her sharing; switching a share off
  hides it at once; access pauses if she's no longer married; unlinking ends
  access; strangers see nothing.
- **Daily encouragement**: an entry for every loggable symptom and mood in
  every stage and condition; full theme banks with real verses; no doses;
  for every symptom across a whole year nothing (acknowledgement, truth,
  verse, prayer, prompt) is the same as yesterday; no repeated combination
  within two months; relevant to what she logged; rotates between several
  logged items; never repeats the verse of the day; differs between users.
- **Free and Premium**: essentials and every safety feature free; the
  personalised layer Premium; after-birth daily check-up reminders free,
  weekly pregnancy updates Premium.
- **Endometriosis and PCOS**: complete guides with WHO source and real
  verses, a guide for every condition log option, pain record (including
  pain outside the period), cycle-gap record and long-gap warning.
- **Wellness resources**: complete, unique, real verses, no doses.
- **Premium in the database**: a married woman without Premium can't invite;
  she can't write her own subscription state or call `has_premium`; her
  husband's access pauses when her subscription expires or goes inactive,
  and resumes when she renews; conditions accept only known values.
- **Bible translations**: every passage in all four bundled translations;
  no psalm titles, Selah, brackets or unbalanced quotes; spot-checked
  wording; free users can choose any bundled translation, licensed ones are
  Premium unless set as free.
- **Reading plans**: complete days with real passages in all four
  translations, one free plan, next-day logic, suggestions by season, mood
  and condition; database progress is private and removed with the account.
- **Import**: Clue measurements and backups, two Flo-style layouts, unreadable
  files, typed-in periods, private entry types skipped, future dates
  ignored, existing days never overwritten.
- **Widget and share cards**: verse of the day in her translation, BSB
  fallback, no cycle data, two-week schedule, trimming; card colours meet
  contrast guidelines.
- **Shared server code** is identical to the app's copy.

## Visual check

Sign-in, Today (phase card, calendar, verse, devotional, price ladder) and the
daily log were rendered at phone size and reviewed. A rendering bug was found
and fixed (the remaining days of a just-started period weren't shown as
predicted), the price-ladder bars were made easier to tell apart, a song no longer appears under two moods on the same day, and verse excerpts that start mid-sentence now begin with a capital.

## Not yet done — needs real devices, accounts or sandboxes

These could not be run in the build environment and must be done before
release (they're in `RELEASE_CHECKLIST.md`):

1. **Core journeys on physical iOS and Android devices** — sign-up with a real
   email link, Face ID / fingerprint, notifications, share sheet, large text,
   VoiceOver/TalkBack.
2. **Subscriptions in Apple sandbox and Google Play test tracks** — all 12
   scenarios in `BILLING.md` §6. Billing code type-checks against the real
   RevenueCat SDK but has not been exercised against the stores.
3. **The RevenueCat webhook end-to-end** with a deployed Supabase project.
4. **EAS cloud builds** (`npm run build:production`) — requires your Expo,
   Apple and Google accounts and signing credentials.
5. **iOS native compile** — needs macOS/Xcode (EAS Build provides this). The
   iOS JavaScript bundle and native project generation were verified; the
   Xcode compile was not.
6. **The locally built Android APK was signed with a throwaway debug key** for
   verification only; store builds must come from EAS with your own keys.
