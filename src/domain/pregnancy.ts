/**
 * Pregnancy mode: due date maths, week-by-week guidance, trimester emotions
 * and warning signs.
 *
 * Weeks are counted the way clinics count them: from the first day of the last
 * period (gestational age), so a due date is 280 days (40 weeks) after it.
 * Development milestones are approximate and every baby grows at their own
 * pace. Sizes compare to familiar South African fruit and veg, just for fun.
 *
 * General information only — reviewed against public NHS / maternity-unit
 * guidance in October 2026. Have a midwife or doctor review before release
 * (docs/CONTENT_REVIEW.md).
 */
import { addDays, diffDays, ISODate } from './dates';
import type { PassageId } from './scripture/references';

export const PREGNANCY_DAYS = 280;

export function dueDateFromLastPeriod(lastPeriodStart: ISODate): ISODate {
  return addDays(lastPeriodStart, PREGNANCY_DAYS);
}

export type Trimester = 1 | 2 | 3;

export interface PregnancyProgress {
  daysPregnant: number; // since the first day of the last period
  week: number; // completed weeks
  day: number; // 0–6
  trimester: Trimester;
  daysToGo: number; // negative once past the due date
  overdue: boolean;
  /** true when the dates don't make sense (e.g. due date over 42 weeks away, or 3+ weeks past) */
  outOfRange: boolean;
}

export function pregnancyProgress(dueDate: ISODate, today: ISODate): PregnancyProgress {
  const daysToGo = diffDays(today, dueDate);
  const daysPregnant = PREGNANCY_DAYS - daysToGo;
  const week = Math.floor(Math.max(0, daysPregnant) / 7);
  const day = Math.max(0, daysPregnant) % 7;
  const trimester: Trimester = week < 14 ? 1 : week < 28 ? 2 : 3;
  return {
    daysPregnant,
    week,
    day,
    trimester,
    daysToGo,
    overdue: daysToGo < 0,
    outOfRange: daysPregnant < 0 || daysPregnant > 44 * 7,
  };
}

export function weekLabel(p: PregnancyProgress): string {
  return p.day === 0 ? `${p.week} weeks` : `${p.week} weeks, ${p.day} day${p.day === 1 ? '' : 's'}`;
}

export function daysToGoLabel(p: PregnancyProgress): string {
  if (p.daysToGo === 0) return 'Your due date is today';
  if (p.daysToGo > 0) return `${p.daysToGo} day${p.daysToGo === 1 ? '' : 's'} to your due date`;
  const over = -p.daysToGo;
  return `${over} day${over === 1 ? '' : 's'} past your due date`;
}

export interface PregnancyWeek {
  week: number;
  size: string; // "about the size of …"
  baby: string;
  body: string;
  heart: string;
}

