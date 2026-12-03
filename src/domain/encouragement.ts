/**
 * "Hey, it's okay" — encouragement after a hard log, and the gentle care
 * check-in when low mood shows up several days in a row.
 */
import { addDays, ISODate } from './dates';
import type { DayLog } from './logOptions';
import type { PassageId } from './scripture/references';
import { songMoodFromLog, SongMood } from './songs/moods';

const PAIN = ['cramps', 'pelvic_pain', 'backache', 'headache'];
const LOW_MOODS = ['sad', 'tearful', 'anxious', 'overwhelmed', 'self_critical', 'insecure'];
const SELF_WORTH = ['self_critical', 'insecure'];

type LogLike = Pick<DayLog, 'moods' | 'symptoms' | 'soul' | 'soulChips'>;

export function hasPain(log: LogLike): boolean {
  return log.symptoms.some((s) => PAIN.includes(s));
}

export function hasLowEnergy(log: LogLike): boolean {
  return log.moods.includes('low_energy') || log.symptoms.includes('fatigue') || log.soulChips.includes('weary');
}

export function hasLowMood(log: Pick<DayLog, 'moods'>): boolean {
  return log.moods.some((m) => LOW_MOODS.includes(m));
}

/** Should the "Hey, it's okay" screen follow this log? */
export function isHardLog(log: LogLike): boolean {
  return hasPain(log) || hasLowEnergy(log) || hasLowMood(log) || (log.soul.peace ?? 5) <= 1;
}

/** Should Today show a gentle rest nudge? */
export function needsRestNudge(log: LogLike | null): boolean {
  return !!log && (hasPain(log) || hasLowEnergy(log));
}

export interface Encouragement {
  headline: string;
  message: string;
  affirmations: string[];
  showSabbath: boolean;
  painVerse: PassageId | null;
  identityVerse: PassageId | null;
  songMood: SongMood;
}

export function buildEncouragement(log: LogLike): Encouragement {
  const pain = hasPain(log);
  const tired = hasLowEnergy(log);
  const selfCritical = log.moods.some((m) => SELF_WORTH.includes(m));
  const sad = log.moods.some((m) => ['sad', 'tearful'].includes(m));
  const anxious = log.moods.some((m) => ['anxious', 'overwhelmed'].includes(m));

  const parts: string[] = [];
  if (pain) parts.push('Your body is hurting today, and that matters to God.');
  if (tired) parts.push('You’re running low, and you don’t have to push through to prove anything.');
  if (sad) parts.push('It’s okay to feel sad. Tears are not a lack of faith.');
  if (anxious) parts.push('Anxious thoughts can feel so loud. You are allowed to set them down, one at a time.');
  if (selfCritical) parts.push('That critical voice isn’t the one that names you.');
  if (parts.length === 0) parts.push('Today felt hard, and you showed up anyway.');

  const message = `${parts.join(' ')} Hard days don’t make you less loved. You don’t have to earn rest.`;

  const affirmations = selfCritical
    ? [
        'I am fearfully and wonderfully made.',
        'My worth was settled by God, not by how I look or what I achieve today.',
        'I can be a work in progress and fully loved at the same time.',
      ]
    : [];

  return {
    headline: 'Hey, it’s okay.',
    message,
    affirmations,
    showSabbath: pain || tired,
    painVerse: pain ? 'cor2_12_9' : null,
    identityVerse: selfCritical ? 'ps_139_14' : null,
    songMood: songMoodFromLog(log) ?? (pain || tired ? 'weary' : 'heavy'),
  };
}

export const SABBATH_CHECKLIST = [
  { id: 'lie_down', label: 'Lie down for 20 minutes' },
  { id: 'warmth', label: 'A warm drink and a heat pad' },
  { id: 'move', label: 'Move one thing: a short walk or a gentle stretch' },
  { id: 'quiet', label: 'Two minutes of quiet with God' },
] as const;

export const SABBATH_VERSE: PassageId = 'cor1_6_19_20';

/** Number of consecutive days, ending today, with a low mood logged. */
export function consecutiveLowMoodDays(logs: Pick<DayLog, 'date' | 'moods'>[], today: ISODate): number {
  const byDate = new Map(logs.map((l) => [l.date, l]));
  let count = 0;
  let day = today;
  for (;;) {
    const log = byDate.get(day);
    if (!log || !hasLowMood(log)) break;
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}

export const CARE_CHECK_THRESHOLD_DAYS = 3;

export function shouldShowCareCheck(logs: Pick<DayLog, 'date' | 'moods'>[], today: ISODate): boolean {
  return consecutiveLowMoodDays(logs, today) >= CARE_CHECK_THRESHOLD_DAYS;
}

export interface SupportContact {
  name: string;
  detail: string;
  phone: string;
}

/**
 * South African support lines (checked 27 November 2026 — re-check before each
 * release; see docs/RELEASE_CHECKLIST.md). Region-specific lists can be added.
 */
export const SUPPORT_CONTACTS_ZA: SupportContact[] = [
  { name: 'SADAG Suicide Crisis Helpline', detail: 'Free, 24 hours', phone: '0800567567' },
  { name: 'Lifeline South Africa', detail: '24 hours, counselling', phone: '0861322322' },
];

export const EMERGENCY_ZA = { label: 'Emergency (from a mobile)', phone: '112' };

export const CARE_CHECK_COPY = {
  title: 'We’ve noticed a few heavy days',
  body: 'You’ve logged low moods for a few days in a row. You don’t have to carry this alone. It might help to message a trusted friend, talk to your pastor, or reach out to a counsellor or helpline.',
  emergency: 'If you are in danger or thinking about harming yourself, please contact emergency services or a crisis line right now.',
};
