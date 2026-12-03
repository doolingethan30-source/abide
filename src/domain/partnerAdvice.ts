/**
 * Advice for her partner on loving her well, based only on what she has
 * chosen to share (her cycle phase, mood, symptoms and life stage).
 * Christ-centred, practical and respectful: serve, listen, pray, protect.
 */
import { addDays, diffDays, ISODate } from './dates';
import { estimateOvulation, Phase, phaseForCycleDay } from './cycle';
import type { LifeStage } from './lifeStage';
import { postpartumDay } from './postpartum';
import { pregnancyProgress, weekGuide } from './pregnancy';
import type { PassageId } from './scripture/references';

/** What his app knows, straight from her partner snapshot. */
export interface SharedView {
  name: string | null;
  cycleStart: ISODate | null;
  cycleLength: number | null;
  periodLength: number | null;
  fertileShared: boolean;
  loggedOn: ISODate | null;
  moods: string[] | null;
  symptoms: string[] | null;
  lifeStage: LifeStage | null;
  dueDate: ISODate | null;
  babyBirthDate: ISODate | null;
  updatedAt: string | null;
  /** her period days, when she shares her calendar */
  periodDays?: ISODate[] | null;
  /** days she logged, when she shares her calendar */
  loggedDays?: ISODate[] | null;
  /** she shares today's cycle guide */
  todayShared?: boolean;
  /** her theme, when she shares it */
  theme?: import('@/theme/sharedTheme').SharedTheme | null;
}

export interface CycleNow {
  cycleDay: number;
  phase: Phase;
  nextPeriod: ISODate;
  fertileStart: ISODate | null;
  fertileEnd: ISODate | null;
}

/** Work out her current phase from the shared cycle start, so it stays current. */
export function cycleNow(view: SharedView, today: ISODate): CycleNow | null {
  if (!view.cycleStart || !view.cycleLength || !view.periodLength) return null;
  const len = view.cycleLength;
  let start = view.cycleStart;
  // Roll forward by whole predicted cycles if she hasn't opened Abide for a while.
  while (diffDays(start, today) >= len) start = addDays(start, len);
  const cycleDay = diffDays(start, today) + 1;
  if (cycleDay < 1) return null;
  const ovulation = estimateOvulation(start, len, view.periodLength);
  const ovulationDay = diffDays(start, ovulation) + 1;
  return {
    cycleDay,
    phase: phaseForCycleDay(cycleDay, view.periodLength, ovulationDay),
    nextPeriod: addDays(start, len),
    fertileStart: view.fertileShared ? addDays(ovulation, -5) : null,
    fertileEnd: view.fertileShared ? addDays(ovulation, 1) : null,
  };
}

export interface PartnerAdvice {
  season: string; // e.g. "Week 24 of pregnancy" / "Her period week"
  summary: string; // what she may be experiencing
  actions: string[]; // 3–6 practical ways to love her
  watchFor: string[] | null; // signs that need urgent help
  passageId: PassageId;
  prayer: string;
}

const PHASE_ADVICE: Record<Phase, { season: string; summary: string; actions: string[] }> = {
  menstrual: {
    season: 'Her period',
    summary: 'She may feel tired, crampy and low on energy. Hormone levels are at their lowest.',
    actions: [
      'Take one or two jobs off her list tonight without being asked.',
      'Bring her a heat pad or a warm drink, and let her rest without guilt.',
      'Keep plans light and be patient if she’s quieter than usual.',
    ],
  },
  follicular: {
    season: 'A fresh start',
    summary: 'Her energy often lifts as her body prepares for a new cycle. Many women feel more optimistic now.',
    actions: [
      'Plan something fun together, or a good conversation about your dreams.',
      'Encourage a project or goal she cares about.',
      'Pray together about the week ahead.',
    ],
  },
  ovulation: {
    season: 'Her energy peak',
    summary: 'Many women feel more energetic, confident and connected around now, and desire often rises.',
    actions: [
      'Make time to connect: a date, a walk, or an evening without screens.',
      'Tell her specifically what you admire about her.',
      'Pursue closeness with gentleness and attention to what she wants.',
    ],
  },
  luteal: {
    season: 'The days before her period',
    summary: 'As hormones drop, she may feel more tired, sensitive or bloated, and need more reassurance.',
    actions: [
      'Be patient with sharp moments; a sensitive week isn’t a verdict on your relationship.',
      'Reassure her often. A kind word goes a long way this week.',
      'Help more at home and protect her rest.',
    ],
  },
};