export const PREGNANCY_WEEKS: PregnancyWeek[] = [
  { week: 4, size: 'a poppy seed', baby: 'A tiny ball of cells has settled into the lining of your womb and is starting to form the placenta and your baby.', body: 'A missed period is often the first sign. Some women feel tired, bloated or notice tender breasts.', heart: 'Whether this news brings joy, fear or both, bring all of it to God. Mixed feelings can still be faithful ones.' },
  { week: 5, size: 'a sesame seed', baby: 'The neural tube, which becomes the brain and spinal cord, is forming, along with the beginnings of the heart.', body: 'Pregnancy hormones are rising quickly. Nausea, tiredness and needing the toilet more often can begin around now.', heart: 'It’s normal to be unsure who to tell and when. Take your time.' },
  { week: 6, size: 'a lentil', baby: 'A tiny heart has started to beat, and small buds that will become arms and legs appear.', body: 'Morning sickness (which can happen any time of day) often starts. Small, frequent snacks can help.', heart: 'If you feel anxious about these early weeks, you’re not alone. Tell God your fears, one by one.' },
  { week: 7, size: 'a blueberry', baby: 'The brain is growing quickly and the face is beginning to form.', body: 'You may feel more emotional as hormones surge, and smells may bother you more than usual.', heart: 'Mood swings are common. Be gentle with yourself and with the people closest to you.' },
  { week: 8, size: 'a raspberry', baby: 'Fingers and toes are starting to form, and baby is making small movements you can’t feel yet.', body: 'Your womb is growing and you may feel mild twinges. Book your first pregnancy check-up at a clinic if you haven’t yet.', heart: 'A first appointment can make it feel real. Let excitement and nerves sit side by side.' },
  { week: 9, size: 'a cherry', baby: 'The basic shape of all the major organs is in place, and tiny muscles are forming.', body: 'Tiredness can feel overwhelming. Rest isn’t a luxury right now; it’s what your body needs.', heart: 'Feeling more drained than delighted doesn’t mean you love your baby any less.' },
  { week: 10, size: 'a strawberry', baby: 'Your baby is now called a fetus. The vital organs have formed and are beginning to work.', body: 'Your waist may begin to thicken. Comfortable clothes are your friend.', heart: 'Thank God for each week. Small milestones are worth noticing.' },
  { week: 11, size: 'a fig', baby: 'Baby’s head is still large compared with the body, and tiny tooth buds are forming.', body: 'For many women, nausea starts to ease between weeks 12 and 16, though for some it lasts longer.', heart: 'If you’re still feeling unwell, you’re not doing anything wrong. Ask for help with daily tasks.' },
  { week: 12, size: 'a plum', baby: 'Reflexes are developing, and baby can open and close their fingers.', body: 'Many clinics offer a dating scan between about 10 and 14 weeks to confirm how far along you are.', heart: 'Many couples share their news around now. There’s no right time; do what feels right for you.' },
  { week: 13, size: 'a lemon', baby: 'Vocal cords are forming and tiny fingerprints are beginning to develop.', body: 'This is the last week of the first trimester. Your energy may begin to return.', heart: 'Look back at what God has carried you through these first weeks.' },
  { week: 14, size: 'a naartjie', baby: 'Baby can make little facial expressions, like squinting and frowning.', body: 'Welcome to the second trimester. Many women feel more energetic now.', heart: 'If lighter days come, enjoy them as a gift.' },
  { week: 15, size: 'an apple', baby: 'Bones are hardening, and baby may sense light through closed eyelids.', body: 'Extra blood flow can cause a stuffy nose or bleeding gums. Keep up with brushing and dental check-ups.', heart: 'Talk to your baby or sing worship songs. Little rituals help many mums feel connected.' },
  { week: 16, size: 'an avocado', baby: 'Baby’s muscles are getting stronger and the nervous system is developing fast.', body: 'Some women feel early flutters now, but many first notice movements between 18 and 20 weeks, especially in a first pregnancy.', heart: 'Try not to compare your pregnancy with anyone else’s. Your story is your own.' },
  { week: 17, size: 'a pomegranate', baby: 'Baby is starting to store fat, and the skeleton is changing from soft cartilage to bone.', body: 'Your growing bump may change how you sleep. Many women find lying on their side most comfortable.', heart: 'Your body is doing holy, hidden work. Thank Him for it.' },
  { week: 18, size: 'a sweet potato', baby: 'Baby can probably hear sounds from inside your body, like your heartbeat.', body: 'Many clinics offer a detailed anatomy scan between about 18 and 22 weeks.', heart: 'Waiting for scan results can bring anxiety. When you are afraid, you can put your trust in Him.' },
  { week: 19, size: 'a mango', baby: 'A creamy coating called vernix forms to protect baby’s skin.', body: 'You may feel aches low in your tummy as the ligaments around your womb stretch.', heart: 'It’s okay to need reassurance. Ask your clinic your questions; no question is silly.' },
  { week: 20, size: 'a banana', baby: 'You’re halfway! Baby is swallowing and their digestive system is practising.', body: 'The top of your womb is around the level of your belly button.', heart: 'Celebrate how far you’ve come. God has been faithful in every week so far.' },
  { week: 21, size: 'a carrot', baby: 'Movements are getting stronger and more regular.', body: 'Heartburn and indigestion are common as hormones relax the muscle at the top of your stomach.', heart: 'Feeling baby move can bring joy, or worry if you haven’t felt much yet. Every pregnancy is different; ask your clinic if you’re unsure.' },
  { week: 22, size: 'a small pawpaw', baby: 'Baby’s senses of touch and hearing are developing, and your voice is becoming familiar.', body: 'Stretch marks may appear. They’re very common and usually fade over time.', heart: 'You are fearfully and wonderfully made, stretch marks and all.' },
  { week: 23, size: 'a grapefruit', baby: 'Baby’s lungs are developing the branches they will one day breathe with.', body: 'Swollen feet and ankles are common later in the day. Put your feet up when you can.', heart: 'Let people help you. Receiving care is part of carrying new life.' },
  { week: 24, size: 'a mielie', baby: 'Baby is gaining weight steadily, and the inner ear, which helps with balance, has developed.', body: 'Get to know your baby’s usual pattern of movements. Tell your clinic straight away if movements slow down or change.', heart: 'Pray over the parts of the future that feel uncertain. He already knows them.' },
  { week: 25, size: 'a cauliflower', baby: 'Baby responds to familiar sounds, and hair may be growing.', body: 'You may feel Braxton Hicks: irregular tightenings of your bump that usually don’t hurt.', heart: 'If you feel low or anxious most days, tell your clinic. Low mood in pregnancy is common and treatable.' },
  { week: 26, size: 'a head of lettuce', baby: 'Baby’s eyes may begin to open around now.', body: 'Sleep can get harder. A pillow between your knees or under your bump can help.', heart: 'On restless nights, rest in Him. He gives sleep to those He loves.' },
  { week: 27, size: 'a cabbage', baby: 'Baby’s brain is very active, and they have regular times of sleeping and waking.', body: 'Your clinic may offer a test for diabetes in pregnancy between about 24 and 28 weeks.', heart: 'The second trimester ends this week. Thank God for what He has grown in you, and in your faith.' },
  { week: 28, size: 'a brinjal', baby: 'Baby can blink and is laying down fat to keep warm after birth.', body: 'Welcome to the third trimester. Breathlessness and backache are common as your bump grows.', heart: 'The third trimester can bring nesting energy and new worries. Bring both to God.' },
  { week: 29, size: 'a butternut', baby: 'Muscles and lungs keep maturing, and kicks may feel stronger.', body: 'Constipation is common. Drink water and eat fibre-rich foods like fruit, vegetables and whole grains.', heart: 'Make space to prepare your heart, not only your home.' },
  { week: 30, size: 'a large cucumber', baby: 'Baby’s brain is growing rapidly.', body: 'Tiredness often returns in the third trimester. Rest when you can.', heart: 'You don’t have to have everything ready. God gives grace for each day as it comes.' },
  { week: 31, size: 'a coconut', baby: 'Baby can turn their head from side to side.', body: 'Some women leak a little colostrum (early milk) from their breasts.', heart: 'Talk with your husband or a friend about how you’re feeling about the birth.' },
  { week: 32, size: 'a large pawpaw', baby: 'Baby’s fingernails and toenails have grown.', body: 'Braxton Hicks may come more often. Regular, painful contractions before 37 weeks need a call to your clinic.', heart: 'If fear about birth feels big, name it to God, and to your midwife or doctor.' },
  { week: 33, size: 'a pineapple', baby: 'Bones are hardening, except the skull, which stays flexible for birth.', body: 'Pelvic pain and pressure are common. Tell your clinic if it’s severe or stops you walking.', heart: 'Your worth isn’t measured by how much you get done this week.' },
  { week: 34, size: 'a spanspek', baby: 'Baby’s lungs and nervous system are maturing.', body: 'A good time to think about your birth preferences and pack a hospital bag.', heart: 'Plans are good. Holding them loosely is good too.' },
  { week: 35, size: 'a honeydew melon', baby: 'Most of baby’s development is done; now it’s mainly growing.', body: 'You may need the toilet more as baby moves lower.', heart: 'Ask a few trusted women to pray for you through the birth and the first weeks after.' },
  { week: 36, size: 'a large pawpaw', baby: 'Baby may move down into your pelvis, ready for birth.', body: 'Breathing may get easier as baby drops, though walking may feel more awkward.', heart: 'Picture yourself held, not just holding. He gently leads those who have young.' },
  { week: 37, size: 'a bunch of spinach', baby: 'From 37 weeks, baby is considered early term.', body: 'Learn the signs of labour: regular contractions that get stronger and closer together, your waters breaking, or a “show” of mucus.', heart: 'It’s okay to feel ready and not ready at the same time.' },
  { week: 38, size: 'a leek', baby: 'Baby has a strong grip, and their organs are ready for life outside the womb.', body: 'Rest whenever you can. Slowing right down is wise.', heart: 'Waiting is hard. You can be honest with God about your impatience.' },
  { week: 39, size: 'a small watermelon', baby: 'Baby is full term.', body: 'Swelling, tiredness and restlessness are all common now.', heart: 'Those who wait on the Lord will renew their strength.' },
  { week: 40, size: 'a pumpkin', baby: 'This is your due date week. Only a small number of babies arrive on their due date; most come within two weeks either side.', body: 'Your clinic will talk with you about what happens if baby doesn’t arrive soon.', heart: 'Your baby’s birthday is in God’s hands. You can rest there too.' },
  { week: 41, size: 'a pumpkin', baby: 'Baby is still growing and getting ready.', body: 'Your clinic will check on you and baby more often and may talk about starting labour (induction).', heart: 'Being overdue can feel endless. Let others carry some of the waiting with you.' },
  { week: 42, size: 'a pumpkin', baby: 'Baby will be here very soon.', body: 'Your clinic will be planning baby’s birth with you.', heart: 'He who began this good work will carry it to completion.' },
];

