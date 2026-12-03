import bsb from '../src/content/scripture/bsb.json';
import { CYCLE_DAYS } from '../src/content/cycleDays';
import { PHASE_GUIDES } from '../src/content/phaseGuide';
import { RELATIONSHIP_INSIGHTS } from '../src/content/relationshipInsights';
import { SYMPTOM_TIMING } from '../src/content/symptomTiming';
import { LEARN_ARTICLES, MARRIAGE_ARTICLES } from '../src/content/weeklyArticles';
import {
  freshness, insightOfTheWindow, insightsFor, learnArticleOfTheWeek, marriageArticleOfTheWeek, weekStart,
} from '../src/domain/contentSchedule';
import { CurrentCycle, phaseForCycleDay, summarizeCycle } from '../src/domain/cycle';
import { ALL_SLOTS, slotForCycle, spreadIndex } from '../src/domain/cycleDayContent';
import { addDays } from '../src/domain/dates';
import { SYMPTOM_OPTIONS, MOOD_OPTIONS } from '../src/domain/logOptions';
import { symptomContext } from '../src/domain/symptomTiming';
import { pickForSummary } from '../src/hooks/useCycleDay';

jest.mock('@/lib/supabase', () => ({ supabase: () => ({}), requireUserId: async () => 'u' }));

const passages = (bsb as { passages: Record<string, unknown> }).passages;

/** A cycle of `length` days with a `period`-day period, on cycle day `day`. */
function cycleOn(day: number, length: number, period = 5, daysLate = 0): CurrentCycle {
  const start = '2026-10-01';
  const ovulationDay = Math.max(period + 1, length - 14);
  return {
    start,
    cycleDay: day,
    phase: daysLate > 0 ? 'luteal' : phaseForCycleDay(day, period, ovulationDay),
    nextPeriodStart: addDays(start, length),
    daysUntilNextPeriod: length - day + 1,
    daysLate,
    ovulation: addDays(start, ovulationDay - 1),
    fertileStart: addDays(start, ovulationDay - 6),
    fertileEnd: addDays(start, ovulationDay),
  };
}

describe('the daily cycle library', () => {
  it('has one hand-written day for each of the 36 slots, in order', () => {
    expect(CYCLE_DAYS.map((d) => d.slot)).toEqual(ALL_SLOTS);
    expect(ALL_SLOTS).toHaveLength(36);
  });

  it('never repeats a title, explanation, encouragement or verse', () => {
    for (const key of ['title', 'body', 'encouragement'] as const) {
      expect(new Set(CYCLE_DAYS.map((d) => d[key])).size).toBe(36);
    }
    expect(new Set(CYCLE_DAYS.map((d) => d.verse.passageId)).size).toBe(36);
    expect(new Set(CYCLE_DAYS.map((d) => d.verse.reflection)).size).toBe(36);
  });

  it('gives every day all five parts', () => {
    for (const d of CYCLE_DAYS) {
      expect(d.body.length).toBeGreaterThan(200);
      expect(d.symptoms.length).toBeGreaterThanOrEqual(3);
      expect(d.practices.length).toBeGreaterThanOrEqual(3);
      for (const i of [...d.symptoms, ...d.practices]) expect(i.why.length).toBeGreaterThan(20);
      expect(d.encouragement.length).toBeGreaterThan(80);
      expect(d.verse.reflection.length).toBeGreaterThan(80);
    }
  });

  it('only uses Scripture that is bundled in the free translations', () => {
    const ids = [
      ...CYCLE_DAYS.map((d) => d.verse.passageId),
      ...Object.values(PHASE_GUIDES).map((g) => g.faith.passageId),
      ...RELATIONSHIP_INSIGHTS.map((i) => i.passageId),
      ...[...LEARN_ARTICLES, ...MARRIAGE_ARTICLES].flatMap((a) => (a.passageId ? [a.passageId] : [])),
    ];
    for (const id of ids) expect(passages[id]).toBeDefined();
  });

  it('quotes Scripture word for word from the verse it shows', () => {
    const norm = (t: string) => t.toLowerCase().replace(/honour/g, 'honor').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const d of CYCLE_DAYS) {
      const text = norm((passages[d.verse.passageId] as { text: string }).text);
      for (const m of d.verse.reflection.matchAll(/“([^”]+)”/g)) {
        expect([d.slot, text.includes(norm(m[1]))]).toEqual([d.slot, true]);
      }
    }
  });

  it('never claims ovulation is always on day 14 or that predictions are contraception', () => {
    const all = JSON.stringify([CYCLE_DAYS, PHASE_GUIDES, LEARN_ARTICLES]);
    expect(all).not.toMatch(/always (on )?day 14|ovulate on day 14/i);
    expect(all).not.toMatch(/safe days|reliable (form of )?contraception/i);
  });
});

