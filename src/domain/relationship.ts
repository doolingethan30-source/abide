/**
 * Relationship guidance by life stage, rooted in Christian values of love,
 * respect, grace, honesty and healthy boundaries.
 *
 * Content rules (keep these when editing):
 *  - Every stage is a whole, God-given season. Never imply single women are
 *    waiting to start life, or that marriage is the goal of every woman.
 *  - Never shame anyone for her status, her desires or her past.
 *  - Say plainly that every woman's experience of her cycle and of intimacy is
 *    different. Patterns are possibilities, not rules.
 *  - Intimacy content stays modest. Sexual intimacy is discussed only for
 *    married women, framed positively and mutually.
 *  - Abuse or control is never "a communication problem": the guides point to
 *    safety and help.
 */
import type { Phase } from './cycle';
import type { PassageId } from './scripture/references';

export type RelationshipStage = 'single' | 'dating' | 'engaged' | 'married';

export const STAGE_OPTIONS: { id: RelationshipStage; label: string; detail: string }[] = [
  { id: 'single', label: 'Single', detail: 'Not in a romantic relationship' },
  { id: 'dating', label: 'In a relationship', detail: 'Dating or courting' },
  { id: 'engaged', label: 'Engaged', detail: 'Preparing for marriage' },
  { id: 'married', label: 'Married', detail: 'Married' },
];

export function stageLabel(stage: RelationshipStage | null): string {
  return STAGE_OPTIONS.find((s) => s.id === stage)?.label ?? 'Not chosen';
}

export interface RelationshipTopic {
  id: string;
  title: string;
  body: string;
  tips: string[];
  reflect: string;
  passageId: PassageId;
}

export interface StageGuide {
  stage: RelationshipStage;
  heading: string;
  intro: string;
  passageId: PassageId;
  topics: RelationshipTopic[];
}

export const EVERY_WOMAN_NOTE =
  'Every woman is different. These are common patterns, not rules, and your own experience of your cycle, your emotions and intimacy is valid.';

export const SAFETY_NOTE =
  'Healthy love never controls, threatens, humiliates or hurts. If someone is doing this to you, it isn’t your fault and it isn’t a communication problem. Please talk to someone you trust, a pastor or counsellor, or contact a helpline. In danger, call emergency services.';

