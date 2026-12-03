/**
 * Explains a logged symptom for her cycle day: whether it's common, varies,
 * or isn't especially typical at this point (so other causes may be more
 * likely), and what is happening in her body right now.
 */
import { cycleDayFor } from '@/content/cycleDays';
import { Fit, FIT_LABEL, SYMPTOM_TIMING, WINDOW_LABEL, windowForSlot } from '@/content/symptomTiming';
import type { SlotPick } from './cycleDayContent';

export interface SymptomContext {
  fit: Fit | 'unusual';
  fitLabel: string;
  /** e.g. "Day 2 of your period" */
  where: string;
  /** why it may happen now, or a plain note that it isn't typical now */
  text: string;
  /** today's hormone snapshot from the daily library */
  hormones: string;
}

export function symptomContext(symptomId: string, label: string, pick: SlotPick, otherCauses?: string): SymptomContext | null {
  const timing = SYMPTOM_TIMING[symptomId];
  if (!timing) return null;
  const window = windowForSlot(pick.slot);
  const day = cycleDayFor(pick.slot);
  const hit = timing[window];
  if (hit) {
    return { fit: hit.fit, fitLabel: FIT_LABEL[hit.fit], where: pick.where, text: hit.text, hormones: day.hormones.note };
  }
  const others = otherCauses ? ` ${otherCauses}` : '';
  return {
    fit: 'unusual',
    fitLabel: FIT_LABEL.unusual,
    where: pick.where,
    text: `${label} isn’t especially linked to ${WINDOW_LABEL[window]}, so it may have nothing to do with your cycle.${others}`,
    hormones: day.hormones.note,
  };
}
