import { manualPeriods, mapFlow, mapMood, mapSymptom, parseImport, planImport, toISODate } from '../src/domain/importers';
import { getSymptomGuide } from '../src/domain/symptomGuide';
import { MOOD_OPTIONS } from '../src/domain/logOptions';

const TODAY = '2026-10-23';
const day = (r: ReturnType<typeof parseImport>, date: string) => r.days.find((d) => d.date === date);

describe('Clue export (measurements.json)', () => {
  const clue = [
    { type: 'period', id: 'a', date: '2026-09-01', value: { option: 'heavy' } },
    { type: 'period', id: 'b', date: '2026-09-02', value: { option: 'very_heavy' } },
    { type: 'period', id: 'c', date: '2026-09-03', value: { option: 'light' } },
    { type: 'spotting', id: 'd', date: '2026-09-05', value: [{ option: 'brown' }] },
    { type: 'pain', id: 'e', date: '2026-09-01', value: [{ option: 'period_cramps', extent: { severity: 'severe' } }, { option: 'lower_back' }] },
    { type: 'feelings', id: 'f', date: '2026-09-01', value: [{ option: 'sad' }, { option: 'sensitive' }] },
    { type: 'energy', id: 'g', date: '2026-09-02', value: [{ option: 'exhausted' }] },
    { type: 'mind', id: 'h', date: '2026-09-02', value: [{ option: 'brain_fog' }] },
    { type: 'craving', id: 'i', date: '2026-09-28', value: [{ option: 'sweet' }] },
    { type: 'skin', id: 'j', date: '2026-09-28', value: [{ option: 'acne' }] },
    { type: 'notes', id: 'k', date: '2026-09-28', value: { text: 'Stressful week' } },
    { type: 'sex_life', id: 'l', date: '2026-09-10', value: [{ option: 'unprotected' }] },
    { type: 'medication', id: 'm', date: '2026-09-01', value: [{ option: 'painkillers' }] },
    { type: 'period', id: 'n', date: '2026-09-29', value: { option: 'medium' } },
    { type: 'period', id: 'o', date: '2030-01-01', value: { option: 'medium' } },
  ];
  const r = parseImport(JSON.stringify(clue), TODAY);

  it('reads periods, flow, symptoms, moods and notes', () => {
    expect(r.source).toBe('clue');
    expect(r.periods).toBe(2);
    expect(day(r, '2026-09-01')).toMatchObject({ flow: 'heavy', symptoms: ['cramps', 'backache'], moods: ['sad', 'tearful'] });
    expect(day(r, '2026-09-02')).toMatchObject({ flow: 'heavy', symptoms: ['brain_fog'], moods: ['low_energy'] });
    expect(day(r, '2026-09-05')?.flow).toBe('spotting');
    expect(day(r, '2026-09-28')).toMatchObject({ symptoms: ['cravings', 'acne'], notes: 'Stressful week' });
  });

  it('never imports sex, medication or future entries', () => {
    expect(day(r, '2026-09-10')).toBeUndefined();
    expect(r.days.some((d) => d.date === '2030-01-01')).toBe(false);
    expect(JSON.stringify(r)).not.toMatch(/unprotected|painkillers/);
  });
});

describe('Clue backup (.cluedata)', () => {
  it('reads the older format', () => {
    const r = parseImport(JSON.stringify({ data: [
      { day: '2025-05-01T00:00:00Z', period: 'medium', pain: ['cramps', 'headache'], emotion: ['happy'] },
      { day: '2025-05-02T00:00:00Z', period: 'light', craving: ['sweet'] },
    ] }), TODAY);
    expect(r.source).toBe('clue');
    expect(day(r, '2025-05-01')).toMatchObject({ flow: 'medium', symptoms: ['cramps', 'headache'], moods: ['happy'] });
    expect(day(r, '2025-05-02')).toMatchObject({ flow: 'light', symptoms: ['cravings'] });
  });
});

