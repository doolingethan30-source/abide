/**
 * Relationship insights: short, practical and rooted in healthy relationship
 * principles. One is shown at a time and changes every 4 days on a fixed
 * schedule (src/domain/contentSchedule.ts), chosen from the ones written for
 * her season. Some add a note for her current phase, always as an awareness,
 * never as if hormones decided her character, choices or relationships.
 */
import type { Phase } from '@/domain/cycle';
import type { RelationshipStage } from '@/domain/relationship';
import type { PassageId } from '@/domain/scripture/references';

export type InsightCategory =
  | 'Dating wisely' | 'Knowing yourself' | 'Communication' | 'Emotional needs' | 'Preparing for marriage'
  | 'Marriage' | 'Intimacy and connection' | 'Working through conflict' | 'Understanding each other'
  | 'Healthy boundaries' | 'Emotional awareness' | 'Your cycle and relationships';

export interface RelationshipInsight {
  id: string;
  category: InsightCategory;
  stages: RelationshipStage[];
  title: string;
  body: string;
  tryThis: string;
  passageId: PassageId;
  /** an extra word when she is in this phase */
  phaseNote?: Partial<Record<Phase, string>>;
}

const ALL: RelationshipStage[] = ['single', 'dating', 'engaged', 'married'];
const COUPLES: RelationshipStage[] = ['dating', 'engaged', 'married'];

