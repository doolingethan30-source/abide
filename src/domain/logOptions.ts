import type { Flow } from './cycle';

export interface Option<T extends string = string> {
  id: T;
  label: string;
}

export const FLOW_OPTIONS: Option<Flow>[] = [
  { id: 'none', label: 'None' },
  { id: 'spotting', label: 'Spotting' },
  { id: 'light', label: 'Light' },
  { id: 'medium', label: 'Medium' },
  { id: 'heavy', label: 'Heavy' },
];

export const SYMPTOM_OPTIONS = [
  { id: 'cramps', label: 'Cramps' },
  { id: 'headache', label: 'Headache' },
  { id: 'fatigue', label: 'Fatigue' },
  { id: 'bloating', label: 'Bloating' },
  { id: 'acne', label: 'Acne' },
  { id: 'tender_breasts', label: 'Tender breasts' },
  { id: 'cravings', label: 'Cravings' },
  { id: 'backache', label: 'Backache' },
  { id: 'insomnia', label: 'Insomnia' },
  { id: 'nausea', label: 'Nausea' },
  { id: 'dizziness', label: 'Dizziness' },
  { id: 'pelvic_pain', label: 'Pelvic pain' },
  { id: 'migraine', label: 'Migraine' },
  { id: 'constipation', label: 'Constipation' },
  { id: 'diarrhoea', label: 'Diarrhoea' },
] as const satisfies readonly Option[];
export type SymptomId = (typeof SYMPTOM_OPTIONS)[number]['id'];

/** Skin and hair, logged with her symptoms. Acne keeps its original id so nothing already logged changes. */
export const SKIN_HAIR_OPTIONS = [
  { id: 'acne', label: 'Breakouts' },
  { id: 'oily_skin', label: 'Oily skin' },
  { id: 'dry_skin', label: 'Dry skin' },
  { id: 'glowing_skin', label: 'Glowing skin' },
  { id: 'oily_hair', label: 'Oily hair' },
  { id: 'dry_hair', label: 'Dry hair' },
  { id: 'hair_shedding', label: 'More hair falling' },
  { id: 'good_hair_day', label: 'Good hair day' },
  { id: 'sensitive_skin', label: 'Sensitive skin' },
  { id: 'itchy_skin', label: 'Itchy skin' },
  { id: 'dull_skin', label: 'Dull skin' },
  { id: 'puffy_face', label: 'Puffy face' },
  { id: 'brittle_nails', label: 'Brittle nails' },
  { id: 'itchy_scalp', label: 'Itchy scalp' },
] as const satisfies readonly Option[];
export const SKIN_HAIR_IDS: ReadonlySet<string> = new Set(SKIN_HAIR_OPTIONS.map((o) => o.id));

/** How her energy is today. Kept privately on her own day; never shared with a partner. */
export const ENERGY_OPTIONS = [
  { id: 'drained', label: 'Drained' },
  { id: 'low', label: 'Low' },
  { id: 'steady', label: 'Steady' },
  { id: 'high', label: 'High' },
  { id: 'buzzing', label: 'Buzzing' },
] as const satisfies readonly Option[];

/** Desire, for adults only. Kept privately on her own day; never shared with a partner. */
export const DESIRE_OPTIONS = [
  { id: 'none', label: 'Not at all' },
  { id: 'low', label: 'Lower than usual' },
  { id: 'typical', label: 'Typical for me' },
  { id: 'high', label: 'Higher than usual' },
  { id: 'strong', label: 'Really strong' },
] as const satisfies readonly Option[];

/** Extra groups kept privately on her own day (never shared): sleep, tummy and appetite, discharge, period details. */
export const SLEEP_OPTIONS = [
  { id: 'slept_well', label: 'Slept well' },
  { id: 'hard_to_fall_asleep', label: 'Hard to fall asleep' },
  { id: 'woke_often', label: 'Woke up a lot' },
  { id: 'woke_early', label: 'Woke too early' },
  { id: 'woke_tired', label: 'Woke up tired' },
  { id: 'vivid_dreams', label: 'Vivid dreams' },
  { id: 'night_sweats', label: 'Night sweats' },
  { id: 'restless_legs', label: 'Restless legs' },
  { id: 'napped', label: 'Needed a nap' },
  { id: 'slept_a_lot', label: 'Slept a lot' },
] as const satisfies readonly Option[];

