/**
 * Postpartum mode: the first year after birth, with a daily check-up on her
 * mind, body and soul and gentle flags when she may need more support.
 *
 * Reviewed against public NHS postnatal guidance in October 2026:
 *  - "Baby blues" (tearful, anxious, low) are very common in the first days
 *    and usually pass within about two weeks.
 *  - Low mood that lasts beyond two weeks can be postnatal depression, which is
 *    common and treatable; it should be checked the same day.
 *  - Heavy or sudden bleeding, fever with foul-smelling discharge, calf pain or
 *    swelling, chest pain or breathlessness, a severe or ongoing headache,
 *    confusion or hallucinations, or thoughts of harming herself or her baby
 *    all need urgent help.
 * Have a midwife or doctor review before release (docs/CONTENT_REVIEW.md).
 */
import { addDays, compareISO, diffDays, ISODate } from './dates';
import type { DayLog } from './logOptions';
import type { PassageId } from './scripture/references';

export function postpartumDay(birthDate: ISODate, today: ISODate): number {
  return diffDays(birthDate, today) + 1; // the birth day is day 1
}

export function postpartumLabel(day: number): string {
  if (day <= 14) return `Day ${day}`;
  if (day <= 7 * 12) return `Week ${Math.ceil(day / 7)}`;
  return `Month ${Math.min(12, Math.ceil(day / 30.44))}`;
}

export interface PostpartumGuide {
  key: string;
  title: string;
  body: string;
  heart: string;
  tip: string;
  passageId: PassageId;
}

const WEEKS: PostpartumGuide[] = [
  { key: 'w1', title: 'The first week', body: 'Your body has done something enormous. Bleeding (called lochia) is usually heavy and red at first. Your womb is shrinking back, which can cause cramps, especially while feeding. Milk often “comes in” around days 2 to 5.', heart: 'Many mums feel tearful, overwhelmed or anxious around days 3 to 5. These “baby blues” are very common and usually pass within about two weeks.', tip: 'Rest whenever your baby sleeps, and let others cook, clean and visit briefly.', passageId: 'isa_40_11' },
  { key: 'w2', title: 'Week two', body: 'Bleeding usually becomes lighter and browner. Stitches or a caesarean wound are healing; keep them clean and dry and watch for redness, heat or smells.', heart: 'If you still feel very low or anxious by the end of this week, please talk to your clinic or doctor. It isn’t a failure; it’s good care.', tip: 'Ask someone to sit with the baby while you shower, eat or sleep.', passageId: 'isa_66_13' },
  { key: 'w3', title: 'Week three', body: 'Visitors may slow down just as tiredness builds. Your body is still healing on the inside, even if you feel better.', heart: 'Loneliness is common now. A message to a friend or a short visit can lift your heart.', tip: 'Eat regularly and keep water near where you feed.', passageId: 'matt_11_28' },
  { key: 'w4', title: 'Week four', body: 'Many mums notice their energy slowly returning, though broken nights take a toll.', heart: 'You may be learning that you can’t do it all. That’s not weakness; it’s wisdom.', tip: 'Choose one small thing just for you this week.', passageId: 'cor2_12_9' },
  { key: 'w5', title: 'Week five', body: 'Bleeding has usually eased or stopped. If it gets heavier again, or turns bright red, tell your clinic.', heart: 'Comparison can creep in. Your baby and your journey are your own.', tip: 'A short walk in daylight can help your mood and sleep.', passageId: 'ps_139_14' },
  { key: 'w6', title: 'Week six', body: 'This is around the time of the postnatal check with your clinic or doctor. It’s a good time to talk about your recovery, your mood and family planning.', heart: 'Be honest at your check-up about how you’re really feeling.', tip: 'Write your questions down before your appointment.', passageId: 'phil_4_6_7' },
  { key: 'w7', title: 'Week seven', body: 'Your womb is now about back to its normal size. Your pelvic floor is still recovering; gentle pelvic floor exercises can help.', heart: 'Grace for yourself matters as much as grace for others.', tip: 'Try a few pelvic floor squeezes each time you feed.', passageId: 'col_3_12' },
  { key: 'w8', title: 'Week eight', body: 'Some mums start returning to gentle exercise if their clinic is happy. Go slowly and stop if anything hurts.', heart: 'Your identity hasn’t been lost; it’s growing.', tip: 'Ask your clinic before returning to running or heavy exercise.', passageId: 'cor2_5_17' },
  { key: 'w9', title: 'Week nine', body: 'Hair shedding often starts around now as hormones settle. It’s common and usually temporary.', heart: 'Notice the small victories: a nap, a meal, a smile.', tip: 'Keep a note of things you’re grateful for, even tiny ones.', passageId: 'thess1_5_16_18' },
  { key: 'w10', title: 'Week ten', body: 'Your period can return before you notice. If you want to avoid another pregnancy for now, talk to your clinic about family planning.', heart: 'If you feel flat, numb or irritable most days, tell someone. Postnatal depression can start any time in the first year.', tip: 'Plan a time to pray with your husband, even five minutes.', passageId: 'eccl_4_12' },
  { key: 'w11', title: 'Week eleven', body: 'Many babies start to settle into more predictable patterns, though every baby is different.', heart: 'It’s okay to grieve the freedom you had before, and still love your new life.', tip: 'Say yes to help when it’s offered.', passageId: 'gal_6_2' },
  { key: 'w12', title: 'Week twelve', body: 'The “fourth trimester” is ending. Recovery continues for months, especially after a caesarean or a difficult birth.', heart: 'Look back at how God has carried you through these weeks.', tip: 'Thank the people who helped you, and rest.', passageId: 'lam_3_22_23' },
];

