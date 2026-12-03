/**
 * "For you today": what she seems to need, worked out from what she has
 * logged recently, her cycle phase and her life stage. Used to tailor the
 * Body and mood guide, Steady my heart, wellness reads and worship songs.
 *
 * Two rules everywhere it is used:
 *  - Personal: the order and choices come from her own logs, and a per-person
 *    number (from her account) means two women never see identical days.
 *  - Fresh: anything picked "for today" moves on every day, so it is never
 *    the same as yesterday, even if she logs the same thing.
 * Nothing here diagnoses; it only chooses which encouragement to show first.
 */
import type { Phase } from './cycle';
import { addDays, diffDays, toDayNumber, type ISODate } from './dates';
import { ENTRIES, type Theme } from './dailyEncouragement';
import type { LifeStage } from './lifeStage';
import type { DayLog } from './logOptions';

export type SteadyId = 'anxious' | 'angry' | 'sad' | 'overwhelmed' | 'ashamed' | 'lonely' | 'numb';
export type NeedMood = 'anxious' | 'heavy' | 'weary' | 'self_critical' | 'energetic' | 'grateful' | 'spiritual_attack';

type LogLike = Pick<DayLog, 'date' | 'symptoms' | 'moods'> & Partial<Pick<DayLog, 'soul' | 'soulChips' | 'flow'>>;

export interface Needs {
  /** logged moods and symptoms, most relevant first (recent and repeated count more) */
  focusIds: string[];
  /** encouragement themes, most needed first */
  themes: Theme[];
  /** Steady my heart feelings, most needed first (always all seven) */
  steady: SteadyId[];
  /** worship-song moods, most needed first (always all seven) */
  songMoods: NeedMood[];
  /** true when the choices come from her own recent logs, not just her phase or stage */
  fromLogs: boolean;
  /** a short, plain reason to show her, e.g. "because you logged feeling anxious" */
  reason: string | null;
  phase: Phase | null;
  stage: LifeStage;
}

/** Recent days count most: today 3, yesterday 2.5, then fading over a week. */
const DAY_WEIGHTS = [3, 2.5, 1.6, 1.2, 0.9, 0.7, 0.5];

const STEADY_ORDER: SteadyId[] = ['anxious', 'overwhelmed', 'sad', 'angry', 'ashamed', 'lonely', 'numb'];
const SONG_ORDER: NeedMood[] = ['anxious', 'heavy', 'weary', 'self_critical', 'spiritual_attack', 'grateful', 'energetic'];
const THEME_ORDER: Theme[] = ['anxious', 'sad', 'weary', 'pain', 'frustrated', 'worth', 'discomfort', 'joy', 'general'];

const MOOD_TO_STEADY: Record<string, SteadyId[]> = {
  anxious: ['anxious'],
  overwhelmed: ['overwhelmed', 'anxious'],
  irritable: ['angry'],
  sad: ['sad', 'lonely'],
  tearful: ['sad'],
  self_critical: ['ashamed'],
  insecure: ['ashamed', 'lonely'],
  low_energy: ['numb', 'overwhelmed'],
};
const CHIP_TO_STEADY: Record<string, SteadyId[]> = {
  weary: ['overwhelmed', 'numb'],
  spiritual_attack: ['anxious'],
  convicted: ['ashamed'],
};
const MOOD_TO_SONG: Record<string, NeedMood[]> = {
  anxious: ['anxious'],
  overwhelmed: ['anxious', 'weary'],
  irritable: ['heavy'],
  sad: ['heavy'],
  tearful: ['heavy'],
  self_critical: ['self_critical'],
  insecure: ['self_critical'],
  low_energy: ['weary'],
  grateful: ['grateful'],
  happy: ['grateful', 'energetic'],
  calm: ['grateful'],
  energetic: ['energetic'],
};
const CHIP_TO_SONG: Record<string, NeedMood[]> = {
  spiritual_attack: ['spiritual_attack'],
  weary: ['weary'],
  grateful: ['grateful'],
  joyful: ['grateful', 'energetic'],
  convicted: ['self_critical'],
};
const THEME_TO_STEADY: Partial<Record<Theme, SteadyId[]>> = {
  anxious: ['anxious'], sad: ['sad'], weary: ['overwhelmed'], frustrated: ['angry'], worth: ['ashamed'], pain: ['overwhelmed'],
};
const THEME_TO_SONG: Partial<Record<Theme, NeedMood[]>> = {
  anxious: ['anxious'], sad: ['heavy'], weary: ['weary'], pain: ['weary', 'heavy'], frustrated: ['heavy'], worth: ['self_critical'], joy: ['grateful'],
};

