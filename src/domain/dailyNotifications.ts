/**
 * Daily messages: one encouraging word or smile a day from Abide's library of
 * 182, chosen for where she is in her cycle and rotated so nothing repeats
 * until every message for that phase has been used.
 *
 * Pure functions only; the phone keeps a short history of what was sent
 * (src/lib/reminders.ts) so the rotation carries on between launches.
 */
import { compareISO, diffDays, ISODate } from './dates';
import { CycleSummary, estimateOvulation, phaseForCycleDay } from './cycle';

export type DailyPhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal_early' | 'luteal_late';
/** Which set a day draws from: a cycle phase, or "any" when the phase isn't known or she isn't tracking a cycle. */
export type DailyPool = DailyPhase | 'any';

export interface DailyNotification {
  id: string;
  phase: DailyPhase;
  kind: 'encouragement' | 'smile';
  title: string;
  body: string;
  /** Bible reference the message draws on, e.g. "Psalm 136:1" */
  ref?: string;
}

/** The last days before her next period ("pre-period", days 24–28 of a 28-day cycle). */
export const LATE_LUTEAL_DAYS = 5;

/**
 * Wording that mentions her cycle or body. Lock screens are public, so
 * discreet mode (on by default) skips these, and so does "any" (used when
 * she isn't tracking a cycle, e.g. while pregnant).
 */
export const CYCLE_WORDS = /\b(period|ovulat|fertile|cramp|bleed|pms|cycle|uterus|pregnan|intima|baby|mama|mum|birth|menopaus|flush|week \d|day 1\b)/i;

export const mentionsCycle = (m: Pick<DailyNotification, 'title' | 'body'>) => CYCLE_WORDS.test(`${m.title} ${m.body}`);

/** Her phase on a date from Abide's own predictions, split into early and late luteal like the library. */
export function dailyPoolOnDate(summary: CycleSummary | null, date: ISODate): DailyPool {
  if (!summary) return 'any';
  const starts = [...summary.periods.map((p) => p.start), ...summary.predictedPeriods.map((p) => p.start)].sort(compareISO);
  const start = [...starts].reverse().find((s) => compareISO(s, date) <= 0);
  if (!start) return 'any';
  const cycleDay = diffDays(start, date) + 1;
  if (cycleDay > summary.typicalCycleLength + 7) return 'any';
  const ovulationDay = diffDays(start, estimateOvulation(start, summary.typicalCycleLength, summary.typicalPeriodLength)) + 1;
  const phase = phaseForCycleDay(cycleDay, summary.typicalPeriodLength, ovulationDay);
  if (phase !== 'luteal') return phase;
  const next = starts.find((s) => compareISO(s, date) > 0);
  const untilNext = next ? diffDays(date, next) : summary.typicalCycleLength - cycleDay + 1;
  return untilNext <= LATE_LUTEAL_DAYS ? 'luteal_late' : 'luteal_early';
}

export interface DailyOptions {
  /** per-person number, so two women don't get the same order */
  seed: number;
  /** never show anything that mentions her cycle or body */
  discreet: boolean;
  /** include the jokes and playful lines */
  playful: boolean;
}

/** What's allowed today from a pool, in this person's own order. */
export function eligible(library: DailyNotification[], pool: DailyPool, o: DailyOptions): DailyNotification[] {
  const list = library.filter(
    (m) => (pool === 'any' ? !mentionsCycle(m) : m.phase === pool) && (o.playful || m.kind === 'encouragement') && !(o.discreet && mentionsCycle(m)),
  );
  return shuffle(list, hash(`${o.seed}:${pool}`));
}

/** History is stored as date → "pool|id". */
export type DailyHistory = Record<ISODate, string>;
const key = (pool: DailyPool, id: string) => `${pool}|${id}`;

/**
 * Choose a message for each upcoming day. History entries before `firstDate`
 * count as already sent; within each pool nothing repeats until every
 * eligible message has been used, then the rotation starts again.
 */
export function planDaily(
  days: { date: ISODate; pool: DailyPool }[],
  history: DailyHistory,
  library: DailyNotification[],
  o: DailyOptions,
): { date: ISODate; message: DailyNotification; key: string }[] {
  if (days.length === 0) return [];
  const firstDate = days[0].date;
  const lists = new Map<DailyPool, DailyNotification[]>();
  const listFor = (pool: DailyPool) => {
    if (!lists.has(pool)) lists.set(pool, eligible(library, pool, o));
    return lists.get(pool)!;
  };
  const used = new Map<DailyPool, Set<string>>();
  const mark = (pool: DailyPool, id: string) => {
    const ids = listFor(pool).map((m) => m.id);
    if (!ids.includes(id)) return;
    const set = used.get(pool) ?? new Set<string>();
    set.add(id);
    // Every message in this pool has been used: start the rotation again.
    used.set(pool, set.size >= ids.length ? new Set<string>() : set);
  };

  for (const date of Object.keys(history).sort(compareISO)) {
    if (compareISO(date, firstDate) >= 0) continue;
    const [pool, id] = history[date].split('|') as [DailyPool, string];
    if (pool && id) mark(pool, id);
  }

  const out: { date: ISODate; message: DailyNotification; key: string }[] = [];
  for (const { date, pool } of days) {
    let list = listFor(pool);
    let p = pool;
    if (list.length === 0) {
      p = 'any';
      list = listFor('any');
    }
    if (list.length === 0) continue;
    const done = used.get(p) ?? new Set<string>();
    const message = list.find((m) => !done.has(m.id)) ?? list[0];
    mark(p, message.id);
    out.push({ date, message, key: key(p, message.id) });
  }
  return out;
}

/** Notification text: the message, with its Bible reference after it. */
export function notificationText(m: DailyNotification): { title: string; body: string } {
  return { title: m.title, body: m.ref ? `${m.body} ${m.ref}` : m.body };
}

/** Keep the history small: what's needed to carry the rotation on (about a year). */
export function pruneHistory(history: DailyHistory, today: ISODate, keepDays = 400): DailyHistory {
  const out: DailyHistory = {};
  for (const [date, v] of Object.entries(history)) if (diffDays(date, today) <= keepDays) out[date] = v;
  return out;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Same seed, same order (mulberry32 + Fisher–Yates). */
function shuffle<T>(list: T[], seed: number): T[] {
  const a = [...list];
  let t = seed || 1;
  const rand = () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
