/**
 * Symptom guidance: encouragement, why a symptom may show up in this phase,
 * other common causes, safe self-care, a verse and prayer, and when to see a
 * doctor.
 *
 * Content rules (keep these when editing):
 *  - General education only. Never diagnose, never give medicine doses.
 *  - Always say that a symptom can have causes other than the cycle.
 *  - Every entry lists when to get medical help; urgent signs are separate.
 *  - Encouragement is warm and specific, never "just push through".
 *  - Wording reviewed against widely published public-health guidance
 *    (e.g. NHS, ACOG patient pages) in October 2026. Have a clinician review
 *    before release — see docs/CONTENT_REVIEW.md.
 */
import type { Phase } from './cycle';
import type { PassageId } from './scripture/references';
import { CONDITION_SYMPTOM_GUIDES, MENOPAUSE_SYMPTOM_GUIDES, POSTPARTUM_SYMPTOM_GUIDES, PREGNANCY_SYMPTOM_GUIDES } from './symptomGuideStages';
import type { ConditionId } from './conditions';

export type GuideStage = 'pregnancy' | 'postpartum' | 'menopause';

export interface SymptomGuide {
  id: string;
  label: string;
  kind: 'body' | 'mood';
  /** life stage this guide belongs to; cycle guides have none */
  stage?: GuideStage;
  /** endometriosis / PCOS guide; cycle guides have none */
  condition?: ConditionId;
  encouragement: string;
  /** why it may happen in a given phase; phases left out use `general` */
  phase: Partial<Record<Phase, string>>;
  general: string;
  otherCauses: string;
  selfCare: string[];
  passageId: PassageId;
  prayer: string;
  /** see a doctor or nurse if… */
  seeDoctor: string[];
  /** get urgent help (emergency / same-day) if… */
  urgent: string[];
}

export const GUIDANCE_DISCLAIMER =
  'This is general information to help you understand your body, not medical advice. Symptoms can have many causes, and only a doctor or nurse who examines you can tell you what is behind yours.';

const PAIN_RELIEF =
  'Over-the-counter pain relief such as ibuprofen or paracetamol can help some women. Follow the label, and ask a pharmacist first if you are pregnant, have other conditions or take other medicines.';