/** When she hasn't logged anything lately, lean on what's common in her phase or stage. */
const PHASE_HINTS: Record<Phase, { themes: Theme[]; steady: SteadyId[]; songs: NeedMood[]; why: string }> = {
  menstrual: { themes: ['weary', 'pain'], steady: ['overwhelmed', 'numb'], songs: ['weary'], why: 'for your period days' },
  follicular: { themes: ['joy', 'general'], steady: ['overwhelmed'], songs: ['energetic', 'grateful'], why: 'for the days after your period' },
  ovulation: { themes: ['joy', 'general'], steady: ['anxious'], songs: ['grateful', 'energetic'], why: 'for this point in your cycle' },
  luteal: { themes: ['anxious', 'frustrated'], steady: ['anxious', 'angry'], songs: ['anxious', 'heavy'], why: 'for the days before your period' },
};
const STAGE_HINTS: Partial<Record<LifeStage, { themes: Theme[]; steady: SteadyId[]; songs: NeedMood[]; why: string }>> = {
  pregnancy: { themes: ['anxious', 'weary'], steady: ['anxious', 'overwhelmed'], songs: ['anxious', 'grateful'], why: 'for your pregnancy' },
  postpartum: { themes: ['weary', 'sad'], steady: ['overwhelmed', 'lonely'], songs: ['weary', 'heavy'], why: 'for life with your new baby' },
  menopause: { themes: ['weary', 'frustrated'], steady: ['angry', 'numb'], songs: ['weary', 'grateful'], why: 'for this season of change' },
};

function rank<T extends string>(scores: Map<T, number>, order: readonly T[]): T[] {
  return [...order].sort((a, b) => (scores.get(b) ?? 0) - (scores.get(a) ?? 0) || order.indexOf(a) - order.indexOf(b));
}
function add<T>(m: Map<T, number>, k: T, w: number) {
  m.set(k, (m.get(k) ?? 0) + w);
}

const MOOD_WORDS: Record<string, string> = {
  anxious: 'anxious', overwhelmed: 'overwhelmed', irritable: 'irritable', sad: 'sad', tearful: 'tearful', self_critical: 'self-critical',
  insecure: 'insecure', low_energy: 'low on energy', grateful: 'grateful', happy: 'happy', calm: 'calm', energetic: 'energetic',
};

