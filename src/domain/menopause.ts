/**
 * Menopause: when to expect it, signs of the transition in her own logs, what
 * the hormone shift does, and encouragement for this season.
 *
 * Facts used (checked October 2026):
 *  - Menopause usually happens between 45 and 55; the average age in the UK is
 *    51 (NHS). About 1 in 100 women reach it before 40 (premature menopause /
 *    premature ovarian insufficiency); before 45 is called early menopause.
 *  - Perimenopause symptoms often begin months or years before periods stop.
 *  - Menopause is confirmed after 12 months in a row without a period
 *    (STRAW+10, for women 45 and over, with no other cause).
 *  - STRAW+10 menstrual markers: early transition = cycle lengths that keep
 *    differing by 7 or more days from one cycle to the next; late transition
 *    = a gap of 60 days or more between periods.
 *  - Symptoms often last around 4 years after the last period, and longer for
 *    some women.
 * These are estimates and patterns, never a diagnosis.
 */
import { compareISO, diffDays, ISODate } from './dates';
import type { Period } from './cycle';
import type { DayLog } from './logOptions';
import type { PassageId } from './scripture/references';

export const TYPICAL_START = 45;
export const TYPICAL_END = 55;
export const AVERAGE_AGE = 51;

export interface MenopauseOutlook {
  age: number;
  headline: string;
  body: string;
  /** years until the typical window starts (0 if already in it or past) */
  yearsToWindow: number;
}

export function ageFromBirthYear(birthYear: number, today: ISODate): number {
  return Number(today.slice(0, 4)) - birthYear;
}

export function menopauseOutlook(birthYear: number, today: ISODate, motherAge?: number | null): MenopauseOutlook {
  const age = ageFromBirthYear(birthYear, today);
  const yearsToWindow = Math.max(0, TYPICAL_START - age);
  const mother =
    motherAge && motherAge >= 30
      ? ` Many women reach menopause at a similar age to their mother, so around ${motherAge} may be worth keeping in mind for you.`
      : '';

  let headline: string;
  let body: string;
  if (age < 35) {
    headline = `Menopause is likely to be many years away`;
    body = `Most women reach menopause between ${TYPICAL_START} and ${TYPICAL_END}, on average at ${AVERAGE_AGE}. For you, that window starts in about ${yearsToWindow} years. Perimenopause, the gradual change before periods stop, often begins in the 40s.${mother}`;
  } else if (age < TYPICAL_START) {
    headline = age >= 40 ? 'You may notice the first changes in these years' : 'Perimenopause may begin in the next several years';
    body = `Perimenopause often starts in the 40s, with changes to periods, sleep or mood, sometimes years before periods stop. Most women reach menopause between ${TYPICAL_START} and ${TYPICAL_END}, on average at ${AVERAGE_AGE}.${mother} If your periods stop or change a lot before 45, please see a doctor, as early menopause has its own care.`;
  } else if (age <= TYPICAL_END) {
    headline = 'You’re in the usual window for menopause';
    body = `Most women reach menopause between ${TYPICAL_START} and ${TYPICAL_END}, on average at ${AVERAGE_AGE}. Menopause is confirmed once you’ve gone 12 months in a row without a period.${mother}`;
  } else {
    headline = 'Most women have reached menopause by now';
    body = `Most women reach menopause by ${TYPICAL_END}. If you still have regular periods, or any bleeding after your periods have stopped for a year, please see your doctor.`;
  }
  return { age, headline, body, yearsToWindow };
}

export type TransitionLevel = 'none' | 'possible' | 'likely' | 'reached';

export interface TransitionSigns {
  level: TransitionLevel;
  reasons: string[];
  monthsSinceLastPeriod: number | null;
}

const MENOPAUSE_SYMPTOM_IDS = ['hot_flushes', 'night_sweats', 'brain_fog', 'joint_aches', 'vaginal_dryness', 'palpitations'];

