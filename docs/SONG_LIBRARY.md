# The worship song library

102 real, released worship recordings, each tagged with one or more moods:
anxious, heavy or sad, weary, self-critical or insecure, energetic, grateful,
under spiritual attack.

## How the daily rotation works

`src/domain/songs/rotation.ts`:

1. Each mood gets a fresh set every day — 5 for her logged mood (shown as a
   numbered list), 3 for every other mood.
2. Songs shown for a mood in the last 14 days are skipped.
3. Songs never shown come first, then the ones shown longest ago; ties are
   broken by a per-user, per-day hash so different women see different lists.
4. Today's picks are saved to `song_rotation_history`, so the list stays the
   same all day and the 14-day rule holds across devices.
5. If a mood runs out of fresh songs, the longest-ago songs return first, and
   the function reports that the window couldn't be fully honoured — it never
   reshuffles at random.

## Library size and the 14-day rule

To guarantee no repeat for a full 14 days, a mood needs about
**45 songs** at 3 a day, or **75** for the featured mood at 5 a day.

Current counts (songs can carry several moods):

| Mood | Songs | Days without repeats at 3/day |
|---|---|---|
| Grateful | 34 | 10 |
| Heavy or sad | 34 | 10 |
| Anxious | 31 | 9 |
| Energetic | 30 | 9 |
| Weary | 26 | 7 |
| Self-critical | 26 | 7 |
| Spiritual attack | 24 | 7 |

Growing the library to ~45 per mood is a content task — the code needs no
change. Run `npx tsx scripts/build-song-seed.ts` after editing to see counts.

## Adding songs

1. Confirm the exact title and the credited artist on the artist's official
   catalogue (their website, Apple Music or Spotify artist page). Never add a
   song from memory alone, and never invent titles.
2. Add a line in `src/domain/songs/library.ts`:
   `s('Title', 'Artist', ['anxious', 'weary']),`
3. `npm run songs:seed` regenerates `supabase/seed.sql`; run it against the
   database. The app reads the library from the database, so new songs appear
   without an app update (the bundled list is the offline fallback).
4. To retire a song, set `active = false` in the `song_library` table.
5. `npm test` checks for duplicate ids, empty fields and minimum counts.