const MONTHS: PostpartumGuide[] = [
  { key: 'm4', title: 'Month four', body: 'Sleep may still be unpredictable. Your body keeps getting stronger.', heart: 'You are still allowed to find this hard.', tip: 'Ask a friend to visit or walk with you.', passageId: 'isa_40_29' },
  { key: 'm5', title: 'Month five', body: 'If you’re returning to work, plan the change gently and ask for support.', heart: 'Mixed feelings about work and motherhood are normal.', tip: 'Talk honestly with your husband about the load at home.', passageId: 'prov_3_5_6' },
  { key: 'm6', title: 'Month six', body: 'Half a year! Many babies start solid food around now; ask your clinic for advice.', heart: 'Celebrate how much you’ve learned.', tip: 'Make a small memory: a photo, a letter to your baby.', passageId: 'ps_118_24' },
  { key: 'm7', title: 'Month seven', body: 'Keep looking after your own health with good food, movement and rest.', heart: 'Caring for yourself is part of caring for your family.', tip: 'Book any check-ups you’ve put off.', passageId: 'cor1_6_19_20' },
  { key: 'm8', title: 'Month eight', body: 'Babies often become more mobile now, and days get busier.', heart: 'God’s mercies are new every morning, even after a broken night.', tip: 'Keep a simple morning prayer you can say while feeding.', passageId: 'lam_3_22_23' },
  { key: 'm9', title: 'Month nine', body: 'You’ve now been a mum for as long as you were pregnant.', heart: 'Give thanks for the ways you’ve grown.', tip: 'Plan a date with your husband, even at home.', passageId: 'phil_1_6' },
  { key: 'm10', title: 'Month ten', body: 'Keep an eye on your mood. Postnatal depression can still begin in the first year.', heart: 'If you feel hopeless, please tell someone today.', tip: 'Reconnect with a church group or Bible study.', passageId: 'ps_42_11' },
  { key: 'm11', title: 'Month eleven', body: 'Your first year together is almost done.', heart: 'Rest in the truth that you are a beloved daughter, not only a mother.', tip: 'Write down what you want to remember about this year.', passageId: 'zeph_3_17' },
  { key: 'm12', title: 'The first birthday', body: 'Happy first birthday to your little one, and to you as a mother!', heart: 'Look back at God’s faithfulness through the whole year.', tip: 'When you’re ready, switch Abide back to cycle tracking from Me → Life stage.', passageId: 'ps_127_3' },
];

export function postpartumGuide(day: number): PostpartumGuide {
  if (day <= 7 * 12) return WEEKS[Math.min(11, Math.max(0, Math.ceil(day / 7) - 1))];
  const month = Math.min(12, Math.max(4, Math.ceil(day / 30.44)));
  return MONTHS[month - 4];
}

/* ------------------------------ daily check-in ------------------------------ */

export type SleepBand = 'lt3' | '3to5' | 'gt5';
export type Bleeding = 'none' | 'light' | 'moderate' | 'heavy';
export type Feeding = 'going_well' | 'hard' | 'not_feeding';

export interface PostpartumCheckIn {
  sleep?: SleepBand;
  bleeding?: Bleeding;
  feeding?: Feeding;
  hadSupport?: boolean;
}

export const SLEEP_OPTIONS = [
  { id: 'lt3', label: 'Under 3 hours' },
  { id: '3to5', label: '3 to 5 hours' },
  { id: 'gt5', label: 'More than 5 hours' },
] as const;
export const BLEEDING_OPTIONS = [
  { id: 'none', label: 'None' },
  { id: 'light', label: 'Light' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'heavy', label: 'Heavy' },
] as const;
export const FEEDING_OPTIONS = [
  { id: 'going_well', label: 'Going okay' },
  { id: 'hard', label: 'Finding it hard' },
  { id: 'not_feeding', label: 'Prefer not to say' },
] as const;

