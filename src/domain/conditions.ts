/**
 * Support for women living with (or wondering about) endometriosis or PCOS.
 * Facts follow the WHO fact sheets on endometriosis (2023) and polycystic
 * ovary syndrome (2025). General education only: Abide never diagnoses, and
 * it never suggests medicines or doses.
 */
import { compareISO, diffDays, type ISODate } from './dates';
import type { DayLog } from './logOptions';
import type { PassageId } from './scripture/references';

export type ConditionId = 'endometriosis' | 'pcos';

export const CONDITION_OPTIONS: { id: ConditionId; label: string; detail: string }[] = [
  { id: 'endometriosis', label: 'Endometriosis', detail: 'Diagnosed, or you and your doctor suspect it' },
  { id: 'pcos', label: 'PCOS (polycystic ovary syndrome)', detail: 'Diagnosed, or you and your doctor suspect it' },
];

export function isConditionId(v: unknown): v is ConditionId {
  return v === 'endometriosis' || v === 'pcos';
}

export interface ConditionGuide {
  id: ConditionId;
  name: string;
  what: string;
  common: string[];
  diagnosis: string;
  care: string;
  selfCare: string[];
  askDoctor: string[];
  seeDoctor: string[];
  urgent: string[];
  heart: { title: string; body: string; passageId: PassageId }[];
  prayer: string;
  /** extra things she can tick on the log screen */
  logOptions: { id: string; label: string }[];
  source: string;
}

