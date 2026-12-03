/**
 * Faith-based women's wellness reads (Premium). Original writing; general
 * education only. Each ends with a verse, a question and a prayer.
 */
import type { Phase } from './cycle';
import type { ISODate } from './dates';
import type { Theme } from './dailyEncouragement';
import type { LifeStage } from './lifeStage';
import { pickDaily, type Needs } from './personal';
import type { PassageId } from './scripture/references';

export interface Resource {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  topic: 'Body' | 'Mind' | 'Soul' | 'Rhythm';
  sections: { heading?: string; body: string }[];
  passageId: PassageId;
  reflect: string;
  prayer: string;
  /** who it helps most, for choosing what to recommend today */
  fits: { themes: Theme[]; symptoms?: string[]; phases?: Phase[]; stages?: LifeStage[] };
  /** one small practice for today; a different one each day */
  practices: string[];
  /** more questions and prayers, rotated daily alongside the originals */
  moreReflections: string[];
  morePrayers: string[];
}

export const RESOURCES: Resource[] = [
  {
    id: 'rest-is-holy',
    title: 'Rest is holy',
    summary: 'Why rest is obedience, not laziness, and how to build it around your cycle.',
    minutes: 4,
    topic: 'Rhythm',
    sections: [
      { body: 'God rested on the seventh day, not because He was tired, but to show us a rhythm. Rest was written into creation before anything went wrong. It is a gift, not a reward for finishing everything.' },
      { heading: 'Your body has seasons too', body: 'Your energy rises and falls across your cycle. Many women feel strongest in the days after their period and more tired in the days before it. Noticing your pattern in Abide can help you plan demanding things for stronger days and gentler things for slower ones.' },
      { heading: 'Small Sabbaths', body: 'Rest doesn’t have to be a whole day. It can be twenty minutes without your phone, an early night, a slow walk, or saying no to one thing this week. Ask: what drains me, and what restores me?' },
      { heading: 'When rest feels guilty', body: 'If resting makes you anxious, remember that your worth isn’t measured by your output. Jesus invited the weary to come to Him and find rest for their souls. Rest is a way of trusting that God is holding things together, not you.' },
    ],
    passageId: 'matt_11_28',
    reflect: 'What is one small Sabbath you could take this week?',
    prayer: 'Lord, teach me to rest the way You designed. Free me from guilt, and let my rest be an act of trust.',
    fits: { themes: ['weary', 'pain'], symptoms: ['fatigue', 'low_energy', 'insomnia', 'overwhelmed'], phases: ['menstrual', 'luteal'], stages: ['postpartum', 'pregnancy'] },
    practices: [
      'Take twenty minutes today with no phone and no task. Sit, walk or nap, and call it a small Sabbath.',
      'Choose one thing to say no to this week, and give that time back to rest.',
      'Go to bed thirty minutes earlier tonight.',
      'Plan your hardest task for the strongest part of your day, and keep the evening gentle.',
      'Before you start work, read Matthew 11:28 slowly and ask Jesus what rest He’s offering you today.',
      'Make a short list of what restores you, and do one thing from it today.',
      'Eat one meal today sitting down, slowly, without a screen.',
    ],
    moreReflections: [
      'What drains me most at this point in my cycle, and what restores me?',
      'Where do I feel guilty for resting, and what does God say about that?',
      'What would a restful Sunday look like for me this month?',
    ],
    morePrayers: [
      'Jesus, You invite the weary to come. Here I am. Teach me to receive Your rest without earning it.',
      'Father, You are holding everything together. Help me put down what was never mine to carry.',
    ],
  },
  {
    id: 'body-not-enemy',
    title: 'Your body is not your enemy',
    summary: 'Making peace with a changing body through God’s eyes.',
    minutes: 4,
    topic: 'Body',
    sections: [
      { body: 'Bloating, breakouts, cravings, pain, weight changes: it’s easy to feel your body is working against you. But Scripture calls your body a temple, fearfully and wonderfully made, and a gift to care for.' },
      { heading: 'Notice the voice you use', body: 'Would you speak to a friend the way you speak to yourself in the mirror? Harsh words don’t lead to healing. Grace does. Try replacing one critical thought a day with something true: “My body carried me through today.”' },
      { heading: 'Care from love, not shame', body: 'Eating well, moving, sleeping and seeing a doctor are ways of honouring the body God gave you. When they come from shame, they rarely last. When they come from love, they become worship.' },
      { heading: 'When you need more help', body: 'If thoughts about your body or food are taking over your days, or you are restricting, bingeing or purging, please talk to a doctor or counsellor. You deserve support, and recovery is possible.' },
    ],
    passageId: 'ps_139_14',
    reflect: 'What is one thing your body did for you this week that you can thank God for?',
    prayer: 'Father, help me see my body as You do: a gift, not a project. Teach me to care for it with love.',
    fits: { themes: ['worth', 'discomfort'], symptoms: ['bloating', 'acne', 'cravings', 'self_critical', 'insecure', 'hair_growth', 'hair_thinning', 'pp_hair_loss'], phases: ['luteal', 'menstrual'], stages: ['postpartum', 'menopause', 'pregnancy'] },
    practices: [
      'Each time you catch a harsh thought about your body today, replace it with one true sentence.',
      'Thank God for one thing your body did today, out loud.',
      'Wear something comfortable that you feel good in, not something that pinches.',
      'Move your body today for joy, not punishment: dance, stretch or walk somewhere lovely.',
      'Mute one account that makes you feel worse about your body.',
      'Write Psalm 139:14 on a sticky note and put it on your mirror.',
      'Drink water and eat a proper meal today as a way of caring for God’s gift.',
    ],
    moreReflections: [
      'What words do I use about my body when no one is listening?',
      'How has my body served me through a hard season?',
      'What would change if I cared for my body from love instead of shame?',
    ],
    morePrayers: [
      'Lord, You made me on purpose. Help me look in the mirror with Your eyes today.',
      'Father, heal the places where I have believed lies about my body. Let truth be louder.',
    ],
  },
  {
    id: 'hormones-101',
    title: 'What your hormones are doing',
    summary: 'A simple guide to oestrogen, progesterone and the four phases of your cycle.',
    minutes: 5,
    topic: 'Body',
    sections: [
      { heading: 'Period (menstrual phase)', body: 'Oestrogen and progesterone are at their lowest. The lining of the womb sheds. Energy is often lower, and cramps are common.' },
      { heading: 'After your period (follicular phase)', body: 'Oestrogen rises as an egg matures. Many women feel more energy, focus and optimism.' },
      { heading: 'Ovulation', body: 'Oestrogen peaks and an egg is released, usually about 14 days before your next period. Some women notice more energy, a higher desire for closeness, or a twinge of pain on one side.' },
      { heading: 'Before your period (luteal phase)', body: 'Progesterone rises, then both hormones fall if there’s no pregnancy. That drop can bring tiredness, tender breasts, bloating, cravings and changes in mood.' },
      { heading: 'Every woman is different', body: 'These are patterns, not rules. Stress, illness, breastfeeding, conditions such as PCOS and life stages such as perimenopause all change the picture. If your mood changes before your period are severe, talk to your doctor: a condition called PMDD is treatable.' },
    ],
    passageId: 'ecc_3_1',
    reflect: 'Which phase do you find hardest, and how could you prepare for it next month?',
    prayer: 'Creator God, thank You for the way You made my body. Help me understand it and care for it well.',
    fits: { themes: ['discomfort', 'frustrated', 'general'], symptoms: ['tender_breasts', 'cravings', 'acne', 'irritable', 'bloating', 'headache'], phases: ['follicular', 'ovulation', 'luteal', 'menstrual'], stages: ['cycle'] },
    practices: [
      'Look at your Abide calendar and notice which phase you’re in today. Plan one thing that suits it.',
      'Write down how you feel today in one word, and compare it with the same phase next month.',
      'If you’re in the days before your period, lower one expectation on yourself this week.',
      'If you’re in the days after your period, use the extra energy for something you’ve been putting off.',
      'Tell someone close to you which phase you find hardest, so they can support you.',
      'Notice your energy at lunchtime today. Is it higher or lower than usual for this phase?',
    ],
    moreReflections: [
      'Which phase do I feel most like myself in, and why?',
      'What patterns have I noticed in my logs over the last few months?',
      'How could I plan next month to work with my body instead of against it?',
    ],
    morePrayers: [
      'Lord, You designed every season of my body. Help me walk with it, not fight it.',
      'Father, give me wisdom to understand my body and courage to ask for help when something isn’t right.',
    ],
  },
  {
    id: 'sleep-and-soul',
    title: 'Sleep and the soul',
    summary: 'Gentle, practical ways to sleep better, and to trust God with the night.',
    minutes: 4,
    topic: 'Rhythm',
    sections: [
      { body: '“In peace I will both lay myself down and sleep.” Sleep is an everyday act of trust: we stop, and God keeps watch.' },
      { heading: 'Habits that help', body: 'Keep a regular bedtime and wake time. Dim screens an hour before bed. Keep your room cool and dark. Limit caffeine after lunch. A short wind-down routine tells your body it’s time to rest.' },
      { heading: 'When your mind races', body: 'Write your worries down before bed and hand them to God in a short prayer. If you wake at night, slow your breathing and pray a simple line, such as “The Lord is my shepherd.”' },
      { heading: 'When to get help', body: 'If poor sleep lasts for weeks, you snore loudly or stop breathing in your sleep, or tiredness affects your safety, see a doctor. Hormones in pregnancy, after birth and in perimenopause can all disturb sleep, and help is available.' },
    ],
    passageId: 'ps_4_8',
    reflect: 'What could you change in the hour before bed this week?',
    prayer: 'Lord, You never sleep. Watch over me tonight, quiet my mind, and give me rest.',
    fits: { themes: ['weary', 'anxious'], symptoms: ['insomnia', 'fatigue', 'night_sweats', 'pp_night_sweats', 'hot_flushes', 'anxious'], phases: ['luteal', 'menstrual'], stages: ['pregnancy', 'postpartum', 'menopause'] },
    practices: [
      'Put your phone on the other side of the room tonight.',
      'Before bed, write tomorrow’s worries on paper and pray a one-line prayer over them.',
      'Have no caffeine after lunch today.',
      'Dim the lights an hour before bed and read something gentle.',
      'If you wake in the night, breathe slowly and pray: “The Lord is my shepherd.”',
      'Get ten minutes of morning daylight. It helps your body know when to sleep.',
      'Keep your bedroom a little cooler tonight.',
    ],
    moreReflections: [
      'What keeps my mind busy at night, and could I hand it to God earlier in the evening?',
      'What would a peaceful bedtime routine look like for me?',
      'How does tiredness affect the way I see God and myself?',
    ],
    morePrayers: [
      'Father, I lay down today’s unfinished things. You never sleep, so I can.',
      'Lord, quiet my racing thoughts and let me rest in Your care tonight.',
    ],
  },
  {
    id: 'anxiety-before-period',
    title: 'When anxiety rises before your period',
    summary: 'Understanding PMS and PMDD, and bringing anxious thoughts to God.',
    minutes: 4,
    topic: 'Mind',
    sections: [
      { body: 'Many women notice they feel more anxious, irritable or low in the week or two before their period. Falling hormones affect brain chemicals that shape mood. You are not imagining it, and you are not a weaker Christian for feeling it.' },
      { heading: 'Track it', body: 'Logging your mood in Abide each day helps you see whether your hardest days follow your cycle. Knowing a hard week is coming can make it feel less frightening.' },
      { heading: 'What helps', body: 'Regular meals, movement, daylight, sleep and less caffeine help many women. So does telling the people close to you, so they can support you rather than be surprised.' },
      { heading: 'When it’s more than PMS', body: 'If the week before your period brings severe depression, anxiety, anger or hopelessness that affects your relationships or work, talk to your doctor about PMDD (premenstrual dysphoric disorder). It is real and treatable. If you ever have thoughts of harming yourself, reach out for help today.' },
    ],
    passageId: 'phil_4_6_7',
    reflect: 'What would help you most during your hardest week of the month?',
    prayer: 'Prince of Peace, when my emotions rise, steady me. Help me be honest with You and with the people I love.',
    fits: { themes: ['anxious', 'frustrated', 'sad'], symptoms: ['anxious', 'irritable', 'sad', 'tearful', 'overwhelmed', 'self_critical'], phases: ['luteal'], stages: ['cycle'] },
    practices: [
      'Mark your likely hardest days on your calendar, and keep them a little emptier.',
      'Eat regular meals today. Blood sugar dips can make anxiety feel bigger.',
      'Take a brisk ten-minute walk when worry rises.',
      'Tell one person: “This is a harder week for me. Please be patient with me.”',
      'Swap one coffee for water or a calming tea today.',
      'Pray Philippians 4:6–7 slowly, phrase by phrase.',
      'When a worry feels huge, ask: “Would this feel as big in a week?”',
    ],
    moreReflections: [
      'Which thoughts feel loudest in the days before my period?',
      'What do I wish the people around me understood about this week?',
      'What helped last month, and what could I try differently?',
    ],
    morePrayers: [
      'Lord, my feelings run high this week. Keep my words gentle and my heart close to You.',
      'Prince of Peace, guard my mind. Remind me that this week will pass and You stay.',
    ],
  },
  {
    id: 'nourish-not-punish',
    title: 'Nourish, don’t punish',
    summary: 'A grace-filled way to think about food through your cycle.',
    minutes: 3,
    topic: 'Body',
    sections: [
      { body: 'Food is one of God’s good gifts, given for strength and for joy. Jesus ate with friends, fed crowds and cooked breakfast on a beach.' },
      { heading: 'Cravings are signals', body: 'Hunger and cravings often rise before your period. Rather than fighting yourself, plan regular meals with vegetables, protein and whole grains, and enjoy treats without guilt.' },
      { heading: 'Iron and your period', body: 'Heavy periods can lower your iron, leaving you tired and breathless. Foods such as beans, lentils, leafy greens, eggs and red meat contain iron. If you feel exhausted or dizzy, ask your clinic about a blood test.' },
      { heading: 'Freedom, not rules', body: 'If food has become a source of fear, rules or shame, please talk to someone you trust and a doctor or counsellor. You are free to receive food with thanks.' },
    ],
    passageId: 'cor1_6_19_20',
    reflect: 'How could you care for your body with food this week, from a place of love?',
    prayer: 'Thank You, Father, for daily bread. Help me receive it with gratitude and freedom.',
    fits: { themes: ['discomfort', 'worth', 'weary'], symptoms: ['cravings', 'bloating', 'nausea', 'preg_nausea', 'fatigue', 'dizziness'], phases: ['luteal', 'menstrual'], stages: ['pregnancy', 'postpartum'] },
    practices: [
      'Plan tomorrow’s meals tonight so hunger doesn’t catch you off guard.',
      'Add one iron-rich food today, such as beans, lentils, spinach or eggs.',
      'Enjoy a treat today without guilt, and thank God for it.',
      'Eat breakfast today, even something small.',
      'Keep a water bottle with you and finish it by the afternoon.',
      'Share a meal with someone this week, like Jesus did.',
    ],
    moreReflections: [
      'Do I see food as a gift, a reward or an enemy?',
      'How do my cravings change across my cycle?',
      'What would freedom with food look like for me?',
    ],
    morePrayers: [
      'Father, I receive today’s food with thanks. Free me from fear and guilt around eating.',
      'Lord, help me nourish this body You gave me, gently and wisely.',
    ],
  },
  {
    id: 'pain-and-lament',
    title: 'Pain, faith and lament',
    summary: 'What to do with your faith when your body hurts and prayers seem unanswered.',
    minutes: 5,
    topic: 'Soul',
    sections: [
      { body: 'Ongoing pain, from endometriosis, migraines, a hard pregnancy or anything else, can shake your faith. You may wonder why God hasn’t taken it away.' },
      { heading: 'God invites lament', body: 'A third of the psalms are laments: honest prayers of complaint, grief and questions. “How long, Lord?” is a faithful prayer. Lament keeps you talking to God instead of walking away.' },
      { heading: 'Pain doesn’t mean punishment', body: 'Jesus rejected the idea that suffering is always caused by someone’s sin. Your pain is not God’s judgement on you.' },
      { heading: 'Hope that holds', body: 'Paul prayed three times for his “thorn” to be removed. God answered, “My grace is sufficient for you.” We are promised that one day there will be no more pain. Until then, His presence is with us in it.' },
      { heading: 'Get good care', body: 'Faith and medicine are not opposites. Keep asking for help until you are heard, and accept the care God provides through doctors, nurses and friends.' },
    ],
    passageId: 'cor2_12_9',
    reflect: 'Write your own short lament: what hurts, what you need, and what you still trust about God.',
    prayer: 'How long, Lord? You know my pain. I choose to keep talking to You. Hold me until the day there is no more pain.',
    fits: { themes: ['pain', 'sad'], symptoms: ['cramps', 'pelvic_pain', 'headache', 'backache', 'pain_intimacy', 'bowel_pain', 'bladder_pain', 'preg_backache', 'pp_wound_pain', 'joint_aches'], phases: ['menstrual'] },
    practices: [
      'Write a four-line lament: what hurts, what you need, what you trust, and one word of praise.',
      'Read Psalm 13 out loud, and add your own “How long, Lord?”',
      'Keep a simple pain diary in Abide this week to take to your doctor.',
      'Use warmth, rest and gentle stretching today, and let one task wait.',
      'Ask someone to pray with you about your pain today.',
      'Write down the questions you want to ask at your next appointment.',
      'Light a candle and sit quietly with God for five minutes, without needing words.',
    ],
    moreReflections: [
      'What have I been afraid to say to God about my pain?',
      'Where have I felt God near in pain before?',
      'Who has been part of God’s care for me in this?',
    ],
    morePrayers: [
      'Lord, I bring You my body as it is today. Be my strength when mine runs out.',
      'Jesus, You know suffering. Sit with me in this, and give me hope for the day there is no more pain.',
    ],
  },
  {
    id: 'not-alone',
    title: 'You weren’t made to do this alone',
    summary: 'Why community matters for your health, and how to let people in.',
    minutes: 3,
    topic: 'Soul',
    sections: [
      { body: 'Women’s health can feel private, and some of it should be. But carrying everything alone is heavy. God made us for community: “Bear one another’s burdens.”' },
      { heading: 'Choose your people', body: 'Think of one or two women you trust: a friend, sister, mentor or small group leader. Let them know when you’re having a hard week, and ask them to pray.' },
      { heading: 'Let others help', body: 'Accepting a meal, a lift or an hour of babysitting is not weakness. It gives others the joy of loving you.' },
      { heading: 'Professional support counts too', body: 'Doctors, counsellors and support groups for conditions such as endometriosis, PCOS or postnatal depression are part of God’s care for you.' },
    ],
    passageId: 'gal_6_2',
    reflect: 'Who is one person you could let in a little more this month?',
    prayer: 'Lord, thank You for the people You’ve placed around me. Give me courage to let them in.',
    fits: { themes: ['sad', 'worth', 'anxious'], symptoms: ['sad', 'tearful', 'insecure', 'overwhelmed'], stages: ['postpartum', 'pregnancy', 'menopause'] },
    practices: [
      'Send a message to one friend today: “Thinking of you. How are you really?”',
      'Ask someone for one specific kind of help this week.',
      'Say yes to the next invitation you receive, even for a short visit.',
      'Find a support group for something you’re walking through, online or nearby.',
      'Share one prayer request with your small group or a friend.',
      'Offer a meal, a lift or a listening ear to someone else this week.',
    ],
    moreReflections: [
      'What makes it hard for me to let people in?',
      'Who has God already placed around me that I tend to overlook?',
      'What kind of support do I need most in this season?',
    ],
    morePrayers: [
      'Father, You made me for community. Lead me to the people I need, and make me that person for someone else.',
      'Lord, give me humility to accept help and courage to ask for it.',
    ],
  },
];

