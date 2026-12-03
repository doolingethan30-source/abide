/**
 * Personal patterns for one symptom, from her own logs, plus gentle flags
 * when a symptom is persistent or unusual for her. Observations only —
 * never a diagnosis.
 */
import { addDays, compareISO, ISODate } from './dates';
import { PERIOD_FLOWS, Period } from './cycle';
import type { DayLog } from './logOptions';
import { withCycleDays } from './insights';

const ALIASES: Record<string, string[]> = { sad: ['sad', 'tearful'], self_critical: ['self_critical', 'insecure'] };

function logged(log: Pick<DayLog, 'symptoms' | 'moods'>, guideId: string): boolean {
  const ids = ALIASES[guideId] ?? [guideId];
  return ids.some((id) => log.symptoms.includes(id) || log.moods.includes(id));
}

function range(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  const lo = sorted[0];
  const hi = sorted[sorted.length - 1];
  return lo === hi ? `day ${lo}` : `days ${lo}–${hi}`;
}

export interface SymptomPattern {
  cyclesWith: number;
  cyclesTotal: number;
  typicalDays: number[];
  text: string;
}

/** e.g. "You’ve logged cramps in 3 of your last 4 cycles, usually around days 1–3." */
export function symptomPattern(logs: DayLog[], periods: Period[], guideId: string, label: string): SymptomPattern | null {
  const real = periods.filter((p) => !p.estimated);
  if (real.length < 3) return null; // need at least two completed cycles
  const starts = real.slice(-5).map((p) => p.start);
  const recent = logs.filter((l) => compareISO(l.date, starts[0]) >= 0);
  const entries = withCycleDays(recent, real);
  const completed = starts.slice(0, -1);
  const cyclesWith = completed.filter((start, i) => {
    const end = starts[i + 1];
    return entries.some((e) => compareISO(e.date, start) >= 0 && compareISO(e.date, end) < 0 && logged(e, guideId));
  }).length;
  if (cyclesWith === 0) return null;

  const counts = new Map<number, number>();
  for (const e of entries) if (logged(e, guideId)) counts.set(e.cycleDay, (counts.get(e.cycleDay) ?? 0) + 1);
  const max = Math.max(...counts.values());
  const typicalDays = [...counts.entries()].filter(([, n]) => n >= Math.max(2, max * 0.6)).map(([d]) => d);

  const of = `${cyclesWith} of your last ${completed.length} cycle${completed.length === 1 ? '' : 's'}`;
  const when = typicalDays.length ? `, usually around ${range(typicalDays)}` : '';
  return {
    cyclesWith,
    cyclesTotal: completed.length,
    typicalDays,
    text: `You’ve logged ${label.toLowerCase()} in ${of}${when}.`,
  };
}

/** Days in a row (ending today) with this symptom logged. */
export function daysInARow(logs: Pick<DayLog, 'date' | 'symptoms' | 'moods'>[], today: ISODate, guideId: string): number {
  const byDate = new Map(logs.map((l) => [l.date, l]));
  let n = 0;
  for (let d = today; ; d = addDays(d, -1)) {
    const l = byDate.get(d);
    if (!l || !logged(l, guideId)) return n;
    n += 1;
  }
}

const PAIN_IDS = ['cramps', 'pelvic_pain', 'backache'];

/**
 * Gentle prompts to see a doctor, based on persistence or pain outside
 * periods. Returns plain sentences (empty when nothing stands out).
 */
export function concernNotes(logs: DayLog[], today: ISODate, guideId: string, label: string): string[] {
  const notes: string[] = [];
  const streak = daysInARow(logs, today, guideId);
  if (streak >= 7) {
    notes.push(`You’ve logged ${label.toLowerCase()} for ${streak} days in a row. When a symptom lasts this long, it’s a good idea to check in with a doctor or nurse.`);
  }
  if (PAIN_IDS.includes(guideId)) {
    const since = addDays(today, -60);
    const offPeriod = logs.filter(
      (l) => compareISO(l.date, since) >= 0 && logged(l, guideId) && !(l.flow && PERIOD_FLOWS.includes(l.flow)),
    ).length;
    if (offPeriod >= 4) {
      notes.push(`You’ve logged ${label.toLowerCase()} on ${offPeriod} days without a period in the last two months. Pain that happens outside your period is worth mentioning to a doctor.`);
    }
  }
  return notes;
}
