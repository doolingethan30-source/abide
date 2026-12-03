import type { SlotId } from '@/domain/cycleDayContent';
import type { PassageId } from '@/domain/scripture/references';

export type Level = 'low' | 'rising' | 'high' | 'peak' | 'falling';

export interface Insight {
  text: string;
  why: string;
}

/**
 * One day of the cycle library. Written by hand for a point in the cycle,
 * not generated. Rules (checked by tests):
 *  - symptoms are "may", never "will"; at least one says it varies or may not
 *    be the cycle at all;
 *  - every day has its own verse, never repeated in the library;
 *  - medical facts are general education, not diagnosis; `watch` says when to
 *    see a doctor where it matters most.
 */
export interface CycleDay {
  slot: SlotId;
  title: string;
  hormones: { oestrogen: Level; progesterone: Level; note: string };
  /** A. what's happening in your body */
  body: string;
  /** B. what she may notice, and why */
  symptoms: Insight[];
  /** C. encouragement for today */
  encouragement: string;
  /** D. the day's Scripture and a short reflection on it */
  verse: { passageId: PassageId; reflection: string };
  /** E. practical suggestions, with why they may help now */
  practices: Insight[];
  /** when to see a doctor, on the days it matters most */
  watch?: string;
}