export function weekGuide(week: number): PregnancyWeek {
  const w = Math.min(42, Math.max(4, week));
  return PREGNANCY_WEEKS.find((x) => x.week === w)!;
}

const WEEKLY_VERSES: PassageId[] = [
  'ps_139_13', 'ps_139_16', 'isa_40_11', 'ps_127_3', 'isa_41_10', 'ps_56_3', 'phil_4_6_7', 'isa_40_31',
  'ps_22_9_10', 'luke_1_45', 'ps_121_1_2', 'phil_1_6', 'sam1_1_27',
];
const WEEKLY_PRAYERS = [
  'Lord, You are knitting this little one together. Thank You. Hold us both in Your hands this week.',
  'Father, calm my fears and fill me with Your peace as my body changes.',
  'Jesus, give me strength for tired days and joy for good ones.',
  'God, protect this baby, guide the hands of those who care for us, and help me trust You.',
  'Lord, teach me to rest, to receive help and to lean on You.',
  'Father, prepare my heart to love this child the way You love me.',
  'Holy Spirit, when I am anxious, remind me that You are near.',
  'Lord, bless my marriage and my home as we prepare for this baby.',
  'God, thank You for every movement, every heartbeat, every week.',
  'Father, give me wisdom for the choices ahead, and peace about what I cannot control.',
  'Jesus, You know this baby’s name and every day of their life. I place them in Your care.',
  'Lord, carry me through the birth, and through the days after.',
  'Thank You, Father, for this gift. Help me hold it with open hands.',
];

