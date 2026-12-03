import {
  buildDayMarkers, detectPeriods, estimateOvulation, FlowLog, phaseForCycleDay, summarizeCycle,
} from '../src/domain/cycle';
import { addDays } from '../src/domain/dates';

const settings = { defaultCycleLength: 28, defaultPeriodLength: 5 };

function period(start: string, days: number, flow: FlowLog['flow'] = 'medium'): FlowLog[] {
  return Array.from({ length: days }, (_, i) => ({ date: addDays(start, i), flow }));
}

describe('detectPeriods', () => {
  it('groups consecutive flow days and tolerates one missed log', () => {
    const logs = [...period('2026-07-01', 2), { date: '2026-07-04', flow: 'light' as const }];
    expect(detectPeriods(logs)).toEqual([
      { start: '2026-07-01', end: '2026-07-04', length: 4, estimated: false },
    ]);
  });

  it('never starts a period from spotting', () => {
    const logs = [{ date: '2026-07-01', flow: 'spotting' as const }, ...period('2026-07-10', 3)];
    expect(detectPeriods(logs).map((p) => p.start)).toEqual(['2026-07-10']);
  });

  it('ignores input order and duplicates', () => {
    const logs = [...period('2026-08-01', 3), ...period('2026-07-01', 3)].reverse();
    expect(detectPeriods([...logs, ...logs]).map((p) => p.start)).toEqual(['2026-07-01', '2026-08-01']);
  });
});

describe('summarizeCycle', () => {
  it('uses defaults when nothing is logged', () => {
    const s = summarizeCycle([], settings, '2026-10-21');
    expect(s.current).toBeNull();
    expect(s.typicalCycleLength).toBe(28);
    expect(s.confidence).toBe('low');
  });

  it('uses the onboarding hint as an estimated period', () => {
    const s = summarizeCycle([], { ...settings, lastPeriodStartHint: '2026-10-10' }, '2026-10-21');
    expect(s.periods[0].estimated).toBe(true);
    expect(s.current?.cycleDay).toBe(12);
    expect(s.current?.nextPeriodStart).toBe('2026-11-07');
  });

  it('predicts from a regular 28-day history', () => {
    const logs = [
      ...period('2026-06-01', 5), ...period('2026-06-29', 5), ...period('2026-07-27', 5),
      ...period('2026-08-24', 5), ...period('2026-09-21', 5), ...period('2026-10-19', 4),
    ];
    const s = summarizeCycle(logs, settings, '2026-10-21');
    expect(s.cycleLengths).toEqual([28, 28, 28, 28, 28]);
    expect(s.typicalCycleLength).toBe(28);
    expect(s.typicalPeriodLength).toBe(5); // in-progress period excluded
    expect(s.confidence).toBe('high');
    expect(s.irregular).toBe(false);
    expect(s.current).toMatchObject({
      start: '2026-10-19', cycleDay: 3, phase: 'menstrual', nextPeriodStart: '2026-11-16',
      ovulation: '2026-11-01', fertileStart: '2026-10-27', fertileEnd: '2026-11-02',
    });
    expect(s.predictedPeriods.map((p) => p.start)).toEqual(['2026-11-16', '2026-12-14', '2027-01-11']);
  });

  it('uses the median so one long cycle does not swing predictions', () => {
    const logs = [
      ...period('2026-04-01', 4), ...period('2026-04-30', 4), ...period('2026-05-29', 4),
      ...period('2026-07-12', 4), ...period('2026-08-10', 4),
    ];
    const s = summarizeCycle(logs, settings, '2026-08-12');
    expect(s.cycleLengths).toEqual([29, 29, 44, 29]);
    expect(s.typicalCycleLength).toBe(29);
    expect(s.irregular).toBe(true);
    expect(s.outsideTypicalRange).toBe(true);
  });

  it('treats implausible gaps (missing logs) as unusable cycles', () => {
    const logs = [...period('2026-01-05', 4), ...period('2026-05-05', 4), ...period('2026-06-02', 4)];
    const s = summarizeCycle(logs, settings, '2026-06-10');
    expect(s.cycleLengths).toEqual([28]); // 120-day gap ignored
  });

  it('reports a late period without inventing a past date', () => {
    const logs = [...period('2026-08-01', 5), ...period('2026-08-29', 5)];
    const s = summarizeCycle(logs, settings, '2026-10-01');
    expect(s.current?.daysLate).toBe(5);
    expect(s.current?.nextPeriodStart).toBe('2026-10-01');
    expect(s.current?.phase).toBe('luteal');
  });

  it('ignores flow logged in the future', () => {
    const logs = [...period('2026-10-01', 5), ...period('2026-12-01', 5)];
    const s = summarizeCycle(logs, settings, '2026-10-21');
    expect(s.periods.map((p) => p.start)).toEqual(['2026-10-01']);
  });

  it('recalculates when an earlier log is changed', () => {
    const base = [...period('2026-08-01', 5), ...period('2026-08-29', 5)];
    const before = summarizeCycle(base, settings, '2026-09-10');
    const edited = base.map((l) => (l.date === '2026-08-29' ? { ...l, flow: 'none' as const } : l));
    const after = summarizeCycle(edited, settings, '2026-09-10');
    expect(before.current?.start).toBe('2026-08-29');
    expect(after.current?.start).toBe('2026-08-30');
  });

  it('keeps ovulation after the period for very short cycles', () => {
    const o = estimateOvulation('2026-01-01', 18, 6);
    expect(o).toBe('2026-01-07'); // cycle day 7, after a 6-day period
  });
});

describe('phases and markers', () => {
  it('maps cycle days to phases', () => {
    expect(phaseForCycleDay(1, 5, 14)).toBe('menstrual');
    expect(phaseForCycleDay(8, 5, 14)).toBe('follicular');
    expect(phaseForCycleDay(13, 5, 14)).toBe('ovulation');
    expect(phaseForCycleDay(20, 5, 14)).toBe('luteal');
  });

  it('marks logged, predicted and fertile days without overlap on logged periods', () => {
    const logs = [...period('2026-09-21', 5), ...period('2026-10-19', 5)];
    const s = summarizeCycle(logs, settings, '2026-10-21');
    const m = buildDayMarkers(s, logs);
    expect(m.get('2026-10-19')?.period).toBe(true);
    expect(m.get('2026-10-19')?.predictedPeriod).toBe(false);
    expect(m.get('2026-11-16')?.predictedPeriod).toBe(true);
    expect(m.get('2026-11-01')?.ovulation).toBe(true);
    expect(m.get('2026-10-28')?.fertile).toBe(true);
  });

  it('shows the rest of a period that has just started as predicted', () => {
    const logs = [...period('2026-09-23', 5), ...period('2026-10-21', 1)];
    const s = summarizeCycle(logs, settings, '2026-10-21');
    const m = buildDayMarkers(s, logs);
    expect(m.get('2026-10-21')?.period).toBe(true);
    expect(m.get('2026-10-22')?.predictedPeriod).toBe(true);
    expect(m.get('2026-10-25')?.predictedPeriod).toBe(true);
    expect(m.get('2026-10-26')?.predictedPeriod).toBeFalsy();
  });
});
