# Abide

A Christ-centred period and cycle tracker for women — the clean daily logging
of an app like Flo, rooted in faith throughout.

Expo SDK 57 · React Native 0.86 · TypeScript · Supabase · RevenueCat

## What's in this version (MVP)

| Feature | Status |
|---|---|
| Accounts (email + password, email confirmation, password reset) | Built |
| PIN lock with Face ID / fingerprint, lockout, app-switcher privacy cover | Built |
| Home calendar: period, predicted period (dashed), fertile window, ovulation, log dots | Built |
| Cycle day + phase card with a body note; tested prediction engine | Built |
| Daily log: flow, symptoms, mood, "How is your soul?" scales + chips, prayer journal, notes | Built |
| Verse of the day and verses matched to what she logged | Built — free, in four public-domain translations: Berean Standard Bible (default), World English Bible, American Standard Version, Bible in Basic English |
| Cycle-phase devotionals (28 original readings) | Built — Premium |
| "Hey, it's okay" encouragement, Sabbath moment + reminder, care check-in with SA helplines | Built — free |
| Prayer requests, answered prayers, God's faithfulness count and timeline | Built |
| Daily-rotating worship songs (102 real songs, mood tags, saved 14-day history, favourites) | Built — Premium |
| Insights: typical lengths, recent periods, pain / soul / mood / energy patterns | Built — patterns are Premium |
| Free and Premium tiers; Premium at R90 a month, R400 for 6 months or R750 a year, each with a 7-day free trial | Built — see `docs/BILLING.md` |
| Data export, account deletion, privacy controls | Built |
| Symptom guidance after every log: encouragement, why it may happen in this phase, other causes, self-care, when to see a doctor, personal patterns and persistence warnings | Built — free (the prayer is Premium) |
| **Daily encouragement that changes every day**: for whatever she logged, a new acknowledgement, biblical truth, verse and practical tip each day (never the same as yesterday; the full combination doesn't repeat for over two months). Shown on Today, after logging and in each symptom card | Built — free; a matching prayer and journaling prompt are Premium |
| Body and mood guide (library of all symptom guides) | Built — free |
| Relationship stage (single / in a relationship / engaged / married), chosen in onboarding and changeable any time; stage guides, "this week in your cycle", tailored devotional questions and Today tips | Built — Premium (choosing the stage is free) |
| Reminder notifications: playful and gentle, one a day at most; she chooses time, days and kinds; discreet lock-screen mode on by default | Built — free |
| **Life stages** (chosen in onboarding, changeable in Me → Life stage): cycle tracking, pregnancy, after birth, perimenopause/menopause. Cycle predictions are hidden during pregnancy and after birth | Built — Premium guidance; choosing the stage, warning signs and support are free |
| **Pregnancy**: due date from last period (or her clinic's date), week-by-week guide 4–42 (baby, body, heart), trimester emotions, weekly verse and prayer, care checklist, warning signs with 112, pregnancy symptom guides, gentle support if a pregnancy ends; "I'm pregnant" prompt when a period is 7+ days late | Built — Premium (warning signs free) |
| **After birth**: daily check-up (mood, sleep, bleeding, feeding, support) with a daily reminder; baby-blues vs "this may be more than baby blues" guidance; heavy-bleeding and "thoughts that scare me" go straight to urgent help; week-by-week recovery guide for the first year; postnatal symptom guides | Built — recovery guide Premium; the daily check-up, its reminder and urgent help are free |
| **Menopause**: when she can expect it (typical 45–55, average 51, her mother's age if she knows it), the hormonal shift explained, signs read from her own logs (STRAW+10 markers), menopause symptom guides, when to see a doctor, encouragement for the season | Built — Premium |
| **Steady my heart**: for anxious, angry, sad, overwhelmed, ashamed, lonely or numb moments: validation, a one-minute guided breath with a breath prayer, a verse, a truth and one small step | Built — free |
| **Abide for husbands** (married couples only): she invites him with a one-time code; he gets his own home with practical ways to love her through her cycle, pregnancy, after birth and menopause, signs to watch for, a prayer for her, and the prayer requests she shares. She switches each item on or off and can remove him at any time | Built — Premium (enforced by the database; his own account is free) |

| **Endometriosis and PCOS support**: condition guides (WHO-based), extra symptoms on the log, a pain or cycle record to show her doctor, questions to ask, encouragement and Scripture | Built — Premium (warning signs free) |
| **Journaling prompts**: a new prompt each day on the log screen, matched to what she logs | Built — Premium |
| **Bible reading plans**: seven 5–7 day plans (rest, worry to peace, fearfully made, strength in hard days, waiting, new mum, a new season), each day with a reading, reflection, question and prayer; progress syncs; suggested on Today by season and mood | Built — first plan free, others Premium |
| **Shareable verse cards**: any verse as an image in five Abide styles, shared to WhatsApp, Instagram and more (public-domain translations only) | Built — free |
| **Bring your history from Flo or Clue**: reads Clue's data download (and older backups) and Flo's data file; or type past periods by hand. Never overwrites days already logged; skips sex, contraception and medication entries | Built — free |
| **Home-screen widget**: verse of the day in her translation, on iPhone (home and Lock Screen) and Android. Never shows cycle details | Built — free |
| **Wellness resources**: 8 faith-based reads (rest, body image, hormones, sleep, anxiety before your period, food, pain and lament, community) | Built — Premium |

### Free and Premium

**Free forever:** period tracking and predictions, logging periods, symptoms
and moods, the cycle calendar, the daily verse, a fresh encouragement every
day, symptom guides, prayer requests, reminders, PIN lock, "Steady my heart",
"Hey, it's okay" and the care check-in. **Safety is never behind the
paywall**: warning signs and "get help now" lists in every stage, helplines,
and the after-birth daily check-up are free.

**Premium:** relationship-season guidance, life-stage guidance (pregnancy,
after birth, menopause), endometriosis and PCOS support, sharing with her
husband, devotionals, tailored prayers, journaling prompts, advanced and
condition insights, wellness resources, worship songs, saved verses and
reading plans. Copyrighted translations are "Coming soon" and not part of
Premium until licensed. The whole split lives in `src/domain/features.ts`.

Later features from the brief (PDF report, relationship logs,
Private Space, NFP, TTC, teen mode, circles, fasting) are designed for in
`docs/ARCHITECTURE.md` but not built yet.

### Free and Premium

Tracking and learning are free; everything else is Premium. Access is decided
in one place, `src/domain/features.ts`; plans and store setup are in
**`docs/BILLING.md`**.

## Getting started

```bash
npm run setup
cp .env.example .env    # fill in Supabase + RevenueCat public keys
npm run build:dev       # development build via EAS (needs an Expo account)
npm start
```

Full instructions: **`docs/SETUP.md`**. Store builds and submission:
**`docs/STORE_SUBMISSION.md`**.

## Checks

```bash
npm run typecheck && npm run lint && npm test   # app
npm run test:db                                 # database security rules
npm run export:check                            # Android + iOS bundles
```

## Documents

| | |
|---|---|
| `docs/SETUP.md` | Install, backend, environment, running on a phone |
| `docs/BILLING.md` | Store limitations, loyalty design, Apple/Google/RevenueCat setup, sandbox tests |
| `docs/STORE_SUBMISSION.md` | EAS builds, signing, submission, listing, privacy forms |
| `docs/ARCHITECTURE.md` | Decisions, folder map, how later features plug in |
| `docs/TESTING.md` | What's tested and what still needs device/sandbox testing |
| `docs/CONTENT_LICENSING.md` | Bible translations and song content |
| `docs/SONG_LIBRARY.md` | The rotation and how to add songs |
| `docs/PRIVACY_POLICY.md`, `docs/TERMS.md` | Drafts for legal review |
| `docs/CONTENT_REVIEW.md` | Health, faith and counselling reviews needed before launch |
| `docs/RELEASE_CHECKLIST.md` | Before every release |