export function getResource(id: string): Resource | undefined {
  return RESOURCES.find((r) => r.id === id);
}

/** How well a reading fits what she needs today (higher is better). */
export function resourceScore(r: Resource, needs: Needs): number {
  let score = 0;
  needs.themes.slice(0, 3).forEach((t, i) => {
    if (r.fits.themes.includes(t)) score += 3 - i;
  });
  needs.focusIds.slice(0, 6).forEach((id, i) => {
    if (r.fits.symptoms?.includes(id)) score += 2.5 - i * 0.3;
  });
  if (needs.phase && needs.stage === 'cycle' && r.fits.phases?.includes(needs.phase)) score += 1;
  if (r.fits.stages?.includes(needs.stage)) score += 1.5;
  return score;
}

/**
 * Readings in order for her today, plus today's recommendation. The
 * recommendation walks through her best matches day by day, so it changes
 * every day while staying relevant.
 */
export function resourcesForToday(needs: Needs, date: ISODate, seed: number): { recommended: Resource; ordered: Resource[] } {
  const ranked = [...RESOURCES].sort((a, b) => resourceScore(b, needs) - resourceScore(a, needs));
  const top = ranked[0] ? resourceScore(ranked[0], needs) : 0;
  const good = ranked.filter((r) => resourceScore(r, needs) >= Math.max(1, top * 0.5));
  const pool = good.length >= 2 ? good.slice(0, 4) : ranked.slice(0, 3);
  const recommended = pickDaily(pool, date, seed, 'resource');
  return { recommended, ordered: [recommended, ...ranked.filter((r) => r !== recommended)] };
}

/** Today's practice, question and prayer for a reading. */
export function resourceToday(r: Resource, date: ISODate, seed: number) {
  return {
    practice: pickDaily(r.practices, date, seed, `practice:${r.id}`),
    reflect: pickDaily([r.reflect, ...r.moreReflections], date, seed, `reflect:${r.id}`),
    prayer: pickDaily([r.prayer, ...r.morePrayers], date, seed, `prayer:${r.id}`),
  };
}
