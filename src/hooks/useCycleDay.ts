import { useMemo } from 'react';
import { cycleDayFor, CycleDay } from '@/content/cycleDays';
import { CycleSummary, effectivePeriodLength } from '@/domain/cycle';
import { SlotPick, slotForCycle } from '@/domain/cycleDayContent';
import type { ISODate } from '@/domain/dates';
import { useCycle } from './useCycle';

/** Today's page of the cycle library for her, from her own cycle data (null until she has logged a period). */
export function pickForSummary(summary: CycleSummary, today: ISODate): SlotPick | null {
  const current = summary.current;
  const last = summary.periods[summary.periods.length - 1];
  if (!current || !last) return null;
  return slotForCycle(current, effectivePeriodLength(last, today, summary.typicalPeriodLength), summary.periods.length);
}

export function useCycleDay(): { pick: SlotPick; day: CycleDay; cycleDay: number } | null {
  const { summary, today, life } = useCycle();
  return useMemo(() => {
    if (life.stage !== 'cycle') return null;
    const pick = pickForSummary(summary, today);
    if (!pick || !summary.current) return null;
    return { pick, day: cycleDayFor(pick.slot), cycleDay: summary.current.cycleDay };
  }, [summary, today, life.stage]);
}
