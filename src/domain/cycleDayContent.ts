/**
 * Which page of the daily cycle library she sees today.
 *
 * The library (src/content/cycleDays) has 36 hand-written days. They are
 * not "day 1 to day 36 of a 28-day textbook cycle". Each one is written for
 * a point in the cycle that every woman passes through, and her actual day is
 * matched to it from HER data:
 *
 *   M1–M6    her period, by day of bleeding (M6 = a longer period)
 *   F1–F11   between her period and her fertile window, spread over however
 *            many days that takes in her cycle
 *   O1–O4    two days before her estimated ovulation, the day before, the
 *            day itself, and the day after
 *   L1–L13   counted back from her next expected period, because the time
 *            after ovulation is the steadier part of a cycle
 *   X1–X2    her period is later than expected
 *
 * Ovulation is estimated by the cycle engine from her own logged cycles (14
 * days before her next expected period), never assumed to be day 14. Short,
 * long and irregular cycles all map onto the right kind of day; very short
 * cycles skip some days, very long ones may spend two days on one.
 *
 * Pure: the same inputs always give the same page, so the content is
 * consistent all day and never changes on refresh.
 */
import type { CurrentCycle, Phase } from './cycle';
import { diffDays } from './dates';

export const SLOT_COUNTS = { M: 6, F: 11, O: 4, L: 13, X: 2 } as const;
export type SlotGroup = keyof typeof SLOT_COUNTS;
export type SlotId = `${SlotGroup}${number}`;

export interface SlotPick {
  slot: SlotId;
  /** the phase this library day is written for */
  phase: Phase;
  /** a short human label for where she is, e.g. "Day 3 of your period" */
  where: string;
}

/** Every slot in library order (M1…X2), for tests and content review. */
export const ALL_SLOTS: SlotId[] = (Object.keys(SLOT_COUNTS) as SlotGroup[]).flatMap((g) =>
  Array.from({ length: SLOT_COUNTS[g] }, (_, i) => `${g}${i + 1}` as SlotId),
);

const PHASE_OF: Record<SlotGroup, Phase> = { M: 'menstrual', F: 'follicular', O: 'ovulation', L: 'luteal', X: 'luteal' };

export function phaseOfSlot(slot: SlotId): Phase {
  return PHASE_OF[slot[0] as SlotGroup];
}

/**
 * Spread `span` days over `count` library days, evenly, so the first days
 * after her period and the last days before her fertile window always get
 * the right kind of content. Alternate cycles use a slightly different
 * spread, so a short cycle doesn't skip the same pages every month.
 */
export function spreadIndex(k: number, span: number, count: number, alternate: boolean): number {
  if (span <= 1) return alternate ? count - 1 : 0;
  const base = Math.min(count - 1, Math.round(((k - 1) * (count - 1)) / (span - 1)));
  if (span >= count || !alternate || k === 1 || k === span) return base;
  // On alternate cycles, the middle days move one page along (never past the next day's page).
  const next = Math.round((k * (count - 1)) / (span - 1));
  return base + 1 < next ? base + 1 : base;
}

/**
 * Today's library day for her current cycle.
 * `periodLength` is the length of the period that started this cycle (or her
 * typical one while she's still bleeding); `cycleIndex` is how many cycles
 * she has logged, used only to vary short cycles from month to month.
 */
export function slotForCycle(current: CurrentCycle, periodLength: number, cycleIndex = 0): SlotPick {
  const d = current.cycleDay;

  if (current.daysLate > 0) {
    return current.daysLate <= 3
      ? { slot: 'X1', phase: 'luteal', where: current.daysLate === 1 ? 'Your period is a day later than expected' : `Your period is ${current.daysLate} days later than expected` }
      : { slot: 'X2', phase: 'luteal', where: `Your period is ${current.daysLate} days later than expected` };
  }

  if (current.phase === 'menstrual') {
    return { slot: `M${Math.min(d, SLOT_COUNTS.M)}` as SlotId, phase: 'menstrual', where: `Day ${d} of your period` };
  }

  const ovulationDay = diffDays(current.start, current.ovulation) + 1;

  if (current.phase === 'ovulation') {
    const offset = d - ovulationDay; // -2, -1, 0, +1
    const i = Math.max(1, Math.min(SLOT_COUNTS.O, offset + 3));
    const where = offset < 0
      ? `About ${-offset} day${offset === -1 ? '' : 's'} before you’re likely to ovulate`
      : offset === 0 ? 'Around your likely ovulation day' : 'Just after your likely ovulation';
    return { slot: `O${i}` as SlotId, phase: 'ovulation', where };
  }

  if (current.phase === 'follicular') {
    const first = periodLength + 1;
    const last = ovulationDay - 3; // the ovulation days begin two days before
    const span = Math.max(1, last - first + 1);
    const k = Math.max(1, Math.min(span, d - first + 1));
    const i = spreadIndex(k, span, SLOT_COUNTS.F, cycleIndex % 2 === 1) + 1;
    return { slot: `F${i}` as SlotId, phase: 'follicular', where: 'Between your period and your fertile window' };
  }

  // Luteal: counted back from her next expected period.
  const until = Math.max(1, current.daysUntilNextPeriod);
  const i = Math.max(1, Math.min(SLOT_COUNTS.L, SLOT_COUNTS.L + 1 - until));
  return {
    slot: `L${i}` as SlotId,
    phase: 'luteal',
    where: until === 1 ? 'Your period may start tomorrow' : `About ${until} days before your next period`,
  };
}
