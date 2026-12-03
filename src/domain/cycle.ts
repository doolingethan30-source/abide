/**
 * Cycle calculations and predictions.
 *
 * Everything here is an ESTIMATE based on what the user has logged. The model
 * is deliberately simple and explainable:
 *
 *  - A period is a run of days logged with light, medium or heavy flow.
 *    Spotting is recorded but never starts or extends a period. One missing
 *    day inside a period is tolerated (people forget to log).
 *  - Cycle length = days between consecutive period starts. Lengths outside
 *    15–60 days are treated as gaps in logging and ignored.
 *  - The typical cycle length is the median of the last six usable cycles
 *    (median rather than mean so one unusual month doesn't swing everything).
 *  - Ovulation is estimated 14 days before the next expected period (the
 *    luteal phase is the more stable half of the cycle). The fertile window is
 *    the 5 days before estimated ovulation, ovulation day, and the day after.
 *
 * None of this confirms ovulation, fertility or infertility, and it must
 * never be presented as contraception. UI copy lives in `cycleCopy.ts`.
 */

import { addDays, compareISO, diffDays, ISODate, toDayNumber } from './dates';

export type Flow = 'none' | 'spotting' | 'light' | 'medium' | 'heavy';
export const PERIOD_FLOWS: readonly Flow[] = ['light', 'medium', 'heavy'];

export type Phase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export interface FlowLog {
  date: ISODate;
  flow: Flow | null;
}

export interface CycleSettings {
  /** Used until the user has logged at least one full cycle. */
  defaultCycleLength: number;
  defaultPeriodLength: number;
  /** From onboarding: "When did your last period start?" (optional). */
  lastPeriodStartHint?: ISODate | null;
}

export interface Period {
  start: ISODate;
  end: ISODate;
  length: number;
  /** true when the period came only from the onboarding hint */
  estimated: boolean;
}

export type Confidence = 'low' | 'medium' | 'high';

export interface CycleSummary {
  periods: Period[];
  cycleLengths: number[]; // usable recent lengths, oldest → newest
  typicalCycleLength: number;
  typicalPeriodLength: number;
  confidence: Confidence;
  irregular: boolean;
  /** Any recent cycle outside 21–35 days (informational, never a diagnosis). */
  outsideTypicalRange: boolean;
  current: CurrentCycle | null;
  predictedPeriods: Period[]; // future, estimated
  fertileWindows: { start: ISODate; end: ISODate; ovulation: ISODate }[];
}

export interface CurrentCycle {
  start: ISODate;
  cycleDay: number; // 1-based
  phase: Phase;
  nextPeriodStart: ISODate; // estimated
  daysUntilNextPeriod: number; // negative when late
  daysLate: number; // 0 when not late
  ovulation: ISODate; // estimated
  fertileStart: ISODate;
  fertileEnd: ISODate;
}

export const MIN_CYCLE = 15;
export const MAX_CYCLE = 60;
const MAX_HISTORY = 6;
const LUTEAL_DAYS = 14;
const FERTILE_BEFORE = 5;
const FERTILE_AFTER = 1;
const PERIOD_GAP_TOLERANCE = 1; // one unlogged day inside a period is OK

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
    : sorted[mid];
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

/** Group logged flow days into periods. Input order does not matter. */
export function detectPeriods(logs: FlowLog[]): Period[] {
  const days = Array.from(
    new Set(
      logs.filter((l) => l.flow && PERIOD_FLOWS.includes(l.flow)).map((l) => l.date),
    ),
  ).sort(compareISO);

  const periods: Period[] = [];
  for (const day of days) {
    const last = periods[periods.length - 1];
    if (last && diffDays(last.end, day) <= PERIOD_GAP_TOLERANCE + 1) {
      last.end = day;
      last.length = diffDays(last.start, day) + 1;
    } else {
      periods.push({ start: day, end: day, length: 1, estimated: false });
    }
  }
  return periods;
}

