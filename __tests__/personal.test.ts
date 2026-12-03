import { BUNDLED, BUNDLED_ORDER } from '../src/data/scripture';
import { addDays } from '../src/domain/dates';
import { guidesForToday, needsFor, personSeed, pickDaily, rotateDaily } from '../src/domain/personal';
import { RESOURCES, resourcesForToday, resourceToday } from '../src/domain/resources';
import { PASSAGES } from '../src/domain/scripture/references';
import { STEADY_BANKS, steadyForToday } from '../src/domain/steady';
import { getSymptomGuide } from '../src/domain/symptomGuide';

jest.mock('@/lib/supabase', () => ({ supabase: () => ({}), requireUserId: async () => 'u' }));

const today = '2026-11-02';
const log = (date: string, moods: string[] = [], symptoms: string[] = [], extra = {}) => ({ date, moods, symptoms, ...extra });
const days = (n: number) => Array.from({ length: n }, (_, i) => addDays(today, i));

describe('what she needs today', () => {
  it('follows what she logged, recent days counting most', () => {
    const n = needsFor({ logs: [log(today, ['anxious']), log(addDays(today, -5), ['sad'])], today, phase: 'follicular' });
    expect(n.steady[0]).toBe('anxious');
    expect(n.songMoods[0]).toBe('anxious');
    expect(n.themes[0]).toBe('anxious');
    expect(n.reason).toBe('Because you logged feeling anxious today');
    expect(n.fromLogs).toBe(true);
  });

  it('reads her soul check-in and spiritual chips too', () => {
    const n = needsFor({ logs: [log(addDays(today, -1), [], [], { soul: { closeness: 1 }, soulChips: ['spiritual_attack'] })], today });
    expect(n.steady.slice(0, 2)).toEqual(expect.arrayContaining(['lonely']));
    expect(n.songMoods[0]).toBe('spiritual_attack');
  });

  it('uses her phase or life stage when she has not logged', () => {
    const luteal = needsFor({ logs: [], today, phase: 'luteal' });
    expect(luteal.fromLogs).toBe(false);
    expect(luteal.steady[0]).toBe('anxious');
    expect(luteal.reason).toBe('Chosen for the days before your period');
    const baby = needsFor({ logs: [], today, stage: 'postpartum' });
    expect(baby.steady[0]).toBe('overwhelmed');
    expect(baby.reason).toBe('Chosen for life with your new baby');
  });

  it('ignores logs older than a week and future dates', () => {
    const n = needsFor({ logs: [log(addDays(today, -9), ['sad']), log(addDays(today, 2), ['irritable'])], today });
    expect(n.focusIds).toEqual([]);
  });

  it('always lists every feeling and song mood, so nothing is hidden', () => {
    const n = needsFor({ logs: [], today });
    expect(new Set(n.steady).size).toBe(7);
    expect(new Set(n.songMoods).size).toBe(7);
  });
});

describe('daily picks', () => {
  it('are never the same as yesterday', () => {
    const list = ['a', 'b', 'c', 'd', 'e'];
    for (const d of days(400)) expect(pickDaily(list, d, 42, 'k')).not.toBe(pickDaily(list, addDays(d, -1), 42, 'k'));
  });

  it('differ between people on the same day', () => {
    const list = Array.from({ length: 7 }, (_, i) => i);
    const seeds = ['user-a', 'user-b', 'user-c', 'user-d', 'user-e'].map(personSeed);
    expect(new Set(seeds.map((s) => pickDaily(list, today, s, 'k'))).size).toBeGreaterThan(1);
  });

  it('rotate lists so the first item changes daily', () => {
    expect(rotateDaily([1, 2, 3], today, 1, 'r')[0]).not.toBe(rotateDaily([1, 2, 3], addDays(today, 1), 1, 'r')[0]);
    expect(rotateDaily([1, 2, 3], today, 1, 'r').sort()).toEqual([1, 2, 3]);
  });
});

describe('Steady my heart', () => {
  it('changes every step every day, for every feeling', () => {
    for (const b of STEADY_BANKS) {
      for (const d of days(90)) {
        const a = steadyForToday(b.id, d, 7)!;
        const y = steadyForToday(b.id, addDays(d, -1), 7)!;
        for (const k of ['validate', 'breatheIn', 'passageId', 'truth', 'step', 'journal'] as const) expect(a[k]).not.toBe(y[k]);
      }
    }
  });

  it('never repeats the whole practice within months', () => {
    for (const b of STEADY_BANKS) {
      const seen = new Set(days(180).map((d) => JSON.stringify(steadyForToday(b.id, d, 3))));
      expect(seen.size).toBe(180);
    }
  });

  it('has real verses and enough variety', () => {
    for (const b of STEADY_BANKS) {
      for (const p of b.passages) {
        expect(PASSAGES).toHaveProperty(p);
        for (const t of BUNDLED_ORDER) expect(BUNDLED[t].passages[p]?.text.length).toBeGreaterThan(20);
      }
      for (const list of [b.validate, b.breaths, b.passages, b.truths, b.steps, b.journals]) expect(list.length).toBeGreaterThanOrEqual(4);
      expect(new Set(b.steps).size).toBe(b.steps.length);
    }
  });
});

describe('Body and mood guide', () => {
  const has = (id: string) => !!getSymptomGuide(id);
  it('puts what she logged first', () => {
    const n = needsFor({ logs: [log(today, [], ['cramps'])], today, phase: 'menstrual' });
    expect(guidesForToday(n, has, today, 1)[0]).toBe('cramps');
  });
  it('suggests guides for her phase when nothing is logged, and they change day to day', () => {
    const n = needsFor({ logs: [], today, phase: 'luteal' });
    const a = guidesForToday(n, has, today, 1);
    expect(a).toHaveLength(3);
    a.forEach((id) => expect(has(id)).toBe(true));
    expect(guidesForToday(n, has, addDays(today, 1), 1)).not.toEqual(a);
  });
});

describe('Wellness reads', () => {
  it('recommend something that fits, and a different one each day', () => {
    const n = needsFor({ logs: [log(today, [], ['cramps', 'pelvic_pain'])], today, phase: 'menstrual' });
    const picks = days(6).map((d) => resourcesForToday(n, d, 5).recommended.id);
    for (let i = 1; i < picks.length; i++) expect(picks[i]).not.toBe(picks[i - 1]);
    expect(picks).toContain('pain-and-lament');
  });
  it('give every reading a fresh practice, question and prayer each day', () => {
    for (const r of RESOURCES) {
      expect(r.practices.length).toBeGreaterThanOrEqual(5);
      expect(resourceToday(r, today, 2).practice).not.toBe(resourceToday(r, addDays(today, 1), 2).practice);
      expect(resourceToday(r, today, 2).reflect).not.toBe(resourceToday(r, addDays(today, 1), 2).reflect);
    }
  });
});