export const TUMMY_OPTIONS = [
  { id: 'big_appetite', label: 'Bigger appetite' },
  { id: 'small_appetite', label: 'Smaller appetite' },
  { id: 'sweet_craving', label: 'Craving sweet' },
  { id: 'salty_craving', label: 'Craving salty' },
  { id: 'carb_craving', label: 'Craving carbs' },
  { id: 'chocolate_craving', label: 'Craving chocolate' },
  { id: 'very_thirsty', label: 'Very thirsty' },
  { id: 'gassy', label: 'Gassy' },
  { id: 'heartburn', label: 'Heartburn' },
  { id: 'queasy_hungry', label: 'Queasy when hungry' },
  { id: 'sensitive_tummy', label: 'Sensitive tummy' },
  { id: 'comfort_eating', label: 'Comfort eating' },
] as const satisfies readonly Option[];

export const DISCHARGE_OPTIONS = [
  { id: 'dry', label: 'Dry' },
  { id: 'sticky', label: 'Sticky' },
  { id: 'creamy', label: 'Creamy' },
  { id: 'watery', label: 'Watery' },
  { id: 'egg_white', label: 'Egg-white, stretchy' },
  { id: 'more_than_usual', label: 'More than usual' },
  { id: 'itchy', label: 'Itchy' },
  { id: 'different_smell', label: 'Different smell' },
  { id: 'unusual_colour', label: 'Unusual colour' },
] as const satisfies readonly Option[];

export const PERIOD_DETAIL_OPTIONS = [
  { id: 'bright_red', label: 'Bright red' },
  { id: 'dark_red', label: 'Dark red' },
  { id: 'brown', label: 'Brown' },
  { id: 'pink', label: 'Pink or watery' },
  { id: 'small_clots', label: 'Small clots' },
  { id: 'large_clots', label: 'Large clots' },
  { id: 'spotting_before', label: 'Spotting before' },
  { id: 'spotting_after', label: 'Spotting after' },
  { id: 'leaked', label: 'Leaked through' },
  { id: 'changed_often', label: 'Changed often' },
] as const satisfies readonly Option[];

export type ExtraListKey = 'sleep' | 'tummy' | 'discharge' | 'period';
export const EXTRA_LISTS: Record<ExtraListKey, readonly Option[]> = {
  sleep: SLEEP_OPTIONS,
  tummy: TUMMY_OPTIONS,
  discharge: DISCHARGE_OPTIONS,
  period: PERIOD_DETAIL_OPTIONS,
};

/** Read a private multi choice, keeping only ids we know. */
export function extraList(extras: Record<string, unknown> | null | undefined, key: ExtraListKey): string[] {
  const v = extras?.[key];
  if (!Array.isArray(v)) return [];
  const ids = new Set(EXTRA_LISTS[key].map((o) => o.id));
  return v.filter((x): x is string => typeof x === 'string' && ids.has(x));
}

export function withExtraList(extras: Record<string, unknown> | null | undefined, key: ExtraListKey, value: readonly string[]): Record<string, unknown> {
  const next = { ...(extras ?? {}) };
  if (value.length) next[key] = [...value];
  else delete next[key];
  return next;
}

/** Read a private single choice (energy, desire) from a day's extras, ignoring anything unrecognised. */
export function extraChoice(extras: Record<string, unknown> | null | undefined, key: 'energy' | 'desire'): string | null {
  const v = extras?.[key];
  const list: readonly Option[] = key === 'energy' ? ENERGY_OPTIONS : DESIRE_OPTIONS;
  return typeof v === 'string' && list.some((o) => o.id === v) ? v : null;
}

/** Set or clear a private single choice, leaving every other extra as it was. */
export function withExtraChoice(extras: Record<string, unknown> | null | undefined, key: 'energy' | 'desire', value: string | null): Record<string, unknown> {
  const next = { ...(extras ?? {}) };
  if (value) next[key] = value;
  else delete next[key];
  return next;
}

export const PREGNANCY_SYMPTOM_OPTIONS = [
  { id: 'preg_nausea', label: 'Morning sickness' },
  { id: 'preg_heartburn', label: 'Heartburn' },
  { id: 'preg_swelling', label: 'Swelling' },
  { id: 'preg_backache', label: 'Back or pelvic pain' },
  { id: 'preg_leg_cramps', label: 'Leg cramps' },
  { id: 'preg_braxton', label: 'Tightenings' },
  { id: 'preg_constipation', label: 'Constipation' },
  { id: 'preg_breathless', label: 'Breathless' },
  { id: 'fatigue', label: 'Fatigue' },
  { id: 'headache', label: 'Headache' },
  { id: 'insomnia', label: 'Insomnia' },
] as const satisfies readonly Option[];

