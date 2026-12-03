/**
 * Longer weekly reads. A new one each Monday, on a fixed schedule
 * (src/domain/contentSchedule.ts), the same for everyone:
 *  - "Learn this week": deeper education, wellness and reflection, free;
 *  - "For your marriage": for engaged and married women, with Premium.
 */
import type { RelationshipStage } from '@/domain/relationship';
import type { PassageId } from '@/domain/scripture/references';

export type ArticleKind = 'Education' | 'Wellness' | 'Reflection' | 'Marriage' | 'Marriage preparation';

export interface WeeklyArticle {
  id: string;
  kind: ArticleKind;
  title: string;
  summary: string;
  sections: { heading: string; body: string }[];
  takeaway: string;
  passageId?: PassageId;
  /** marriage track only: who it's written for */
  stages?: RelationshipStage[];
}

export const LEARN_ARTICLES: WeeklyArticle[] = [
  {
    id: 'cycle-length', kind: 'Education', title: 'Why your cycle length changes',
    summary: 'Most of the variation happens before ovulation, and a few days either way is normal.',
    sections: [
      { heading: 'What counts as normal', body: 'For adults, a cycle anywhere from 21 to 35 days is considered typical, and it’s normal for your own cycle to vary by a few days from month to month. Only a minority of women have a cycle that is exactly 28 days every time.' },
      { heading: 'Where the variation comes from', body: 'The time after ovulation (the luteal phase) is fairly steady, usually 12 to 14 days. Most variation happens before ovulation, in the follicular phase. If ovulation comes later, because of stress, illness, travel, sleep changes or for no obvious reason, your whole cycle is longer.' },
      { heading: 'How Abide handles it', body: 'Abide uses the median of your recent cycles, so one unusual month doesn’t throw everything off, and it estimates ovulation by counting back from your next expected period rather than assuming day 14. Your daily content follows your own rhythm.' },
      { heading: 'When to check', body: 'See a doctor if your cycles are regularly shorter than 21 days or longer than 35, if they vary by more than about a week from month to month, if your period stops for three months, or if your pattern changes suddenly.' },
    ],
    takeaway: 'Your cycle isn’t broken because it isn’t 28 days. It’s yours.',
    passageId: 'ecc_3_1',
  },
  {
    id: 'iron', kind: 'Wellness', title: 'Iron, energy and your period',
    summary: 'Periods are one of the most common reasons women run low on iron.',
    sections: [
      { heading: 'Why it matters', body: 'Iron helps your blood carry oxygen. Every period uses some of your iron stores, and with heavy periods those stores can slowly run down, even before your blood count shows anaemia.' },
      { heading: 'Signs to notice', body: 'Tiredness that rest doesn’t fix, feeling breathless or dizzy, looking pale, a racing heart, headaches, brittle nails, hair shedding or unusual cravings for ice can all be signs of low iron.' },
      { heading: 'Eating for iron', body: 'Red meat, chicken, fish and eggs contain iron that’s easy to absorb. Beans, lentils, spinach, fortified cereals and seeds contain iron that absorbs better with vitamin C, such as citrus, peppers or tomatoes. Tea and coffee with meals can reduce absorption, so try them between meals instead.' },
      { heading: 'When to get checked', body: 'If you have heavy periods or symptoms of low iron, ask your doctor about a blood test that includes ferritin (your iron stores). Don’t start iron supplements without advice, as too much can be harmful.' },
    ],
    takeaway: 'Tiredness with heavy periods isn’t something to just push through. It’s worth checking.',
    passageId: 'isa_40_29',
  },
  {
    id: 'sleep', kind: 'Wellness', title: 'Sleep through the month',
    summary: 'Hormones and temperature shift your sleep, especially before your period.',
    sections: [
      { heading: 'What changes', body: 'After ovulation, progesterone raises your core temperature slightly, and in the days before your period, falling hormones can make sleep lighter or more broken. Some women sleep more during their period; others sleep worse because of pain.' },
      { heading: 'What helps', body: 'A cool, dark room, a steady bedtime, daylight in the morning, less caffeine after midday and less alcohol in the evening all support sleep. Treating period pain before bed helps too.' },
      { heading: 'Rest as trust', body: 'Sleep is a daily reminder that the world doesn’t depend on us. God gives sleep to those He loves, and lying down each night can be an act of trust.' },
      { heading: 'When to get help', body: 'If you regularly struggle to sleep, snore loudly, wake gasping, or feel exhausted most days, speak to a doctor.' },
    ],
    takeaway: 'Plan for lighter sleep before your period, and treat rest as a gift, not a luxury.',
    passageId: 'ps_4_8',
  },
  {
    id: 'discharge', kind: 'Education', title: 'Reading your discharge',
    summary: 'Discharge changes through the month and tells you a lot about your cycle.',
    sections: [
      { heading: 'A normal pattern', body: 'After your period: often dry or very little. As oestrogen rises: sticky, then creamy and white or cloudy. Near ovulation: clear, wet and stretchy, like raw egg white. After ovulation: thicker, stickier or dry again until your period.' },
      { heading: 'What it’s for', body: 'Cervical mucus protects the uterus from infection and, around ovulation, helps sperm travel and survive. Its changes are one of the most reliable signs of your fertile days.' },
      { heading: 'When it’s not normal', body: 'See a doctor or clinic if discharge itches, burns, has a strong or fishy smell, is green, grey or yellow, looks like cottage cheese, or comes with pain, bleeding after sex or fever.' },
      { heading: 'Caring for yourself', body: 'The vagina cleans itself. Plain water is enough for the outside; douches and scented washes can upset its healthy balance.' },
    ],
    takeaway: 'Changing discharge is usually a sign your body is working as designed.',
    passageId: 'ps_139_14',
  },
  {
    id: 'stress', kind: 'Education', title: 'Stress and your cycle',
    summary: 'Your brain and ovaries are in constant conversation, and stress joins in.',
    sections: [
      { heading: 'How stress affects cycles', body: 'The part of your brain that controls your cycle also responds to stress. Ongoing stress, intense exercise, not eating enough or poor sleep can delay or even pause ovulation, making cycles longer or irregular.' },
      { heading: 'Stress and symptoms', body: 'Stress can also make cramps, premenstrual symptoms and mood changes feel stronger. It isn’t “all in your head”; your body and mind are connected.' },
      { heading: 'Rhythms that help', body: 'Regular meals, movement, sleep, time outdoors, connection with others and honest prayer all calm the stress response. Scripture’s pattern of Sabbath rest is not just a rule but a gift for whole people.' },
      { heading: 'When to get help', body: 'If stress feels overwhelming, you can’t sleep, or your periods have stopped, talk to a doctor or counsellor. Asking for help is wise, not weak.' },
    ],
    takeaway: 'Caring for your stress is caring for your cycle.',
    passageId: 'matt_11_29_30',
  },
  {
    id: 'movement', kind: 'Wellness', title: 'Moving with your cycle',
    summary: 'Consistency matters more than perfect timing.',
    sections: [
      { heading: 'What the research says', body: 'Some women feel stronger before ovulation and find hard exercise tougher before their period. Research on “cycle syncing” workouts is still limited, and the biggest benefits come from moving regularly, whatever the phase.' },
      { heading: 'Listening to your body', body: 'On high-energy days, enjoy a challenge. On low-energy days, a walk, stretching or swimming still counts. Gentle movement often eases cramps and lifts mood.' },
      { heading: 'Fuel matters', body: 'Under-eating while training hard can disrupt your cycle. If your periods become irregular or stop while exercising, see a doctor.' },
    ],
    takeaway: 'Move in a way you can keep doing, and let your energy guide the intensity.',
    passageId: 'cor1_6_19_20',
  },
  {
    id: 'pms-pmdd', kind: 'Education', title: 'PMS or PMDD?',
    summary: 'Premenstrual changes are common. When they’re severe, there’s help.',
    sections: [
      { heading: 'PMS', body: 'Many women have some physical or emotional changes in the days before a period, such as bloating, tender breasts, tiredness or irritability. Usually these are mild to moderate and ease within a few days of bleeding starting.' },
      { heading: 'PMDD', body: 'Premenstrual dysphoric disorder affects roughly 3 to 8 women in 100. It causes severe low mood, anxiety, anger or hopelessness in the week or two before a period, enough to disrupt work, family or relationships, and it lifts after the period starts. It’s a real, recognised condition, not a character flaw.' },
      { heading: 'What helps', body: 'Tracking symptoms for two cycles helps a doctor diagnose it. Regular exercise, sleep, steady meals and reducing alcohol and caffeine help many women; for PMDD, doctors may also suggest talking therapy or medication.' },
      { heading: 'Get help now if…', body: 'If you ever feel hopeless or think about harming yourself, get help immediately, whatever time of the month it is.' },
    ],
    takeaway: 'If your feelings before your period overwhelm you, you’re not weak, and you’re not alone. It’s treatable.',
    passageId: 'ps_34_18',
  },
  {
    id: 'pain', kind: 'Education', title: 'Period pain: what’s normal?',
    summary: 'Some pain is common. Pain that stops your life is not something to accept.',
    sections: [
      { heading: 'Common pain', body: 'Cramps in the first day or two, eased by heat, movement or ordinary pain relief, are common. They come from prostaglandins making the uterus contract.' },
      { heading: 'Pain that needs a closer look', body: 'Pain that stops you from going to work or school, doesn’t respond to pain relief, gets worse over the years, happens outside your period, or comes with pain during sex, bowel movements or passing urine can be a sign of conditions like endometriosis or adenomyosis.' },
      { heading: 'Being heard', body: 'Endometriosis often takes years to diagnose because pain is dismissed. Your logs in Abide can help you describe your pattern clearly. You deserve to be taken seriously.' },
    ],
    takeaway: 'Painful periods are common; disabling pain isn’t normal and is worth investigating.',
    passageId: 'ps_147_3',
  },
  {
    id: 'colour', kind: 'Education', title: 'Period colour and clots',
    summary: 'Most colours are normal. A few signs are worth noticing.',
    sections: [
      { heading: 'Common colours', body: 'Bright red usually means fresh, quick flow. Dark red or brown is older blood that took longer to leave, often at the start or end of a period. Pinkish blood can happen with lighter flow.' },
      { heading: 'Clots', body: 'Small clots on heavy days are usually normal. Clots larger than about 2.5 cm, or frequent large clots, are worth discussing with a doctor.' },
      { heading: 'When to check', body: 'Grey discharge with a strong smell, bleeding between periods, bleeding after sex or after menopause should all be checked.' },
    ],
    takeaway: 'Colour changes are usually about timing. Size, amount and pattern matter more.',
    passageId: 'luke_12_7',
  },
  {
    id: 'food-mood', kind: 'Wellness', title: 'Food and mood across the month',
    summary: 'Steady meals support steadier energy and mood.',
    sections: [
      { heading: 'Blood sugar', body: 'Long gaps between meals and sugary snacks on their own can cause energy crashes and irritability. Pairing carbohydrates with protein, fibre and fat keeps energy steadier.' },
      { heading: 'Helpful nutrients', body: 'Magnesium (leafy greens, nuts, seeds, beans), calcium (dairy or fortified alternatives), omega-3 fats (oily fish, walnuts, flaxseed) and B vitamins may help premenstrual symptoms for some women. Food first is the safest approach.' },
      { heading: 'Caffeine and alcohol', body: 'Both can worsen sleep, anxiety and breast tenderness for some women, especially before a period.' },
      { heading: 'Food without guilt', body: 'Your needs change through the month. Eating to your hunger, with wisdom and without shame, is part of caring for the body God gave you.' },
    ],
    takeaway: 'Regular, balanced meals are one of the simplest ways to support your mood.',
    passageId: 'neh_8_10',
  },
  {
    id: 'sabbath', kind: 'Reflection', title: 'Rest as worship',
    summary: 'God built rhythms of rest into creation and into your body.',
    sections: [
      { heading: 'A rhythm from the beginning', body: 'In Genesis, God rests on the seventh day, not because He was tired, but to bless rest itself. Sabbath is a weekly reminder that we are creatures, not machines.' },
      { heading: 'Your body’s rhythm', body: 'Your cycle also has seasons of more and less energy. Instead of fighting the lower days, you can treat them as an invitation to rest and receive.' },
      { heading: 'Practising rest', body: 'Rest might be a nap, an unhurried meal, a walk without your phone, or simply sitting with God. It doesn’t need to be earned.' },
    ],
    takeaway: 'Rest is not falling behind. It’s trusting God to hold what you put down.',
    passageId: 'gen_2_1_3',
  },
  {
    id: 'body-worth', kind: 'Reflection', title: 'Your body and your worth',
    summary: 'You are more than a reflection, a number or a good skin day.',
    sections: [
      { heading: 'Bodies change', body: 'Through the month, through pregnancy, through ageing, your body changes. Weight shifts with fluid, skin changes with hormones, energy rises and falls.' },
      { heading: 'God’s view', body: 'God doesn’t look at appearances the way people do; He looks at the heart. Your body is a temple of the Holy Spirit, made with care and worthy of kindness.' },
      { heading: 'Practising kindness', body: 'Notice how you talk about your body. Try replacing one critical thought a day with gratitude for something it does.' },
    ],
    takeaway: 'Your worth was settled by God, not by the mirror.',
    passageId: 'sam1_16_6_7',
  },
  {
    id: 'contraception', kind: 'Education', title: 'Hormonal contraception and your cycle',
    summary: 'Hormonal methods change your natural pattern, and that changes what Abide can predict.',
    sections: [
      { heading: 'What changes', body: 'Most hormonal methods (the combined pill, patch, ring, injection, implant and hormonal IUD) work partly or fully by preventing ovulation or thickening cervical mucus. The bleed on a pill-free week is a withdrawal bleed, not a natural period.' },
      { heading: 'What that means in Abide', body: 'Abide’s predictions and daily content describe a natural cycle. If you use hormonal contraception, your hormones follow a steadier pattern, and phase-based content may not match how you feel.' },
      { heading: 'Making choices', body: 'Different methods fit different health needs and convictions. A doctor or clinic can explain options, benefits and side effects so you can decide prayerfully and with good information.' },
    ],
    takeaway: 'Abide works best as a guide to natural cycles. Your doctor is the best guide to contraception.',
  },
  {
    id: 'doctor-visit', kind: 'Wellness', title: 'Getting the most from a doctor’s visit',
    summary: 'Clear information helps you be heard.',
    sections: [
      { heading: 'Before you go', body: 'Look at your Abide history: cycle lengths, period length, pain, flow and moods. Write down your main concern, when it started and what you’ve tried.' },
      { heading: 'In the room', body: 'Start with what worries you most. Be specific (“I soak a pad every hour on day 2”) rather than general (“my periods are bad”). Ask what the possible causes are and what the next steps would be.' },
      { heading: 'If you’re not heard', body: 'You’re allowed to ask for a second opinion or a referral. Persistent symptoms deserve investigation.' },
    ],
    takeaway: 'Your logs are your story in numbers. Bring them with you.',
    passageId: 'jas_1_5',
  },
];

