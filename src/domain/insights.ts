/**
 * Personal pattern observations. These describe what SHE logged — they are
 * never medical conclusions, and spiritual patterns are framed so that
 * hormones are never said to determine closeness to God.
 */
import { compareISO, diffDays, ISODate } from './dates';
import type { Period } from './cycle';
import type { DayLog } from './logOptions';
import { ALL_MOOD_OPTIONS, labelFor } from './logOptions';

export interface CycleDayLog extends DayLog {
  cycleDay: number;
}

/** Attach a cycle day to each log using the detected period starts. */
export function withCycleDays(logs: DayLog[], periods: Period[]): CycleDayLog[] {
  const starts = periods.map((p) => p.start).sort(compareISO);
  const out: CycleDayLog[] = [];
  for (const log of logs) {
    let start: ISODate | undefined;
    for (const s of starts) {
      if (compareISO(s, log.date) <= 0) start = s;
      else break;
    }
    if (!start) continue;
    const cycleDay = diffDays(start, log.date) + 1;
    if (cycleDay <= 60) out.push({ ...log, cycleDay });
  }
  return out;
}

/** Contiguous range of the top cycle days, e.g. "days 1–3". */
function describeDays(days: number[]): string {
  if (days.length === 0) return '';
  const sorted = [...new Set(days)].sort((a, b) => a - b);
  const lo = sorted[0];
  const hi = sorted[sorted.length - 1];
  return lo === hi ? `day ${lo}` : `days ${lo}–${hi}`;
}

/** Cycle days where `count / logsThatDay` is highest (needs at least `minLogs`). */
function peakDays(entries: CycleDayLog[], hit: (l: CycleDayLog) => boolean, minLogs = 2): number[] {
  const totals = new Map<number, { n: number; hits: number }>();
  for (const e of entries) {
    const t = totals.get(e.cycleDay) ?? { n: 0, hits: 0 };
    t.n += 1;
    if (hit(e)) t.hits += 1;
    totals.set(e.cycleDay, t);
  }
  const rates = [...totals.entries()]
    .filter(([, t]) => t.n >= minLogs && t.hits > 0)
    .map(([day, t]) => ({ day, rate: t.hits / t.n }));
  if (rates.length === 0) return [];
  const best = Math.max(...rates.map((r) => r.rate));
  // Keep days close to the best rate, then the densest window around them.
  const top = rates.filter((r) => r.rate >= best * 0.75).map((r) => r.day).sort((a, b) => a - b);
  return top.slice(0, 5);
}

export interface Insight {
  id: string;
  title: string;
  body: string;
  /** values per cycle day, for a small bar strip (0..1), index 0 = day 1 */
  strip?: number[];
}

const PAIN = ['cramps', 'pelvic_pain', 'backache', 'headache'];

function strip(entries: CycleDayLog[], value: (l: CycleDayLog) => number | null, length: number): number[] {
  const sums = new Array(length).fill(0);
  const counts = new Array(length).fill(0);
  for (const e of entries) {
    const v = value(e);
    if (v === null || e.cycleDay > length) continue;
    sums[e.cycleDay - 1] += v;
    counts[e.cycleDay - 1] += 1;
  }
  return sums.map((s, i) => (counts[i] ? s / counts[i] : 0));
}

export const MIN_CYCLES_FOR_PATTERNS = 2;

export function buildInsights(logs: DayLog[], periods: Period[], typicalCycleLength: number): Insight[] {
  const completedCycles = Math.max(0, periods.length - 1);
  if (completedCycles < MIN_CYCLES_FOR_PATTERNS) return [];

  const entries = withCycleDays(logs, periods);
  const insights: Insight[] = [];
  const length = Math.min(Math.max(typicalCycleLength, 21), 45);

  const painDays = peakDays(entries, (l) => l.symptoms.some((s) => PAIN.includes(s)));
  if (painDays.length) {
    insights.push({
      id: 'pain',
      title: 'Pain by cycle day',
      body: `Your logged pain tends to peak around ${describeDays(painDays)}. Planning gentler days then may help.`,
      strip: strip(entries, (l) => (l.symptoms.some((s) => PAIN.includes(s)) ? 1 : 0), length),
    });
  }

  const soulScored = entries.filter((e) => e.soul.closeness != null);
  if (soulScored.length >= 6) {
    const closeDays = peakDays(soulScored, (l) => (l.soul.closeness ?? 0) >= 4);
    const farDays = peakDays(soulScored, (l) => (l.soul.closeness ?? 5) <= 2);
    const parts: string[] = [];
    if (closeDays.length) parts.push(`you often felt closest to God around ${describeDays(closeDays)}`);
    if (farDays.length) parts.push(`further away around ${describeDays(farDays)}`);
    if (parts.length) {
      insights.push({
        id: 'soul',
        title: 'Your soul this cycle',
        body: `In what you’ve logged, ${parts.join(' and ')}. Hormones can colour how faith feels, but they don’t change His nearness.`,
        strip: strip(soulScored, (l) => (l.soul.closeness != null ? (l.soul.closeness - 1) / 4 : null), length),
      });
    }
  }

  const moodCounts = new Map<string, number>();
  for (const e of entries) for (const m of e.moods) moodCounts.set(m, (moodCounts.get(m) ?? 0) + 1);
  const topMood = [...moodCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topMood && topMood[1] >= 3) {
    const days = peakDays(entries, (l) => l.moods.includes(topMood[0]));
    insights.push({
      id: 'mood',
      title: 'Top mood',
      body: `“${labelFor(ALL_MOOD_OPTIONS, topMood[0])}” is the mood you’ve logged most${days.length ? `, often around ${describeDays(days)}` : ''}.`,
    });
  }

  const energyDays = peakDays(entries, (l) => l.moods.includes('energetic'));
  if (energyDays.length) {
    insights.push({
      id: 'energy',
      title: 'Energy highs',
      body: `You often log feeling energetic around ${describeDays(energyDays)}.`,
      strip: strip(entries, (l) => (l.moods.includes('energetic') ? 1 : 0), length),
    });
  }

  return insights;
}

export const INSIGHTS_NOTE =
  'These are observations from your own logs, not medical conclusions. Talk to a doctor about anything that worries you.';

/* -------- Prayer: God's faithfulness -------- */

export interface PrayerLike {
  id: string;
  title: string;
  createdOn: ISODate;
  answeredOn: ISODate | null;
}

export function answeredSince(prayers: PrayerLike[], since: ISODate): number {
  return prayers.filter((p) => p.answeredOn && compareISO(p.answeredOn, since) >= 0).length;
}

export function faithfulnessTimeline(prayers: PrayerLike[]): { month: string; items: PrayerLike[] }[] {
  const answered = prayers
    .filter((p): p is PrayerLike & { answeredOn: ISODate } => !!p.answeredOn)
    .sort((a, b) => compareISO(b.answeredOn, a.answeredOn));
  const groups = new Map<string, PrayerLike[]>();
  for (const p of answered) {
    const key = p.answeredOn.slice(0, 7);
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  return [...groups.entries()].map(([month, items]) => ({ month, items }));
}