export function weeklyVerse(week: number): PassageId {
  return WEEKLY_VERSES[Math.max(0, week) % WEEKLY_VERSES.length];
}
export function weeklyPrayer(week: number): string {
  return WEEKLY_PRAYERS[Math.max(0, week) % WEEKLY_PRAYERS.length];
}

export const TRIMESTER_HEART: Record<Trimester, { title: string; body: string; tips: string[] }> = {
  1: {
    title: 'Your heart in the first trimester',
    body: 'The first weeks can bring a mix of wonder, fear, sickness and exhaustion, often before anyone else knows. Worry about loss is very common. Hormones can make emotions feel bigger. None of this means you are failing or lacking faith.',
    tips: [
      'Tell at least one trusted person, so you are not carrying this alone.',
      'Write your fears down and pray through them one at a time.',
      'Lower your expectations of yourself while you feel unwell.',
    ],
  },
  2: {
    title: 'Your heart in the second trimester',
    body: 'Many women feel brighter now, and feeling baby move can grow a deep sense of connection. Others feel unsure about their changing body, or worry while waiting for scans. All of these feelings are allowed.',
    tips: [
      'Talk or sing to your baby; many mums find it helps them bond.',
      'Speak kindly about your changing body, out loud if you can.',
      'Plan something restful with your husband or a friend.',
    ],
  },
  3: {
    title: 'Your heart in the third trimester',
    body: 'Nesting energy, impatience, physical discomfort and nerves about birth often arrive together. It’s normal to feel ready and not ready at the same time. Some women notice low mood or anxiety in pregnancy; it’s common and treatable, so please mention it to your clinic.',
    tips: [
      'Share your hopes and fears about the birth with your midwife or doctor.',
      'Ask a few people to pray for you through the birth and the first weeks.',
      'Prepare a little each day, then rest.',
    ],
  },
};

