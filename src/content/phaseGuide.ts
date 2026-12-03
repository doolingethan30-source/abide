/**
 * The four phases, explained in depth. These are the big picture; the daily
 * library (src/content/cycleDays) goes day by day, so the two complement each
 * other rather than repeat: the phase guide explains the whole season, the
 * daily page explains today.
 */
import type { Phase } from '@/domain/cycle';
import type { PassageId } from '@/domain/scripture/references';

export interface PhaseGuide {
  phase: Phase;
  name: string;
  /** when it happens, in plain terms that work for any cycle length */
  when: string;
  overview: string;
  hormones: { name: string; doing: string }[];
  body: string;
  emotions: string;
  energy: string;
  common: string[];
  support: { text: string; why: string }[];
  normal: string[];
  seeDoctor: string[];
  faith: { passageId: PassageId; text: string };
}

export const PHASE_GUIDES: Record<Phase, PhaseGuide> = {
  menstrual: {
    phase: 'menstrual',
    name: 'Your period',
    when: 'From the first day of real bleeding until it stops, usually 3 to 7 days.',
    overview: 'Your period is the start of a new cycle, not the end of one. When no pregnancy begins, the hormones that supported the lining of your uterus fall away, and the lining is released as menstrual blood. At the same time, your brain is already preparing the next egg.',
    hormones: [
      { name: 'Oestrogen and progesterone', doing: 'Both start the period at their lowest. The fall in progesterone is the signal that begins the bleed.' },
      { name: 'FSH (follicle-stimulating hormone)', doing: 'Rises from the brain to wake a new group of follicles in the ovaries.' },
      { name: 'Prostaglandins', doing: 'Made in the lining itself, they make the uterus contract so it can shed. They cause cramps, and sometimes looser stools or nausea.' },
    ],
    body: 'The uterus sheds the functional layer of its lining, while the deep base layer stays and begins to regrow. Most women lose about 30 to 40 ml of blood over the whole period, with the heaviest flow usually on the first one or two days. Blood can be bright red, dark red or brown, and small clots can be normal on heavy days.',
    emotions: 'Some women feel relief as premenstrual tension lifts; others feel tired, flat or tender. With hormones at their lowest, it’s common to want more quiet and less company. Neither is wrong.',
    energy: 'Often lowest on the first days and gradually returning as oestrogen begins to rise towards the end of the period.',
    common: ['Cramps in the lower tummy, back or thighs', 'Tiredness', 'Headache', 'Looser stools or nausea', 'Bloating that eases as the period goes on'],
    support: [
      { text: 'Warmth, rest and gentle movement', why: 'Heat relaxes the uterus, and light movement improves blood flow and releases natural pain relievers.' },
      { text: 'Iron-rich food and plenty of water', why: 'To replace what is lost in bleeding and help with tiredness and headaches.' },
      { text: 'Anti-inflammatory pain relief, if it’s safe for you', why: 'It lowers prostaglandins and works best when started early. Follow the label or your pharmacist.' },
      { text: 'A lighter diary where possible', why: 'Rest is a wise response to what your body is doing, not a weakness.' },
    ],
    normal: ['A period lasting 3 to 7 days', 'Cramps that ease with heat or ordinary pain relief', 'Small clots on heavier days', 'Brown blood at the start or end'],
    seeDoctor: [
      'Soaking a pad or tampon every hour for several hours, or needing to change in the night',
      'Clots larger than about 2.5 cm, or bleeding longer than 7 days',
      'Pain that stops you from working, studying or sleeping, even with pain relief',
      'Feeling faint, breathless or very tired, which can be a sign of low iron',
      'Bleeding between periods or after sex',
    ],
    faith: { passageId: 'ps_62_1_2', text: 'In God alone the soul finds rest. Your period can become a monthly invitation to remember that you are held, not because of what you produce, but because of whose you are.' },
  },
  follicular: {
    phase: 'follicular',
    name: 'Follicular phase',
    when: 'From the end of your period until your fertile window. It’s the part of the cycle that varies most, so it is longer in long cycles and shorter in short ones.',
    overview: 'Technically the follicular phase begins on day 1 of your period and runs until ovulation, but in Abide it covers the days after bleeding stops. It’s named after the follicles in your ovaries, small sacs each holding an egg, that grow during this time. One will usually be chosen to release its egg.',
    hormones: [
      { name: 'FSH', doing: 'Encourages a small group of follicles to grow, then eases off once one follicle takes the lead.' },
      { name: 'Oestrogen', doing: 'Made by the growing follicles. It rises steadily, rebuilds the lining of the uterus and affects mood, skin and energy.' },
      { name: 'Testosterone', doing: 'Women make small amounts. It rises a little towards the end of this phase.' },
    ],
    body: 'The lining of the uterus thickens again. Cervical mucus changes from dry, to sticky, to creamy, and then to wetter as oestrogen climbs. Your resting body temperature is at its lower level for the month.',
    emotions: 'Many women feel more optimistic, sociable and resilient as oestrogen rises, but not all. Stress, sleep, grief and health shape how you feel far more than hormones do.',
    energy: 'For many women, energy, motivation and stamina build through this phase, which can make it a good time for new projects and harder exercise.',
    common: ['More energy and focus', 'Clearer skin for some', 'Discharge becoming creamier, then wetter', 'Few physical symptoms'],
    support: [
      { text: 'Build strength and stamina', why: 'Many women recover well from exercise in this phase.' },
      { text: 'Balanced meals with protein and healthy fats', why: 'They support rebuilding and steady energy.' },
      { text: 'Plan ahead, and plan rest', why: 'A clearer head makes this a good time to organise the month, including the slower days to come.' },
    ],
    normal: ['This phase changing in length from month to month', 'Very little discharge just after your period', 'Discharge becoming creamy or white'],
    seeDoctor: [
      'Discharge that itches, burns, smells strongly, or is green, grey or like cottage cheese',
      'Bleeding between periods',
      'Cycles that are regularly shorter than 21 days or longer than 35 days',
    ],
    faith: { passageId: 'isa_43_18_19', text: 'God is always doing something new, often before we can see it. This phase of quiet rebuilding is a good reminder that growth begins in hidden places.' },
  },
  ovulation: {
    phase: 'ovulation',
    name: 'Ovulation',
    when: 'Abide shows the two days before your estimated ovulation, the day itself and the day after. Your estimate comes from your own cycles: about 14 days before your next expected period, not always cycle day 14.',
    overview: 'Ovulation is when the ovary releases a mature egg. It usually happens once a cycle. The egg can live for about 12 to 24 hours, but because sperm can survive for up to five days, the fertile window is about six days long: the five days before ovulation and the day itself.',
    hormones: [
      { name: 'Oestrogen', doing: 'Peaks just before ovulation. A high level for long enough triggers the LH surge.' },
      { name: 'LH (luteinising hormone)', doing: 'Surges from the brain and triggers ovulation about 24 to 36 hours later. Ovulation tests measure this.' },
      { name: 'Progesterone', doing: 'Begins to rise straight after ovulation, made by the empty follicle (now called the corpus luteum).' },
    ],
    body: 'Cervical mucus is at its most fertile: clear, stretchy and slippery, like raw egg white. The cervix softens and rises. After ovulation, resting body temperature rises by about 0.2 to 0.5 °C and stays up until your next period.',
    emotions: 'Some women feel confident, warm and sociable; others feel nothing different. Desire may rise for some women. These are gentle tendencies, not rules about who you are.',
    energy: 'Often high around ovulation, then levelling off afterwards.',
    common: ['Clear, stretchy discharge', 'A brief one-sided twinge (ovulation pain)', 'Higher desire for some', 'Light spotting for a few', 'Tender breasts for some'],
    support: [
      { text: 'Use energy wisely', why: 'High-energy days are great for meaningful work, but over-committing now can make the weeks ahead harder.' },
      { text: 'Learn your signs', why: 'Discharge changes and, if you like, ovulation tests or temperature charts tell you far more than dates alone.' },
      { text: 'If you’re avoiding pregnancy, don’t rely on app estimates', why: 'Abide can’t confirm ovulation. Talk with a doctor or clinic about methods that fit your convictions.' },
    ],
    normal: ['Ovulation coming a few days earlier or later than estimated', 'Mild pain on one side lasting minutes to a day or two', 'Light spotting around ovulation'],
    seeDoctor: [
      'Severe or sudden pain on one side, or pain with fever, vomiting or fainting (get urgent help)',
      'Trying to conceive for a year without success, or six months if you’re over 35',
      'Signs that you might not be ovulating, such as very irregular or absent periods',
    ],
    faith: { passageId: 'ps_139_13_18', text: 'The intricate timing of ovulation is one small part of how carefully you were made. God knit you together and knows every part of you, including the parts no one else sees.' },
  },
  luteal: {
    phase: 'luteal',
    name: 'Luteal phase',
    when: 'From just after ovulation until your next period. For most women it lasts about 12 to 14 days and is steadier from month to month than the first half of the cycle.',
    overview: 'After ovulation, the empty follicle becomes the corpus luteum, a temporary gland that makes progesterone. Progesterone prepares the lining of the uterus to receive a fertilised egg. If no pregnancy begins, the corpus luteum fades after about 10 to 14 days, hormones fall, and your period begins.',
    hormones: [
      { name: 'Progesterone', doing: 'The leading hormone of this phase. It peaks about a week after ovulation, warms the body, slows digestion and has a calming effect on the brain for many women.' },
      { name: 'Oestrogen', doing: 'Has a second, smaller rise, then falls with progesterone in the last days before your period.' },
      { name: 'hCG', doing: 'Only if pregnancy begins. It keeps the corpus luteum working and is what pregnancy tests detect.' },
    ],
    body: 'The lining of the uterus becomes thick and rich in nutrients. Discharge becomes thicker or drier. You may run a little warmer, digest food more slowly, retain a little more fluid and feel hungrier. Breasts can feel fuller or tender.',
    emotions: 'Many women feel calm early in this phase. In the last days, as hormones fall, some feel more sensitive, irritable, anxious or tearful. That doesn’t make their feelings less real or less valid. For a small number of women, these changes are severe; this is called PMDD and it can be treated.',
    energy: 'Often steady at first, then lower in the final days before the period. Hard exercise can feel tougher because of the warmer body temperature.',
    common: ['Bloating and constipation', 'Tender breasts', 'More hunger and cravings', 'Breakouts', 'Lighter sleep', 'Mood changes in the last few days'],
    support: [
      { text: 'Regular, balanced meals with a little extra if you’re hungry', why: 'Your energy needs rise slightly, and steady blood sugar supports steady mood.' },
      { text: 'Exercise and daylight', why: 'Among the best-researched ways to ease premenstrual symptoms.' },
      { text: 'Less salt, alcohol and caffeine in the final days', why: 'They can worsen bloating, sleep and mood for some women.' },
      { text: 'Gentleness with yourself and honest communication with others', why: 'Naming what you feel helps you and the people around you respond with grace.' },
    ],
    normal: ['Mild premenstrual symptoms that ease once your period starts', 'Tender breasts that settle after your period', 'Temporary weight gain of a kilo or two from fluid'],
    seeDoctor: [
      'Low mood, anxiety or anger that seriously affects your life or relationships before your period (PMDD is treatable)',
      'Any thoughts of harming yourself (get help straight away)',
      'A breast lump that’s new or stays after your period',
      'Bloating most days, or bloating with weight loss or changes in bowel habit',
      'A luteal phase that seems very short, if you’re trying to conceive',
    ],
    faith: { passageId: 'gal_5_22_23', text: 'Patience, gentleness and self-control are fruit the Holy Spirit grows, not standards you have to reach alone. In the harder days of this phase, you can ask Him for them, and receive His grace when you fall short.' },
  },
};

export const PHASE_ORDER: Phase[] = ['menstrual', 'follicular', 'ovulation', 'luteal'];
