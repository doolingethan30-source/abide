/**
 * What an insight is about. Each topic gets its own illustration and colour
 * story, so a line about cravings never looks like a line about sleep.
 * Pure logic, no UI: the words are matched, never changed.
 */
import type { Level } from '@/content/cycleDays/types';

export type InsightTopic =
  | 'hormones'
  | 'cravings'
  | 'mood'
  | 'sleep'
  | 'pain'
  | 'energy'
  | 'fertility'
  | 'skin'
  | 'digestion'
  | 'breasts'
  | 'flow'
  | 'body';

export interface TopicStyle {
  label: string;
  tone: 'sage' | 'blush' | 'lavender';
}

export const TOPICS: Record<InsightTopic, TopicStyle> = {
  hormones: { label: 'Hormones', tone: 'lavender' },
  cravings: { label: 'Cravings and appetite', tone: 'blush' },
  mood: { label: 'Mood', tone: 'lavender' },
  sleep: { label: 'Sleep', tone: 'lavender' },
  pain: { label: 'Aches and comfort', tone: 'blush' },
  energy: { label: 'Energy', tone: 'sage' },
  fertility: { label: 'Fertility', tone: 'sage' },
  skin: { label: 'Skin', tone: 'sage' },
  digestion: { label: 'Digestion', tone: 'sage' },
  breasts: { label: 'Breasts', tone: 'blush' },
  flow: { label: 'Flow', tone: 'blush' },
  body: { label: 'Her body', tone: 'sage' },
};

/** First match wins, so the order is from most to least specific. */
const RULES: [InsightTopic, RegExp][] = [
  ['fertility', /discharge|fertile|ovulat|desire|libido|moisture|conceiv|pregnan|egg-white|twinge|one-sided|sense of smell/i],
  ['breasts', /breast|lump|bra\b/i],
  ['flow', /flow|clot|spotting|bleed|pads?\b|tampon|period kit|blood/i],
  ['cravings', /crav|hunger|hungry|appetite|eat|meal|snack|protein|iron|food|sweet|salt|caffeine|plates|hydrat|water|drink/i],
  ['sleep', /sleep|insomnia|bedtime|bed early|bedroom|screens away|restless|evenings/i],
  ['digestion', /bloat|constipat|stool|queasy|tummy|fibre|puffiness|nausea|walk after meals/i],
  ['skin', /skin|breakout|acne|skincare|douche|cotton underwear/i],
  ['pain', /cramp|ache|headache|pain|sore|warmth|heat|twinge|rest and use/i],
  ['mood', /mood|anxi|worry|irritab|sensitiv|low or|tearful|fed up|unsettled|calm|hopeful|confident|guilt|overthink|emotion|pray|tell god|name what you feel|reach out|someone|company|quiet|social|outgoing|steadier|unlike yourself|more like yourself|breathe/i],
  ['energy', /energy|tired|fatigue|workout|movement|exercise|strength|stronger|focus|clearer head|thinking|challenge|outdoors|outside|daylight/i],
];

/** The topic of one "what she may notice" or "what may help" line. */
export function topicOf(text: string, why = ''): InsightTopic {
  const head = RULES.find(([, re]) => re.test(text));
  if (head) return head[0];
  // Fall back to the explanation, so a vaguely worded line still finds its picture.
  const tail = RULES.find(([, re]) => re.test(why));
  return tail ? tail[0] : 'body';
}

/** How full each hormone meter is, 0 to 1, for a level. */
export const LEVEL_FILL: Record<Level, number> = { low: 0.18, rising: 0.5, high: 0.74, peak: 1, falling: 0.4 };

export type Trend = 'up' | 'down' | 'steady';

/** Whether the arrow beside a hormone points up, down or sits level. */
export function trendOf(level: Level): Trend {
  return level === 'rising' || level === 'peak' ? 'up' : level === 'falling' ? 'down' : 'steady';
}

/** "6 Nov" style day count between two ISO dates, inclusive (a window of 7 days returns 7). */
export function windowDays(start: string, end: string): number {
  const a = Date.parse(`${start}T12:00:00Z`);
  const b = Date.parse(`${end}T12:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b) || b < a) return 0;
  return Math.round((b - a) / 86_400_000) + 1;
}