export const CONDITION_GUIDES: Record<ConditionId, ConditionGuide> = {
  endometriosis: {
    id: 'endometriosis',
    name: 'Endometriosis',
    what: 'Endometriosis is a long-term condition where tissue similar to the lining of the womb grows outside the womb, most often in the pelvis. It can cause inflammation, pain and scar tissue. The WHO estimates it affects about 1 in 10 women of reproductive age worldwide.',
    common: [
      'very painful periods',
      'heavy periods',
      'pelvic pain that lasts, including between periods',
      'pain during or after sex',
      'pain when passing stool or urine, especially during your period',
      'bloating, nausea and tiredness',
      'difficulty getting pregnant',
      'low mood or anxiety from living with pain',
    ],
    diagnosis: 'Symptoms vary a lot, so diagnosis is often delayed, on average by several years. A detailed record of your periods and pain helps your doctor. Scans can support a diagnosis, and keyhole surgery (laparoscopy) can confirm it.',
    care: 'There is no cure yet, but treatment can control symptoms. Options your doctor may discuss include pain relief, hormonal treatments, surgery to remove endometriosis, physiotherapy and talking therapies. The right plan depends on your symptoms and whether you hope to get pregnant.',
    selfCare: [
      'Track your pain, flow and other symptoms every day. Patterns help your doctor.',
      'Use heat on your tummy or back when pain flares.',
      'Gentle movement such as walking, stretching or swimming can help some women.',
      'Plan lighter days around the times your pain is usually worst.',
      'Find a support group. Being understood makes a real difference.',
      'Look after your sleep; pain and tiredness feed each other.',
    ],
    askDoctor: [
      'Could my symptoms be endometriosis, and how can we find out?',
      'What treatment options suit me now, and if I want children later?',
      'Can I be referred to a gynaecologist with endometriosis experience?',
      'Would pelvic physiotherapy or pain-management support help me?',
    ],
    seeDoctor: [
      'period pain stops you from working, studying or doing daily things',
      'pain-relief from the pharmacy doesn’t help enough',
      'you have pelvic pain between periods, or pain during sex',
      'you have been trying to get pregnant for a year (or six months if you are 35 or older)',
    ],
    urgent: [
      'sudden, severe tummy or pelvic pain, especially with fever, vomiting or fainting',
      'very heavy bleeding, soaking a pad or tampon every hour, or feeling dizzy or faint',
    ],
    heart: [
      { title: 'Your pain is real', body: 'Many women with endometriosis are told for years that their pain is normal. It isn’t, and God never dismisses you. You can keep asking for help until you are heard.', passageId: 'ps_34_18' },
      { title: 'Strength for the long road', body: 'A chronic condition can make you tired of being brave. You don’t have to be strong every day. His grace is enough for this day.', passageId: 'cor2_12_9' },
      { title: 'When you are waiting', body: 'If endometriosis touches your hopes for children, bring that longing to God honestly. Hannah poured out her heart, and He heard her.', passageId: 'sam1_1_27' },
      { title: 'Not your fault', body: 'Nothing you did caused this. Your body is not punishing you, and God is not either.', passageId: 'rom_8_1' },
    ],
    prayer: 'Lord, You know every part of my body and every day of pain. Give wisdom to those who treat me, strength for each flare, and peace that holds me when nothing else does.',
    logOptions: [
      { id: 'pelvic_pain', label: 'Pelvic pain' },
      { id: 'pain_intimacy', label: 'Pain with intimacy' },
      { id: 'bowel_pain', label: 'Bowel pain' },
      { id: 'bladder_pain', label: 'Pain passing urine' },
    ],
    source: 'World Health Organization, Endometriosis fact sheet.',
  },
  pcos: {
    id: 'pcos',
    name: 'PCOS',
    what: 'Polycystic ovary syndrome (PCOS) is a common hormonal condition. It affects how the ovaries work and often how the body uses insulin. The WHO estimates it affects 10 to 13 in every 100 women of reproductive age, and that up to 70% of them haven’t been diagnosed.',
    common: [
      'irregular, infrequent or absent periods',
      'difficulty getting pregnant',
      'extra hair on the face or body',
      'hair thinning on the head',
      'acne or oily skin',
      'weight changes, and cravings',
      'low mood, anxiety or struggles with body image',
    ],
    diagnosis: 'Doctors usually diagnose PCOS when at least two of these are present, after other causes are ruled out: signs of higher androgens (such as extra hair or acne, or a blood test), irregular or absent periods, and many small follicles on the ovaries on a scan. You don’t need cysts to have PCOS. Your doctor may also check your blood sugar and cholesterol.',
    care: 'There is no cure, but PCOS can be managed well. Healthy eating and regular movement help everyone with PCOS, even without weight loss. Your doctor may discuss medicines to regulate periods, treat hair growth or acne, or help with fertility.',
    selfCare: [
      'Log your period dates even when they are far apart. Abide shows the gaps for your doctor.',
      'Move your body in ways you enjoy, most days of the week.',
      'Build meals around vegetables, protein and whole grains, and keep regular meal times.',
      'Protect your sleep.',
      'Be kind to yourself about your body. Shame never helps healing.',
      'Keep up with check-ups for blood sugar, blood pressure and cholesterol.',
    ],
    askDoctor: [
      'Could I have PCOS, and what tests do I need?',
      'Should my blood sugar and cholesterol be checked?',
      'What are my options for irregular periods, skin or hair?',
      'If I want to get pregnant, what should I know?',
    ],
    seeDoctor: [
      'your periods are often more than 35 days apart, or you go three months or more without one (and you’re not pregnant)',
      'you notice new hair growth on your face or body, or hair thinning',
      'you have been trying to get pregnant for a year (or six months if you are 35 or older)',
      'you are often very thirsty, passing a lot of urine, or very tired (signs to check for diabetes)',
      'low mood or worry about your body is affecting your eating or daily life',
    ],
    urgent: [
      'very heavy bleeding, soaking a pad every hour, or feeling dizzy or faint',
      'sudden, severe pelvic pain',
    ],
    heart: [
      { title: 'Wonderfully made', body: 'PCOS can make you feel at war with your body: your skin, hair, weight and cycle. God looks at the heart, and He calls you His workmanship.', passageId: 'ps_139_14' },
      { title: 'Care, not punishment', body: 'Looking after your body with food, movement and rest is worship, not penance. Do it from love, not shame.', passageId: 'cor1_6_19_20' },
      { title: 'When your cycle is unpredictable', body: 'Not knowing when your period will come can be unsettling. God is never unpredictable; His love is steady when your body isn’t.', passageId: 'lam_3_22_23' },
      { title: 'Hope for the future', body: 'If you are longing for children, PCOS does not have the final word. Bring your hopes to God and to a doctor who listens.', passageId: 'jer_29_11' },
    ],
    prayer: 'Father, help me see myself as You see me. Give me patience with my body, wisdom in caring for it, and hope for the future You hold.',
    logOptions: [
      { id: 'acne', label: 'Acne or oily skin' },
      { id: 'hair_growth', label: 'Unwanted hair' },
      { id: 'hair_thinning', label: 'Hair thinning' },
      { id: 'cravings', label: 'Cravings' },
    ],
    source: 'World Health Organization, Polycystic ovary syndrome fact sheet.',
  },
};

