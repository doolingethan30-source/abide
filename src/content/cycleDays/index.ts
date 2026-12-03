import type { SlotId } from '@/domain/cycleDayContent';
import { FOLLICULAR_DAYS } from './follicular';
import { LUTEAL_DAYS } from './luteal';
import { MENSTRUAL_DAYS } from './menstrual';
import { OVULATION_DAYS } from './ovulation';
import type { CycleDay } from './types';

export type { CycleDay, Insight, Level } from './types';

/** The whole daily library, in cycle order. Bump the version when content changes. */
export const CYCLE_DAYS: CycleDay[] = [...MENSTRUAL_DAYS, ...FOLLICULAR_DAYS, ...OVULATION_DAYS, ...LUTEAL_DAYS];
export const CYCLE_LIBRARY_VERSION = '2026-11-03';

const BY_SLOT = new Map(CYCLE_DAYS.map((d) => [d.slot, d]));

export function cycleDayFor(slot: SlotId): CycleDay {
  const day = BY_SLOT.get(slot);
  if (!day) throw new Error(`No cycle-day content for ${slot}`);
  return day;
}

export const LEVEL_LABEL: Record<CycleDay['hormones']['oestrogen'], string> = {
  low: 'Low',
  rising: 'Rising',
  high: 'High',
  peak: 'At its peak',
  falling: 'Falling',
};

/** Shown with every day's content. */
export const DAILY_CONTENT_NOTE =
  'General education for a natural cycle, matched to your own logged dates. Bodies differ, and Abide’s dates are estimates. If you use hormonal contraception, your hormones follow a different pattern. This isn’t medical advice; if something worries you, see a doctor.';