/** Estimated ovulation day for a cycle that starts on `start` and lasts `length` days. */
export function estimateOvulation(start: ISODate, cycleLength: number, periodLength: number): ISODate {
  const ovulationCycleDay = clamp(cycleLength - LUTEAL_DAYS, periodLength + 1, cycleLength - 1);
  return addDays(start, ovulationCycleDay - 1); // cycle day N is start + (N - 1)
}

function fertileFor(ovulation: ISODate) {
  return {
    start: addDays(ovulation, -FERTILE_BEFORE),
    end: addDays(ovulation, FERTILE_AFTER),
    ovulation,
  };
}

export function phaseForCycleDay(
  cycleDay: number,
  periodLength: number,
  ovulationCycleDay: number,
): Phase {
  if (cycleDay <= periodLength) return 'menstrual';
  if (cycleDay >= ovulationCycleDay - 2 && cycleDay <= ovulationCycleDay + 1) return 'ovulation';
  if (cycleDay < ovulationCycleDay) return 'follicular';
  return 'luteal';
}

/**
 * How long this period counts as lasting, for working out today's phase.
 * While she logged bleeding yesterday or today (she may not have logged today
 * yet), assume it runs at least her typical length; once she has stopped
 * logging it, use what she logged.
 */
export function effectivePeriodLength(last: Period, today: ISODate, typicalPeriodLength: number): number {
  const recent = diffDays(last.end, today) <= 1;
  return Math.max(1, recent ? Math.max(last.length, typicalPeriodLength) : last.length);
}

export function summarizeCycle(
  logs: FlowLog[],
  settings: CycleSettings,
  today: ISODate,
  predictCount = 3,
): CycleSummary {
  const defaultCycle = clamp(Math.round(settings.defaultCycleLength), 21, 45);
  const defaultPeriod = clamp(Math.round(settings.defaultPeriodLength), 2, 10);

  // Ignore anything logged in the future; it can't be a real period yet.
  const pastLogs = logs.filter((l) => compareISO(l.date, today) <= 0);
  let periods = detectPeriods(pastLogs);

  if (periods.length === 0 && settings.lastPeriodStartHint && compareISO(settings.lastPeriodStartHint, today) <= 0) {
    const start = settings.lastPeriodStartHint;
    periods = [{ start, end: addDays(start, defaultPeriod - 1), length: defaultPeriod, estimated: true }];
  }

  const allLengths: number[] = [];
  for (let i = 1; i < periods.length; i++) {
    allLengths.push(diffDays(periods[i - 1].start, periods[i].start));
  }
  const cycleLengths = allLengths
    .filter((n) => n >= MIN_CYCLE && n <= MAX_CYCLE)
    .slice(-MAX_HISTORY);

  const typicalCycleLength = cycleLengths.length ? median(cycleLengths) : defaultCycle;

  const loggedPeriodLengths = periods
    .filter((p) => !p.estimated)
    .map((p) => p.length)
    .filter((n) => n >= 1 && n <= 14)
    .slice(-MAX_HISTORY);
  // A period that is still in progress shouldn't drag the typical length down.
  const completed = loggedPeriodLengths.length > 1 ? loggedPeriodLengths.slice(0, -1) : loggedPeriodLengths;
  const typicalPeriodLength = completed.length ? clamp(median(completed), 1, 10) : defaultPeriod;

  const spread = cycleLengths.length >= 2 ? Math.max(...cycleLengths) - Math.min(...cycleLengths) : 0;
  const irregular = spread > 7;
  const outsideTypicalRange = cycleLengths.some((n) => n < 21 || n > 35);
  const confidence: Confidence =
    cycleLengths.length >= 4 && !irregular ? 'high' : cycleLengths.length >= 2 ? 'medium' : 'low';

  const fertileWindows: CycleSummary['fertileWindows'] = [];
  // Past cycles: ovulation counted back from the next ACTUAL period.
  for (let i = 1; i < periods.length; i++) {
    const len = diffDays(periods[i - 1].start, periods[i].start);
    if (len >= MIN_CYCLE && len <= MAX_CYCLE) {
      fertileWindows.push(fertileFor(estimateOvulation(periods[i - 1].start, len, periods[i - 1].length)));
    }
  }

  let current: CurrentCycle | null = null;
  const predictedPeriods: Period[] = [];
  const last = periods[periods.length - 1];

  if (last) {
    const cycleDay = diffDays(last.start, today) + 1;
    const expectedNext = addDays(last.start, typicalCycleLength);
    const daysUntil = diffDays(today, expectedNext);
    const daysLate = daysUntil < 0 ? -daysUntil : 0;
    // When late we say "expected any day now" rather than inventing a date in the past.
    const nextPeriodStart = daysLate > 0 ? today : expectedNext;

    const ovulation = estimateOvulation(last.start, typicalCycleLength, typicalPeriodLength);
    const ovulationCycleDay = diffDays(last.start, ovulation) + 1;
    const fertile = fertileFor(ovulation);
    fertileWindows.push(fertile);

    current = {
      start: last.start,
      cycleDay,
      phase: daysLate > 0 ? 'luteal' : phaseForCycleDay(cycleDay, effectivePeriodLength(last, today, typicalPeriodLength), ovulationCycleDay),
      nextPeriodStart,
      daysUntilNextPeriod: daysUntil,
      daysLate,
      ovulation,
      fertileStart: fertile.start,
      fertileEnd: fertile.end,
    };

    let start = nextPeriodStart;
    for (let k = 0; k < predictCount; k++) {
      predictedPeriods.push({
        start,
        end: addDays(start, typicalPeriodLength - 1),
        length: typicalPeriodLength,
        estimated: true,
      });
      fertileWindows.push(fertileFor(estimateOvulation(start, typicalCycleLength, typicalPeriodLength)));
      start = addDays(start, typicalCycleLength);
    }
  }

  return {
    periods,
    cycleLengths,
    typicalCycleLength,
    typicalPeriodLength,
    confidence,
    irregular,
    outsideTypicalRange,
    current,
    predictedPeriods,
    fertileWindows,
  };
}

