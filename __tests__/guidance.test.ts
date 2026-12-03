import { addDays } from '../src/domain/dates';
import { detectPeriods, summarizeCycle } from '../src/domain/cycle';
import { DayLog, MOOD_OPTIONS, SYMPTOM_OPTIONS } from '../src/domain/logOptions';
import {
  ALL_MESSAGES, buildSchedule, DEFAULT_NOTIFICATION_SETTINGS, phaseOnDate, PRIVATE_WORDS,
} from '../src/domain/notifications';
import {
  EVERY_WOMAN_NOTE, STAGE_GUIDES, STAGE_OPTIONS, STAGE_PHASE_TIP, STAGE_REFLECTION,
} from '../src/domain/relationship';
import { PASSAGES } from '../src/domain/scripture/references';
import { getSymptomGuide, guidesForLog, phaseExplanation, SYMPTOM_GUIDES } from '../src/domain/symptomGuide';
import { concernNotes, daysInARow, symptomPattern } from '../src/domain/symptomPatterns';

const PHASES = ['menstrual', 'follicular', 'ovulation', 'luteal'] as const;

describe('symptom guidance content', () => {
  it('covers every symptom she can log and the main emotions', () => {
    for (const s of SYMPTOM_OPTIONS) expect(getSymptomGuide(s.id)).toBeTruthy();
    for (const m of ['anxious', 'sad', 'tearful', 'irritable', 'low_energy', 'overwhelmed', 'self_critical', 'insecure']) {
      expect(getSymptomGuide(m)).toBeTruthy();
    }
    expect(MOOD_OPTIONS.length).toBeGreaterThan(0);
  });

  it('gives every guide encouragement, causes, self-care, a real verse, a prayer and when to see a doctor', () => {
    for (const g of SYMPTOM_GUIDES) {
      expect(g.encouragement.length).toBeGreaterThan(30);
      expect(g.general.length).toBeGreaterThan(20);
      expect(g.otherCauses.length).toBeGreaterThan(30);
      expect(g.selfCare.length).toBeGreaterThanOrEqual(2);
      expect(PASSAGES).toHaveProperty(g.passageId);
      expect(g.prayer.length).toBeGreaterThan(20);
      expect(g.seeDoctor.length).toBeGreaterThan(0);
    }
  });

  it('never gives medicine doses', () => {
    const all = JSON.stringify(SYMPTOM_GUIDES);
    expect(/\d+\s?(mg|ml|tablets?|capsules?)\b/i.test(all)).toBe(false);
  });

  it('flags emergencies for pain, headaches and dizziness, and self-harm for low mood', () => {
    for (const id of ['cramps', 'headache', 'dizziness', 'pelvic_pain']) expect(getSymptomGuide(id)!.urgent.length).toBeGreaterThan(0);
    for (const id of ['sad', 'anxious', 'overwhelmed', 'self_critical']) {
      expect(getSymptomGuide(id)!.urgent.join(' ')).toMatch(/harm/);
    }
  });

  it('explains the phase when known and falls back otherwise', () => {
    const cramps = getSymptomGuide('cramps')!;
    expect(phaseExplanation(cramps, 'menstrual')).toMatch(/prostaglandins/);
    expect(phaseExplanation(getSymptomGuide('acne')!, 'follicular')).toBe(getSymptomGuide('acne')!.general);
    expect(phaseExplanation(cramps, null)).toBe(cramps.general);
  });

  it('builds one guide per logged item, body first, without duplicates', () => {
    const g = guidesForLog({ symptoms: ['cramps'], moods: ['sad', 'tearful', 'anxious'] });
    expect(g.map((x) => x.id)).toEqual(['cramps', 'sad', 'anxious']);
  });
});

function cycle(start: string, extra: (d: number) => Partial<DayLog> = () => ({})): DayLog[] {
  return Array.from({ length: 28 }, (_, d) => ({
    date: addDays(start, d), flow: d < 5 ? 'medium' : null, symptoms: [], moods: [], soul: {}, soulChips: [], ...extra(d + 1),
  }));
}

describe('personal symptom patterns', () => {
  const logs = [
    ...cycle('2026-07-01', (cd) => (cd <= 2 ? { symptoms: ['cramps'] } : {})),
    ...cycle('2026-07-29', (cd) => (cd <= 2 ? { symptoms: ['cramps'] } : {})),
    ...cycle('2026-08-26'),
    ...cycle('2026-09-23', (cd) => (cd === 1 ? { symptoms: ['cramps'] } : {})),
  ];
  const periods = detectPeriods(logs);

  it('describes how often and when a symptom shows up', () => {
    const p = symptomPattern(logs, periods, 'cramps', 'Cramps')!;
    expect(p.cyclesWith).toBe(2);
    expect(p.cyclesTotal).toBe(3);
    expect(p.text).toBe('You’ve logged cramps in 2 of your last 3 cycles, usually around days 1–2.');
  });

  it('needs at least two completed cycles', () => {
    expect(symptomPattern(logs.slice(0, 30), detectPeriods(logs.slice(0, 30)), 'cramps', 'Cramps')).toBeNull();
  });

  it('notices a symptom logged many days in a row', () => {
    const streak = Array.from({ length: 8 }, (_, i) => ({ date: addDays('2026-10-14', i), flow: null, symptoms: ['headache'], moods: [], soul: {}, soulChips: [] }));
    expect(daysInARow(streak, '2026-10-21', 'headache')).toBe(8);
    expect(concernNotes(streak, '2026-10-21', 'headache', 'Headache')[0]).toMatch(/8 days in a row/);
  });

  it('notices pain outside periods', () => {
    const pain = Array.from({ length: 5 }, (_, i) => ({ date: addDays('2026-10-01', i * 4), flow: null, symptoms: ['pelvic_pain'], moods: [], soul: {}, soulChips: [] }));
    expect(concernNotes(pain, '2026-10-21', 'pelvic_pain', 'Pelvic pain').join(' ')).toMatch(/outside your period/);
    expect(concernNotes([], '2026-10-21', 'cramps', 'Cramps')).toEqual([]);
  });
});

