/**
 * How a logged symptom relates to where she is in her cycle.
 *
 * For each symptom, the windows where it is common or varies are written by
 * hand. In any other window the app says plainly that it isn't especially
 * typical at that point, so other causes may be more likely. Abide never
 * assumes everything is the cycle.
 */
import type { SlotId } from '@/domain/cycleDayContent';

export type CycleWindow = 'early_period' | 'late_period' | 'follicular' | 'ovulation' | 'early_luteal' | 'premenstrual';
export type Fit = 'common' | 'varies';

export const WINDOW_LABEL: Record<CycleWindow, string> = {
  early_period: 'the first days of your period',
  late_period: 'the end of your period',
  follicular: 'the days after your period',
  ovulation: 'around ovulation',
  early_luteal: 'the week after ovulation',
  premenstrual: 'the days before your period',
};

export function windowForSlot(slot: SlotId): CycleWindow {
  const g = slot[0];
  const n = Number(slot.slice(1));
  if (g === 'M') return n <= 2 ? 'early_period' : 'late_period';
  if (g === 'F') return 'follicular';
  if (g === 'O') return 'ovulation';
  if (g === 'L') return n <= 7 ? 'early_luteal' : 'premenstrual';
  return 'premenstrual';
}

type Timing = Partial<Record<CycleWindow, { fit: Fit; text: string }>>;

