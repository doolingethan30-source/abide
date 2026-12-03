/**
 * Partner notifications: hand-written ideas for loving her well, sent to her
 * partner's phone. (Her own daily messages are in src/content/dailyNotifications.ts.)
 * Rules for everything in this file (checked by tests):
 *  - Lock screens are public: nothing here names a body part, bleeding,
 *    a period, fertility, pregnancy or any symptom. "How you feel" messages
 *    speak to the heart, not the body.
 *  - Kind, clean humour only; never at her body's expense.
 *  - Verses are quoted or referenced accurately (BSB wording where quoted).
 *  - `{name}` is replaced with her first name, or removed if she hasn't given one.
 */
import type { Phase } from './cycle';

export interface Message {
  title: string;
  body: string;
}

/* ─────────────────────────── for her partner ─────────────────────────── */

/** Everyday ideas for loving her well. Lock-screen safe: nothing about her body or cycle. */
export const PARTNER_LIBRARY: Message[] = [
  { title: 'Love tip', body: 'Ask her: “What would help you most this week?” Then do it.' },
  { title: 'Pray for her', body: 'Pray for {name} by name today, and tell her you did.' },
  { title: 'Small things, big love', body: 'Take one job off her list today without being asked.' },
  { title: 'Love is patient, love is kind', body: '1 Corinthians 13:4. Open Abide for this week’s ways to love her well.' },
  { title: 'Words matter', body: 'Tell {name} one specific thing you admire about her today.' },
  { title: 'Listen first', body: 'Be quick to listen and slow to speak. James 1:19. Ask a question, then really listen.' },
  { title: 'Carry it together', body: 'Carry one another’s burdens. Galatians 6:2. What could you carry for her this week?' },
  { title: 'Three strands', body: 'A cord of three strands is not quickly broken. Ecclesiastes 4:12. Pray together this week.' },
  { title: 'Make her laugh', body: 'Send her something that will make her smile. Bonus points for a terrible pun.' },
  { title: 'Snack delivery', body: 'Never underestimate a well-timed snack and a cup of tea. Ministry comes in many forms.' },
  { title: 'Honour her', body: 'Outdo one another in showing honour. Romans 12:10. Look for a chance today.' },
  { title: 'Ask, don’t guess', body: 'Today try: “Do you need help, a hug, or to be heard?”' },
  { title: 'Encourage her', body: 'Send {name} a verse today. Abide has one waiting for you.' },
  { title: 'Plan something', body: 'Plan a simple, restful time together this week. It doesn’t need to be fancy.' },
  { title: 'Gentle and humble', body: 'Be completely humble and gentle; be patient, bearing with one another in love. Ephesians 4:2' },
  { title: 'Serve like Jesus', body: 'Look to her interests, not just your own. Philippians 2:4' },
];


/** Time with God, for him. Nothing here is about her body or cycle. */
export const PARTNER_GOD: Message[] = [
  { title: 'Time with God first', body: 'Start with Him before the day starts asking things of you. Even five minutes.' },
  { title: 'Open your Bible', body: 'Read a chapter today. Proverbs is full of wisdom for a man who wants to love well.' },
  { title: 'Worship break', body: 'Put on a worship song you love and let it reset your day.' },
  { title: 'Lead by example', body: 'Pick up your Bible tonight. Spiritual leadership starts with your own time with God.' },
  { title: 'Pray first', body: 'Talk to God about your day before you talk about it with anyone else.' },
  { title: 'Strength for today', body: 'Be strong in the Lord and in the strength of his might. Ephesians 6:10. Give Him a few minutes.' },
  { title: 'Listen to worship', body: 'Play a worship playlist on the drive or at the gym today.' },
  { title: 'Quiet time', body: 'Switch off the notifications, grab a coffee and sit with God for ten minutes.' },
];

