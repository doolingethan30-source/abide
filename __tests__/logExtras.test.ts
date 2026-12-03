import { ALL_SYMPTOM_OPTIONS, DESIRE_OPTIONS, extraChoice, isEmptyLog, MOOD_OPTIONS, SKIN_HAIR_IDS, SYMPTOM_OPTIONS, withExtraChoice } from '../src/domain/logOptions';

describe('richer daily log', () => {
  it('keeps energy and desire privately in the day’s extras', () => {
    let x = withExtraChoice({ postpartum: { sleep: 3 } }, 'energy', 'high');
    x = withExtraChoice(x, 'desire', 'low');
    expect(extraChoice(x, 'energy')).toBe('high');
    expect(extraChoice(x, 'desire')).toBe('low');
    expect(x.postpartum).toEqual({ sleep: 3 });
    x = withExtraChoice(x, 'energy', null);
    expect(extraChoice(x, 'energy')).toBeNull();
    expect(x).toHaveProperty('desire', 'low');
  });

  it('ignores anything it does not recognise', () => {
    expect(extraChoice({ energy: 'banana' }, 'energy')).toBeNull();
    expect(extraChoice(null, 'desire')).toBeNull();
    expect(DESIRE_OPTIONS.length).toBe(5);
  });

  it('counts a day with only energy as logged', () => {
    const base = { flow: null, symptoms: [], moods: [], soul: {}, soulChips: [] };
    expect(isEmptyLog(base)).toBe(true);
    expect(isEmptyLog({ ...base, extras: withExtraChoice({}, 'energy', 'low') })).toBe(false);
  });

  it('keeps every id unique and old ids unchanged', () => {
    expect(new Set(MOOD_OPTIONS.map((o) => o.id)).size).toBe(MOOD_OPTIONS.length);
    expect(new Set(ALL_SYMPTOM_OPTIONS.map((o) => o.id)).size).toBe(ALL_SYMPTOM_OPTIONS.length);
    for (const id of ['cramps', 'acne', 'cravings', 'calm', 'tearful']) {
      expect([...SYMPTOM_OPTIONS, ...MOOD_OPTIONS].some((o) => o.id === id)).toBe(true);
    }
    expect(SKIN_HAIR_IDS.has('acne')).toBe(true);
  });
});

describe('private multi choices', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const m = require('../src/domain/logOptions');
  it('reads only known ids and clears when empty', () => {
    const e = m.withExtraList({ energy: 'low' }, 'sleep', ['slept_well', 'woke_often']);
    expect(m.extraList(e, 'sleep')).toEqual(['slept_well', 'woke_often']);
    expect(m.extraList({ sleep: ['nope', 3] }, 'sleep')).toEqual([]);
    expect(m.withExtraList(e, 'sleep', []).sleep).toBeUndefined();
    expect(m.withExtraList(e, 'sleep', []).energy).toBe('low');
  });
  it('has unique ids in every option list', () => {
    for (const list of [m.SLEEP_OPTIONS, m.TUMMY_OPTIONS, m.DISCHARGE_OPTIONS, m.PERIOD_DETAIL_OPTIONS, m.ALL_MOOD_OPTIONS, m.ALL_SYMPTOM_OPTIONS]) {
      expect(new Set(list.map((o: { id: string }) => o.id)).size).toBe(list.length);
    }
  });
});