export const STAGE_GUIDES: Record<RelationshipStage, StageGuide> = {
  single: {
    stage: 'single',
    heading: 'Your season of singleness',
    intro: 'Being single is a full, God-given season, not a waiting room. You are already whole and deeply loved, and your life has purpose right now.',
    passageId: 'ps_16_6',
    topics: [
      {
        id: 'worth',
        title: 'Your worth isn’t a relationship status',
        body: 'Our culture, and sometimes our churches, can make singleness feel like something to fix. But your identity was settled by God, not by whether someone has chosen you. Contentment doesn’t mean you never long for marriage; it means you trust God with that longing while living fully today.',
        tips: [
          'Notice when comparison creeps in, and name one good gift in your life right now.',
          'Invest in friendships, family, church and calling; they are not a consolation prize.',
          'If people make insensitive comments, it’s fine to smile and change the subject.',
        ],
        reflect: 'Where have you believed that your life starts “later”? What is God inviting you into now?',
        passageId: 'phil_4_11',
      },
      {
        id: 'heart',
        title: 'Emotional well-being and boundaries',
        body: 'Guarding your heart isn’t about building walls. It’s about being wise with who you trust, how quickly you share, and how much of your hope you place on one person. Healthy boundaries protect your peace and make room for healthy relationships.',
        tips: [
          'Take time to get to know someone’s character before giving them your heart.',
          'Keep your friendships and rhythms with God steady when you feel drawn to someone.',
          'It’s okay to say no, to go slowly, and to ask questions.',
        ],
        reflect: 'What does guarding your heart look like for you in this season?',
        passageId: 'prov_4_23',
      },
      {
        id: 'attraction',
        title: 'Navigating attraction and dating',
        body: 'Feeling attracted to someone is part of how God made us, not something to be ashamed of. Bring it to Him honestly. If you date, look for someone whose faith, kindness and character you respect, and whose actions match his words.',
        tips: [
          'Pray before you pursue or accept a relationship, and invite wise friends’ input.',
          'Decide your boundaries before you’re in an emotional moment.',
          'Watch for red flags: pressure, secrecy, jealousy or disrespect.',
        ],
        reflect: 'What qualities matter most to you in a future partner, and why?',
        passageId: 'song_2_7',
      },
      {
        id: 'preparing',
        title: 'Preparing for a future relationship',
        body: 'The best preparation for a future marriage is becoming a healthy, honest, Christ-centred woman now. Healing old hurts, learning to communicate, and growing in faith are good for you whether or not marriage is part of your story.',
        tips: [
          'Consider talking through past hurts with a counsellor or mentor.',
          'Practise honest, kind communication with friends and family.',
          'Pray for your future, and hold it with open hands.',
        ],
        reflect: 'Which area of your heart would you like God to heal or grow this year?',
        passageId: 'ps_37_4',
      },
    ],
  },
  dating: {
    stage: 'dating',
    heading: 'Loving well while dating',
    intro: 'Dating is a time to get to know each other’s hearts, faith and character, and to honour God together as you discern the future.',
    passageId: 'cor1_13_4_7',
    topics: [
      {
        id: 'communication',
        title: 'Communication that builds trust',
        body: 'Good communication means listening to understand, not just to reply, and being honest even when it’s uncomfortable. Small, regular conversations about how you’re both really doing build a stronger foundation than avoiding hard topics.',
        tips: [
          'Use “I feel… when… because…” instead of blaming.',
          'Ask a real question each week, such as “What’s been weighing on you?”',
          'Talk about faith, family, money and future plans early on.',
        ],
        reflect: 'Is there something you’ve been avoiding saying? How could you say it with love?',
        passageId: 'jas_1_19',
      },
      {
        id: 'boundaries',
        title: 'Healthy boundaries',
        body: 'Boundaries protect what you value: your faith, your purity, your time and your other relationships. Deciding them together, in a calm moment, makes them easier to keep. Respecting each other’s boundaries is a form of love.',
        tips: [
          'Talk openly about physical and emotional boundaries before they’re tested.',
          'Spend time with others too: friends, family and church.',
          'Plan dates in settings that make your boundaries easier to keep.',
        ],
        reflect: 'What boundaries help you both honour God, and how are you doing with them?',
        passageId: 'song_2_7',
      },
      {
        id: 'cycle',
        title: 'Your cycle and your relationship',
        body: 'Many women notice their energy, mood and emotional needs change through the month. You might feel more social around ovulation and more sensitive before your period. Understanding your own patterns can help you communicate what you need, without blaming yourself or him.',
        tips: [
          'If you’re comfortable, tell him when you’re in a lower-energy week.',
          'Plan calmer dates for tired days.',
          'Feeling more attracted mid-cycle is common; plan ahead to keep your boundaries.',
        ],
        reflect: 'Which part of your cycle tends to be hardest for you, and what helps?',
        passageId: 'gal_6_2',
      },
      {
        id: 'discern',
        title: 'Discerning the future together',
        body: 'A healthy relationship makes you more like Christ, not less. Look at how you treat each other in ordinary moments, how you handle disagreement, and whether you share core values. It’s wise to involve trusted people in your discernment.',
        tips: [
          'Pray together regularly, even briefly.',
          'Notice how he treats people who can do nothing for him.',
          'Ask a married couple you respect for their honest input.',
        ],
        reflect: 'Where do you see God at work in this relationship? Where are you unsure?',
        passageId: 'amos_3_3',
      },
    ],
  },
  engaged: {
    stage: 'engaged',
    heading: 'Preparing for marriage',
    intro: 'Engagement is a beautiful and busy season. The wedding is one day; the marriage is a lifetime. This is a time to build a foundation together.',
    passageId: 'ps_127_1',
    topics: [
      {
        id: 'foundation',
        title: 'Building a healthy foundation',
        body: 'The habits you build now (praying together, forgiving quickly, talking honestly) will shape your marriage. Premarital counselling is one of the best gifts you can give your future selves.',
        tips: [
          'Do premarital counselling with your pastor or a Christian counsellor.',
          'Set aside regular time that isn’t about wedding planning.',
          'Start a simple rhythm of praying together.',
        ],
        reflect: 'What habits do you want to carry into your marriage from day one?',
        passageId: 'ps_127_1',
      },
      {
        id: 'expectations',
        title: 'Communicating expectations',
        body: 'Many conflicts in marriage come from expectations that were never spoken: about money, roles at home, family, children, church and time. Talking about them now, with curiosity rather than pressure, prevents surprises later.',
        tips: [
          'Each list your expectations for a normal week of married life, then compare.',
          'Talk about money openly: debts, spending, giving and saving.',
          'Discuss how you’ll handle time with each family.',
        ],
        reflect: 'Which expectation would you find hardest to bring up? Why?',
        passageId: 'amos_3_3',
      },
      {
        id: 'differences',
        title: 'Navigating differences',
        body: 'You will disagree, and that’s normal. What matters is how you disagree: with respect, without contempt, and with a commitment to come back together. Learning each other’s stress responses now is a gift.',
        tips: [
          'Agree on a way to pause a heated conversation and return to it.',
          'Don’t let unresolved hurt pile up; deal with it while it’s small.',
          'Remember you’re on the same team.',
        ],
        reflect: 'How do you each tend to react under stress, and how can you help each other?',
        passageId: 'eph_4_26',
      },
      {
        id: 'intimacy',
        title: 'Deepening emotional and spiritual intimacy',
        body: 'Emotional and spiritual closeness grow when you feel safe to be fully known. Share your hopes and fears, pray for each other, and talk honestly with your counsellor about expectations for intimacy in marriage, including how your cycle may affect energy and desire.',
        tips: [
          'Ask each other: “What helps you feel loved?”',
          'Read a short devotional together each week.',
          'Keep your boundaries while you wait; anticipation is part of the gift.',
        ],
        reflect: 'What would help you feel more spiritually connected as a couple?',
        passageId: 'eccl_4_12',
      },
    ],
  },
  married: {
    stage: 'married',
    heading: 'Nurturing your marriage',
    intro: 'Marriage is a covenant of love, grace and partnership. Every season of a marriage looks different, and every couple is unique.',
    passageId: 'eccl_4_12',
    topics: [
      {
        id: 'connection',
        title: 'Staying emotionally and spiritually connected',
        body: 'Busy schedules can make couples feel like housemates. Small, regular moments of connection, such as a real conversation, a prayer together or a kind word, keep the friendship at the heart of your marriage strong.',
        tips: [
          'Ask a meaningful question at least once a week.',
          'Pray for each other by name, and tell each other you did.',
          'Protect a regular date time, even at home.',
        ],
        reflect: 'When did you last feel truly close? What made that moment special?',
        passageId: 'col_3_13_14',
      },
      {
        id: 'needs',
        title: 'Communicating your needs',
        body: 'Your husband can’t read your mind, and you can’t read his. Naming your needs kindly and clearly is an act of trust, not selfishness. Mutual care means both of you feel heard.',
        tips: [
          'Use “I would love it if…” rather than “You never…”.',
          'Share what kind of support helps on hard days: practical help, words, or space.',
          'Listen to his needs with the same openness you hope for.',
        ],
        reflect: 'What is one need you haven’t shared? How could you share it gently?',
        passageId: 'phil_2_3_4',
      },
      {
        id: 'cycle-intimacy',
        title: 'Intimacy, desire and your cycle',
        body: 'Physical intimacy is a good gift within marriage, meant to be mutual, loving and unhurried. Many women notice desire rises around ovulation and may dip before or during their period, but every woman is different, and stress, tiredness, health and medicines matter too. Talking openly about this helps both of you feel understood rather than rejected.',
        tips: [
          'Share how your desire tends to change through the month, if you notice a pattern.',
          'On low-desire days, choose other kinds of closeness without guilt.',
          'If intimacy is painful or desire has changed a lot, see a doctor; there is often help.',
        ],
        reflect: 'What helps you feel safe, loved and close to your husband?',
        passageId: 'song_8_7',
      },
      {
        id: 'support',
        title: 'Supporting each other through seasons',
        body: 'Marriages go through busy seasons, hard seasons, and seasons of change such as new jobs, children, illness or loss. Grace, patience and asking for help (including counselling) are signs of strength, not failure.',
        tips: [
          'Name the season you’re in together, and what each of you needs.',
          'Share the load at home fairly and talk when it feels uneven.',
          'Consider a marriage course or counselling, even when things are good.',
        ],
        reflect: 'What season is your marriage in, and how can you carry it together?',
        passageId: 'gal_6_2',
      },
    ],
  },
};