export const RELATIONSHIP_INSIGHTS: RelationshipInsight[] = [
  {
    id: 'hormones-influence', category: 'Your cycle and relationships', stages: ALL,
    title: 'Hormones influence; they don’t decide',
    body: 'Your cycle can change how much energy you have, how sensitive you feel and how quickly you tire. It doesn’t decide who you are, who you love or what you value. Knowing your patterns is helpful, but your character, your commitments and the Holy Spirit’s work in you run deeper than any hormone.',
    tryThis: 'Next time you feel strongly about something in a relationship, ask: “Is this true, is this tiredness, or is it both?” Both answers are allowed.',
    passageId: 'tim2_1_7',
  },
  {
    id: 'need-not-complaint', category: 'Communication', stages: COUPLES,
    title: 'Say the need, not the complaint',
    body: '“You never help” starts an argument. “I’m worn out tonight; could you do the dishes?” starts a conversation. Complaints describe what someone did wrong; requests describe what would help. People respond better to what they can do than to what they failed to do.',
    tryThis: 'Turn one complaint into a request this week. Begin with “I feel…” and end with “Would you…?”',
    passageId: 'eph_4_2_3',
    phaseNote: { luteal: 'If you’re feeling more sensitive this week, asking clearly is kinder to both of you than hoping they’ll guess.', menstrual: 'If you need more rest during your period, saying so simply (“I need a quiet evening”) helps the people you love help you.' },
  },
  {
    id: 'ask-dont-assume', category: 'Understanding each other', stages: COUPLES,
    title: 'Ask before you assume',
    body: 'We often fill silence with stories: “They didn’t reply, so they must be annoyed.” Most of the time the real reason is more ordinary. Assuming the worst about someone you love creates distance; asking creates understanding.',
    tryThis: 'When you notice yourself writing a story about their motives, ask a gentle question instead: “I noticed… is everything okay?”',
    passageId: 'cor1_13_4_7',
    phaseNote: { luteal: 'Before your period, some women notice they read things more negatively. Pausing to ask before reacting is a gift to you both.' },
  },
  {
    id: 'needs-not-too-much', category: 'Emotional needs', stages: ALL,
    title: 'Your needs are not too much',
    body: 'Wanting to feel seen, safe, valued and connected is not neediness; it’s how God made us. Healthy relationships make room for each person’s needs. The goal isn’t to have no needs, but to name them honestly and to look for healthy ways to meet them, including in God Himself.',
    tryThis: 'Finish this sentence privately: “I feel most loved when…” Then share it with someone safe.',
    passageId: 'ps_145_18',
  },
  {
    id: 'boundaries-protect', category: 'Healthy boundaries', stages: ALL,
    title: 'Boundaries protect what you value',
    body: 'A boundary isn’t a wall to keep people out; it’s a fence that shows where your responsibility begins and ends. Boundaries protect your time with God, your rest, your values and your relationships. Healthy people respect them, and your boundaries help them know how to love you well.',
    tryThis: 'Think of one area where you keep saying yes when you mean no. Practise a kind, clear sentence you could use next time.',
    passageId: 'prov_4_23',
  },
  {
    id: 'character-chemistry', category: 'Dating wisely', stages: ['single', 'dating'],
    title: 'Character over chemistry',
    body: 'Chemistry gets attention, but character carries a relationship. How someone treats a waiter, handles disappointment, speaks about their family and keeps their word tells you more about your future together than how they make you feel on a good night.',
    tryThis: 'List three character traits that matter most to you in a partner. Ask: do I see these consistently, not just on good days?',
    passageId: 'sam1_16_7',
    phaseNote: { ovulation: 'Attraction can feel especially strong at some points in the cycle. That’s normal. Let your values, not just the feeling, guide your decisions.' },
  },
  {
    id: 'eyes-open', category: 'Dating wisely', stages: ['single', 'dating'],
    title: 'Date with your eyes open',
    body: 'Green flags include honesty, kindness when no one is watching, respect for your “no”, a growing faith and friends who know them well. Red flags include pressure, secrecy, jealousy that controls, mocking your boundaries, and anger that frightens you. Love is patient; it isn’t pushy.',
    tryThis: 'Ask a trusted friend or mentor what they notice about the person you’re dating, or the kind of person you’re drawn to.',
    passageId: 'prov_4_23',
  },
  {
    id: 'go-slow', category: 'Dating wisely', stages: ['dating'],
    title: 'Slow enough to see clearly',
    body: 'Time reveals what early excitement hides. Seeing someone through seasons, under stress, with family, after disagreements, gives you a much truer picture. Going slowly isn’t a lack of commitment; it’s respect for something that matters.',
    tryThis: 'Notice how you both handle your first real disagreement. Does it lead to understanding, or to fear?',
    passageId: 'song_2_7',
  },
  {
    id: 'whole-now', category: 'Knowing yourself', stages: ['single'],
    title: 'Whole now, not half waiting',
    body: 'Singleness isn’t a waiting room for real life to begin. You are already whole in Christ, already called, already able to love and be loved by friends, family and church. If you long for marriage, that longing is good, and it can sit alongside a full life today.',
    tryThis: 'Write down one thing this season makes possible that might be harder later, and say yes to it this month.',
    passageId: 'ps_16_6',
  },
  {
    id: 'friendship-training', category: 'Knowing yourself', stages: ['single'],
    title: 'Friendship is a school of love',
    body: 'The skills that make a marriage strong (honesty, loyalty, forgiveness, showing up) are learned in friendship. Investing deeply in a few friends isn’t a consolation prize; it’s one of the richest forms of love there is.',
    tryThis: 'Choose one friend to invest in this week with a call, a note or a meal.',
    passageId: 'eccl_4_12',
  },
  {
    id: 'pray-specific', category: 'Emotional awareness', stages: ['single'],
    title: 'Pray honestly, hold loosely',
    body: 'It’s good to bring your hopes for love and marriage to God specifically and honestly. It’s also freeing to hold them with open hands, trusting that He is good even when His timing isn’t yours. Desire and trust can live in the same heart.',
    tryThis: 'Write a short, honest prayer about your hopes. End it with: “But Your will, Lord, because I trust You.”',
    passageId: 'ps_37_4',
  },
  {
    id: 'worth-not-on-line', category: 'Knowing yourself', stages: ['single', 'dating'],
    title: 'Your worth isn’t on the line',
    body: 'Whether someone texts back, chooses you or stays doesn’t decide your value. That was settled when God called you His own. Knowing your worth helps you make wiser choices, because you’re not dating out of fear of being unwanted.',
    tryThis: 'When rejection stings, say aloud: “I am loved by God, and that doesn’t change today.”',
    passageId: 'isa_43_1_2',
  },
  {
    id: 'money-before', category: 'Preparing for marriage', stages: ['engaged'],
    title: 'Talk about money before the wedding',
    body: 'Money is one of the most common sources of conflict in marriage, usually because of unspoken expectations. Talk about debt, spending, saving, giving, budgets and who will manage what. You don’t need to agree on everything yet; you need to understand each other.',
    tryThis: 'Each write down your three biggest money values, then compare. Where do you differ, and how will you decide together?',
    passageId: 'amos_3_3',
  },
  {
    id: 'traditions', category: 'Preparing for marriage', stages: ['engaged'],
    title: 'Two families, one new home',
    body: 'You each bring a lifetime of family habits, from how holidays work to how conflict is handled. None are wrong, but they’re different. Marriage is “leaving and cleaving”: honouring both families while building a new home together.',
    tryThis: 'Talk about one family tradition you each love and one you’d prefer to do differently.',
    passageId: 'gen_2_24',
  },
  {
    id: 'counselling', category: 'Preparing for marriage', stages: ['engaged'],
    title: 'Premarital counselling is a gift',
    body: 'Couples who invest in premarital preparation often feel better equipped for the first years of marriage. A pastor or counsellor helps you talk through communication, conflict, faith, finances, family and intimacy before the pressure of everyday life arrives.',
    tryThis: 'If you haven’t yet, ask your church about premarital counselling or a marriage preparation course.',
    passageId: 'ps_127_1',
  },
  {
    id: 'marriage-not-wedding', category: 'Preparing for marriage', stages: ['engaged'],
    title: 'Plan the marriage, not just the wedding',
    body: 'A wedding lasts a day; a marriage lasts a lifetime. Amid the planning, protect time to talk about the life you’re building: your rhythms of faith, rest, work, friendship and service.',
    tryThis: 'Put one evening in the diary that is not about the wedding at all, just about the two of you.',
    passageId: 'eccl_4_12',
  },
  {
    id: 'small-things', category: 'Marriage', stages: ['married'],
    title: 'Small things, often',
    body: 'Strong marriages are built more by small, frequent kindnesses than by grand gestures: a cup of tea, a thank-you, a hand on the shoulder, a question about their day. These everyday moments build a bank of goodwill that carries you through hard seasons.',
    tryThis: 'Do one small, unexpected kindness for your spouse each day this week.',
    passageId: 'col_3_12',
  },
  {
    id: 'turn-toward', category: 'Marriage', stages: ['married', 'engaged'],
    title: 'Turn towards each other',
    body: 'Every day we make small bids for connection: “Look at this,” a sigh, a story. Couples who regularly turn towards these bids, even briefly, tend to feel closer and argue more kindly. Turning away or ignoring them slowly builds distance.',
    tryThis: 'Notice the small bids your partner makes today, and respond to at least three with real attention.',
    passageId: 'phil_2_3_4',
  },
  {
    id: 'pray-together', category: 'Marriage', stages: ['married', 'engaged'],
    title: 'Five minutes of prayer together',
    body: 'Praying together can feel awkward at first, but it invites God into the centre of your relationship and helps you hear each other’s hearts. It doesn’t need to be long or polished.',
    tryThis: 'Try praying together for five minutes, three times this week. Each share one thing to thank God for and one need.',
    passageId: 'eccl_4_12',
  },
  {
    id: 'keep-dating', category: 'Marriage', stages: ['married'],
    title: 'Keep dating each other',
    body: 'Busy seasons push fun and friendship to the bottom of the list, but couples who keep making time for each other stay closer. A date doesn’t have to be expensive; it just needs attention.',
    tryThis: 'Plan a simple date this week: a walk, a coffee, a meal at home with phones away.',
    passageId: 'song_8_7',
  },
  {
    id: 'desire-changes', category: 'Intimacy and connection', stages: ['married'],
    title: 'Desire changes, and that’s normal',
    body: 'Many women notice their desire for intimacy changes across the cycle, and it’s also shaped by tiredness, stress, health, children and how connected you feel. Neither partner is “wrong” for wanting more or less. What helps is talking honestly and without blame, and remembering that intimacy grows from feeling safe and cherished.',
    tryThis: 'Choose a calm moment, not in the bedroom, to talk about what helps you each feel close.',
    passageId: 'cor1_13_4_7',
    phaseNote: {
      ovulation: 'Some women notice more desire around ovulation. If that’s you, it can be a lovely thing to share with your husband.',
      luteal: 'If you feel more tired or tender before your period, telling your husband what feels good and what doesn’t helps you both.',
      menstrual: 'If your period leaves you sore or tired, other kinds of closeness (a cuddle, a back rub, time together) still matter.',
    },
  },
  {
    id: 'talk-intimacy', category: 'Intimacy and connection', stages: ['married'],
    title: 'Talk about intimacy outside the bedroom',
    body: 'It’s easier to talk about intimacy when you’re relaxed, not in the middle of disappointment. Honest conversations about what you enjoy, what you’d like more or less of, and what makes you feel close can deepen trust. Pain during sex is common but not normal, and is worth discussing with a doctor.',
    tryThis: 'Ask each other: “What helps you feel most loved and relaxed with me?”',
    passageId: 'song_8_7',
  },
  {
    id: 'waiting-well', category: 'Intimacy and connection', stages: ['dating', 'engaged'],
    title: 'Closeness with clear boundaries',
    body: 'Emotional and spiritual closeness can grow deep before marriage, and wise physical boundaries protect it. Agreeing on boundaries together, before you’re in the moment, makes them easier to keep and honours both of you.',
    tryThis: 'Talk together about the boundaries you want and why they matter to you. Agree on what you’ll do if either of you feels they’re slipping.',
    passageId: 'song_2_7',
    phaseNote: { ovulation: 'Desire can feel stronger at certain times of the month. Boundaries agreed in advance are a kindness to your future selves.' },
  },
  {
    id: 'problem-not-person', category: 'Working through conflict', stages: COUPLES,
    title: 'Fight the problem, not each other',
    body: 'In a disagreement, it can feel like it’s you against them. It helps to picture the problem as something you face together, side by side. Talk about the issue, not the other person’s character, and avoid words like “always” and “never”.',
    tryThis: 'Next time you disagree, start with: “We’re on the same team. How can we solve this together?”',
    passageId: 'eph_4_26',
  },
  {
    id: 'pause-return', category: 'Working through conflict', stages: COUPLES,
    title: 'Pause, then come back',
    body: 'When an argument gets heated, your heart races and it becomes much harder to listen or think clearly. Taking a 20 to 30 minute break to calm down, then coming back, is wiser than pushing through. The key is to return, so the pause doesn’t become avoidance.',
    tryThis: 'Agree on a simple phrase, like “Can we pause and come back in half an hour?”, that either of you can use.',
    passageId: 'prov_16_32',
    phaseNote: { luteal: 'If you notice you’re quicker to anger before your period, a pause can protect a conversation that matters.' },
  },
  {
    id: 'repair', category: 'Working through conflict', stages: ['married', 'engaged'],
    title: 'Repair quickly',
    body: 'Every couple hurts each other sometimes. Strong couples aren’t those who never fight, but those who repair: a sincere apology, a gentle touch, a joke at the right time, forgiveness offered and received.',
    tryThis: 'If something is unresolved between you, take the first step to repair today with a simple “I’m sorry for…”.',
    passageId: 'col_3_13_14',
  },
  {
    id: 'how-they-love', category: 'Understanding each other', stages: COUPLES,
    title: 'Learn how they show love',
    body: 'People show and receive love in different ways: words, time, help, touch or thoughtful gifts. Sometimes we miss love because it isn’t in the form we expect. Learning each other’s ways helps love land.',
    tryThis: 'Ask your partner: “What’s something I do that makes you feel really loved?” Then do more of it.',
    passageId: 'rom_12_10',
  },
  {
    id: 'curiosity', category: 'Understanding each other', stages: COUPLES,
    title: 'Stay curious',
    body: 'We change over time, and so do the people we love. Asking open questions (“What’s been on your mind lately?”, “What are you looking forward to?”) keeps you from relating to an old version of each other.',
    tryThis: 'Ask your partner one open question today, and listen without fixing.',
    passageId: 'jas_1_19',
  },
  {
    id: 'sharing-cycle', category: 'Your cycle and relationships', stages: COUPLES,
    title: 'Sharing your cycle, if you choose to',
    body: 'Some women find it helpful to share what their cycle is like, so their partner can support them better: what helps during a period, what feels hard before it. This is always your choice, and it isn’t an excuse for unkindness on either side. It’s simply information that can help love be wiser.',
    tryThis: 'If you’d like, tell your partner one specific thing that helps you during your period.',
    passageId: 'gal_6_2',
  },
  {
    id: 'different-energy', category: 'Your cycle and relationships', stages: COUPLES,
    title: 'Different energy, same team',
    body: 'Your energy may change across the month while your partner’s stays fairly steady, or the other way round. Neither of you is lazy or too much. Planning together, such as saving big social weekends for when you usually feel more energetic, can reduce friction.',
    tryThis: 'Look at the month ahead together and notice which plans might land on lower-energy days.',
    passageId: 'eccl_4_12',
    phaseNote: { follicular: 'If you’re feeling energetic now, it can be a lovely time for an adventure together.', menstrual: 'If you need a quieter week, saying so ahead of time helps your partner plan with you.' },
  },
  {
    id: 'no-complete', category: 'Healthy boundaries', stages: ALL,
    title: '“No” can be a kind word',
    body: 'Saying no to something good can mean saying yes to something better, like rest, your family or your time with God. You don’t always need a long explanation. A kind, clear no is more loving than a resentful yes.',
    tryThis: 'Practise one gentle no this week: “Thank you for thinking of me, but I can’t this time.”',
    passageId: 'matt_11_29_30',
  },
  {
    id: 'old-hurts', category: 'Emotional awareness', stages: ALL,
    title: 'When old hurts are stirred',
    body: 'Sometimes a small moment triggers a big reaction because it touches an old wound: being ignored, criticised or left. Noticing this helps you respond to the present rather than the past, and to bring those deeper hurts to God for healing.',
    tryThis: 'When a reaction feels bigger than the moment, ask: “What does this remind me of?” Pray about what comes up.',
    passageId: 'ps_147_3',
  },
  {
    id: 'listen-understand', category: 'Communication', stages: ALL,
    title: 'Listen to understand',
    body: 'Most of us listen in order to reply. Listening to understand means letting the other person finish, reflecting back what you heard (“So you felt…?”) and asking before advising. It works with spouses, friends, parents and colleagues alike.',
    tryThis: 'In your next important conversation, summarise what the other person said before giving your view.',
    passageId: 'jas_1_19',
  },
  {
    id: 'their-stress', category: 'Understanding each other', stages: ['married'],
    title: 'Their stress isn’t always about you',
    body: 'When your husband is short or distracted, it may be work, worry or tiredness, not a verdict on you. Offering curiosity and grace (“Rough day?”) often opens the door that defensiveness would close.',
    tryThis: 'When you notice tension, ask “How can I support you right now?” before assuming it’s about you.',
    passageId: 'gal_6_2',
  },
  {
    id: 'forgive-habit', category: 'Marriage', stages: ['married'],
    title: 'Forgiveness as a daily habit',
    body: 'In a lifelong marriage, forgiveness isn’t a one-off event but a daily practice. It doesn’t mean pretending wrong didn’t happen or allowing harm. It means releasing the debt, as Christ has released ours, and choosing to move forward together.',
    tryThis: 'Is there a small grudge you’re still holding? Bring it to God, and if appropriate, talk about it.',
    passageId: 'col_3_13_14',
  },
  {
    id: 'reassurance', category: 'Emotional needs', stages: COUPLES,
    title: 'Asking for reassurance kindly',
    body: 'Everyone needs reassurance sometimes. Asking for it directly (“Could you tell me we’re okay?”) is healthier than testing, hinting or withdrawing. A secure relationship has room for both people to ask.',
    tryThis: 'If you need reassurance, ask for it simply and specifically.',
    passageId: 'john1_4_18',
    phaseNote: { luteal: 'Some women notice they need more reassurance before their period. Asking for it simply is a healthy way to care for yourself and your relationship.' },
  },
  {
    id: 'hard-conversations', category: 'Communication', stages: ALL,
    title: 'Difficult conversations with grace',
    body: 'Hard conversations go better when you choose a good time, start gently, speak about your own experience, and are open to what you might not see. Grace doesn’t mean avoiding the truth; it means speaking it in love.',
    tryThis: 'Before a difficult conversation, pray for the other person, then begin with something you appreciate about them.',
    passageId: 'col_3_12',
  },
];