export const SYMPTOM_TIMING: Record<string, Timing> = {
  cramps: {
    early_period: { fit: 'common', text: 'Prostaglandins are at their highest as your uterus contracts to release its lining, so cramps are most common now.' },
    late_period: { fit: 'common', text: 'Cramps usually ease as less lining remains and prostaglandins fall.' },
    ovulation: { fit: 'varies', text: 'Some women feel a one-sided twinge as the follicle releases its egg (ovulation pain).' },
    premenstrual: { fit: 'varies', text: 'Prostaglandins start to build before bleeding, so some women cramp a day or two early.' },
  },
  pelvic_pain: {
    early_period: { fit: 'common', text: 'Period cramps are often felt as a deep ache in the pelvis.' },
    ovulation: { fit: 'varies', text: 'Mild pain on one side can come with ovulation and usually passes within a day or two.' },
    premenstrual: { fit: 'varies', text: 'A heavy, aching pelvis before a period is common for some women.' },
  },
  backache: {
    early_period: { fit: 'common', text: 'The uterus shares nerve pathways with the lower back, so period pain is often felt there.' },
    late_period: { fit: 'varies', text: 'Back pain usually settles as cramps ease.' },
    premenstrual: { fit: 'varies', text: 'Prostaglandins building before a period can bring an early backache.' },
  },
  headache: {
    early_period: { fit: 'common', text: 'Oestrogen fell sharply just before your period, a common headache and migraine trigger.' },
    late_period: { fit: 'varies', text: 'Headaches linked to the oestrogen drop often ease by now; dehydration or low iron can also play a part.' },
    ovulation: { fit: 'varies', text: 'A few women get headaches around the oestrogen peak and dip at ovulation.' },
    premenstrual: { fit: 'common', text: 'Falling oestrogen before your period is a well-known trigger for headaches and migraines.' },
  },
  fatigue: {
    early_period: { fit: 'common', text: 'Hormones are at their lowest and your body is working hard, so tiredness is common.' },
    late_period: { fit: 'varies', text: 'Energy often returns now; if you’re still very tired, low iron after a heavy period is worth thinking about.' },
    early_luteal: { fit: 'varies', text: 'Progesterone has a mild sedating effect, which can leave some women sleepy.' },
    premenstrual: { fit: 'common', text: 'Falling hormones and lighter sleep often make the days before a period more tiring.' },
  },
  bloating: {
    early_period: { fit: 'common', text: 'Fluid held before your period hasn’t cleared yet, and prostaglandins affect the gut.' },
    ovulation: { fit: 'varies', text: 'The oestrogen peak can cause brief fluid shifts for some women.' },
    early_luteal: { fit: 'common', text: 'Progesterone slows digestion, which can cause bloating and wind.' },
    premenstrual: { fit: 'common', text: 'Fluid retention usually peaks in the last days before a period.' },
  },
  migraine: {
    early_period: { fit: 'common', text: 'The sharp fall in oestrogen just before and at the start of a period is a well-known migraine trigger.' },
    ovulation: { fit: 'varies', text: 'A brief oestrogen dip after ovulation triggers migraines for some women.' },
    premenstrual: { fit: 'common', text: 'Falling oestrogen before a period is a common trigger for menstrual migraine.' },
  },
  constipation: {
    early_luteal: { fit: 'common', text: 'Progesterone slows the gut, so stools can become harder to pass in the second half of the cycle.' },
    premenstrual: { fit: 'common', text: 'Progesterone is still high, and many women feel sluggish and constipated before a period.' },
  },
  diarrhoea: {
    early_period: { fit: 'common', text: 'Prostaglandins that make the uterus contract also affect the bowel, so looser stools are common on the first days of a period.' },
    premenstrual: { fit: 'varies', text: 'Prostaglandins can start to build a day or two before bleeding and loosen stools.' },
  },
  tender_breasts: {
    ovulation: { fit: 'varies', text: 'Hormone shifts around ovulation make breasts tender for some women.' },
    early_luteal: { fit: 'common', text: 'Progesterone and oestrogen make breast tissue swell and hold fluid.' },
    premenstrual: { fit: 'common', text: 'Breast tenderness often peaks before a period and eases once it starts.' },
  },
  cravings: {
    early_luteal: { fit: 'common', text: 'Your body uses a little more energy after ovulation, so appetite rises.' },
    premenstrual: { fit: 'common', text: 'Shifts in oestrogen and serotonin can make sweet or starchy food more appealing.' },
    early_period: { fit: 'varies', text: 'Some women keep craving comfort food in the first days of their period.' },
  },
  acne: {
    premenstrual: { fit: 'common', text: 'Progesterone increases oil, and as oestrogen falls, androgens have more effect, so breakouts are common.' },
    early_period: { fit: 'varies', text: 'Premenstrual breakouts can linger into the first days of a period.' },
    early_luteal: { fit: 'varies', text: 'Rising progesterone increases oil production for some women.' },
  },
  insomnia: {
    early_luteal: { fit: 'varies', text: 'A slightly higher body temperature after ovulation can make sleep lighter.' },
    premenstrual: { fit: 'common', text: 'Falling progesterone and a warmer body can disrupt sleep before a period.' },
    early_period: { fit: 'varies', text: 'Pain and discomfort can make it harder to sleep.' },
  },
  nausea: {
    early_period: { fit: 'varies', text: 'Prostaglandins can affect the stomach as well as the uterus.' },
    premenstrual: { fit: 'varies', text: 'Some women feel queasy before their period. If pregnancy is possible, it can also be an early sign.' },
  },
  dizziness: {
    early_period: { fit: 'varies', text: 'Blood loss, pain and low blood sugar can make some women light-headed. If it happens often, ask about your iron.' },
  },
  // moods
  withdrawn: {
    premenstrual: { fit: 'common', text: 'Many women want more quiet and less company as hormones fall before a period.' },
    early_period: { fit: 'common', text: 'Low hormones and tiredness often bring a wish to rest and be alone.' },
  },
  overthinking: {
    premenstrual: { fit: 'common', text: 'Lower progesterone can make worries louder and harder to switch off before a period.' },
    early_luteal: { fit: 'varies', text: 'Some women notice a busier mind as progesterone rises.' },
  },
  guilty: {
    premenstrual: { fit: 'varies', text: 'Some women feel more guilt or harsher self-judgement before a period. They are feelings, not facts.' },
  },
  mood_swings: {
    ovulation: { fit: 'varies', text: 'Oestrogen peaks and then dips, and some women feel their mood shift with it.' },
    premenstrual: { fit: 'common', text: 'Hormones fall quickly in the last days before a period, and mood can change with them.' },
  },
  irritable: {
    premenstrual: { fit: 'common', text: 'Falling hormones affect serotonin and stress systems, which can shorten your fuse.' },
    early_period: { fit: 'varies', text: 'Pain and tiredness make irritability more likely.' },
  },
  sad: {
    premenstrual: { fit: 'common', text: 'Falling oestrogen can lower mood for some women in the days before a period.' },
    early_period: { fit: 'varies', text: 'Low hormones and tiredness can leave you feeling flat.' },
  },
  tearful: {
    premenstrual: { fit: 'common', text: 'Many women cry more easily as hormones fall before a period.' },
  },
  anxious: {
    premenstrual: { fit: 'common', text: 'As progesterone falls, so does its calming effect on the brain.' },
    ovulation: { fit: 'varies', text: 'A brief dip in oestrogen after ovulation affects some women’s mood.' },
  },
  overwhelmed: {
    premenstrual: { fit: 'varies', text: 'Lower resilience before a period can make ordinary demands feel heavier.' },
    early_period: { fit: 'varies', text: 'Pain and tiredness can make everything feel like more.' },
  },
  low_energy: {
    early_period: { fit: 'common', text: 'Hormones are at their lowest in the first days of your period.' },
    premenstrual: { fit: 'common', text: 'Falling hormones and lighter sleep often lower energy before a period.' },
    early_luteal: { fit: 'varies', text: 'Progesterone can make some women feel slower.' },
  },
  self_critical: {
    premenstrual: { fit: 'varies', text: 'Some women notice harsher thoughts about themselves before their period. They are feelings, not facts.' },
  },
  insecure: {
    premenstrual: { fit: 'varies', text: 'Lower mood before a period can make some women feel less secure.' },
  },
};

export const FIT_LABEL: Record<Fit | 'unusual', string> = {
  common: 'Common at this point',
  varies: 'Varies from woman to woman',
  unusual: 'Not especially typical now',
};
