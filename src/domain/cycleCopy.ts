import type { Confidence, Phase } from './cycle';

export const PHASE_LABEL: Record<Phase, string> = {
  menstrual: 'Period',
  follicular: 'Follicular',
  ovulation: 'Ovulation window',
  luteal: 'Luteal',
};

/**
 * Short, general descriptions of what commonly happens in each phase.
 * Worded as "often / many women" because every body is different.
 */
export const PHASE_BODY_NOTE: Record<Phase, string> = {
  menstrual:
    'Your uterus is shedding its lining. Oestrogen and progesterone are at their lowest, so tiredness and cramps are common. Rest is not a reward you have to earn.',
  follicular:
    'Oestrogen is rising as your body prepares an egg. Many women notice energy, focus and mood lifting during these days.',
  ovulation:
    'Your body is likely releasing an egg around now. Oestrogen peaks, and some women notice more energy, clearer skin or mild one-sided twinges.',
  luteal:
    'Progesterone rises after ovulation. In the days before your period you may feel more tired, bloated or sensitive. Being gentle with yourself is wise, not weak.',
};

export const PHASE_COLOUR_KEY: Record<Phase, 'blush' | 'sage' | 'sageDeep' | 'lavender'> = {
  menstrual: 'blush',
  follicular: 'sage',
  ovulation: 'sageDeep',
  luteal: 'lavender',
};

export const PREDICTION_DISCLAIMER =
  'Predictions are estimates based on what you have logged. They cannot confirm ovulation, fertility or infertility, and they are not a form of contraception.';

export const MEDICAL_DISCLAIMER =
  "This app doesn't diagnose. If symptoms are severe or getting worse, please see a doctor.";

export function confidenceNote(confidence: Confidence, irregular: boolean): string {
  if (irregular) {
    return 'Your recent cycles have varied quite a bit, so these dates are a rough guide. That can be normal, but if it is new for you, it is worth mentioning to your doctor.';
  }
  switch (confidence) {
    case 'low':
      return 'Abide is still learning your rhythm. Predictions get better after you log two or three periods.';
    case 'medium':
      return 'Predictions are based on a few cycles so far and will keep improving.';
    case 'high':
      return 'Predictions are based on your recent cycles, but bodies change, so treat them as a guide.';
  }
}

export function nextPeriodLine(daysUntil: number, daysLate: number): string {
  if (daysLate > 0) {
    return daysLate === 1
      ? 'Your period was expected yesterday.'
      : `Your period was expected ${daysLate} days ago.`;
  }
  if (daysUntil === 0) return 'Your period may start today.';
  if (daysUntil === 1) return 'Your period may start tomorrow.';
  return `Next period in about ${daysUntil} days.`;
}
