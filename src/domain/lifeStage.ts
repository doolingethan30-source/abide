import type { ISODate } from './dates';
import { pregnancyProgress } from './pregnancy';
import { postpartumDay } from './postpartum';

export type LifeStage = 'cycle' | 'pregnancy' | 'postpartum' | 'menopause';

export const LIFE_STAGE_OPTIONS: { id: LifeStage; label: string; detail: string }[] = [
  { id: 'cycle', label: 'Tracking my cycle', detail: 'Periods, predictions and cycle-phase guidance' },
  { id: 'pregnancy', label: 'I’m pregnant', detail: 'Week-by-week guidance for you and your baby' },
  { id: 'postpartum', label: 'I’ve had my baby', detail: 'Recovery and a daily check-up for your first year' },
  { id: 'menopause', label: 'Perimenopause or menopause', detail: 'Understand the change and care for your heart' },
];

export interface LifeStageInfo {
  stage: LifeStage;
  dueDate: ISODate | null;
  birthDate: ISODate | null;
}

/** Map the stored tracking mode to a life stage (older modes count as cycle). */
export function lifeStageFrom(mode: string | null | undefined, dueDate: ISODate | null, birthDate: ISODate | null): LifeStageInfo {
  if (mode === 'pregnancy' && dueDate) return { stage: 'pregnancy', dueDate, birthDate: null };
  if (mode === 'postpartum' && birthDate) return { stage: 'postpartum', dueDate: null, birthDate };
  if (mode === 'menopause') return { stage: 'menopause', dueDate: null, birthDate: null };
  return { stage: 'cycle', dueDate: null, birthDate: null };
}

export function lifeStageLabel(stage: LifeStage): string {
  return LIFE_STAGE_OPTIONS.find((o) => o.id === stage)?.label ?? 'Tracking my cycle';
}

/** Cycle predictions (next period, fertile window) only make sense in some stages. */
export function showsCyclePredictions(info: LifeStageInfo): boolean {
  return info.stage === 'cycle' || info.stage === 'menopause';
}

/** Gentle prompts to move on to the next stage. */
export function stageNudge(info: LifeStageInfo, today: ISODate): string | null {
  if (info.stage === 'pregnancy' && info.dueDate) {
    const p = pregnancyProgress(info.dueDate, today);
    if (p.daysToGo <= -14) return 'Has your baby arrived? You can switch to after-birth support in Me → Life stage.';
  }
  if (info.stage === 'postpartum' && info.birthDate && postpartumDay(info.birthDate, today) > 365) {
    return 'Your baby is a year old! When you’re ready, switch back to cycle tracking in Me → Life stage.';
  }
  return null;
}