export const POSTPARTUM_SYMPTOM_OPTIONS = [
  { id: 'pp_wound_pain', label: 'Stitches or wound pain' },
  { id: 'pp_breast_pain', label: 'Breast pain' },
  { id: 'pp_night_sweats', label: 'Night sweats' },
  { id: 'pp_leaking', label: 'Leaking urine' },
  { id: 'pp_hair_loss', label: 'Hair loss' },
  { id: 'fatigue', label: 'Fatigue' },
  { id: 'headache', label: 'Headache' },
  { id: 'backache', label: 'Backache' },
] as const satisfies readonly Option[];

export const MENOPAUSE_SYMPTOM_OPTIONS = [
  { id: 'hot_flushes', label: 'Hot flushes' },
  { id: 'night_sweats', label: 'Night sweats' },
  { id: 'brain_fog', label: 'Brain fog' },
  { id: 'joint_aches', label: 'Joint aches' },
  { id: 'vaginal_dryness', label: 'Vaginal dryness' },
  { id: 'palpitations', label: 'Palpitations' },
  { id: 'insomnia', label: 'Insomnia' },
  { id: 'headache', label: 'Headache' },
  { id: 'fatigue', label: 'Fatigue' },
  { id: 'bloating', label: 'Bloating' },
] as const satisfies readonly Option[];

type StageKey = 'cycle' | 'pregnancy' | 'postpartum' | 'menopause';
const STAGE_SYMPTOMS: Record<StageKey, readonly Option[]> = {
  cycle: SYMPTOM_OPTIONS,
  pregnancy: PREGNANCY_SYMPTOM_OPTIONS,
  postpartum: POSTPARTUM_SYMPTOM_OPTIONS,
  menopause: MENOPAUSE_SYMPTOM_OPTIONS,
};
/** More everyday body symptoms, shown for the monthly cycle. Not part of the guided symptom library. */
export const MORE_BODY_OPTIONS = [
  { id: 'sore_muscles', label: 'Sore muscles' },
  { id: 'sore_joints', label: 'Achy joints' },
  { id: 'heavy_legs', label: 'Heavy legs' },
  { id: 'swelling', label: 'Swollen hands or feet' },
  { id: 'cold_hands_feet', label: 'Cold hands and feet' },
  { id: 'feeling_hot', label: 'Feeling hot' },
  { id: 'foggy_head', label: 'Brain fog' },
  { id: 'lightheaded', label: 'Lightheaded' },
  { id: 'heart_flutter', label: 'Heart fluttering' },
  { id: 'sore_throat', label: 'Sore throat' },
  { id: 'bladder_urgency', label: 'Needing to pee a lot' },
  { id: 'hip_ache', label: 'Hip or thigh ache' },
  { id: 'sensitive_smell', label: 'Sensitive to smells' },
  { id: 'clumsy', label: 'Clumsy or off balance' },
] as const satisfies readonly Option[];

export const ALL_SYMPTOM_OPTIONS: readonly Option[] = [
  ...SYMPTOM_OPTIONS,
  ...PREGNANCY_SYMPTOM_OPTIONS,
  ...POSTPARTUM_SYMPTOM_OPTIONS,
  ...MENOPAUSE_SYMPTOM_OPTIONS,
  ...SKIN_HAIR_OPTIONS,
  ...MORE_BODY_OPTIONS,
].filter((o, i, a) => a.findIndex((x) => x.id === o.id) === i);

/** Symptoms for her stage, plus anything already logged that isn't in that list (so nothing disappears). */
export function symptomOptionsFor(stage: StageKey, alreadyChosen: readonly string[]): Option[] {
  const base: Option[] = [...STAGE_SYMPTOMS[stage]];
  for (const id of alreadyChosen) {
    if (!base.some((o) => o.id === id)) {
      const extra = ALL_SYMPTOM_OPTIONS.find((o) => o.id === id);
      if (extra) base.push(extra);
    }
  }
  return base;
}