export const CONDITION_DISCLAIMER =
  'General information, not medical advice. Abide can’t diagnose endometriosis or PCOS. Only a doctor who examines you can.';

/* --------------------------------- insights --------------------------------- */

export interface ConditionInsight {
  title: string;
  lines: string[];
}

const PAIN_IDS = ['cramps', 'pelvic_pain', 'backache', 'pain_intimacy', 'bowel_pain', 'bladder_pain'];

/**
 * Patterns from her own logs to take to her doctor. Looks at the last
 * `days` days (default 90). Plain counts only; no interpretation.
 */
export function conditionInsight(
  id: ConditionId,
  logs: readonly DayLog[],
  periodStarts: readonly ISODate[],
  today: ISODate,
  days = 90,
): ConditionInsight {
  const recent = logs.filter((l) => compareISO(l.date, today) <= 0 && diffDays(l.date, today) < days);
  const months = Math.round(days / 30);

  if (id === 'endometriosis') {
    const painDays = recent.filter((l) => l.symptoms.some((s) => PAIN_IDS.includes(s)));
    const painOffPeriod = painDays.filter((l) => !l.flow || l.flow === 'spotting');
    const heavy = recent.filter((l) => l.flow === 'heavy').length;
    const counts = (sid: string) => recent.filter((l) => l.symptoms.includes(sid)).length;
    const lines = [
      `${painDays.length} day${painDays.length === 1 ? '' : 's'} with pain logged in the last ${months} months.`,
      `${painOffPeriod.length} of those were outside your period.`,
      `${heavy} heavy-flow day${heavy === 1 ? '' : 's'}.`,
    ];
    for (const [sid, label] of [['pain_intimacy', 'pain with intimacy'], ['bowel_pain', 'bowel pain'], ['bladder_pain', 'pain passing urine']] as const) {
      const c = counts(sid);
      if (c) lines.push(`${label[0].toUpperCase()}${label.slice(1)} on ${c} day${c === 1 ? '' : 's'}.`);
    }
    return { title: 'Your pain record', lines };
  }

  // PCOS: cycle gaps from her logged period starts.
  const starts = [...periodStarts].sort(compareISO);
  const gaps: number[] = [];
  for (let i = 1; i < starts.length; i++) gaps.push(diffDays(starts[i - 1], starts[i]));
  const recentGaps = gaps.slice(-6);
  const lines: string[] = [];
  if (recentGaps.length) {
    const min = Math.min(...recentGaps);
    const max = Math.max(...recentGaps);
    const long = recentGaps.filter((g) => g > 35).length;
    lines.push(`Your last ${recentGaps.length} cycle${recentGaps.length === 1 ? ' was' : 's ranged from'} ${min === max ? `${min} days` : `${min} to ${max} days`}.`);
    lines.push(`${long} of them ${long === 1 ? 'was' : 'were'} longer than 35 days.`);
  } else {
    lines.push('Log at least two periods to see your cycle lengths here.');
  }
  const last = starts[starts.length - 1];
  if (last) {
    const since = diffDays(last, today);
    if (since > 90) lines.push(`It’s been ${since} days since your last logged period. If you’re not pregnant, it’s worth seeing your doctor.`);
  }
  for (const [sid, label] of [['acne', 'acne'], ['hair_growth', 'unwanted hair'], ['hair_thinning', 'hair thinning']] as const) {
    const c = recent.filter((l) => l.symptoms.includes(sid)).length;
    if (c) lines.push(`${label[0].toUpperCase()}${label.slice(1)} logged on ${c} day${c === 1 ? '' : 's'}.`);
  }
  return { title: 'Your cycle record', lines };
}

/** Condition log options for the conditions she has chosen, without duplicates. */
export function conditionLogOptions(ids: readonly ConditionId[]): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = [];
  for (const id of ids) for (const o of CONDITION_GUIDES[id].logOptions) if (!out.some((x) => x.id === o.id)) out.push(o);
  return out;
}
