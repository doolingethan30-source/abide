/**
 * "Desire, God's way": a private, adults-only guide for a woman's sexual
 * desire, written to be gentle, honest and biblical.
 *
 * Content rules (keep these when editing):
 *  - Desire is God's good gift. It is never called dirty, shameful or sinful in itself.
 *  - Never shame, never threaten, never promise that prayer "fixes" anything.
 *  - Be honest where Scripture is silent (it does not name masturbation) and
 *    where faithful Christians differ, while saying what Scripture does teach.
 *  - Always point to grace first, then to practical steps, then to people.
 *  - No explicit detail. Nothing here is logged, shared or sent in a notification.
 *  - Medical points are general and always say to see a doctor or counsellor.
 *  - Scripture is shown only through bundled passages; other references are named, not quoted.
 */
import type { PassageId } from '@/domain/scripture/references';
import type { InsightTopic } from '@/domain/insightTopics';

export type DesirePath = 'unmarried' | 'married';

export interface DesireSection {
  id: string;
  eyebrow: string;
  title: string;
  topic: InsightTopic;
  paragraphs: string[];
  /** numbered, practical things to try */
  steps?: string[];
  passageId?: PassageId;
  /** a short prayer she can pray as her own */
  prayer?: string;
  /** only for these paths; omitted means both */
  paths?: DesirePath[];
  /** only when she has said she is dating or engaged */
  relationship?: boolean;
}

export const DESIRE_TITLE = 'Desire, God’s way';

export const DESIRE_LEAD =
  'Desire is not dirty, and it is not your enemy. God made your body, your hormones and your longing, and He called what He made good. This page is private to you, and it is here because you are loved, not judged.';

export const DESIRE_PRIVACY =
  'Only you can see this page. What you tap here is never saved, shared with a partner, or sent in a notification.';

