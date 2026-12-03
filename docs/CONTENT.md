# Abide's content system

## What changed (November 2026)

Before this update, much of Abide's education was static:

| Section | Before | Now |
|---|---|---|
| Today: phase text | One of 4 short paragraphs, the same every day of a phase | A new guide for every day of her cycle (36 days) |
| Verse of the day | A calendar rotation, unrelated to her cycle | The verse chosen for her cycle day, with a reflection |
| Phase education | One sentence per phase | Four in-depth phase guides (Me → Your cycle, explained) |
| Relationship card | The same tip all week (one per phase) | A new insight every 4 days for her season, sometimes with a note for her phase |
| Relationship page | Fixed topics | Fixed topics, plus the rotating insight and a weekly marriage article (engaged and married) |
| Weekly learning | None | A new article every Monday (free) |
| Logged symptoms | Explained by phase | Explained for her actual cycle day: common, varies, or not typical now |

Already personal and left as they were: daily encouragement (from her logs),
Your Space, songs, devotionals, notifications.

## The daily library

`src/content/cycleDays/` holds 36 hand-written days. Each has: what's happening
in her body (with a hormone snapshot), what she may notice and why,
encouragement, a Bible verse with a reflection, ideas for today with reasons,
and (where it matters) when to see a doctor.

The days are written for points in the cycle, not for "day N of 28". Her own
day is matched to the right page in `src/domain/cycleDayContent.ts`:

- M1–M6: day of her period (M6 for longer periods)
- F1–F11: from the end of her period to her fertile window, spread over however long that is for her
- O1–O4: two days before her estimated ovulation, the day before, the day, the day after
- L1–L13: counted back from her next expected period
- X1–X2: her period is late

Ovulation is estimated from her own cycles (14 days before her next expected
period), never assumed to be day 14. A 28-day cycle sees 28 different pages. Short
cycles skip some follicular pages and alternate which ones from month to month;
long cycles repeat a few follicular pages, never others.

## Schedules (`src/domain/contentSchedule.ts`)

Nothing is random. The same date always shows the same content, for everyone.

- Daily guide: changes at midnight with her cycle day.
- Relationship insight: changes every 4 days (pool filtered by her season).
- Weekly article and marriage article: change every Monday.

Cards say "New today · next Saturday" or "Updated Monday · next Monday".

## Adding or editing content

- Edit the text in `src/content/…` and run `npm test`. Tests check that every
  day has all parts, nothing repeats, every verse is bundled, quoted Scripture
  matches the verse word for word, and the schedules behave.
- Verses must be IDs from `src/domain/scripture/references.ts` (bundled
  public-domain text), so they show in her chosen translation.
- Add more relationship insights or articles at any time; the rotation simply
  gets longer.
- Bump `CYCLE_LIBRARY_VERSION` in `src/content/cycleDays/index.ts` when the daily
  library changes.

## Later: an admin dashboard

Content ships inside the app today, so it works offline and every change is
reviewed and tested. To publish without an app update later, the same shapes
can move to a Supabase table (e.g. `content_items` with type, slot or schedule,
body as JSON and a `published_at` date), with the app falling back to the
bundled library when offline.

## Medical and faith review

All health content is general education with "may", never "will", and says
when something may not be the cycle at all. Before launch, have a doctor or
nurse read the daily library and phase guides, and a pastor read the faith
content, and record their review in docs/CONTENT_REVIEW.md.

## Daily notifications (182 messages)

- Source: `src/content/notifications/abide-notifications.json` (the same
  messages, rewritten in version 4). After editing it, run
  `python3 scripts/build-daily-notifications.py` to regenerate
  `src/content/dailyNotifications.ts`.
- One message a day, free for everyone, chosen by her phase from Abide's own
  predictions: menstrual, follicular, ovulation, luteal (early) and
  pre-period (the last 5 days before her next period). While she isn't
  tracking a cycle (pregnancy, after birth, menopause, or no data yet) it
  draws from the messages that don't mention a cycle.
- No repeats within a phase until every message in it has been used; the
  phone remembers what was sent (`abide.notifications.history.v1`).
- Discreet mode (the default) skips messages that mention her cycle or body.
  "Jokes and smiles" off sends only the encouragement half.
- Bible references are added after the message, e.g. "… Psalm 136:1".
- Unchanged: period heads-up, pregnancy / after-birth / menopause check-ins
  (Premium), partner reminders, billing reminders and Premium tips.