const CYCLE_GUIDES: SymptomGuide[] = [
  {
    id: 'cramps',
    label: 'Cramps',
    kind: 'body',
    encouragement: 'Cramps can make even simple tasks feel heavy. You are not being dramatic, and you don’t have to push through to prove anything.',
    phase: {
      menstrual: 'During your period, the lining of your uterus releases prostaglandins, natural chemicals that make the uterus contract to shed the lining. Higher levels mean stronger cramps, which is why they are often worst in the first day or two.',
      luteal: 'In the days before a period, prostaglandins begin to rise and progesterone falls, so some women feel cramping before bleeding starts.',
      ovulation: 'Some women feel a short, one-sided twinge or ache around ovulation (sometimes called mittelschmerz). It usually lasts from a few minutes to a day or two.',
      follicular: 'Cramps at this point in your cycle are less often linked to your period. If they are new for you, keep logging them and mention them to your doctor if they continue.',
    },
    general: 'Period cramps come from the uterus contracting. They usually start just before or as bleeding begins and ease within two or three days.',
    otherCauses: 'Cramping or lower-tummy pain can also come from digestion (wind, constipation, IBS), a bladder infection, endometriosis, fibroids, pelvic infection or, if pregnancy is possible, early pregnancy problems.',
    selfCare: [
      'A heat pad or hot-water bottle on your tummy or lower back.',
      'Gentle movement such as walking or stretching, if it feels good.',
      'Rest, warm drinks and plenty of water.',
      PAIN_RELIEF,
    ],
    passageId: 'cor2_12_9',
    prayer: 'Lord, my body is hurting. Meet me in this weakness with Your grace, and help me rest in You.',
    seeDoctor: [
      'pain stops you doing everyday things or isn’t eased by the usual pain relief',
      'cramps are getting worse cycle after cycle, or happen outside your period',
      'you have pain during sex, or pain with bowel movements during your period',
      'your periods are very heavy',
    ],
    urgent: [
      'sudden, severe tummy or pelvic pain, especially if you could be pregnant',
      'pain with a high temperature, feeling very unwell, or unusual discharge',
      'pain with fainting, or bleeding that soaks a pad or tampon every hour',
    ],
  },
  {
    id: 'headache',
    label: 'Headache',
    kind: 'body',
    encouragement: 'Headaches make it hard to think, pray or be patient. It’s okay to dim the lights and step back for a while.',
    phase: {
      menstrual: 'Oestrogen drops just before and at the start of a period. For some women this fall triggers headaches or migraine (often called menstrual migraine).',
      luteal: 'Falling oestrogen in the last days before your period can trigger headaches in some women.',
      ovulation: 'Oestrogen peaks and then dips around ovulation, which can bring on a headache in women who are sensitive to hormone changes.',
    },
    general: 'Hormone changes can play a part, but most headaches have everyday causes.',
    otherCauses: 'Common causes include not drinking enough water, missed meals, poor sleep, stress, screen strain, caffeine changes, tense neck muscles, colds and sinus problems.',
    selfCare: [
      'Drink water and eat something if you’ve missed a meal.',
      'Rest in a quiet, dim room; a cool cloth on your forehead may help.',
      'Gently stretch your neck and shoulders, and take a break from screens.',
      PAIN_RELIEF,
    ],
    passageId: 'ps_3_3',
    prayer: 'Father, You are the one who lifts my head. Give me quiet and relief today.',
    seeDoctor: [
      'headaches are frequent, getting worse, or affecting daily life',
      'you get migraines with aura and use (or plan to use) hormonal contraception',
      'pain-relief tablets are needed on many days of the month',
    ],
    urgent: [
      'a sudden, extremely painful headache, the worst you have ever had',
      'headache with a stiff neck, fever, rash, confusion, fainting, weakness, slurred speech or changes in vision',
      'a headache after a head injury',
    ],
  },
  {
    id: 'fatigue',
    label: 'Fatigue',
    kind: 'body',
    encouragement: 'Tiredness isn’t laziness. Your body is doing real work, and rest is part of how God made you.',
    phase: {
      menstrual: 'Oestrogen and progesterone are at their lowest during your period, and the body is working to shed the lining. Blood loss, poor sleep from cramps and low iron can add to tiredness.',
      luteal: 'Progesterone rises after ovulation and can make some women feel sleepier. In the days before a period, many women notice lower energy.',
      follicular: 'Energy often rises as oestrogen climbs, so tiredness now may have other causes such as sleep, stress or illness.',
      ovulation: 'Many women feel more energetic around ovulation, so tiredness now is worth noticing. It often comes from sleep, stress or a busy season.',
    },
    general: 'Tiredness can follow the cycle, but it also has many everyday causes.',
    otherCauses: 'Common causes include short or broken sleep, stress, low iron (especially with heavy periods), thyroid problems, low mood, infections, and not eating or drinking enough.',
    selfCare: [
      'Go to bed a little earlier and keep a calm wind-down routine.',
      'Eat regular meals with protein and iron-rich foods such as beans, lentils, leafy greens, eggs or lean meat.',
      'A short walk in daylight can lift energy.',
      'Say no to one non-essential thing this week.',
    ],
    passageId: 'isa_40_29',
    prayer: 'Lord, You give power to the weak. Renew my strength, and help me rest without guilt.',
    seeDoctor: [
      'tiredness lasts more than two or three weeks or is getting worse',
      'you also have heavy periods, feel breathless, dizzy or have a racing heartbeat (signs that can come with low iron)',
      'tiredness comes with low mood that doesn’t lift',
    ],
    urgent: ['you feel faint, short of breath at rest, or have chest pain'],
  },
  {
    id: 'bloating',
    label: 'Bloating',
    kind: 'body',
    encouragement: 'Bloating can make you feel uncomfortable in your own skin. Your worth hasn’t changed with the fit of your jeans.',
    phase: {
      luteal: 'Progesterone can slow digestion, and hormone shifts before a period can make the body hold on to more water, so bloating is common in the days before bleeding.',
      menstrual: 'Bloating often peaks just before or at the start of a period and then eases as hormone levels settle.',
      ovulation: 'Some women feel mildly bloated around ovulation, when hormone levels change quickly.',
    },
    general: 'Bloating can follow the cycle, but it is very often about digestion.',
    otherCauses: 'Common causes include wind, constipation, eating quickly, fizzy drinks, some foods, IBS and food intolerances. Rarely, persistent bloating can be a sign of a condition that needs checking.',
    selfCare: [
      'Drink water regularly; it helps the body let go of retained fluid.',
      'Eat smaller meals slowly and go easy on very salty foods and fizzy drinks.',
      'A gentle walk after meals can help digestion.',
      'Comfortable clothing on heavy days.',
    ],
    passageId: 'ps_139_14',
    prayer: 'Thank You, God, that I am fearfully and wonderfully made, on comfortable days and uncomfortable ones.',
    seeDoctor: [
      'you feel bloated on most days for three weeks or more',
      'bloating comes with feeling full quickly, loss of appetite or weight loss you can’t explain',
      'you have changes in bowel habits that last, or blood in your stool',
    ],
    urgent: ['bloating with severe tummy pain, vomiting, or being unable to pass stool or wind'],
  },
  {
    id: 'migraine',
    label: 'Migraine',
    kind: 'body',
    encouragement: 'A migraine can take over your whole day. Resting in a dark, quiet room is not weakness, and you are allowed to stop.',
    phase: {
      menstrual: 'The sharp fall in oestrogen just before and at the start of a period is a well-known migraine trigger, so some women get a migraine on the first days of bleeding.',
      ovulation: 'A brief dip in oestrogen after ovulation can trigger a migraine for some women.',
      luteal: 'Oestrogen and progesterone both fall in the last days before a period, which is when many women with migraine notice them.',
    },
    general: 'Migraine can follow the cycle, but it has many other triggers.',
    otherCauses: 'Common triggers include lack of sleep, skipped meals, dehydration, stress, bright light, strong smells, some foods and drinks, and some medicines, including some contraceptives. A migraine is different from an ordinary headache and can bring nausea, sensitivity to light, or sight changes.',
    selfCare: [
      'Rest somewhere dark and quiet, and keep drinking water.',
      'Eat regular meals and keep a steady sleep routine.',
      'A cool cloth on your forehead or neck can feel soothing.',
      PAIN_RELIEF,
      'Keep a note of the days it happens. A pattern is useful to show a doctor.',
    ],
    passageId: 'ps_46_10',
    prayer: 'Lord, be my stillness today. Quiet my head and my heart, and help me rest without guilt.',
    seeDoctor: [
      'migraines are new for you, or are changing or getting worse',
      'they keep coming back around your period, or you need to cancel your day more than once a month',
      'you take pain relief for headaches on more than a few days each month',
      'you use a hormonal contraceptive and your migraines include sight changes or aura',
    ],
    urgent: [
      'a sudden, severe “worst ever” headache, or a headache with fever and a stiff neck',
      'weakness, numbness, slurred speech, confusion or a drooping face, or sight changes you have never had before',
      'a headache after a head injury, or any headache in pregnancy with swelling or vision changes',
    ],
  },
  {
    id: 'constipation',
    label: 'Constipation',
    kind: 'body',
    encouragement: 'Feeling blocked and heavy is uncomfortable, and very common. It is nothing to be embarrassed about.',
    phase: {
      luteal: 'Progesterone relaxes the muscles of the gut and slows digestion, so stools can become harder to pass in the second half of the cycle, especially in the days before a period.',
      menstrual: 'Constipation before a period often eases once bleeding starts and progesterone falls.',
    },
    general: 'Constipation can follow the cycle, but it is very often about food, water and movement.',
    otherCauses: 'Common causes include too little fibre or water, changes in routine or travel, ignoring the urge to go, some medicines and iron supplements, stress, and conditions such as IBS or an underactive thyroid.',
    selfCare: [
      'Drink water regularly through the day.',
      'Add fibre slowly: fruit, vegetables, oats, beans and wholegrain foods.',
      'Move your body. A walk each day helps the gut work.',
      'Go when you feel the urge, and give yourself unhurried time.',
    ],
    passageId: 'ps_139_14',
    prayer: 'Thank You, God, that You made my body with such care. Help me look after it gently, even in the small things.',
    seeDoctor: [
      'constipation lasts more than two to three weeks, or keeps coming back',
      'you notice blood in your stool, black stools, or unexplained weight loss',
      'you alternate between constipation and diarrhoea for weeks',
      'a medicine or supplement may be the cause (ask a pharmacist or doctor before stopping it)',
    ],
    urgent: ['severe tummy pain with vomiting, a swollen hard tummy, or being unable to pass stool or wind'],
  },
  {
    id: 'diarrhoea',
    label: 'Diarrhoea',
    kind: 'body',
    encouragement: 'Your tummy can feel unpredictable around your period. It is common, and it usually passes.',
    phase: {
      menstrual: 'Prostaglandins make the uterus contract to release its lining, and they affect the bowel too, so looser stools on the first days of a period are common.',
      luteal: 'Prostaglandins can start to build a day or two before bleeding, so some women notice looser stools just before their period.',
    },
    general: 'Looser stools can follow the cycle, but they are very often caused by food or an infection.',
    otherCauses: 'Common causes include a stomach bug, food that disagrees with you, too much caffeine or sugar substitutes, stress, some medicines, and conditions such as IBS or food intolerances.',
    selfCare: [
      'Sip water or oral rehydration drinks often to replace what you lose.',
      'Eat small, plain meals such as rice, bananas and toast until you feel better.',
      'Go easy on caffeine, alcohol and very fatty or spicy food for a day or two.',
      'Wash your hands often, especially if a stomach bug may be the cause.',
    ],
    passageId: 'ps_46_1',
    prayer: 'Lord, You are my help in every kind of day. Thank You for caring about the small and uncomfortable things too.',
    seeDoctor: [
      'diarrhoea lasts more than a few days, or keeps coming back',
      'you notice blood or mucus in your stool, or lose weight without trying',
      'you cannot keep fluids down, or feel very weak or dizzy',
    ],
    urgent: ['signs of dehydration such as very dark urine, hardly passing urine, a dry mouth, or feeling faint', 'severe tummy pain, a high fever, or black stools'],
  },
  {
    id: 'acne',
    label: 'Acne',
    kind: 'body',
    encouragement: 'Breakouts can knock your confidence. God sees your heart first, and you are lovely to Him today.',
    phase: {
      luteal: 'In the week before a period, progesterone and the effects of androgen hormones can increase oil in the skin, so many women notice breakouts on the chin and jaw.',
      menstrual: 'Breakouts that appeared before your period often settle during or after it.',
    },
    general: 'Skin often responds to hormone changes, but breakouts have many causes.',
    otherCauses: 'Other causes include skincare or make-up that clogs pores, stress, some medicines, sweat and friction, and conditions such as PCOS.',
    selfCare: [
      'Wash twice a day with a gentle cleanser and avoid scrubbing.',
      'Choose products labelled non-comedogenic and remove make-up before bed.',
      'Try not to squeeze spots; it can cause scarring.',
      'A pharmacist can suggest over-the-counter treatments.',
    ],
    passageId: 'sam1_16_7',
    prayer: 'Lord, help me see myself the way You see me, and care for my body without shame.',
    seeDoctor: [
      'acne is painful, deep, leaving scars, or affecting how you feel about yourself',
      'pharmacy treatments haven’t helped after a few months',
      'acne comes with irregular periods or extra hair growth on the face or body',
    ],
    urgent: [],
  },
  {
    id: 'tender_breasts',
    label: 'Tender breasts',
    kind: 'body',
    encouragement: 'Tenderness can be uncomfortable and tiring. Be gentle with yourself today.',
    phase: {
      luteal: 'After ovulation, progesterone and oestrogen cause breast tissue to swell slightly, so tenderness or heaviness is common in the days before a period.',
      menstrual: 'Cycle-related tenderness usually eases once your period starts.',
      ovulation: 'Some women feel mild tenderness around ovulation as hormones change.',
    },
    general: 'Breast tenderness often comes and goes with the cycle and affects both breasts.',
    otherCauses: 'Other causes include a poorly fitting bra, exercise without support, some medicines including hormonal contraception, pregnancy, and (less often) other breast changes that need checking.',
    selfCare: [
      'Wear a well-fitting, supportive bra, including a soft one at night if it helps.',
      'A warm or cool compress may ease discomfort.',
      'Some women find cutting back on caffeine helps.',
      PAIN_RELIEF,
    ],
    passageId: 'ps_73_26',
    prayer: 'God, be the strength of my heart when my body feels tender and tired.',
    seeDoctor: [
      'you find a new lump or thickening, or one area hurts and doesn’t change with your cycle',
      'you notice nipple discharge (especially bloody), a nipple turning in, or skin changes such as dimpling or redness',
      'pain is severe or continues after your period',
    ],
    urgent: ['a breast is hot, red and swollen and you feel feverish'],
  },
  {
    id: 'cravings',
    label: 'Cravings',
    kind: 'body',
    encouragement: 'Cravings are common and nothing to feel guilty about. Nourishing your body is a kind thing to do.',
    phase: {
      luteal: 'In the days before a period, hormone changes can affect appetite and mood-related brain chemicals such as serotonin, so many women crave sweet or carbohydrate-rich foods.',
      menstrual: 'Cravings often ease once your period begins.',
    },
    general: 'Appetite naturally changes a little across the cycle.',
    otherCauses: 'Cravings can also follow skipped meals, poor sleep, stress, low mood or simply habit.',
    selfCare: [
      'Eat regular meals so you don’t get too hungry.',
      'Include protein and fibre, which help you feel full for longer.',
      'Enjoy the food you’re craving without guilt, and notice how you feel.',
      'Drink water; thirst can feel like hunger.',
    ],
    passageId: 'ps_23_1_3',
    prayer: 'Thank You, Lord, for daily bread. Help me nourish my body with care and gratitude.',
    seeDoctor: [
      'eating feels out of control, or food, weight or your body are causing you distress',
      'your appetite has changed a lot along with low mood',
      'you are very thirsty or hungry all the time, or losing weight without trying',
    ],
    urgent: [],
  },
  {
    id: 'backache',
    label: 'Backache',
    kind: 'body',
    encouragement: 'Back pain wears you down. You’re allowed to slow down and let others help.',
    phase: {
      menstrual: 'Period pain often spreads to the lower back because the same prostaglandins that make the uterus contract can affect nearby muscles and nerves.',
      luteal: 'Some women feel a dull lower-back ache in the days before their period begins.',
    },
    general: 'A dull lower-back ache can come with periods, but back pain is very common for other reasons too.',
    otherCauses: 'Other causes include strained muscles, posture, lifting, long periods of sitting, kidney or bladder infections and, less often, conditions such as endometriosis.',
    selfCare: [
      'Heat on the lower back, and gentle stretches such as knee-to-chest.',
      'Keep moving gently rather than staying still for long.',
      'Support your back when sitting and take regular breaks.',
      PAIN_RELIEF,
    ],
    passageId: 'ps_55_22',
    prayer: 'Lord, I bring You this burden and this ache. Sustain me today.',
    seeDoctor: [
      'pain lasts more than a few weeks or keeps getting worse',
      'back pain happens with every period and is severe',
      'you also have burning when you pass urine or need to go often',
    ],
    urgent: [
      'numbness around the bottom or genitals, new trouble controlling your bladder or bowels, or weakness in the legs',
      'back pain with a high temperature, or after a fall or injury',
    ],
  },
  {
    id: 'insomnia',
    label: 'Insomnia',
    kind: 'body',
    encouragement: 'Lying awake is lonely and exhausting. You can rest in God even when sleep won’t come.',
    phase: {
      luteal: 'In the days before a period, falling progesterone and a slightly higher body temperature can make sleep lighter or more broken for some women.',
      menstrual: 'Cramps, heavy bleeding or discomfort at night can disturb sleep during a period.',
    },
    general: 'Sleep can change across the cycle, but stress and routine have a big effect too.',
    otherCauses: 'Common causes include stress and worry, caffeine late in the day, screens before bed, irregular routines, pain, low mood and anxiety.',
    selfCare: [
      'Keep a regular bedtime and wake time, even on weekends.',
      'Avoid caffeine after early afternoon and screens in the last hour before bed.',
      'Keep your room cool, dark and quiet.',
      'If you can’t sleep, get up for a while, read something calming or pray, then try again.',
    ],
    passageId: 'ps_4_8',
    prayer: 'Father, I lie down in peace because You keep me safe. Quiet my mind and give me rest.',
    seeDoctor: [
      'poor sleep has lasted three weeks or more and is affecting your days',
      'you also feel low, anxious or hopeless',
      'you snore loudly, stop breathing at night or are very sleepy in the day',
    ],
    urgent: [],
  },
  {
    id: 'nausea',
    label: 'Nausea',
    kind: 'body',
    encouragement: 'Feeling queasy makes everything harder. Take it slowly; small steps are enough today.',
    phase: {
      menstrual: 'High prostaglandin levels at the start of a period can affect the gut as well as the uterus, so some women feel sick, especially with strong cramps.',
      luteal: 'Hormone changes before a period can upset digestion for some women.',
    },
    general: 'Nausea can come with period pain, but it has many other causes.',
    otherCauses: 'Other causes include pregnancy, stomach bugs, food, migraine, some medicines, motion sickness, anxiety and not eating.',
    selfCare: [
      'Sip water or a warm drink slowly and often.',
      'Eat small, plain meals such as toast or crackers.',
      'Rest, and get some fresh air.',
      'If your period could be late, consider taking a pregnancy test.',
    ],
    passageId: 'isa_41_10',
    prayer: 'Lord, hold me up with Your hand today. Settle my body and my heart.',
    seeDoctor: [
      'nausea lasts more than a few days or keeps coming back',
      'you might be pregnant',
      'you are losing weight without trying',
    ],
    urgent: [
      'you can’t keep fluids down, or show signs of dehydration (very dark urine, dizziness, not passing urine)',
      'vomiting with severe tummy pain, blood, a very high temperature or confusion',
    ],
  },
  {
    id: 'dizziness',
    label: 'Dizziness',
    kind: 'body',
    encouragement: 'Feeling dizzy can be frightening. Sit down, breathe slowly, and let yourself be cared for.',
    phase: {
      menstrual: 'Heavy blood loss can lower iron over time, and strong period pain can make some women feel light-headed or faint.',
    },
    general: 'Dizziness sometimes comes with heavy periods, but it has many other causes and is worth taking seriously.',
    otherCauses: 'Other causes include standing up quickly, not drinking or eating enough, low iron, low blood pressure, ear problems, some medicines, anxiety and pregnancy.',
    selfCare: [
      'Sit or lie down until it passes, and stand up slowly.',
      'Drink water and eat something.',
      'Avoid driving or using machinery while dizzy.',
    ],
    passageId: 'ps_62_1_2',
    prayer: 'God, You are my rock. Steady me and keep me safe.',
    seeDoctor: [
      'dizziness keeps coming back',
      'you have very heavy periods, or also feel tired and breathless (possible low iron)',
      'it happens with headaches, hearing changes or ringing in the ears',
    ],
    urgent: [
      'you faint, or have chest pain, a racing or irregular heartbeat, or trouble breathing',
      'dizziness with weakness on one side, slurred speech or changes in vision',
      'you are bleeding so heavily that you soak a pad or tampon every hour',
    ],
  },
  {
    id: 'pelvic_pain',
    label: 'Pelvic pain',
    kind: 'body',
    encouragement: 'Pelvic pain is real pain. You deserve to be listened to and cared for, not brushed off.',
    phase: {
      menstrual: 'Pain low in the pelvis is common with period cramps as the uterus contracts.',
      ovulation: 'A one-sided ache around ovulation is common for some women and usually passes within a day or two.',
      luteal: 'Some women feel pelvic heaviness in the days before a period.',
      follicular: 'Pelvic pain between periods is less often linked to the cycle and is worth logging carefully.',
    },
    general: 'Some pelvic discomfort can follow the cycle, but ongoing or severe pelvic pain always deserves a medical check.',
    otherCauses: 'Pelvic pain can also come from endometriosis, fibroids, ovarian cysts, pelvic infection, bladder or bowel problems, IBS and, if pregnancy is possible, ectopic pregnancy. Only a doctor can tell which applies.',
    selfCare: [
      'Heat on your lower tummy and gentle rest.',
      'Keep a note of when the pain comes and how bad it is; Abide’s logs can help you show your doctor.',
      PAIN_RELIEF,
    ],
    passageId: 'ps_34_18',
    prayer: 'Lord, You are close to me in pain. Give me relief, and lead me to the right help.',
    seeDoctor: [
      'pain happens often, lasts outside your period or is getting worse',
      'you have pain during sex or with bowel movements',
      'pain stops you doing everyday things',
    ],
    urgent: [
      'sudden, severe pelvic pain, especially if you could be pregnant',
      'pain with fever, vomiting, fainting or unusual discharge',
    ],
  },

  // Emotions
  {
    id: 'anxious',
    label: 'Anxious',
    kind: 'mood',
    encouragement: 'Anxious thoughts can feel louder than the truth. You can bring every one of them to God, as many times as you need.',
    phase: {
      luteal: 'Falling oestrogen and progesterone in the days before a period affect brain chemicals such as serotonin and GABA, so some women feel more anxious or on edge.',
      menstrual: 'Many women notice pre-period anxiety easing a day or two after bleeding starts.',
    },
    general: 'Hormones can colour how you feel, but anxiety has many causes and is just as real either way.',
    otherCauses: 'Stress, big decisions, relationships, work, poor sleep, caffeine, thyroid problems and anxiety disorders can all play a part.',
    selfCare: [
      'Slow your breathing: in for four counts, out for six, for a few minutes.',
      'Write the worries down and pray through them one at a time.',
      'Cut back on caffeine and get some daylight and movement.',
      'Tell a trusted friend how you feel.',
    ],
    passageId: 'phil_4_6_7',
    prayer: 'Lord, I hand You these worries. Guard my heart and mind with Your peace.',
    seeDoctor: [
      'anxiety is most days for two weeks or more, or stops you doing things',
      'mood changes before your period are severe enough to affect work or relationships every month (this can be PMDD, which is treatable)',
      'you have panic attacks',
    ],
    urgent: ['you have thoughts of harming yourself or feel unsafe'],
  },
  {
    id: 'sad',
    label: 'Sad or tearful',
    kind: 'mood',
    encouragement: 'Tears are not a lack of faith. Jesus wept too. You can be honest with God about how heavy today feels.',
    phase: {
      luteal: 'The drop in oestrogen and progesterone before a period can lower mood for some women, which is why sadness or tearfulness often comes in the last week of the cycle.',
      menstrual: 'Low mood linked to the cycle usually lifts within a few days of your period starting.',
    },
    general: 'Hormones can affect mood, but sadness can also be telling you something important about your life.',
    otherCauses: 'Grief, loneliness, stress, relationship difficulties, tiredness, illness and depression can all cause low mood.',
    selfCare: [
      'Be gentle with yourself and lower today’s expectations.',
      'Reach out to someone you trust, even with a short message.',
      'Get outside for a few minutes and move your body gently.',
      'Write a lament to God; the Psalms show He welcomes honest prayers.',
    ],
    passageId: 'ps_42_11',
    prayer: 'Why are you downcast, my soul? Lord, I put my hope in You. Lift my heart.',
    seeDoctor: [
      'low mood lasts two weeks or more, or you’ve lost interest in things you usually enjoy',
      'mood drops severely before every period and affects your life (possible PMDD, which is treatable)',
    ],
    urgent: ['you have thoughts of harming yourself, or of not wanting to be here'],
  },
  {
    id: 'irritable',
    label: 'Irritable',
    kind: 'mood',
    encouragement: 'Feeling short-tempered doesn’t make you a bad person. Noticing it is already a step toward grace.',
    phase: {
      luteal: 'Hormone changes in the week before a period can make some women more sensitive and quicker to feel frustrated.',
    },
    general: 'Irritability can rise and fall with the cycle, and with how tired and stretched you are.',
    otherCauses: 'Tiredness, hunger, stress, pain, overcommitment and unresolved conflict are common causes.',
    selfCare: [
      'Eat regularly and rest when you can; hunger and tiredness make everything sharper.',
      'Take a short pause before responding in tense moments.',
      'Tell the people close to you that you’re having a sensitive week.',
      'Move your body: a walk can release tension.',
    ],
    passageId: 'jas_1_19',
    prayer: 'Holy Spirit, make me quick to listen and slow to anger. Fill me with Your patience.',
    seeDoctor: ['irritability or anger before your period seriously affects relationships or work every month'],
    urgent: ['you feel unsafe, or worry you might hurt yourself or someone else'],
  },
  {
    id: 'low_energy',
    label: 'Low energy',
    kind: 'mood',
    encouragement: 'Low-energy days are part of being human, not a sign of failure. Do the next small thing, and let the rest wait.',
    phase: {
      menstrual: 'Low hormone levels, blood loss and disturbed sleep can make energy dip during your period.',
      luteal: 'Rising progesterone after ovulation can make some women feel slower, and energy often drops just before a period.',
    },
    general: 'Energy naturally changes across the cycle, but sleep and stress matter just as much.',
    otherCauses: 'Poor sleep, stress, low iron, low mood, illness and a very full season of life can all drain energy.',
    selfCare: [
      'Plan lighter days when you can see a low-energy time coming.',
      'Eat regular meals and drink water.',
      'A short walk outside can help more than another cup of coffee.',
    ],
    passageId: 'matt_11_28',
    prayer: 'Jesus, I come to You tired. Give me rest and enough strength for today.',
    seeDoctor: ['low energy lasts several weeks, or comes with heavy periods, breathlessness or low mood'],
    urgent: [],
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    kind: 'mood',
    encouragement: 'When everything feels like too much, you don’t have to carry it all at once. One thing at a time, with God beside you.',
    phase: {
      luteal: 'Many women feel less able to cope with demands in the days before a period, when hormone shifts can lower patience and resilience.',
    },
    general: 'Feeling overwhelmed often says more about how much you are carrying than about your strength.',
    otherCauses: 'Too many responsibilities, poor sleep, money or relationship stress, grief and anxiety can all leave you overwhelmed.',
    selfCare: [
      'Write everything down, then choose just one thing to do next.',
      'Ask for help with one task, or let one thing go.',
      'Take five quiet minutes to breathe and pray.',
    ],
    passageId: 'ps_61_2',
    prayer: 'Lord, when my heart is overwhelmed, lead me to the rock that is higher than I.',
    seeDoctor: ['you feel overwhelmed most days for weeks, or it is affecting your sleep, eating or work'],
    urgent: ['you have thoughts of harming yourself or feel unsafe'],
  },
  {
    id: 'self_critical',
    label: 'Self-critical or insecure',
    kind: 'mood',
    encouragement: 'That harsh inner voice isn’t the one that names you. God calls you His beloved, today and every day.',
    phase: {
      luteal: 'In the days before a period, some women notice they are harder on themselves and more sensitive to criticism as hormone levels fall.',
    },
    general: 'How we see ourselves can shift with mood and tiredness. Your worth does not shift.',
    otherCauses: 'Comparison, social media, past hurts, perfectionism, stress and low mood can all feed self-criticism.',
    selfCare: [
      'Speak to yourself the way you would speak to a friend.',
      'Write down three true things God says about you.',
      'Take a break from social media today.',
    ],
    passageId: 'ps_139_14',
    prayer: 'Thank You, Father, that I am fearfully and wonderfully made. Help me believe it today.',
    seeDoctor: [
      'negative thoughts about yourself are constant or are affecting your eating, sleep or daily life',
      'you feel worthless most days for two weeks or more',
    ],
    urgent: ['you have thoughts of harming yourself'],
  },
];