describe('relationship guidance', () => {
  it('has a full guide for every stage', () => {
    for (const { id } of STAGE_OPTIONS) {
      const g = STAGE_GUIDES[id];
      expect(g.topics.length).toBeGreaterThanOrEqual(4);
      expect(PASSAGES).toHaveProperty(g.passageId);
      for (const t of g.topics) {
        expect(PASSAGES).toHaveProperty(t.passageId);
        expect(t.tips.length).toBeGreaterThanOrEqual(3);
        expect(t.reflect.endsWith('?')).toBe(true);
      }
      for (const p of PHASES) {
        expect(STAGE_PHASE_TIP[id][p].length).toBeGreaterThan(20);
        expect(STAGE_REFLECTION[id][p].endsWith('?')).toBe(true);
      }
    }
  });

  it('keeps sexual-intimacy content to the married guide', () => {
    for (const id of ['single', 'dating', 'engaged'] as const) {
      const text = JSON.stringify([STAGE_GUIDES[id], STAGE_PHASE_TIP[id], STAGE_REFLECTION[id]]);
      expect(/\bsex\b|sexual|physical intimacy/i.test(text)).toBe(false);
    }
    expect(JSON.stringify(STAGE_GUIDES.married)).toMatch(/intimacy/i);
  });

  it('never frames singleness as lesser', () => {
    const single = JSON.stringify(STAGE_GUIDES.single);
    expect(/not a waiting room|full, God-given season/.test(single)).toBe(true);
    expect(/incomplete|missing out|left behind|leftover/i.test(single)).toBe(false);
    expect(EVERY_WOMAN_NOTE).toMatch(/Every woman is different/);
  });
});

describe('notifications', () => {
  const logs = [...cycle('2026-09-23'), ...cycle('2026-10-21').slice(0, 1)];
  const summary = summarizeCycle(logs, { defaultCycleLength: 28, defaultPeriodLength: 5 }, '2026-10-21');
  const on = { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: true, nudges: false };

  it('sends nothing until she turns them on', () => {
    expect(buildSchedule(DEFAULT_NOTIFICATION_SETTINGS, summary, '2026-10-21', 0)).toEqual([]);
  });

  it('sends at most one reminder a day, at her chosen time, on her chosen days', () => {
    const s = buildSchedule({ ...on, hour: 7, minute: 15, days: [1, 3, 5] }, summary, '2026-10-21', 0, 14);
    expect(new Set(s.map((r) => r.date)).size).toBe(s.length);
    for (const r of s) {
      expect([1, 3, 5]).toContain(new Date(`${r.date}T12:00:00Z`).getUTCDay());
      expect([r.hour, r.minute]).toEqual([7, 15]);
    }
    expect(s.length).toBe(6);
  });

  it('starts tomorrow when today’s time has passed', () => {
    const s = buildSchedule({ ...on, hour: 8, minute: 0 }, summary, '2026-10-21', 9 * 60);
    expect(s[0].date).toBe('2026-10-22');
  });

  it('gives a period heads-up two days before, and keeps it private in discreet mode', () => {
    const open = buildSchedule({ ...on, discreet: false }, summary, '2026-10-21', 0, 40);
    const heads = open.find((r) => r.date === '2026-11-16');
    expect(heads?.category).toBe('period');
    expect(heads?.body).toMatch(/period/);
    const discreet = buildSchedule(on, summary, '2026-10-21', 0, 40);
    for (const r of discreet) expect(PRIVATE_WORDS.test(`${r.title} ${r.body}`)).toBe(false);
  });

  it('only uses the kinds she chose', () => {
    const s = buildSchedule({ ...on, categories: { daily: true, period: false, season: false } }, summary, '2026-10-21', 0);
    expect(s.length).toBeGreaterThan(0);
    expect(s.every((r) => r.category === 'daily')).toBe(true);
    expect(buildSchedule({ ...on, categories: { daily: false, period: false, season: false } }, summary, '2026-10-21', 0)).toEqual([]);
  });

  it('knows the estimated phase on future days', () => {
    expect(phaseOnDate(summary, '2026-10-22')).toBe('menstrual');
    expect(phaseOnDate(summary, '2026-11-03')).toBe('ovulation');
    expect(phaseOnDate(summary, '2026-11-12')).toBe('luteal');
  });

  it('keeps every message short enough for a lock screen', () => {
    for (const m of ALL_MESSAGES) {
      expect(m.title.length).toBeLessThanOrEqual(40);
      expect(m.body.length).toBeLessThanOrEqual(120);
    }
  });
});