/** Call your clinic, midwife or maternity unit straight away if… */
export const PREGNANCY_WARNING_SIGNS = [
  'any bleeding or spotting from your vagina',
  'severe or ongoing pain in your tummy or back',
  'vomiting so often that you can’t keep fluids down',
  'your baby’s movements slow down, stop or change pattern (once you’re feeling regular movements)',
  'fluid leaking from your vagina, or your waters breaking',
  'a severe headache, problems with your vision, or sudden swelling of your face, hands or feet',
  'itching, especially on your hands and feet',
  'a high temperature, or feeling shivery and unwell',
  'regular tightenings or contractions before 37 weeks',
  'feeling very low or anxious most days, or having thoughts of harming yourself',
];

export const PREGNANCY_EMERGENCY =
  'For heavy bleeding, collapse, severe pain, fits, or if you think labour is happening very fast, call 112 from a mobile or go to your nearest emergency unit.';

export const PREGNANCY_CARE_CHECKLIST = [
  'Book your first pregnancy visit at a clinic as early as you can, ideally in the first trimester.',
  'Ask your clinic or pharmacist about folic acid and other supplements.',
  'Tell your doctor about any medicines you take, and don’t stop prescribed medicine without advice.',
  'Keep your clinic card or pregnancy notes with you.',
  'Ask which scans and tests your clinic offers, and when.',
];

export const PREGNANCY_DISCLAIMER =
  'Weeks and milestones are approximate, and every baby grows differently. This information doesn’t replace care from your midwife, clinic or doctor.';

export const LOSS_SUPPORT = {
  title: 'If you have lost your baby',
  body: 'We are so sorry. Whatever happened and however early, your grief is real and your baby mattered. There is no right way to feel and no timetable for grief. God is close to the brokenhearted, and you are allowed to bring Him your sorrow, anger and questions.',
  steps: [
    'Please see a doctor or clinic for a check-up, even if the loss was early.',
    'Let someone you trust know, and let them help with meals and practical things.',
    'Your pastor or a counsellor can walk with you. Grief support is a strength, not a weakness.',
    'If you feel hopeless, or have thoughts of harming yourself, please reach out to a helpline today.',
  ],
  passages: ['ps_34_18', 'ps_13_1_2', 'matt_5_4', 'rev_21_4'] as PassageId[],
};