const pickOne = <T extends string>(options: readonly { id: T }[], v: unknown): T | undefined =>
  options.some((o) => o.id === v) ? (v as T) : undefined;

/** Read the stored check-in defensively: extras is free-form JSON from the database. */
export function checkInFromLog(log: Pick<DayLog, 'extras'> | null | undefined): PostpartumCheckIn | null {
  const raw = (log?.extras as Record<string, unknown> | null | undefined)?.postpartum;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  return {
    sleep: pickOne(SLEEP_OPTIONS, r.sleep),
    bleeding: pickOne(BLEEDING_OPTIONS, r.bleeding),
    feeding: pickOne(FEEDING_OPTIONS, r.feeding),
    hadSupport: typeof r.hadSupport === 'boolean' ? r.hadSupport : undefined,
  };
}

export function hasCheckedIn(log: (Pick<DayLog, 'moods' | 'extras'>) | null | undefined): boolean {
  return !!log && (log.moods.length > 0 || !!checkInFromLog(log));
}

const LOW = ['sad', 'tearful', 'anxious', 'overwhelmed', 'self_critical', 'insecure', 'irritable', 'low_energy'];

export type WellbeingLevel = 'okay' | 'baby_blues' | 'check_in' | 'urgent_body';

export interface WellbeingNote {
  level: WellbeingLevel;
  title: string;
  body: string;
}

/**
 * Gentle reading of the last two weeks. Never a diagnosis: it only suggests
 * when to talk to someone.
 */
export function postpartumWellbeing(logs: DayLog[], birthDate: ISODate, today: ISODate): WellbeingNote {
  const day = postpartumDay(birthDate, today);
  const todayLog = logs.find((l) => l.date === today);
  if (checkInFromLog(todayLog)?.bleeding === 'heavy') {
    return {
      level: 'urgent_body',
      title: 'Please get your bleeding checked',
      body: 'Heavy bleeding after birth should be checked by a clinic or doctor today. If you are soaking a pad within an hour, passing large clots or feel dizzy or faint, call 112 or go to an emergency unit now.',
    };
  }
  const since = addDays(today, -13);
  const recent = logs.filter((l) => compareISO(l.date, since) >= 0 && compareISO(l.date, today) <= 0);
  const lowDays = recent.filter((l) => l.moods.some((m) => LOW.includes(m))).length;

  if (day > 14 && lowDays >= 7) {
    return {
      level: 'check_in',
      title: 'This might be more than baby blues',
      body: 'You’ve logged a low or anxious mood on many days recently. When these feelings last beyond the first two weeks, it can be postnatal depression or anxiety, which are common and treatable. Please talk to your clinic or doctor this week, and tell someone close to you how you’re really doing.',
    };
  }
  if (day <= 14 && lowDays >= 2) {
    return {
      level: 'baby_blues',
      title: 'The baby blues are real',
      body: 'Feeling weepy, anxious or overwhelmed in the first days after birth is very common and usually passes within about two weeks. Rest, eat, accept help, and tell your clinic if it doesn’t lift or feels very heavy.',
    };
  }
  return {
    level: 'okay',
    title: 'Thank you for checking in',
    body: 'Keep caring for yourself the way you care for your baby. Abide will check on you again tomorrow.',
  };
}

/** Get help straight away (from public NHS postnatal guidance). */
export const POSTPARTUM_URGENT_SIGNS = [
  'sudden or heavy bleeding, especially if you feel dizzy or faint',
  'a fever, shivering or tummy pain, especially with smelly discharge',
  'pain, redness or swelling in one leg, or chest pain or breathlessness',
  'a severe or ongoing headache, or changes in your vision',
  'feeling confused, seeing or hearing things that aren’t there, or feeling very restless',
  'thoughts of harming yourself or your baby',
];

export const POSTPARTUM_SEE_DOCTOR = [
  'low mood, anxiety or numbness lasting more than two weeks',
  'your wound or stitches look red, swollen, hot or are leaking',
  'pain when passing urine, or leaking urine or stool that doesn’t improve',
  'a hard, red, painful area on your breast, especially with a fever',
];

export const POSTPARTUM_DISCLAIMER =
  'This is general information, not medical advice. Your clinic, midwife or doctor knows your situation best.';

/** Support organisations (re-check before each release). */
export const POSTNATAL_SUPPORT = [
  { name: 'SADAG Suicide Crisis Helpline', detail: 'Free, 24 hours', phone: '0800567567' },
  { name: 'Postnatal Depression Support Association (PNDSA)', detail: 'Information and support for mums: pnd.co.za', phone: '' },
];
