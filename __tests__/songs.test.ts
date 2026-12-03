import { addDays } from '../src/domain/dates';
import { SONG_LIBRARY } from '../src/domain/songs/library';
import { SONG_MOODS, songMoodFromLog } from '../src/domain/songs/moods';
import { buildDailySongs, maxNoRepeatDays, RotationHistoryEntry, selectSongsForMood } from '../src/domain/songs/rotation';

describe('song library', () => {
  it('has unique ids and at least one mood per song', () => {
    const ids = SONG_LIBRARY.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SONG_LIBRARY) {
      expect(s.title.trim()).not.toBe('');
      expect(s.artist.trim()).not.toBe('');
      expect(s.moods.length).toBeGreaterThan(0);
    }
  });

  it('has enough songs for every mood to fill a featured list', () => {
    for (const { id } of SONG_MOODS) {
      expect(SONG_LIBRARY.filter((s) => s.moods.includes(id)).length).toBeGreaterThanOrEqual(10);
    }
  });
});

describe('rotation', () => {
  const run = (days: number, count: number, mood = 'anxious' as const) => {
    let history: RotationHistoryEntry[] = [];
    const picks: string[][] = [];
    for (let d = 0; d < days; d++) {
      const date = addDays('2026-10-01', d);
      const r = selectSongsForMood({ library: SONG_LIBRARY, history, mood, date, count, seed: 'user-1' });
      picks.push(r.songs.map((s) => s.id));
      history = [...history, ...r.added.map((s) => ({ mood, songId: s.id, shownOn: date }))];
    }
    return picks;
  };

  it('does not repeat a song within the window when the library allows it', () => {
    const pool = SONG_LIBRARY.filter((s) => s.moods.includes('anxious')).length;
    const window = Math.min(14, maxNoRepeatDays(pool, 3));
    const picks = run(window + 1, 3);
    const flat = picks.flat();
    expect(new Set(flat).size).toBe(flat.length);
  });

  it('brings back the least-recently shown songs first once the pool is exhausted', () => {
    const pool = SONG_LIBRARY.filter((s) => s.moods.includes('anxious')).length;
    const days = Math.ceil(pool / 3) + 2;
    const picks = run(days, 3);
    const firstDay = new Set(picks[0]);
    const cycleDay = Math.floor(pool / 3);
    // Once every song has been shown, the first day's songs are the next ones back.
    expect(picks[cycleDay + 1].some((id) => firstDay.has(id)) || picks[cycleDay].some((id) => firstDay.has(id))).toBe(true);
  });

  it('keeps the same list for the rest of the day, and tops it up if more are needed', () => {
    const date = '2026-10-21';
    const first = selectSongsForMood({ library: SONG_LIBRARY, history: [], mood: 'weary', date, count: 3, seed: 'u' });
    const history = first.added.map((s) => ({ mood: 'weary' as const, songId: s.id, shownOn: date }));
    const again = selectSongsForMood({ library: SONG_LIBRARY, history, mood: 'weary', date, count: 3, seed: 'u' });
    expect(again.reused).toBe(true);
    expect(again.songs.map((s) => s.id)).toEqual(first.songs.map((s) => s.id));
    const more = selectSongsForMood({ library: SONG_LIBRARY, history, mood: 'weary', date, count: 5, seed: 'u' });
    expect(more.songs.slice(0, 3).map((s) => s.id)).toEqual(first.songs.map((s) => s.id));
    expect(more.added).toHaveLength(2);
  });

  it('varies between users on the same day', () => {
    const a = selectSongsForMood({ library: SONG_LIBRARY, history: [], mood: 'grateful', date: '2026-10-21', count: 5, seed: 'a' });
    const b = selectSongsForMood({ library: SONG_LIBRARY, history: [], mood: 'grateful', date: '2026-10-21', count: 5, seed: 'b' });
    expect(a.songs.map((s) => s.id)).not.toEqual(b.songs.map((s) => s.id));
  });

  it('features the logged mood with five songs and three for the rest', () => {
    const r = buildDailySongs({
      library: SONG_LIBRARY, history: [], moods: SONG_MOODS.map((m) => m.id), featured: 'anxious', date: '2026-10-21', seed: 'u',
    });
    expect(r.featured?.songs).toHaveLength(5);
    expect(r.others).toHaveLength(SONG_MOODS.length - 1);
    for (const o of r.others) expect(o.songs).toHaveLength(3);
    expect(r.newEntries).toHaveLength(5 + 3 * (SONG_MOODS.length - 1));
  });

  it('lists each song under only one mood per day', () => {
    const r = buildDailySongs({ library: SONG_LIBRARY, history: [], moods: SONG_MOODS.map((m) => m.id), featured: 'grateful', date: '2026-10-21', seed: 'u' });
    const ids = [...r.featured!.songs, ...r.others.flatMap((o) => o.songs)].map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only recommends songs from the curated library', () => {
    const ids = new Set(SONG_LIBRARY.map((s) => s.id));
    const r = buildDailySongs({ library: SONG_LIBRARY, history: [], moods: SONG_MOODS.map((m) => m.id), featured: null, date: '2026-10-21', seed: 'u' });
    for (const o of r.others) for (const s of o.songs) expect(ids.has(s.id)).toBe(true);
  });

  it('maps logs to song moods', () => {
    expect(songMoodFromLog({ moods: ['anxious'], symptoms: [], soulChips: [] })).toBe('anxious');
    expect(songMoodFromLog({ moods: [], symptoms: ['fatigue'], soulChips: [] })).toBe('weary');
    expect(songMoodFromLog({ moods: ['calm'], symptoms: [], soulChips: [] })).toBeNull();
  });
});
