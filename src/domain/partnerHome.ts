/**
 * The words at the top of her partner's home screen: where she may be, and
 * one simple, loving idea for today. Always "may": every body is different.
 */
import type { Phase } from './cycle';
import type { LifeStage } from './lifeStage';

export interface Headline {
  /** small line above, e.g. "She may be in her fertile days" */
  kicker: string;
  /** the big line */
  title: string;
}

const PHASE_HEADLINES: Record<Phase | 'premenstrual', Headline[]> = {
  menstrual: [
    { kicker: 'She’s on her period', title: 'Comfort goes a long way, so bring the tea and the blanket' },
    { kicker: 'Her period week', title: 'Take one thing off her plate today' },
    { kicker: 'She may feel tired', title: 'Slow evenings and gentle words win this week' },
  ],
  follicular: [
    { kicker: 'Her energy may be rising', title: 'A great week to plan something fun together' },
    { kicker: 'She may feel fresh and hopeful', title: 'Ask about her dreams, then really listen' },
    { kicker: 'A lighter week, often', title: 'Try something new together this week' },
  ],
  ovulation: [
    { kicker: 'She may be in her fertile days', title: 'Her energy may be high, so get moving together' },
    { kicker: 'She may feel confident and social', title: 'Tell her what you admire about her' },
    { kicker: 'She may be in her fertile days', title: 'Plan a date that gets you both out of the house' },
  ],
  luteal: [
    { kicker: 'She may be winding down', title: 'Cosy plans and extra patience this week' },
    { kicker: 'Her body is working hard', title: 'Notice what she does and thank her for it' },
    { kicker: 'She may want more rest', title: 'Offer a quiet night in, your treat' },
  ],
  premenstrual: [
    { kicker: 'Her period may be close', title: 'Gentle, patient and kind wins today' },
    { kicker: 'She may feel more sensitive', title: 'Listen first; fixing can wait' },
    { kicker: 'Her period may be close', title: 'Stock up on her favourite snacks, quietly' },
  ],
};

const STAGE_HEADLINES: Record<Exclude<LifeStage, 'cycle'>, Headline> = {
  pregnancy: { kicker: 'She’s carrying your baby', title: 'Rest, food and reassurance are love today' },
  postpartum: { kicker: 'The newborn season', title: 'Take a night feed and let her sleep' },
  menopause: { kicker: 'A season of change', title: 'Patience and a listening ear mean the world' },
};

const GENERAL: Headline[] = [
  { kicker: 'Love her well today', title: 'Ask her how she’s really doing, then listen' },
  { kicker: 'A simple idea', title: 'Pray for her by name today, and tell her you did' },
];

function pick<T>(items: T[], seed: number): T {
  return items[Math.abs(seed) % items.length];
}

/** Changes daily, gently, so it doesn't feel repetitive. */
export function partnerHeadline(opts: { phase: Phase | null; daysUntilPeriod: number | null; stage: LifeStage | null; daySeed: number }): Headline {
  if (opts.stage && opts.stage !== 'cycle') return STAGE_HEADLINES[opts.stage];
  if (!opts.phase) return pick(GENERAL, opts.daySeed);
  const key = opts.phase === 'luteal' && opts.daysUntilPeriod !== null && opts.daysUntilPeriod <= 5 ? 'premenstrual' : opts.phase;
  return pick(PHASE_HEADLINES[key], opts.daySeed);
}

/** Date ideas for "Both": simple, cheap and suited to how she may feel. */
const DATE_IDEAS: Record<Phase | 'any', string[]> = {
  menstrual: ['Movie night at home with her favourite snacks', 'Order in from her favourite place', 'A slow walk and a warm drink', 'Read or pray together before bed'],
  follicular: ['Try a new coffee spot together', 'A picnic in the park', 'Cook a new recipe together', 'Visit a market or a place you’ve never been'],
  ovulation: ['Dinner out somewhere special', 'A sunset hike or walk', 'Dancing in the kitchen', 'Go bowling, play mini golf or do something active'],
  luteal: ['A cosy night with a board game', 'Bake something together', 'A drive with her favourite music', 'Breakfast in bed on the weekend'],
  any: ['Write her a note and hide it where she’ll find it', 'Take a walk and dream about the future together', 'Worship together with a favourite song'],
};

/** A few date ideas for today, fitting her phase, different each day. */
export function dateIdeas(phase: Phase | null, daySeed: number, count = 3): string[] {
  const all = [...(phase ? DATE_IDEAS[phase] : []), ...DATE_IDEAS.any];
  const start = ((daySeed % all.length) + all.length) % all.length;
  return Array.from({ length: Math.min(count, all.length) }, (_, i) => all[(start + i) % all.length]);
}

export function dateIdea(phase: Phase | null, daySeed: number): string {
  return pick([...(phase ? DATE_IDEAS[phase] : []), ...DATE_IDEAS.any], daySeed);
}

/** A number that changes once a day. */
export function daySeed(day: string): number {
  let h = 0;
  for (let i = 0; i < day.length; i++) h = (h * 31 + day.charCodeAt(i)) | 0;
  return h;
}

/** "Her period may start today." — the same line she sees, about her. */
export function herLine(line: string): string {
  return line.replace(/^Your period/, 'Her period').replace(/\byour period\b/g, 'her period');
}

/** His own quiet check-in for the day. */
export const PARTNER_CHECK_IN = [
  'Have I told her I love her today, in words?',
  'Is there one thing I can take off her plate?',
  'Have I prayed for her by name today?',
  'Did I really listen when she spoke?',
  'What’s one thing I admire about her that I could say out loud?',
];