describe('Flo export (flexible reading)', () => {
  it('reads cycles with period start and end dates', () => {
    const flo = { operationalData: { cycles: [
      { period_start_date: '2026-06-03T00:00:00.000Z', period_end_date: '2026-06-07T00:00:00.000Z', cycle_length: 29 },
      { period_start_date: '2026-07-02T00:00:00.000Z', period_end_date: '2026-07-05T00:00:00.000Z' },
    ] } };
    const r = parseImport(JSON.stringify(flo), TODAY);
    expect(r.source).toBe('flo');
    expect(r.periods).toBe(2);
    expect(day(r, '2026-06-03')?.flow).toBe('medium');
    expect(day(r, '2026-06-07')?.flow).toBe('medium');
    expect(day(r, '2026-06-08')).toBeUndefined();
  });

  it('reads dated symptom, mood and flow events, skipping private ones', () => {
    const flo = { events: [
      { date: '2026-06-03', category: 'Symptoms', subcategory: 'Cramps' },
      { date: '2026-06-03', category: 'Menstrual flow', subcategory: 'Heavy' },
      { date: '2026-06-04', category: 'Mood', subcategory: 'Anxious' },
      { date: 1780000000000, category: 'Symptoms', subcategory: 'Headache' },
      { date: '2026-06-05', category: 'Sex', subcategory: 'Protected sex' },
      { date: '2026-06-06', category: 'Pills', subcategory: 'Taken' },
    ] };
    const r = parseImport(JSON.stringify(flo), TODAY);
    expect(day(r, '2026-06-03')).toMatchObject({ flow: 'heavy', symptoms: ['cramps'] });
    expect(day(r, '2026-06-04')?.moods).toEqual(['anxious']);
    expect(r.days.some((d) => d.symptoms.includes('headache'))).toBe(true);
    expect(day(r, '2026-06-05')).toBeUndefined();
    expect(day(r, '2026-06-06')).toBeUndefined();
  });

  it('returns nothing for files it can’t read', () => {
    expect(parseImport('not json', TODAY).days).toEqual([]);
    expect(parseImport('{"hello":"world"}', TODAY).days).toEqual([]);
  });
});

describe('typing past periods by hand', () => {
  it('creates period days from start dates and lengths', () => {
    const r = manualPeriods([{ start: '2026-08-01', days: 5 }, { start: '2026-08-29', days: 4 }], TODAY);
    expect(r.periods).toBe(2);
    expect(r.days).toHaveLength(9);
    expect(day(r, '2026-08-01')?.flow).toBe('medium');
    expect(day(r, '2026-08-05')?.flow).toBe('light');
  });
});

describe('merging', () => {
  it('never overwrites days she already logged', () => {
    const r = manualPeriods([{ start: '2026-08-01', days: 3 }], TODAY);
    const plan = planImport(r, new Set(['2026-08-02']));
    expect(plan.add.map((d) => d.date)).toEqual(['2026-08-01', '2026-08-03']);
    expect(plan.skipped).toBe(1);
  });
});

describe('mapping', () => {
  it('maps only to symptoms and moods Abide knows', () => {
    const words = ['period_cramps', 'Headache', 'migraine', 'lower back', 'Bloating', 'nausea', 'acne', 'insomnia', 'hot flashes', 'brain fog', 'Tender breasts', 'fatigue'];
    for (const w of words) {
      const id = mapSymptom(w);
      expect(id).not.toBeNull();
      expect(getSymptomGuide(id!)).toBeDefined();
    }
    const moodIds = MOOD_OPTIONS.map((m) => m.id) as string[];
    for (const w of ['happy', 'Sad', 'anxious', 'irritable', 'calm', 'energetic', 'sensitive', 'stressed', 'mood swings']) {
      expect(moodIds).toContain(mapMood(w));
    }
    expect(mapFlow('very_heavy')).toBe('heavy');
    expect(mapFlow('purple')).toBeNull();
    expect(toISODate('2026-01-02T05:00:00Z')).toBe('2026-01-02');
    expect(toISODate(1767312000)).toBe('2026-01-02');
    expect(toISODate('yesterday')).toBeNull();
  });
});
