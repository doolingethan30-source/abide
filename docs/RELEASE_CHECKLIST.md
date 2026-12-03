# Release checklist

Run through this before every store release.

## Code
- [ ] `npm run check` passes (types, lint, tests, expo-doctor)
- [ ] `npm run test:db` passes (migrations + Row Level Security)
- [ ] `npm run export:check` bundles Android and iOS
- [ ] Any change to `pricing.ts` / `subscriptionStreak.ts` → `npm run sync:shared` and redeploy `revenuecat-webhook`
- [ ] New migrations applied to production with `supabase db push`

## Content and safety
- [ ] Helpline numbers in `src/domain/encouragement.ts` re-checked (last checked October 2026: SADAG 0800 567 567, Lifeline SA 0861 322 322, mobile emergency 112)
- [ ] `POSTNATAL_SUPPORT` in `src/domain/postpartum.ts`: confirm PNDSA's current phone number with them (only the website pnd.co.za is listed because the number found was from 2020)
- [ ] Pregnancy / after-birth / menopause content reviewed (`docs/CONTENT_REVIEW.md` §1b)
- [ ] Any new songs verified against the artist's official catalogue
- [ ] Only licensed translations enabled in `SCRIPTURE_TRANSLATIONS`
- [ ] Medical and prediction disclaimers unchanged or reviewed

## Devices (both platforms, smallest and largest screen)
- [ ] Sign up → confirm email link opens the app → onboarding → PIN
- [ ] Log a period, symptoms, mood and soul check-in; calendar and predictions update
- [ ] Edit and clear an earlier day; predictions recalculate
- [ ] Hard log shows "Hey, it's okay"; three low-mood days show the care check-in and the call buttons dial
- [ ] Verse of the day, saved verses, devotional
- [ ] Prayer request: add, edit, mark answered, faithfulness count and timeline
- [ ] Songs: featured mood with 5, others with 3; hearts save; list stable through the day
- [ ] PIN lock on launch and after 1 minute in background; app switcher shows a blank screen; Face ID / fingerprint; wrong-PIN delays
- [ ] Airplane mode: cached data shows, offline banner appears, saving explains it needs a connection
- [ ] Large text (accessibility font size) and VoiceOver / TalkBack on the main screens
- [ ] Export my data; delete account (then confirm rows are gone in Supabase)
- [ ] Each life stage from onboarding and from Me → Life stage: Today, log symptoms, reminders change; a 7-day-late period offers "I'm pregnant"
- [ ] After birth: daily check-up; heavy bleeding and "thoughts that scare me" show urgent help and the call buttons dial
- [ ] Free account: tracking, calendar, logging, daily verse and encouragement work; relationship, life-stage, condition, resources, prompts and prayers show the Premium card; pregnancy warning signs, after-birth check-up and urgent help still show
- [ ] Encouragement changes the next day (change the phone's date, or log on two days)
- [ ] Premium (sandbox): every locked feature opens; endometriosis/PCOS chips appear on the log after turning them on; condition record appears in Insights
- [ ] Reading plans: open the free plan, tick days, untick, start again; Premium plans locked when not subscribed
- [ ] Share a verse as an image to WhatsApp and Instagram; long passages fit
- [ ] Import a real Clue measurements.json and a real Flo data file; check the dates and that nothing already logged changed
- [ ] Add the home-screen widget (Android and iPhone, including the Lock Screen); change translation and see it update; check it changes the next day
- [ ] Husband (needs her Premium active, in sandbox): second account chooses "I'm supporting my wife", links with her code; toggling each share on/off changes what he sees after refresh; shared prayer appears; removing him ends access; changing her stage from married pauses it

## Subscriptions (sandbox)
- [ ] All 12 scenarios in `BILLING.md` §6

## Store
- [ ] Version bumped in `app.config.ts`
- [ ] Privacy policy and terms URLs live and up to date
- [ ] App Privacy (Apple) / Data safety + Health apps declaration (Google) still accurate
- [ ] Screenshots reflect the current design