export interface DayMarkers {
  period: boolean; // logged period day
  spotting: boolean;
  predictedPeriod: boolean;
  fertile: boolean;
  ovulation: boolean;
}

/** Build a lookup for calendar rendering. */
export function buildDayMarkers(summary: CycleSummary, logs: FlowLog[]): Map<ISODate, DayMarkers> {
  const map = new Map<ISODate, DayMarkers>();
  const get = (d: ISODate) => {
    let m = map.get(d);
    if (!m) {
      m = { period: false, spotting: false, predictedPeriod: false, fertile: false, ovulation: false };
      map.set(d, m);
    }
    return m;
  };
  const eachDay = (start: ISODate, end: ISODate, fn: (d: ISODate) => void) => {
    for (let n = toDayNumber(start); n <= toDayNumber(end); n++) fn(addDays(start, n - toDayNumber(start)));
  };

  for (const l of logs) {
    if (l.flow && PERIOD_FLOWS.includes(l.flow)) get(l.date).period = true;
    if (l.flow === 'spotting') get(l.date).spotting = true;
  }
  for (const p of summary.periods) {
    if (p.estimated) eachDay(p.start, p.end, (d) => (get(d).predictedPeriod = true));
  }
  // A period that has started but not finished: show the rest as predicted.
  const cur = summary.current;
  const last = summary.periods[summary.periods.length - 1];
  if (cur && last && !last.estimated && cur.daysLate === 0 && cur.cycleDay <= summary.typicalPeriodLength) {
    eachDay(cur.start, addDays(cur.start, summary.typicalPeriodLength - 1), (d) => {
      const m = get(d);
      if (!m.period) m.predictedPeriod = true;
    });
  }
  for (const p of summary.predictedPeriods) {
    eachDay(p.start, p.end, (d) => {
      const m = get(d);
      if (!m.period) m.predictedPeriod = true;
    });
  }
  for (const w of summary.fertileWindows) {
    eachDay(w.start, w.end, (d) => {
      const m = get(d);
      if (!m.period) m.fertile = true;
    });
    const o = get(w.ovulation);
    if (!o.period) o.ovulation = true;
  }
  return map;
}