/** How a phase may shape energy, mood and emotional needs (any stage). */
export const PHASE_RELATIONAL: Record<Phase, { energy: string; emotional: string }> = {
  menstrual: {
    energy: 'Energy is often lower during your period, and you may want more rest and quiet.',
    emotional: 'You might need more comfort and less pressure. Many women feel relief as pre-period tension eases.',
  },
  follicular: {
    energy: 'As oestrogen rises, many women feel more energetic, optimistic and open to new things.',
    emotional: 'This can be a good time for meaningful conversations and planning together.',
  },
  ovulation: {
    energy: 'Energy and confidence often peak around ovulation. Many women feel more social and outgoing.',
    emotional: 'You may feel more connected and expressive. Attraction and desire often rise now too.',
  },
  luteal: {
    energy: 'Energy may dip as your period approaches, and sleep can be lighter.',
    emotional: 'You may feel more sensitive, need more reassurance, or have less patience. That’s a cue for gentleness, not guilt.',
  },
};

/** Stage-specific tip for each phase. */
export const STAGE_PHASE_TIP: Record<RelationshipStage, Record<Phase, string>> = {
  single: {
    menstrual: 'Give yourself permission to rest from social plans. Time with God and good friends can refill you.',
    follicular: 'A good week to invest in friendships, serve, or try something new.',
    ovulation: 'If you notice stronger attraction now, that’s normal. Bring it to God and keep your boundaries close.',
    luteal: 'Loneliness or comparison can feel louder this week. Remember these feelings may pass in a few days.',
  },
  dating: {
    menstrual: 'Choose a quiet date: a walk, a meal at home with friends, or worship together.',
    follicular: 'A great week for deeper conversations about your faith and future.',
    ovulation: 'Desire and attraction may be stronger. Plan dates in settings that help you honour your boundaries.',
    luteal: 'If you feel more sensitive, tell him gently. Avoid big relationship decisions on your hardest days.',
  },
  engaged: {
    menstrual: 'Hand off one planning task this week, and rest without guilt.',
    follicular: 'Use this energy for wedding tasks and for honest talks about married life.',
    ovulation: 'Attraction may feel stronger; stay close to your boundaries and plan time with others.',
    luteal: 'Wedding stress can feel bigger this week. Remember: the wedding is one day; the marriage is a lifetime.',
  },
  married: {
    menstrual: 'Let your husband know what helps, whether a heat pad, a meal or quiet company. Closeness can look like rest together.',
    follicular: 'A lovely time to plan a date, dream together, or tackle a project as a team.',
    ovulation: 'Many women feel more desire and confidence now. Enjoy closeness with your husband, if that’s true for you.',
    luteal: 'You may need more patience and reassurance. Share that kindly, and give grace to each other.',
  },
};