export const SYMPTOM_GUIDES: SymptomGuide[] = [
  ...CYCLE_GUIDES,
  ...PREGNANCY_SYMPTOM_GUIDES,
  ...POSTPARTUM_SYMPTOM_GUIDES,
  ...MENOPAUSE_SYMPTOM_GUIDES,
  ...CONDITION_SYMPTOM_GUIDES,
];

/** Logged ids that share a guide. */
const ALIASES: Record<string, string> = { tearful: 'sad', insecure: 'self_critical' };

export function getSymptomGuide(id: string): SymptomGuide | undefined {
  const key = ALIASES[id] ?? id;
  return SYMPTOM_GUIDES.find((g) => g.id === key);
}

export function phaseExplanation(guide: SymptomGuide, phase: Phase | null): string {
  return (phase && guide.phase[phase]) || guide.general;
}

/** Guides for everything she logged, de-duplicated, body symptoms first. */
export function guidesForLog(log: { symptoms: string[]; moods: string[] }): SymptomGuide[] {
  const seen = new Set<string>();
  const out: SymptomGuide[] = [];
  for (const id of [...log.symptoms, ...log.moods]) {
    const g = getSymptomGuide(id);
    if (g && !seen.has(g.id)) {
      seen.add(g.id);
      out.push(g);
    }
  }
  return out.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'body' ? -1 : 1));
}
