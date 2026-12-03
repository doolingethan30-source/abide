/**
 * "What she's going through": her season explained for her partner, in plain
 * words. General guidance only: every woman is different, and none of this
 * is a diagnosis. Always "may", never "will".
 */
import type { Motif } from '@/components/Botanical';
import type { Phase } from '@/domain/cycle';

export type SeasonKey = Phase | 'premenstrual' | 'pregnancy1' | 'pregnancy2' | 'pregnancy3' | 'postpartum' | 'menopause';

export interface PartnerSeason {
  key: SeasonKey;
  /** short name, e.g. "Her period week" */
  name: string;
  /** its botanical drawing */
  motif: Motif;
  /** its colour family */
  tone: 'sage' | 'blush' | 'lavender';
  /** one line under the name */
  tagline: string;
  /** what's happening in her body, simply */
  body: string;
  /** what she may feel physically */
  feelsBody: string[];
  /** what she may feel emotionally */
  feelsHeart: string[];
  /** what helps */
  helps: string[];
  /** what to avoid */
  avoid: string[];
  /** a sentence to pray */
  pray: string;
  /** what comes next, so he can prepare */
  next: string;
}

export const PARTNER_SEASONS: Record<SeasonKey, PartnerSeason> = {
  menstrual: {
    key: 'menstrual',
    name: 'Her period week',
    motif: 'moon',
    tone: 'blush',
    tagline: 'Her body is shedding and starting again. Rest matters.',
    body: 'Her hormones are at their lowest, so the lining of her womb sheds as her period. The womb tightens to do this, which causes cramps. She’s also losing blood and iron, so tiredness is very real, especially on the first two days.',
    feelsBody: ['Cramps in the tummy, lower back or thighs', 'Tiredness and low energy', 'Headaches or a sore body', 'Bloating and a sensitive stomach'],
    feelsHeart: ['Wanting quiet and comfort', 'Relief that her period has come', 'Less patience when she’s in pain', 'Some women feel calm and inward this week'],
    helps: ['A hot water bottle or heat pad, ready before she asks', 'Take over dinner or a chore without making it a big deal', 'Tea, chocolate, her favourite snacks', 'A quiet night in and an early bedtime', 'Ask, “What would help most right now?”'],
    avoid: ['Saying “is it that time of the month?”', 'Planning big, busy outings on her heaviest days', 'Taking a short answer personally'],
    pray: 'Lord, ease her pain, restore her strength and give her deep rest this week.',
    next: 'After her period, her energy usually starts to rise again. A good time to plan something fun together.',
  },
  follicular: {
    key: 'follicular',
    name: 'Her fresh-start week',
    motif: 'seed',
    tone: 'sage',
    tagline: 'Her energy is building. Often a lighter, brighter week.',
    body: 'Her period has finished and oestrogen is rising. Her body is preparing an egg for release. Rising oestrogen often lifts mood, energy and focus, and many women feel more like themselves again.',
    feelsBody: ['More energy each day', 'Skin often clearer', 'Sleeping better', 'Feeling stronger in exercise'],
    feelsHeart: ['Hopeful and motivated', 'More social and chatty', 'Ready to plan and start new things', 'More open to fun and adventure'],
    helps: ['Plan a date or a fun outing', 'Talk about dreams and plans together', 'Try something new as a couple', 'Encourage the project she’s excited about'],
    avoid: ['Missing the moment: this is a great week for connection', 'Letting busyness crowd out time together'],
    pray: 'Lord, bless her plans and her energy, and let our time together be full of joy.',
    next: 'Her fertile window and ovulation usually come next, when energy and confidence often peak.',
  },
  ovulation: {
    key: 'ovulation',
    name: 'Her fertile days',
    motif: 'bloom',
    tone: 'sage',
    tagline: 'Her energy and confidence may be at their peak.',
    body: 'Oestrogen peaks and triggers a surge that releases an egg (ovulation). These are the days she’s most likely to fall pregnant. Many women feel their most energetic, social and confident now, and desire often rises too.',
    feelsBody: ['High energy', 'A brief twinge on one side of the tummy (ovulation pain)', 'Slightly warmer body temperature after ovulation', 'Clear, stretchy discharge (a normal sign)'],
    feelsHeart: ['Confident and outgoing', 'Feeling attractive', 'Wanting closeness and connection', 'Talkative and playful'],
    helps: ['Tell her specifically what you admire about her', 'Plan an active date: a walk, dancing, something out of the house', 'Pursue her with attention, gentleness and romance', 'If you’re planning (or avoiding) pregnancy, talk about it together'],
    avoid: ['Assuming: ask what she wants', 'Treating fertility estimates as certain; they’re only estimates'],
    pray: 'Lord, thank You for her. Help me to cherish and honour her well.',
    next: 'After ovulation, progesterone rises and she may start winding down, wanting more rest and comfort.',
  },
  luteal: {
    key: 'luteal',
    name: 'Her winding-down weeks',
    motif: 'olive',
    tone: 'lavender',
    tagline: 'Her body is working hard behind the scenes.',
    body: 'After ovulation, progesterone rises to prepare her body for a possible pregnancy. Progesterone is calming but can make her sleepier, hungrier and more bloated. Her body uses more energy now, even when resting.',
    feelsBody: ['Hungrier, with cravings', 'Bloating or tender breasts', 'Sleepier than usual', 'Slower to recover from exercise'],
    feelsHeart: ['Wanting comfort and routine', 'More inward and reflective', 'Less up for big social plans', 'Needing reassurance'],
    helps: ['Cosy plans: a film, a game, a slow dinner', 'Notice what she does and thank her out loud', 'Keep her favourite snacks around', 'Offer to take something off her plate'],
    avoid: ['Commenting on cravings or her body', 'Over-scheduling the week'],
    pray: 'Lord, give her peace, patience and rest, and help me to carry the load with her.',
    next: 'In the last few days before her period, PMS may show up. Extra patience and kindness go a long way.',
  },
  premenstrual: {
    key: 'premenstrual',
    name: 'Her period may be close',
    motif: 'lily',
    tone: 'lavender',
    tagline: 'Hormones are dropping fast. Feelings can be big.',
    body: 'If there’s no pregnancy, progesterone and oestrogen drop quickly in the days before her period. That drop can bring PMS: mood swings, irritability, tearfulness, bloating, cramps and tiredness. It’s real biology, not “just in her head”.',
    feelsBody: ['Bloating and breast tenderness', 'Headaches or early cramps', 'Poor sleep', 'Cravings, especially for sweet or salty food'],
    feelsHeart: ['More sensitive and easily overwhelmed', 'Irritable or tearful, sometimes without knowing why', 'Anxious or low', 'Needing extra love and patience'],
    helps: ['Listen first; fixing can wait', 'Quietly stock up on pads, painkillers and her snacks', 'Be extra gentle and patient with your words', 'Give her space if she asks, and a hug when she wants it'],
    avoid: ['Blaming her feelings on hormones out loud', 'Starting a serious argument if it can wait', 'Taking her mood personally'],
    pray: 'Lord, cover her with Your peace, and make me patient, gentle and kind.',
    next: 'Her period may start in the next few days. Have the heat pad and tea ready.',
  },
  pregnancy1: {
    key: 'pregnancy1',
    name: 'Early pregnancy',
    motif: 'seed',
    tone: 'blush',
    tagline: 'A tiny life is forming. Her body is working overtime.',
    body: 'In the first trimester (weeks 1 to 13), pregnancy hormones rise quickly while the baby’s organs form. Many women feel exhausted and nauseous, even if nothing shows yet.',
    feelsBody: ['Nausea or vomiting (any time of day)', 'Deep tiredness', 'Sore breasts', 'Needing the bathroom often'],
    feelsHeart: ['Excited and anxious at the same time', 'Worried about the baby’s health', 'Emotional and easily moved', 'Overwhelmed by the changes ahead'],
    helps: ['Keep plain snacks and water close', 'Take over cooking smells and chores', 'Go to scans and appointments with her', 'Let her rest without guilt'],
    avoid: ['Joking about her tiredness or nausea', 'Sharing the news before she’s ready'],
    pray: 'Lord, protect our baby, and give her strength, health and peace.',
    next: 'The second trimester often brings more energy and less nausea.',
  },
  pregnancy2: {
    key: 'pregnancy2',
    name: 'The middle of pregnancy',
    motif: 'sprig',
    tone: 'sage',
    tagline: 'Often the easiest trimester. Baby is growing fast.',
    body: 'In the second trimester (weeks 14 to 27), many women feel better. The bump grows, and she may feel the baby move for the first time, often around week 18 to 22.',
    feelsBody: ['More energy', 'A growing bump and back aches', 'Baby’s first movements', 'Heartburn or stuffy nose'],
    feelsHeart: ['More settled and excited', 'Nesting and planning', 'Thinking about her changing body'],
    helps: ['Feel for baby’s kicks with her', 'Plan the nursery and a babymoon together', 'Tell her she’s beautiful, often', 'Rub her back and feet'],
    avoid: ['Comments about her size', 'Leaving all the planning to her'],
    pray: 'Lord, thank You for this baby. Grow them healthy and give her joy.',
    next: 'The third trimester brings more discomfort and getting ready for birth.',
  },
  pregnancy3: {
    key: 'pregnancy3',
    name: 'The final stretch',
    motif: 'bloom',
    tone: 'blush',
    tagline: 'Baby is almost here. Comfort and calm are gold.',
    body: 'In the third trimester (week 28 to birth), the baby gains weight fast. Sleep gets harder, her body feels heavy, and practice contractions can start.',
    feelsBody: ['Hard to sleep and get comfortable', 'Swollen feet and back pain', 'Short of breath', 'Practice contractions'],
    feelsHeart: ['Impatient to meet baby', 'Nervous about birth', 'Nesting urges', 'Tired of being pregnant'],
    helps: ['Pack the hospital bag together', 'Learn the signs of labour and when to go in', 'Massage, pillows and patience', 'Take over more of the house'],
    avoid: ['Being unreachable as the due date nears', 'Dismissing her worries about birth'],
    pray: 'Lord, give her courage and a safe delivery, and keep our baby safe.',
    next: 'Birth and the newborn season are close. Plan to protect her rest.',
  },
  postpartum: {
    key: 'postpartum',
    name: 'The newborn season',
    motif: 'nest',
    tone: 'blush',
    tagline: 'Her body is healing while caring for a baby around the clock.',
    body: 'After birth, her hormones drop sharply and her body heals for six weeks or more, while she feeds and cares for the baby day and night. The “baby blues” are common in the first two weeks. Low mood that lasts longer may be postnatal depression and needs a doctor.',
    feelsBody: ['Bleeding and soreness while healing', 'Exhaustion from broken sleep', 'Sore breasts if breastfeeding', 'Night sweats'],
    feelsHeart: ['Love and overwhelm, often together', 'Tearful or anxious', 'Missing her old self', 'Needing to feel seen, not just the baby'],
    helps: ['Take a night feed or the early shift so she can sleep', 'Handle visitors, meals and the house', 'Ask how she is, not only how the baby is', 'Watch for low mood lasting over two weeks, and help her get support'],
    avoid: ['Expecting things to be “back to normal” soon', 'Comments about her body or weight'],
    pray: 'Lord, heal her body, renew her strength and guard her heart and mind.',
    next: 'Sleep slowly improves. Keep checking in on her heart, not just her body.',
  },
  menopause: {
    key: 'menopause',
    name: 'A season of change',
    motif: 'sun',
    tone: 'lavender',
    tagline: 'Her hormones are changing for good. Patience and partnership help.',
    body: 'Around her 40s and 50s, oestrogen gradually falls and periods become irregular, then stop (menopause). The years of change (perimenopause) can bring hot flushes, poor sleep and mood changes. A doctor can help with symptoms.',
    feelsBody: ['Hot flushes and night sweats', 'Poor sleep', 'Joint aches', 'Irregular periods before they stop'],
    feelsHeart: ['Mood swings or low mood', 'Brain fog and frustration', 'Grieving or reflecting on a life stage', 'Wanting to be understood'],
    helps: ['Keep the bedroom cool, and be patient with broken sleep', 'Learn about menopause with her', 'Encourage her to talk to a doctor about symptoms', 'Remind her she’s loved and still beautiful'],
    avoid: ['Jokes about hot flushes or age', 'Dismissing symptoms as “normal”, so put up with it'],
    pray: 'Lord, give her peace in this new season and comfort in every change.',
    next: 'Every woman’s journey is different. Keep listening and adjusting.',
  },
};

/** Which season she's in, from her life stage and cycle. */
export function seasonKey(opts: {
  stage: string | null;
  phase: Phase | null;
  daysUntilPeriod: number | null;
  pregnancyWeek: number | null;
}): SeasonKey | null {
  if (opts.stage === 'pregnancy') {
    const w = opts.pregnancyWeek ?? 20;
    return w <= 13 ? 'pregnancy1' : w <= 27 ? 'pregnancy2' : 'pregnancy3';
  }
  if (opts.stage === 'postpartum') return 'postpartum';
  if (opts.stage === 'menopause') return 'menopause';
  if (!opts.phase) return null;
  if (opts.phase === 'luteal' && opts.daysUntilPeriod !== null && opts.daysUntilPeriod <= 5) return 'premenstrual';
  return opts.phase;
}

/** Pregnancy week from a due date (40 weeks), or null. */
export function pregnancyWeek(dueDate: string | null, today: string): number | null {
  if (!dueDate) return null;
  const days = Math.round((Date.parse(dueDate) - Date.parse(today)) / 86_400_000);
  const week = 40 - Math.ceil(days / 7);
  return Math.max(1, Math.min(42, week));
}