export const MARRIAGE_ARTICLES: WeeklyArticle[] = [
  {
    id: 'first-years', kind: 'Marriage preparation', stages: ['engaged', 'married'], title: 'The first years: expectations and reality',
    summary: 'Every couple meets surprises. Naming expectations early makes room for grace.',
    sections: [
      { heading: 'Unspoken expectations', body: 'Many early disappointments in marriage come from expectations we never said out loud: how weekends work, how often we see family, who does what at home.' },
      { heading: 'Talking them through', body: 'Share what you imagine a normal week will look like. Notice where your pictures differ, and decide together rather than assuming.' },
      { heading: 'Grace for the learning curve', body: 'You are two different people learning to share one life. Expect to get it wrong sometimes, and practise apologising and forgiving quickly.' },
    ],
    takeaway: 'Say your expectations out loud, and hold them with grace.',
    passageId: 'col_3_13_14',
  },
  {
    id: 'money-team', kind: 'Marriage', stages: ['engaged', 'married'], title: 'Money as a team',
    summary: 'Shared goals turn money from a fight into a plan.',
    sections: [
      { heading: 'Values first', body: 'Before talking numbers, talk about what money means to each of you: security, freedom, generosity, comfort. Many money fights are really values conversations.' },
      { heading: 'A simple rhythm', body: 'A monthly money date (reviewing your budget, giving, saving and upcoming costs) keeps you both informed and reduces surprises.' },
      { heading: 'Generosity together', body: 'Deciding together how you will give and serve can unite you around something bigger than yourselves.' },
    ],
    takeaway: 'Talk values, then numbers, then make a plan together.',
    passageId: 'amos_3_3',
  },
  {
    id: 'in-laws', kind: 'Marriage', stages: ['engaged', 'married'], title: 'In-laws with grace',
    summary: 'Honour both families while protecting your new one.',
    sections: [
      { heading: 'Leaving and cleaving', body: 'Scripture calls a husband and wife to leave their parents and be united. That doesn’t mean cutting family off; it means your marriage now comes first.' },
      { heading: 'United front', body: 'Discuss family plans and boundaries privately, then present decisions together. Each spouse usually does best talking to their own family about difficult things.' },
      { heading: 'Honour and kindness', body: 'Look for ways to appreciate your in-laws, even when you differ. Kindness rarely makes things worse.' },
    ],
    takeaway: 'Decide together, speak kindly, and protect your marriage first.',
    passageId: 'gen_2_24',
  },
  {
    id: 'prayer-rhythm', kind: 'Marriage', stages: ['engaged', 'married'], title: 'A rhythm of faith together',
    summary: 'Shared faith doesn’t require perfect devotions, just small steady habits.',
    sections: [
      { heading: 'Start small', body: 'A short prayer before sleep, a verse read together at breakfast, or worship in the car can become anchors in busy weeks.' },
      { heading: 'Different styles', body: 'You may connect with God differently, one through quiet reflection, the other through music or conversation. Make room for both.' },
      { heading: 'Church community', body: 'Being part of a church family gives your marriage support, accountability and friends who will pray with you.' },
    ],
    takeaway: 'Small shared habits of faith add up to a strong foundation.',
    passageId: 'eccl_4_12',
  },
  {
    id: 'hard-season', kind: 'Marriage', stages: ['married'], title: 'Rebuilding after a hard season',
    summary: 'Distance can grow quietly. Closeness can be rebuilt the same way.',
    sections: [
      { heading: 'Noticing the drift', body: 'Busyness, children, illness, grief or conflict can leave couples feeling like housemates. Naming it gently (“I miss us”) is often the first step back.' },
      { heading: 'Small steps', body: 'Daily check-ins, shared meals, affection without expectation and fun together rebuild connection gradually.' },
      { heading: 'Getting help', body: 'A pastor or Christian counsellor can help when you feel stuck. If there is abuse, control or threats, it is not a communication problem: please contact a helpline or someone you trust.' },
    ],
    takeaway: 'Distance isn’t the end. Small, faithful steps rebuild closeness.',
    passageId: 'lam_3_22_24',
  },
  {
    id: 'feel-loved', kind: 'Marriage', stages: ['engaged', 'married'], title: 'How you each feel loved',
    summary: 'Love lands best in the language your spouse understands.',
    sections: [
      { heading: 'Different ways', body: 'Some people feel most loved through words, others through time, help, touch or thoughtful gifts. We tend to give love the way we like to receive it.' },
      { heading: 'Learning each other', body: 'Ask each other what makes you feel most cherished, and what small things mean more than the other might realise.' },
      { heading: 'Love as a choice', body: 'Biblical love isn’t only a feeling; it’s patient, kind, faithful action, especially on ordinary days.' },
    ],
    takeaway: 'Ask, listen, and love in the way that reaches your spouse.',
    passageId: 'cor1_13_4_7',
  },
  {
    id: 'intimacy-cycle', kind: 'Marriage', stages: ['married'], title: 'Intimacy and your cycle',
    summary: 'Understanding your cycle can help you talk about intimacy with more honesty and less pressure.',
    sections: [
      { heading: 'Desire varies', body: 'Many women notice changes in desire across the month, often more around ovulation and less before or during a period. Stress, tiredness, health and connection matter just as much.' },
      { heading: 'Talking openly', body: 'Sharing what you notice helps your husband understand you, without it becoming a rule or an excuse. Intimacy is built on mutual care, consent and kindness.' },
      { heading: 'When it hurts', body: 'Pain during sex is common but not normal. It can have treatable causes, so it’s worth seeing a doctor.' },
    ],
    takeaway: 'Honest, gentle conversation is the foundation of lasting intimacy.',
    passageId: 'song_8_7',
  },
  {
    id: 'seasons', kind: 'Marriage', stages: ['married'], title: 'When seasons change',
    summary: 'New babies, new jobs, loss and illness all reshape a marriage.',
    sections: [
      { heading: 'Expect change', body: 'Every major life change shifts roles, energy and time. Couples who talk about the change together adjust better than those who simply push through.' },
      { heading: 'Lower the bar, raise the grace', body: 'In demanding seasons, aim for small connection rather than ideal routines: ten minutes of conversation, a shared prayer, a thank-you.' },
      { heading: 'God in every season', body: 'Scripture reminds us there is a time for everything, and God is faithful in each one.' },
    ],
    takeaway: 'Name the season, adjust together, and give each other extra grace.',
    passageId: 'ecc_3_1_8',
  },
  {
    id: 'mental-load', kind: 'Marriage', stages: ['engaged', 'married'], title: 'Sharing the load',
    summary: 'Unseen planning and remembering can be just as tiring as the tasks themselves.',
    sections: [
      { heading: 'The invisible work', body: 'Remembering birthdays, planning meals and tracking appointments is real work. When one person carries most of it, resentment can grow quietly.' },
      { heading: 'Making it visible', body: 'List the household responsibilities, including the planning, and decide together who owns what, from start to finish.' },
      { heading: 'Serving one another', body: 'Christ calls us to serve, not keep score. Sharing the load fairly is one practical way of loving each other.' },
    ],
    takeaway: 'Share ownership, not just tasks.',
    passageId: 'phil_2_3_4',
  },
  {
    id: 'friendship', kind: 'Marriage', stages: ['engaged', 'married'], title: 'Friendship at the heart',
    summary: 'The best marriages are built on deep friendship.',
    sections: [
      { heading: 'Know each other', body: 'Keep learning about each other’s worries, dreams, friends and favourite things. Curiosity keeps friendship alive.' },
      { heading: 'Laugh together', body: 'Shared fun and humour help couples handle stress and repair after conflict.' },
      { heading: 'A friend who stays', body: 'Faithful friendship mirrors the way God stays with us: present, patient and loyal.' },
    ],
    takeaway: 'Keep being friends, on purpose.',
    passageId: 'rom_12_10',
  },
];