export const MOOD_OPTIONS = [
  { id: 'calm', label: 'Calm' },
  { id: 'happy', label: 'Happy' },
  { id: 'energetic', label: 'Energetic' },
  { id: 'grateful', label: 'Grateful' },
  { id: 'irritable', label: 'Irritable' },
  { id: 'sad', label: 'Sad' },
  { id: 'anxious', label: 'Anxious' },
  { id: 'low_energy', label: 'Low energy' },
  { id: 'self_critical', label: 'Self-critical' },
  { id: 'insecure', label: 'Insecure' },
  { id: 'overwhelmed', label: 'Overwhelmed' },
  { id: 'tearful', label: 'Tearful' },
  { id: 'grounded', label: 'Grounded' },
  { id: 'focused', label: 'Focused' },
  { id: 'social', label: 'Social' },
  { id: 'withdrawn', label: 'Wanting time alone' },
  { id: 'overthinking', label: 'Overthinking' },
  { id: 'guilty', label: 'Feeling guilty' },
  { id: 'mood_swings', label: 'Mood swings' },
] as const satisfies readonly Option[];
export const MORE_MOOD_OPTIONS = [
  { id: 'content', label: 'Content' },
  { id: 'peaceful', label: 'Peaceful' },
  { id: 'hopeful', label: 'Hopeful' },
  { id: 'confident', label: 'Confident' },
  { id: 'motivated', label: 'Motivated' },
  { id: 'creative', label: 'Creative' },
  { id: 'loved', label: 'Loved' },
  { id: 'playful', label: 'Playful' },
  { id: 'sensitive_mood', label: 'Extra sensitive' },
  { id: 'emotional', label: 'Emotional' },
  { id: 'restless', label: 'Restless' },
  { id: 'bored', label: 'Bored' },
  { id: 'lonely', label: 'Lonely' },
  { id: 'angry', label: 'Angry' },
  { id: 'frustrated', label: 'Frustrated' },
  { id: 'nervous', label: 'Nervous' },
  { id: 'numb', label: 'Numb' },
  { id: 'jealous', label: 'Jealous' },
  { id: 'clingy', label: 'Clingy' },
  { id: 'forgetful', label: 'Forgetful' },
] as const satisfies readonly Option[];
export const ALL_MOOD_OPTIONS: readonly Option[] = [...MOOD_OPTIONS, ...MORE_MOOD_OPTIONS];
export type MoodId = (typeof MOOD_OPTIONS)[number]['id'];

/** "How is your soul?" — each scale runs 1 (left) … 5 (right). */
export const SOUL_SCALES = [
  { id: 'closeness', left: 'Far from God', right: 'Close to God' },
  { id: 'peace', left: 'Heavy or unsettled', right: 'At peace' },
  { id: 'prayer', left: 'Struggling to pray', right: 'Prayed with ease' },
  { id: 'hunger', left: 'Spiritually dry', right: 'Hungry for the Word' },
] as const;
export type SoulScaleId = (typeof SOUL_SCALES)[number]['id'];

export const SOUL_CHIPS = [
  { id: 'grateful', label: 'Grateful' },
  { id: 'joyful', label: 'Joyful' },
  { id: 'convicted', label: 'Convicted' },
  { id: 'weary', label: 'Weary' },
  { id: 'spiritual_attack', label: 'Under spiritual attack' },
] as const satisfies readonly Option[];
export type SoulChipId = (typeof SOUL_CHIPS)[number]['id'];

export type SoulScores = Partial<Record<SoulScaleId, number>>;

/** The fields of a day's log that the domain logic cares about. */
export interface DayLog {
  date: string;
  flow: Flow | null;
  symptoms: string[];
  moods: string[];
  soul: SoulScores;
  soulChips: string[];
  notes?: string | null;
  /** structured extras for life stages, e.g. { postpartum: { sleep, bleeding } } */
  extras?: Record<string, unknown> | null;
}

export function labelFor(options: readonly Option[], id: string): string {
  return options.find((o) => o.id === id)?.label ?? id;
}

export function isEmptyLog(log: Omit<DayLog, 'date'>): boolean {
  return (
    (!log.flow || log.flow === 'none') &&
    log.symptoms.length === 0 &&
    log.moods.length === 0 &&
    Object.values(log.soul).every((v) => v == null) &&
    log.soulChips.length === 0 &&
    !log.notes?.trim() &&
    Object.keys(log.extras ?? {}).length === 0
  );
}