const MOOD_ADVICE: Record<string, string> = {
  anxious: 'She logged feeling anxious. Listen without rushing to fix it, then ask: “What would help most right now?”',
  overwhelmed: 'She feels overwhelmed. Take something concrete off her plate today, and tell her you’ve got it.',
  sad: 'She’s feeling sad. Your presence matters more than the right words. Sit with her, and pray for her.',
  tearful: 'She’s been tearful. Hold her, listen, and don’t rush her feelings.',
  irritable: 'She’s feeling irritable. Stay calm and kind, and don’t take it personally.',
  self_critical: 'She’s being hard on herself. Tell her clearly and specifically what you love about her.',
  insecure: 'She’s feeling insecure. Reassure her of your love and commitment, in words and actions.',
  low_energy: 'Her energy is low. Handle dinner or the chores tonight so she can rest.',
  happy: 'She’s having a good day. Celebrate it with her.',
  grateful: 'She’s feeling grateful. Share something you’re thankful for too.',
  energetic: 'She’s feeling energetic. Join her in something she enjoys.',
  calm: 'She’s feeling calm. Protect the peace and enjoy it together.',
};

const SYMPTOM_ADVICE: Record<string, string> = {
  cramps: 'She has cramps: a heat pad, a warm drink and a quiet evening help.',
  pelvic_pain: 'She logged pelvic pain. Ask how she is, and encourage her to see a doctor if it keeps happening.',
  headache: 'She has a headache: keep the house quiet and bring water.',
  fatigue: 'She’s exhausted. Let her sleep in or nap while you take over.',
  insomnia: 'She’s sleeping badly. Help her wind down, and take the early shift if you can.',
  bloating: 'She’s feeling bloated. Skip comments about food or her body, and be kind.',
  preg_nausea: 'She’s nauseous. Keep plain crackers by the bed, and cook strong-smelling food when she isn’t around.',
  preg_heartburn: 'She has heartburn. Help her prop up pillows at night.',
  preg_swelling: 'Her feet are swollen. Encourage her to put them up, and take over jobs that keep her standing.',
  preg_backache: 'Her back or pelvis hurts. Offer a gentle massage and do the lifting.',
  preg_braxton: 'She’s having tightenings. Stay calm with her, and help her time them if she’s unsure.',
  pp_wound_pain: 'She’s healing from birth. Do the lifting, and make sure she rests.',
  pp_breast_pain: 'Feeding is painful for her. Bring water and snacks, and help her find support.',
  hot_flushes: 'She’s having hot flushes. Keep a fan handy and never joke about it.',
  night_sweats: 'Night sweats are breaking her sleep. Keep the bedroom cool and be patient with tiredness.',
  brain_fog: 'She’s struggling with brain fog. Help with reminders without making her feel small.',
  joint_aches: 'Her joints ache. Suggest a gentle walk together.',
};

const PREGNANCY_ACTIONS: Record<1 | 2 | 3, string[]> = {
  1: [
    'Take over cooking and smells that make her sick, and keep easy snacks nearby.',
    'Go with her to her first clinic visit if you can.',
    'Pray with her about the baby and about any fears.',
    'Protect her rest. Early pregnancy is exhausting even when nothing shows.',
  ],
  2: [
    'Go to scans and check-ups together when you can.',
    'Talk and sing to the baby with her; dads bond too.',
    'Tell her she’s beautiful as her body changes, and mean it.',
    'Start planning together for the birth and the first weeks.',
  ],
  3: [
    'Help prepare the home and the hospital bag so she can rest.',
    'Learn the signs of labour and know how you’ll get to the hospital.',
    'Rub her back and feet; carry what she shouldn’t.',
    'Pray over her and the birth each night.',
  ],
};

function postpartumActions(day: number): string[] {
  if (day <= 14) {
    return [
      'Do everything except feeding: nappies, burping, meals, dishes, visitors.',
      'Guard her rest. Let her sleep while you hold the baby.',
      'Expect tears in the first two weeks (the “baby blues”). Be gentle and patient.',
      'Pray over her and the baby, and tell her she’s doing a good job.',
    ];
  }
  if (day <= 42) {
    return [
      'Keep taking night or early-morning shifts where you can.',
      'Ask her every day how she is really doing, then listen.',
      'Go with her to her six-week check if you can, and encourage her to be honest about her mood.',
      'Keep visitors short and protect your family’s rest.',
    ];
  }
  return [
    'Make sure she gets regular time to herself.',
    'Plan a simple date, even at home after the baby sleeps.',
    'Share the mental load: appointments, shopping, planning.',
    'Keep praying together; it holds you through tired seasons.',
  ];
}

const POSTPARTUM_WATCH = [
  'If she seems low, numb, anxious or not herself for more than two weeks, encourage her to see a doctor and offer to go with her.',
  'Get help straight away (call 112 or go to an emergency unit) if she has sudden or heavy bleeding, or feels dizzy or faint.',
  'Get help straight away if she has a fever or shivers with tummy pain, a painful swollen leg, chest pain or breathlessness, or a severe headache.',
  'Get help straight away if she seems confused, sees or hears things that aren’t there, or talks about harming herself or the baby. Stay with her.',
];