/** Read her own logs for signs of the menopausal transition (STRAW+10 markers + symptoms). */
export function transitionSigns(
  periods: Period[],
  cycleLengths: number[],
  logs: DayLog[],
  today: ISODate,
  age: number | null,
): TransitionSigns {
  const real = periods.filter((p) => !p.estimated);
  const last = real[real.length - 1];
  const daysSince = last ? diffDays(last.start, today) : null;
  const monthsSince = daysSince === null ? null : Math.floor(daysSince / 30.44);
  const reasons: string[] = [];

  if (monthsSince !== null && monthsSince >= 12 && (age === null || age >= 45)) {
    return {
      level: 'reached',
      monthsSinceLastPeriod: monthsSince,
      reasons: ['It’s been 12 months or more since your last logged period, which is how menopause is confirmed.'],
    };
  }

  // Gaps of 60+ days between logged periods (late transition marker).
  let longGap = false;
  for (let i = 1; i < real.length; i++) if (diffDays(real[i - 1].start, real[i].start) >= 60) longGap = true;
  if (daysSince !== null && daysSince >= 60) longGap = true;
  if (longGap) reasons.push('There’s been a gap of 60 days or more between periods.');

  // Consecutive cycles differing by 7+ days, more than once (early transition marker).
  let swings = 0;
  for (let i = 1; i < cycleLengths.length; i++) if (Math.abs(cycleLengths[i] - cycleLengths[i - 1]) >= 7) swings += 1;
  if (swings >= 2) reasons.push('Your cycle length has changed by a week or more several times recently.');

  const recentSymptoms = new Set(
    logs.filter((l) => diffDays(l.date, today) <= 90 && compareISO(l.date, today) <= 0).flatMap((l) => l.symptoms),
  );
  const found = MENOPAUSE_SYMPTOM_IDS.filter((s) => recentSymptoms.has(s));
  if (found.length >= 2) reasons.push('You’ve logged symptoms that are common in perimenopause, such as hot flushes or night sweats.');

  // Irregular cycles are common at every age, so only read them as signs from 40.
  const ageOk = age === null || age >= 40;
  let level: TransitionLevel = 'none';
  if (ageOk && reasons.length >= 2) level = 'likely';
  else if (ageOk && reasons.length === 1) level = 'possible';
  if (!ageOk && reasons.length) {
    reasons.push('Because you’re under 40, changes like these are more likely to have other causes. Please mention them to your doctor.');
  }
  return { level, reasons, monthsSinceLastPeriod: monthsSince };
}

export type MenopauseStage = 'perimenopause' | 'menopause';

export const HORMONE_SHIFT = {
  title: 'What’s happening in your body',
  points: [
    'During perimenopause, your ovaries gradually make less oestrogen and progesterone, but not smoothly. Levels can rise and fall unpredictably, which is why periods, sleep and moods can feel erratic.',
    'Ovulation becomes less regular, so cycles may get shorter, longer or skip months. You can still get pregnant until you’ve gone 12 months without a period.',
    'Lower oestrogen affects the brain’s temperature control, which causes hot flushes and night sweats, and can affect sleep, mood, memory and concentration.',
    'Oestrogen also helps protect bones, the heart, skin, joints and vaginal tissue, so changes there are common after menopause. Healthy eating, movement and check-ups help.',
    'Everyone’s experience is different. Some women barely notice it; for others it’s hard. Both are normal, and help is available.',
  ],
};

export const MENOPAUSE_SEE_DOCTOR = [
  'symptoms are affecting your sleep, work, relationships or how you feel about life',
  'your periods are very heavy, last longer than usual, or you bleed between periods or after sex',
  'your periods stop or become irregular before 45',
  'you want to talk about treatment options; there are hormonal (HRT) and non-hormonal choices, and your doctor can help you weigh them up',
];

export const MENOPAUSE_URGENT = [
  'any bleeding after your periods have stopped for 12 months; please see a doctor promptly',
  'chest pain, a racing or irregular heartbeat with dizziness or breathlessness',
  'thoughts of harming yourself',
];

export const MENOPAUSE_SEASON: { title: string; body: string; passageId: PassageId }[] = [
  { title: 'You are not fading', body: 'Our culture often treats ageing as loss. God’s Word sees it differently: even to old age He carries you, and those planted in Him still bear fruit.', passageId: 'isa_46_4' },
  { title: 'Fruitful in every season', body: 'This can be a season of wisdom, mentoring and new purpose. Your story and faith are a gift to the younger women around you.', passageId: 'ps_92_14' },
  { title: 'When your body feels unfamiliar', body: 'Hot flushes, poor sleep and a changing body can make you feel like a stranger to yourself. Your outward self may be changing, but your inner self is being renewed day by day.', passageId: 'cor2_4_16' },
  { title: 'When emotions feel bigger', body: 'Fluctuating hormones can make feelings rise quickly. That isn’t a failure of faith. You can bring every feeling to God and let His comfort steady you.', passageId: 'ps_94_19' },
  { title: 'Counting your days with wisdom', body: 'Each season of life is a chance to know God more deeply. Ask Him what He wants to grow in you now.', passageId: 'ps_90_12' },
];
