/**
 * Daily worship-song rotation.
 *
 * For each mood, each day, pick a fresh set of songs:
 *  1. If songs were already chosen for this mood today (saved history), reuse
 *     them so the list doesn't change while she's looking at it.
 *  2. Otherwise exclude every song shown for this mood in the last
 *     `noRepeatDays` days (default 14).
 *  3. Prefer songs never shown for this mood, then the ones shown longest ago.
 *     Ties are broken by a per-user, per-day hash, so two women don't see an
 *     identical list and the order isn't alphabetical.
 *  4. If the library is too small to honour the window, fill the gap with the
 *     songs shown longest ago and report it (`windowHonoured: false`) instead
 *     of silently shuffling.
 *
 * The caller saves the returned picks to `song_rotation_history`.
 */
import { diffDays, ISODate } from '../dates';
import type { Song } from './library';
import type { SongMood } from './moods';

export interface RotationHistoryEntry {
  mood: SongMood;
  songId: string;
  shownOn: ISODate;
}

export interface RotationResult {
  mood: SongMood;
  songs: Song[];
  /** songs newly picked in this call (to be saved to history) */
  added: Song[];
  /** true when today's picks were already saved and are simply reused */
  reused: boolean;
  /** false if the library was too small to avoid repeats for the full window */
  windowHonoured: boolean;
}

export const DEFAULT_NO_REPEAT_DAYS = 14;

/** Small deterministic string hash (FNV-1a) for stable tie-breaking. */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function selectSongsForMood(params: {
  library: Song[];
  history: RotationHistoryEntry[];
  mood: SongMood;
  date: ISODate;
  count: number;
  seed: string;
  noRepeatDays?: number;
}): RotationResult {
  const { library, history, mood, date, count, seed } = params;
  const noRepeatDays = params.noRepeatDays ?? DEFAULT_NO_REPEAT_DAYS;
  const pool = library.filter((s) => s.moods.includes(mood));
  const byId = new Map(pool.map((s) => [s.id, s]));

  const moodHistory = history.filter((h) => h.mood === mood);

  // Songs already chosen for today are kept (topped up if more are needed now).
  const todays: Song[] = [];
  for (const h of moodHistory) {
    const song = h.shownOn === date ? byId.get(h.songId) : undefined;
    if (song && !todays.includes(song)) todays.push(song);
  }
  const target = Math.min(count, pool.length);
  if (todays.length >= target && todays.length > 0) {
    return { mood, songs: todays.slice(0, count), added: [], reused: true, windowHonoured: true };
  }

  const lastShown = new Map<string, ISODate>();
  for (const h of moodHistory) {
    if (h.shownOn >= date) continue; // only earlier days count
    const prev = lastShown.get(h.songId);
    if (!prev || h.shownOn > prev) lastShown.set(h.songId, h.shownOn);
  }

  const tie = (id: string) => hashString(`${seed}|${date}|${mood}|${id}`);
  const ageOf = (id: string) => {
    const shown = lastShown.get(id);
    return shown ? diffDays(shown, date) : Number.POSITIVE_INFINITY;
  };
  const ranked = pool
    .filter((song) => !todays.includes(song))
    .sort((a, b) => {
      const ageA = ageOf(a.id);
      const ageB = ageOf(b.id);
      if (ageA === ageB) return tie(a.id) - tie(b.id);
      if (ageA === Number.POSITIVE_INFINITY) return -1;
      if (ageB === Number.POSITIVE_INFINITY) return 1;
      return ageB - ageA; // shown longest ago first
    });

  const needed = count - todays.length;
  const added = ranked.filter((song) => ageOf(song.id) > noRepeatDays).slice(0, needed);
  const windowHonoured = todays.length + added.length >= target;
  for (const song of ranked) {
    if (added.length >= needed) break;
    if (!added.includes(song)) added.push(song);
  }
  return { mood, songs: [...todays, ...added], added, reused: false, windowHonoured };
}

/**
 * The full songs screen: the featured mood gets `featuredCount` songs (a
 * numbered list), every other mood gets `otherCount`.
 */
export function buildDailySongs(params: {
  library: Song[];
  history: RotationHistoryEntry[];
  moods: readonly SongMood[];
  featured: SongMood | null;
  date: ISODate;
  seed: string;
  featuredCount?: number;
  otherCount?: number;
  noRepeatDays?: number;
}): { featured: RotationResult | null; others: RotationResult[]; newEntries: RotationHistoryEntry[] } {
  const featuredCount = params.featuredCount ?? 5;
  const otherCount = params.otherCount ?? 3;
  const results: RotationResult[] = [];
  // Featured mood first, so it gets first choice; then each song appears under
  // only one mood per day (unless it was already saved under two today).
  const order = params.featured ? [params.featured, ...params.moods.filter((m) => m !== params.featured)] : [...params.moods];
  const usedToday = new Set<string>();
  for (const mood of order) {
    const result = selectSongsForMood({
      library: params.library.filter((song) => !usedToday.has(song.id) || params.history.some((h) => h.mood === mood && h.songId === song.id && h.shownOn === params.date)),
      history: params.history,
      mood,
      date: params.date,
      count: mood === params.featured ? featuredCount : otherCount,
      seed: params.seed,
      noRepeatDays: params.noRepeatDays,
    });
    result.songs.forEach((song) => usedToday.add(song.id));
    results.push(result);
  }
  results.sort((a, b) => params.moods.indexOf(a.mood) - params.moods.indexOf(b.mood));
  const newEntries: RotationHistoryEntry[] = results.flatMap((r) =>
    r.added.map((song) => ({ mood: r.mood, songId: song.id, shownOn: params.date })),
  );
  return {
    featured: results.find((r) => r.mood === params.featured) ?? null,
    others: results.filter((r) => r.mood !== params.featured),
    newEntries,
  };
}

/** How many consecutive days a mood can go without repeats at a given daily count. */
export function maxNoRepeatDays(poolSize: number, perDay: number): number {
  if (perDay <= 0) return Infinity;
  return Math.max(0, Math.floor(poolSize / perDay) - 1);
}