export function needsFor(params: {
  logs: readonly LogLike[];
  today: ISODate;
  phase?: Phase | null;
  stage?: LifeStage;
}): Needs {
  const { logs, today } = params;
  const phase = params.phase ?? null;
  const stage = params.stage ?? 'cycle';
  const focus = new Map<string, number>();
  const themes = new Map<Theme, number>();
  const steady = new Map<SteadyId, number>();
  const songs = new Map<NeedMood, number>();
  let topMood: { id: string; w: number; ago: number } | null = null;

  for (const log of logs) {
    const ago = diffDays(log.date, today);
    if (ago < 0 || ago >= DAY_WEIGHTS.length) continue;
    const w = DAY_WEIGHTS[ago];
    for (const m of log.moods) {
      add(focus, m, w * 1.2);
      const t = ENTRIES[m]?.theme;
      if (t) add(themes, t, w * 1.2);
      for (const s of MOOD_TO_STEADY[m] ?? []) add(steady, s, w);
      for (const s of MOOD_TO_SONG[m] ?? []) add(songs, s, w);
      if (ENTRIES[m]?.theme !== 'joy' && (!topMood || w > topMood.w)) topMood = { id: m, w, ago };
    }
    for (const s of log.symptoms) {
      add(focus, s, w);
      const t = ENTRIES[s]?.theme;
      if (t) {
        add(themes, t, w);
        for (const x of THEME_TO_STEADY[t] ?? []) add(steady, x, w * 0.5);
        for (const x of THEME_TO_SONG[t] ?? []) add(songs, x, w * 0.5);
      }
    }
    for (const c of log.soulChips ?? []) {
      for (const s of CHIP_TO_STEADY[c] ?? []) add(steady, s, w * 0.8);
      for (const s of CHIP_TO_SONG[c] ?? []) add(songs, s, w * 0.8);
    }
    const soul = log.soul ?? {};
    if ((soul.peace ?? 5) <= 2) { add(steady, 'anxious', w * 0.6); add(songs, 'anxious', w * 0.5); add(themes, 'anxious', w * 0.4); }
    if ((soul.closeness ?? 5) <= 2) { add(steady, 'lonely', w * 0.6); add(songs, 'spiritual_attack', w * 0.3); add(songs, 'heavy', w * 0.3); }
    if ((soul.prayer ?? 5) <= 2 || (soul.hunger ?? 5) <= 2) { add(steady, 'numb', w * 0.5); add(songs, 'weary', w * 0.3); }
  }

  const fromLogs = focus.size > 0 || steady.size > 0;
  // Her phase and stage always count a little, and decide things when she hasn't logged.
  const hint = (stage !== 'cycle' ? STAGE_HINTS[stage] : null) ?? (phase ? PHASE_HINTS[phase] : null);
  if (hint) {
    const hw = fromLogs ? 0.4 : 1;
    hint.themes.forEach((t, i) => add(themes, t, hw * (1 - i * 0.2)));
    hint.steady.forEach((t, i) => add(steady, t, hw * (1 - i * 0.2)));
    hint.songs.forEach((t, i) => add(songs, t, hw * (1 - i * 0.2)));
  }

  const focusIds = [...focus.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  const found = topMood as { id: string; w: number; ago: number } | null;
  const reason = found && MOOD_WORDS[found.id]
    ? `Because you logged feeling ${MOOD_WORDS[found.id]}${found.ago === 0 ? ' today' : found.ago === 1 ? ' yesterday' : ' recently'}`
    : focusIds.length
      ? 'Because of what you’ve logged recently'
      : hint
        ? `Chosen ${hint.why}`
        : null;

  return {
    focusIds,
    themes: rank(themes, THEME_ORDER).filter((t) => (themes.get(t) ?? 0) > 0).concat(themes.size ? [] : ['general']),
    steady: rank(steady, STEADY_ORDER),
    songMoods: rank(songs, SONG_ORDER),
    fromLogs,
    reason,
    phase,
    stage,
  };
}

/** A stable per-person number from her account id (FNV-1a). */
export function personSeed(userId: string | null | undefined): number {
  if (!userId) return 0;
  let h = 0x811c9dc5;
  for (let i = 0; i < userId.length; i++) {
    h ^= userId.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % 100_003;
}

function keyOffset(key: string): number {
  let h = 7;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h % 9_973;
}

/**
 * Today's pick from a list for this person. Moves on by one each day, so it
 * is never the same as yesterday (for lists of two or more). The key gives
 * each kind of thing its own starting point, so the parts of a day change
 * independently and the full combination rarely repeats.
 */
export function pickDaily<T>(list: readonly T[], date: ISODate, seed: number, key: string): T {
  const n = toDayNumber(date) + seed + keyOffset(key);
  return list[((n % list.length) + list.length) % list.length];
}

/** The same list in today's order for this person (rotated, so the first item changes daily). */
export function rotateDaily<T>(list: readonly T[], date: ISODate, seed: number, key: string): T[] {
  if (list.length < 2) return [...list];
  const start = list.indexOf(pickDaily(list, date, seed, key));
  return [...list.slice(start), ...list.slice(0, start)];
}

/**
 * Today's choice among things that fit her needs: walks through the best
 * matches day by day, so she gets a different one each day but always one
 * that fits. `ranked` should be best first.
 */
export function pickFromBest<T>(ranked: readonly T[], date: ISODate, seed: number, key: string, poolSize = 3): T {
  const pool = ranked.slice(0, Math.max(2, Math.min(poolSize, ranked.length)));
  return pickDaily(pool, date, seed, key);
}

/** Yesterday, for tests and "not the same as yesterday" checks. */
export const yesterdayOf = (d: ISODate) => addDays(d, -1);

// ── Body and mood guide ────────────────────────────────────────────────────

/** Guides worth a look in each phase or stage when she hasn't logged anything. */
export const GUIDE_HINTS: { phase: Record<Phase, string[]>; stage: Partial<Record<LifeStage, string[]>> } = {
  phase: {
    menstrual: ['cramps', 'fatigue', 'low_energy', 'backache', 'headache'],
    follicular: ['acne', 'overwhelmed', 'insomnia', 'headache'],
    ovulation: ['pelvic_pain', 'tender_breasts', 'bloating', 'anxious'],
    luteal: ['bloating', 'cravings', 'irritable', 'anxious', 'tender_breasts', 'sad'],
  },
  stage: {
    pregnancy: ['preg_nausea', 'fatigue', 'preg_heartburn', 'preg_backache', 'insomnia', 'anxious'],
    postpartum: ['fatigue', 'pp_wound_pain', 'pp_breast_pain', 'sad', 'overwhelmed', 'pp_hair_loss'],
    menopause: ['hot_flushes', 'night_sweats', 'brain_fog', 'insomnia', 'joint_aches', 'irritable'],
  },
};

/**
 * Up to `count` guide ids for today, most relevant first: what she has logged
 * comes first; the rest are filled from her phase or stage, rotating daily so
 * the suggestions keep changing.
 */
export function guidesForToday(needs: Needs, hasGuide: (id: string) => boolean, date: ISODate, seed: number, count = 3): string[] {
  const logged = needs.focusIds.filter(hasGuide);
  const hints = (needs.stage !== 'cycle' ? GUIDE_HINTS.stage[needs.stage] : needs.phase ? GUIDE_HINTS.phase[needs.phase] : null)
    ?? ['fatigue', 'anxious', 'headache', 'insomnia', 'overwhelmed'];
  const fill = rotateDaily(hints.filter((h) => hasGuide(h) && !logged.includes(h)), date, seed, 'guide-hints');
  // When she logged lots, still rotate which of them leads, so the top changes daily.
  const lead = logged.length > count ? rotateDaily(logged.slice(0, count + 2), date, seed, 'guide-logged') : logged;
  return [...lead, ...fill].slice(0, count);
}