describe('matching her day to the library', () => {
  it('gives every day of a 28-day cycle its own page', () => {
    const slots = Array.from({ length: 28 }, (_, i) => slotForCycle(cycleOn(i + 1, 28), 5).slot);
    expect(new Set(slots).size).toBe(28);
    expect(slots.slice(0, 5)).toEqual(['M1', 'M2', 'M3', 'M4', 'M5']);
    expect(slots[27]).toBe('L13');
  });

  it('places ovulation from her own cycle length, not day 14', () => {
    // 35-day cycle: likely ovulation is around day 21
    expect(slotForCycle(cycleOn(21, 35), 5).slot).toBe('O3');
    expect(slotForCycle(cycleOn(14, 35), 5).slot[0]).toBe('F');
    // 24-day cycle: around day 10
    expect(slotForCycle(cycleOn(10, 24), 5).slot).toBe('O3');
  });

  it('keeps the days before her period right before her period in any length of cycle', () => {
    for (const length of [22, 26, 30, 35, 40]) {
      expect(slotForCycle(cycleOn(length, length), 5).slot).toBe('L13');
      expect(slotForCycle(cycleOn(length - 1, length), 5).slot).toBe('L12');
    }
  });

  it('shows the start and end of the follicular pages even in short cycles', () => {
    expect(spreadIndex(1, 3, 11, false)).toBe(0);
    expect(spreadIndex(3, 3, 11, false)).toBe(10);
    // and varies the middle pages from one month to the next
    expect(spreadIndex(2, 3, 11, false)).not.toBe(spreadIndex(2, 3, 11, true));
  });

  it('repeats only a few follicular pages in a long cycle', () => {
    const slots = Array.from({ length: 40 }, (_, i) => slotForCycle(cycleOn(i + 1, 40), 5).slot);
    // every page she can reach with a 5-day period is used…
    expect(new Set(slots).size).toBe(33);
    // …and the only repeats are in the stretch before ovulation, which is what makes a cycle long
    const repeated = slots.filter((s, i) => slots.indexOf(s) !== i);
    expect(repeated.every((s) => s.startsWith('F'))).toBe(true);
  });

  it('uses the longer-period page for day 6 or 7 of bleeding', () => {
    expect(slotForCycle(cycleOn(6, 30, 7), 7).slot).toBe('M6');
    expect(slotForCycle(cycleOn(7, 30, 7), 7).slot).toBe('M6');
  });

  it('has pages for a late period', () => {
    expect(slotForCycle(cycleOn(30, 28, 5, 2), 5).slot).toBe('X1');
    expect(slotForCycle(cycleOn(34, 28, 5, 6), 5).slot).toBe('X2');
  });

  it('stays on her period on day 2 before she has logged day 2', () => {
    const today = '2026-11-02';
    const logs = [
      { date: '2026-09-04', flow: 'medium' as const }, { date: '2026-09-05', flow: 'medium' as const },
      { date: '2026-10-02', flow: 'medium' as const }, { date: '2026-10-03', flow: 'light' as const },
      { date: '2026-11-01', flow: 'heavy' as const },
    ];
    const summary = summarizeCycle(logs, { defaultCycleLength: 28, defaultPeriodLength: 5 }, today);
    expect(summary.current?.phase).toBe('menstrual');
    expect(pickForSummary(summary, today)?.slot).toBe('M2');
  });
});

describe('scheduled content', () => {
  it('keeps the same relationship insight for 4 days, for everyone, then changes', () => {
    const a = insightOfTheWindow('2026-11-03', 'married');
    for (let i = 0; i < 4; i++) {
      const d = addDays(a.since, i);
      expect(insightOfTheWindow(d, 'married').item.id).toBe(a.item.id);
    }
    expect(insightOfTheWindow(a.next, 'married').item.id).not.toBe(a.item.id);
  });

  it('has plenty of insights for every season', () => {
    for (const s of ['single', 'dating', 'engaged', 'married'] as const) expect(insightsFor(s).length).toBeGreaterThanOrEqual(12);
    expect(insightsFor(null).length).toBeGreaterThanOrEqual(6);
  });

  it('changes weekly articles on Mondays only', () => {
    const monday = weekStart('2026-11-05');
    expect(new Date(`${monday}T12:00:00Z`).getUTCDay()).toBe(1);
    const a = learnArticleOfTheWeek(monday);
    expect(learnArticleOfTheWeek(addDays(monday, 6)).item.id).toBe(a.item.id);
    expect(learnArticleOfTheWeek(addDays(monday, 7)).item.id).not.toBe(a.item.id);
  });

  it('gives marriage articles only to engaged and married women', () => {
    expect(marriageArticleOfTheWeek('2026-11-03', 'single')).toBeNull();
    expect(marriageArticleOfTheWeek('2026-11-03', 'dating')).toBeNull();
    expect(marriageArticleOfTheWeek('2026-11-03', 'married')).not.toBeNull();
    for (let w = 0; w < 20; w++) {
      const e = marriageArticleOfTheWeek(addDays('2026-11-02', w * 7), 'engaged');
      expect(e?.item.stages).toContain('engaged');
    }
  });

  it('says when content is new and when the next arrives', () => {
    expect(freshness({ since: '2026-11-03', next: '2026-11-07' }, '2026-11-03')).toEqual({ isNew: true, label: 'New today · next Saturday' });
    expect(freshness({ since: '2026-11-02', next: '2026-11-09' }, '2026-11-03').label).toBe('Updated yesterday · next Monday');
  });
});

describe('symptoms explained for her cycle day', () => {
  it('has timing for every symptom and difficult mood she can log', () => {
    for (const o of SYMPTOM_OPTIONS) expect(SYMPTOM_TIMING[o.id]).toBeDefined();
    for (const m of MOOD_OPTIONS.filter((o) => !['calm', 'happy', 'energetic', 'grateful', 'grounded', 'focused', 'social'].includes(o.id))) expect(SYMPTOM_TIMING[m.id]).toBeDefined();
  });

  it('connects cramps on day 1 to the cycle', () => {
    const c = symptomContext('cramps', 'Cramps', slotForCycle(cycleOn(1, 28), 5));
    expect(c?.fit).toBe('common');
    expect(c?.where).toBe('Day 1 of your period');
  });

  it('doesn’t blame the cycle for symptoms that aren’t typical now', () => {
    const c = symptomContext('tender_breasts', 'Tender breasts', slotForCycle(cycleOn(8, 28), 5), 'Other causes include…');
    expect(c?.fit).toBe('unusual');
    expect(c?.text).toMatch(/may have nothing to do with your cycle/);
  });
});