/** Praying for her. */
export const PARTNER_PRAY: Message[] = [
  { title: 'Pray for her today', body: 'Pray for {name} right now. Ask God what she needs most this week.' },
  { title: 'Her peace', body: 'Pray that {name} feels God’s peace today. Then tell her you did.' },
  { title: 'Cover her in prayer', body: 'Pray over her work, her rest and her heart. Check Abide for her prayer requests.' },
  { title: 'Pray together', body: 'Ask {name} if you can pray together tonight, even for two minutes.' },
  { title: 'Her prayer list', body: 'Open Abide to see anything she has asked you to pray for.' },
  { title: 'Stand in the gap', body: 'Pray for her joy, her rest and her strength today.' },
];

/** Date ideas and time together. */
export const PARTNER_DATE: Message[] = [
  { title: 'Plan a date', body: 'Book something this week, even just coffee. Abide has ideas for you.' },
  { title: 'Date night idea', body: 'Cook together, walk somewhere new or watch the sunset. Pick one and plan it.' },
  { title: 'Phones away', body: 'Plan one evening this week with no phones. Just the two of you.' },
  { title: 'Surprise her', body: 'A small surprise beats a big plan. Pick one thing she loves and do it.' },
  { title: 'Ask her out again', body: 'Remember how you first asked her out? Do it again this week.' },
  { title: 'Dress up a little', body: 'Take {name} somewhere nice this week, just because.' },
];

/** A quick word to her. */
export const PARTNER_NOTE: Message[] = [
  { title: 'Send a note', body: 'Send {name} a message right now to say you’re thinking of her.' },
  { title: 'Send a hug', body: 'Tap + in Abide to send her a hug, a prayer or a compliment.' },
  { title: 'Say it out loud', body: 'Tell {name} one thing you’re thankful for about her. Say it, don’t just think it.' },
  { title: 'Leave a note', body: 'Write her a short note and leave it where she’ll find it.' },
  { title: 'Compliment her', body: 'Send her a compliment that has nothing to do with how she looks.' },
];

/** By the phase she shares, worded so a lock screen reveals nothing. */
export const PARTNER_PHASE: Record<Phase, Message[]> = {
  menstrual: [
    { title: 'Extra gentleness this week', body: 'Rest, warmth and kindness go a long way right now. Open Abide for ideas.' },
    { title: 'Serve quietly', body: 'Make dinner or take a chore off her plate tonight. Love in action.' },
    { title: 'Slow and kind', body: 'A gentle week calls for patience and practical help. You’ve got this.' },
  ],
  follicular: [
    { title: 'Good week for plans', body: 'She may have more energy this week. Plan something fun together.' },
    { title: 'Dream together', body: 'Ask her what she’s excited about lately, and cheer her on.' },
    { title: 'Adventure time', body: 'A walk, a new café, a small adventure. Make a memory this week.' },
  ],
  ovulation: [
    { title: 'Celebrate her', body: 'Tell her what you love about her today. Be specific.' },
    { title: 'Time together', body: 'Make space for good conversation this week. Put the phones away.' },
    { title: 'Encourage her', body: 'Notice something she’s doing well and tell her.' },
  ],
  luteal: [
    { title: 'Patience is love', body: 'This can be a more sensitive week. Extra patience and kind words help.' },
    { title: 'Lighten the load', body: 'Take something off her list without being asked this week.' },
    { title: 'Be her calm', body: 'If she seems stretched, offer help, a hug, or quiet company. Ask which.' },
  ],
};

export const ALL_PARTNER_LIBRARY: Message[] = [...PARTNER_LIBRARY, ...PARTNER_GOD, ...PARTNER_PRAY, ...PARTNER_DATE, ...PARTNER_NOTE, ...Object.values(PARTNER_PHASE).flat()];

/** Put her name in, or tidy the message when there's no name. */
export function withName(m: Message, name: string | null | undefined): Message {
  const n = name?.trim().split(/\s+/)[0] ?? '';
  const fill = (s: string) =>
    n
      ? s.replace(/\{name\}/g, n)
      : s
          .replace(/,\s*\{name\}/g, '')
          .replace(/\{name\},\s*/g, '')
          .replace(/Pray for \{name\} by name/g, 'Pray for her by name')
          .replace(/\{name\}/g, 'her')
          .replace(/^\s*her\b/, 'Her');
  return { title: fill(m.title), body: fill(m.body) };
}