const PREGNANCY_WATCH = [
  'Help her contact the clinic straight away if she has any bleeding, fluid leaking, or severe tummy pain.',
  'Also if she has a severe headache, vision problems, or sudden swelling of her face, hands or feet.',
  'Also if the baby is moving less than usual, or she has regular contractions before 37 weeks.',
  'If she is very low or anxious most days, or talks about harming herself, help her get support today.',
];

const MENOPAUSE_ACTIONS = [
  'Learn what perimenopause and menopause involve so she doesn’t have to explain everything.',
  'Be patient with mood changes and poor sleep; they’re hormonal, not personal.',
  'Keep the bedroom cool, and don’t joke about hot flushes.',
  'Encourage her to see a doctor if symptoms are affecting her life, and offer to go with her.',
  'Remind her she is beautiful and valued in this season.',
];

const PRAYERS = [
  'Lord, help me love her the way You love us: with patience, kindness and sacrifice.',
  'Father, show me how to serve her well this week, and give me eyes to see what she needs.',
  'Jesus, make our relationship a place of peace, a cord of three strands with You at the centre.',
  'Lord, protect her body, her mind and her heart, and help me carry what I can.',
];
const VERSES: PassageId[] = ['cor1_13_4_7', 'rom_12_10', 'gal_6_2', 'eccl_4_12', 'eph_4_2_3', 'phil_2_3_4'];

export function partnerAdvice(view: SharedView, today: ISODate): PartnerAdvice {
  const pick = <T,>(list: T[]) => list[Math.abs(Number(today.replace(/-/g, ''))) % list.length];
  let season = 'This week';
  let summary = 'She hasn’t shared her cycle or life stage, so here are ways to love her well any day.';
  let actions: string[] = [
    'Ask her: “What would help you most this week?” Then do it.',
    'Pray for her by name, and tell her you did.',
    'Take one task off her plate without being asked.',
  ];
  let watchFor: string[] | null = null;

  if (view.lifeStage === 'pregnancy' && view.dueDate) {
    const p = pregnancyProgress(view.dueDate, today);
    const g = weekGuide(p.week);
    season = `Week ${p.week} of pregnancy`;
    summary = `Your baby is about the size of ${g.size}. ${g.body}`;
    actions = PREGNANCY_ACTIONS[p.trimester];
    watchFor = PREGNANCY_WATCH;
  } else if (view.lifeStage === 'postpartum' && view.babyBirthDate) {
    const day = postpartumDay(view.babyBirthDate, today);
    season = day <= 42 ? `Day ${day} after the birth` : `Week ${Math.ceil(day / 7)} after the birth`;
    summary =
      day <= 14
        ? 'Her body is recovering from birth, she’s feeding and sleeping in snatches, and hormones are shifting fast. Many mums feel weepy in these first days.'
        : 'She’s still recovering, and broken sleep adds up. Postnatal depression can begin any time in the first year, so keep checking in.';
    actions = postpartumActions(day);
    watchFor = POSTPARTUM_WATCH;
  } else if (view.lifeStage === 'menopause') {
    season = 'Perimenopause or menopause';
    summary = 'Her hormones are changing, which can affect sleep, temperature, mood, energy and concentration. Every woman’s experience is different.';
    actions = MENOPAUSE_ACTIONS;
  } else {
    const now = cycleNow(view, today);
    if (now) {
      const a = PHASE_ADVICE[now.phase];
      season = `${a.season} · day ${now.cycleDay}`;
      summary = `${a.summary} Every woman is different, so ask her how she really feels.`;
      actions = a.actions;
    }
  }

  // Today's shared mood and symptoms come first: they're the most specific.
  const recent = view.loggedOn && diffDays(view.loggedOn, today) <= 1;
  const specific = recent
    ? [
        ...(view.moods ?? []).map((m) => MOOD_ADVICE[m]).filter(Boolean),
        ...(view.symptoms ?? []).map((s) => SYMPTOM_ADVICE[s]).filter(Boolean),
      ]
    : [];

  return {
    season,
    summary,
    actions: [...new Set([...specific.slice(0, 3), ...actions])].slice(0, 6),
    watchFor,
    passageId: pick(VERSES),
    prayer: pick(PRAYERS),
  };
}

/** What she has shared, as plain words for his screen. */
export function sharedSummary(view: SharedView): string {
  const parts: string[] = [];
  if (view.lifeStage) parts.push('life stage');
  if (view.cycleStart) parts.push('cycle phase');
  if (view.periodDays) parts.push('calendar');
  if (view.fertileShared) parts.push('fertile window');
  if (view.todayShared) parts.push('today’s cycle guide');
  if (view.moods) parts.push('mood');
  if (view.symptoms) parts.push('symptoms');
  if (parts.length === 0) return 'She hasn’t shared any details yet. You’ll still get ways to love her well.';
  return `She’s sharing: ${parts.join(', ')}.`;
}

export const PARTNER_FOOTER = 'She chooses what you see. Her private logs, journal and prayers stay private.';