export const DESIRE_SECTIONS: DesireSection[] = [
  {
    id: 'gift-unmarried',
    eyebrow: 'A good gift',
    title: 'Longing is not sin',
    topic: 'breasts',
    paths: ['unmarried'],
    paragraphs: [
      'God made desire to draw a husband and wife together in marriage, to know and delight in each other. Until then, feeling desire does not make you impure or weak. It is a longing that waits, and what we do with it matters more than the fact that we feel it.',
      'Scripture gives a lovely picture of waiting: do not stir up or awaken love before its time. Wanting to wait well is something beautiful to bring to God.',
    ],
    passageId: 'song_2_7',
  },
  {
    id: 'gift-married',
    eyebrow: 'A good gift',
    title: 'Desire in marriage',
    topic: 'breasts',
    paths: ['married'],
    paragraphs: [
      'Inside marriage, desire is a gift to enjoy together. Scripture celebrates it (Proverbs 5:18–19, the Song of Songs) and calls husband and wife to love and honour each other, with neither pressuring nor neglecting the other (1 Corinthians 7:3–5).',
      'Desire rises and falls with hormones, tiredness, stress, children, health and seasons of life. Lower desire is very common. It does not mean something is wrong with you or with your marriage.',
    ],
    passageId: 'song_8_7',
  },
  {
    id: 'why-now',
    eyebrow: 'Understand your body',
    title: 'Why you may feel it now',
    topic: 'hormones',
    paragraphs: [
      'Many women notice stronger desire around ovulation, when oestrogen peaks, and some feel it again in the days before a period. It often dips during a period, after having a baby, while breastfeeding, in seasons of stress or illness, and around menopause.',
      'So some of what you feel is chemistry, not character. Knowing that helps you meet it with understanding instead of shame, and it is one more way you are fearfully and wonderfully made.',
    ],
  },
  {
    id: 'relationship',
    eyebrow: 'In a relationship',
    title: 'Honouring each other before marriage',
    topic: 'mood',
    paths: ['unmarried'],
    relationship: true,
    paragraphs: [
      'When you love someone and are not yet married, desire can feel stronger and the line less clear. Talk about it early, kindly and plainly, before the moment, not in it.',
    ],
    steps: [
      'Agree on boundaries together, in advance, and write them down if it helps.',
      'Avoid being alone late at night, tired, in private places.',
      'Pray together about purity, and ask a trusted couple or leader to check in on you both.',
      'If you have crossed a line, you can start again: confess to God, tell each other the truth, and agree on the next step together.',
    ],
    passageId: 'prov_4_23',
  },
  {
    id: 'hard-moments',
    eyebrow: 'When it feels strong',
    title: 'Getting through a hard moment',
    topic: 'energy',
    paths: ['unmarried'],
    paragraphs: [
      'Strong desire passes, even when it feels as if it will not. You do not have to fix everything first. You only need to take the next small step.',
    ],
    steps: [
      'Pause and pray, honestly and briefly: “Lord, this is hard. Help me.” You do not need perfect words.',
      'Change what you are doing. Stand up, go to another room, step outside, or be near other people.',
      'Move your body: a brisk walk, a stretch, some music with a beat.',
      'Close what is feeding it. Put away the app, video or story, and charge your phone outside your bedroom. Late, tired, alone and scrolling is the most common trap.',
      'Look after the basics. Hunger, tiredness and loneliness make everything harder, so eat, drink water and rest.',
      'Don’t stay alone with it. Send a safe friend a message such as “Please pray for me,” or sit with family.',
      'Turn your mind to something true and good: sing a worship song, read a psalm, pray for someone else.',
    ],
    passageId: 'gal_5_22_23',
    prayer: 'Lord Jesus, You know my body and my heart. Be my strength in this moment, show me the next small step, and give me Your peace.',
  },
  {
    id: 'hard-question',
    eyebrow: 'An honest conversation',
    title: 'Masturbation, pornography and what Scripture says',
    topic: 'sleep',
    paths: ['unmarried'],
    paragraphs: [
      'Many Christian women quietly carry this and think they are the only one. You are not, and you are not beyond help.',
      'The Bible does not mention masturbation by name. It does speak clearly about lust, self-control, and our bodies belonging to the Lord (Matthew 5:28, 1 Corinthians 6:19–20, Galatians 5:22–23, 2 Timothy 2:22). In light of these, many Christian pastors and counsellors encourage women to wait and to bring this struggle into the light, because it can turn desire inward and feed lust and secrecy. Other faithful Christians stress grace and process. If you are unsure what you believe, talk it through with a trusted pastor or older woman rather than carrying it alone.',
      'What every faithful voice agrees on: God is not disgusted by you, shame has never healed anyone, and you do not have to fight alone.',
      'If pornography is part of it, please take that part seriously. It can shape how you see yourself and other people and can become hard to stop. Be gently honest with someone safe, and ask for help early.',
    ],
    passageId: 'ps_51_10',
    prayer: 'Father, I bring You what I would rather hide. Cleanse my heart, renew my mind, and lead me into freedom that is full of Your kindness.',
  },
  {
    id: 'grace',
    eyebrow: 'If you have fallen',
    title: 'No condemnation, begin again',
    topic: 'fertility',
    paths: ['unmarried'],
    paragraphs: [
      'If you gave in today, you are not disqualified, not dirty, and not far from Him. In Christ there is no condemnation. Shame says, “Hide.” Jesus says, “Come.”',
      'You do not have to earn your way back. Tell God plainly, receive His forgiveness once, and do not keep confessing the same thing for hours.',
    ],
    steps: [
      'Tell God exactly what happened, without dressing it up.',
      'Receive forgiveness. If God has forgiven you, you can let go of the shame.',
      'Stand up and do something ordinary and kind for yourself: wash your face, drink water, step outside.',
      'Ask what led to it: tiredness, loneliness, scrolling, a certain time of day. Plan one change.',
      'If it is a pattern, tell someone safe. Healing is rarely found alone.',
      'Begin again today. His mercies are new every morning.',
    ],
    passageId: 'rom_8_1',
    prayer: 'Lord, thank You that I am forgiven in Jesus. Take my shame, lift my head, and help me begin again today.',
  },
  {
    id: 'low-desire',
    eyebrow: 'In marriage',
    title: 'When desire is low, or you do not match',
    topic: 'sleep',
    paths: ['married'],
    paragraphs: [
      'Many marriages have seasons where one person wants more or less than the other. Neither of you is broken. Often it is tiredness, stress, a new baby, pain, hormones or feeling unseen.',
    ],
    steps: [
      'Talk kindly and honestly, at a calm time and not in the bedroom. Say what you feel, and listen to what he feels.',
      'Look at what drains you: sleep, workload, children, resentment. Protect time to rest and to connect without pressure.',
      'Pray together, and be patient with each other. Love is patient and kind.',
      'See your doctor if your desire has changed suddenly, or if it comes with pain, very low mood, or a new medicine or contraceptive.',
      'Pain during sex should always be checked. You do not have to endure it.',
    ],
    passageId: 'rom_12_10',
    prayer: 'Lord, bless our marriage with kindness, honesty and delight in each other. Teach us to love well in every season.',
  },
  {
    id: 'safety',
    eyebrow: 'You matter',
    title: 'If something is frightening or was not your choice',
    topic: 'pain',
    paragraphs: [
      'If sex has ever been painful, frightening or forced, whether in marriage or outside it, or if something sexual was done to you without your consent, it was not your fault. Please speak to a trusted counsellor or doctor. Marriage does not remove your right to be safe.',
      'If your struggle feels out of control, or it is bringing deep distress or hopelessness, a Christian counsellor can walk with you. Reaching out is a sign of strength.',
    ],
  },
  {
    id: 'people',
    eyebrow: 'You are not alone',
    title: 'Who to talk to',
    topic: 'mood',
    paragraphs: [
      'Healing happens in the light and in company. Think of one safe person: a pastor or leader, an older woman you trust, a mentor, or a Christian counsellor. You do not have to tell everything at once.',
      'You could begin with, “There is something I am struggling with, and I need prayer and support. Can I talk to you?”',
    ],
    passageId: 'heb_4_16',
  },
];

export const DESIRE_CLOSING_PRAYER =
  'Lord, thank You for making me, body and heart, and for calling it good. Teach me to honour You in my desires, to receive Your grace when I fall, and to walk in the freedom Jesus bought for me. Amen.';