/** One reflection question for the daily devotional, by stage and phase. */
export const STAGE_REFLECTION: Record<RelationshipStage, Record<Phase, string>> = {
  single: {
    menstrual: 'Where do you need to rest in God’s love rather than in anyone’s approval?',
    follicular: 'What new thing might God be inviting you into in this season?',
    ovulation: 'How can you use your energy this week to love the people around you?',
    luteal: 'What lie about yourself or your future do you need to replace with God’s truth?',
  },
  dating: {
    menstrual: 'How can you let your boyfriend support you this week, if you feel safe to?',
    follicular: 'What conversation about your future would be good to have this week?',
    ovulation: 'How are you both honouring God and each other in your relationship?',
    luteal: 'Where do you need patience with yourself, or with him, right now?',
  },
  engaged: {
    menstrual: 'What can you let go of this week so you can rest?',
    follicular: 'What do you most want your marriage to be known for?',
    ovulation: 'How can you serve your fiancé this week?',
    luteal: 'What wedding worry can you hand to God today?',
  },
  married: {
    menstrual: 'What kind of care would help you feel loved this week?',
    follicular: 'What is one way you could delight your husband this week?',
    ovulation: 'How can you nurture closeness, emotional, spiritual and physical, this week?',
    luteal: 'Where do you both need grace right now?',
  },
};
