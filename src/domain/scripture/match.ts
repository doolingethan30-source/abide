import type { Phase } from '../cycle';
import { toDayNumber, ISODate } from '../dates';
import type { DayLog } from '../logOptions';
import type { SongMood } from '../songs/moods';
import { DAILY_ROTATION, PassageId } from './references';

export interface VerseMatch {
  passageId: PassageId;
  /** one gentle line shown under the verse */
  line: string;
  /** which worship-song mood to link to */
  songMood: SongMood;
  /** short internal reason, used for analytics-free debugging and tests */
  reason: string;
}

const PAIN_SYMPTOMS = ['cramps', 'pelvic_pain', 'backache', 'headache'];

const has = (list: string[], ...ids: string[]) => ids.some((id) => list.includes(id));
const low = (n: number | undefined) => n !== undefined && n !== null && n <= 2;

const PHASE_DEFAULT: Record<Phase, VerseMatch> = {
  menstrual: { passageId: 'ps_46_10', line: 'Stillness is not falling behind. It is where you hear Him.', songMood: 'weary', reason: 'phase:menstrual' },
  follicular: { passageId: 'lam_3_22_23', line: 'New mercies, new strength. Today is a fresh page.', songMood: 'grateful', reason: 'phase:follicular' },
  ovulation: { passageId: 'eph_2_10', line: 'Your energy is a gift. Spend it on what He has prepared for you.', songMood: 'energetic', reason: 'phase:ovulation' },
  luteal: { passageId: 'col_3_12', line: 'Clothe yourself in kindness, and that includes kindness to you.', songMood: 'heavy', reason: 'phase:luteal' },
};

/**
 * Pick one verse for what she logged. Rules run in priority order: the most
 * tender need wins (spiritual attack, anxiety, feeling far from God, …), and
 * if nothing stands out the verse follows her cycle phase.
 */
export function matchVerse(log: Pick<DayLog, 'moods' | 'symptoms' | 'soul' | 'soulChips'>, phase: Phase | null): VerseMatch {
  const { moods, symptoms, soul, soulChips } = log;

  if (has(soulChips, 'spiritual_attack')) {
    return { passageId: 'eph_6_10_11', line: 'You are not fighting alone, and you are not fighting unarmed.', songMood: 'spiritual_attack', reason: 'chip:spiritual_attack' };
  }
  if (has(moods, 'anxious', 'overwhelmed') || low(soul.peace)) {
    return { passageId: 'phil_4_6_7', line: 'You can hand Him the whole list, even the parts that feel silly.', songMood: 'anxious', reason: 'anxious' };
  }
  if (low(soul.closeness)) {
    return { passageId: 'jas_4_8', line: 'Feeling far isn’t the same as being far.', songMood: 'heavy', reason: 'far_from_god' };
  }
  if (has(soulChips, 'weary') || has(moods, 'low_energy') || has(symptoms, 'fatigue')) {
    return { passageId: 'matt_11_28', line: 'You don’t have to earn rest. It is offered.', songMood: 'weary', reason: 'weary' };
  }
  if (has(symptoms, ...PAIN_SYMPTOMS)) {
    return { passageId: 'cor2_12_9', line: 'Pain isn’t a sign that you’re failing. His grace meets you right here.', songMood: 'weary', reason: 'pain' };
  }
  if (has(moods, 'self_critical', 'insecure')) {
    return { passageId: 'ps_139_14', line: 'You were made with care, not by accident.', songMood: 'self_critical', reason: 'self_critical' };
  }
  if (has(moods, 'sad', 'tearful')) {
    return { passageId: 'ps_34_18', line: 'He comes close to the brokenhearted. He is close to you now.', songMood: 'heavy', reason: 'sad' };
  }
  if (has(soulChips, 'convicted')) {
    return { passageId: 'john1_1_9', line: 'Conviction is an invitation home, not a verdict.', songMood: 'heavy', reason: 'convicted' };
  }
  if (low(soul.prayer)) {
    return { passageId: 'rom_8_26', line: 'When you can’t find the words, the Spirit prays for you.', songMood: 'weary', reason: 'struggling_to_pray' };
  }
  if (low(soul.hunger)) {
    return { passageId: 'ps_63_1', line: 'Thirst is its own kind of prayer.', songMood: 'weary', reason: 'spiritually_dry' };
  }
  if (has(moods, 'irritable')) {
    return { passageId: 'col_3_12', line: 'Clothe yourself in kindness, and that includes kindness to you.', songMood: 'heavy', reason: 'irritable' };
  }
  if (has(moods, 'grateful', 'happy') || has(soulChips, 'grateful', 'joyful')) {
    return { passageId: 'ps_118_24', line: 'Gratitude is worship too.', songMood: 'grateful', reason: 'grateful' };
  }
  if (has(moods, 'energetic')) {
    return { passageId: 'col_3_23', line: 'Whatever you put your hands to today, do it with Him.', songMood: 'energetic', reason: 'energetic' };
  }
  if (has(moods, 'calm')) {
    return { passageId: 'ps_46_10', line: 'Stay in this stillness a little longer.', songMood: 'grateful', reason: 'calm' };
  }
  if (phase) return PHASE_DEFAULT[phase];
  return { passageId: 'john_15_4_5', line: 'Abide in Him today. That is enough.', songMood: 'grateful', reason: 'default' };
}

export function verseOfTheDay(date: ISODate): PassageId {
  const n = toDayNumber(date);
  return DAILY_ROTATION[((n % DAILY_ROTATION.length) + DAILY_ROTATION.length) % DAILY_ROTATION.length];
}
