import type { CycleDay } from './types';

/** O1–O4: two days before her estimated ovulation, the day before, the day, and the day after. */
export const OVULATION_DAYS: CycleDay[] = [
  {
    slot: 'O1',
    title: 'Oestrogen at its peak',
    hormones: { oestrogen: 'peak', progesterone: 'low', note: 'LH (luteinising hormone) is about to surge.' },
    body: 'Oestrogen reaches its highest level of the cycle around now. When it stays high for long enough, it flips a switch in the brain: instead of holding back LH (luteinising hormone), the brain releases a large surge of it. That LH surge triggers ovulation, usually about 24 to 36 hours later. Testosterone also rises a little at this point.',
    symptoms: [
      { text: 'Egg-white discharge', why: 'Peak oestrogen makes cervical mucus clear, wet and stretchy.' },
      { text: 'Higher desire', why: 'Peak oestrogen and a small rise in testosterone can increase libido for some women.' },
      { text: 'Bloating or a mild headache', why: 'A sharp oestrogen peak can cause fluid shifts or headaches in some women. Many notice nothing at all.' },
    ],
    encouragement: 'Today could be one of your most energetic days, or it might feel completely ordinary. Either way, your body is following a design far older and wiser than any app, and you can trust the One who designed it.',
    verse: { passageId: 'ps_118_24', reflection: 'This is the day the Lord has made. Not tomorrow, not the day you hoped for, but this one. Whatever today holds, He made it, and there is something in it to rejoice in.' },
    practices: [
      { text: 'Use your energy well', why: 'If you have extra energy, it can be a good day for something challenging or creative.' },
      { text: 'Be careful not to overcommit', why: 'High-energy days make it easy to say yes to too much in the coming weeks, when your energy may dip.' },
      { text: 'Use an ovulation test if you want certainty', why: 'Home LH tests detect the surge and are more reliable than calendar estimates.' },
    ],
  },
  {
    slot: 'O2',
    title: 'The surge',
    hormones: { oestrogen: 'high', progesterone: 'low', note: 'The LH surge is likely underway.' },
    body: 'If ovulation is due tomorrow, your LH surge is probably underway. LH tells the egg inside the dominant follicle to finish maturing, and loosens the follicle wall so it can open. The surge usually peaks around 10 to 12 hours before the egg is released. For women hoping to conceive, this and the next day are among the most fertile of the cycle.',
    symptoms: [
      { text: 'Twinges on one side', why: 'Some women can feel the follicle stretching just before release.' },
      { text: 'Breast sensitivity', why: 'Hormone shifts around ovulation can make breasts feel tender for some women.' },
      { text: 'A sharper sense of smell', why: 'A few studies suggest smell becomes more sensitive around ovulation. Most women don’t notice.' },
    ],
    encouragement: 'Whatever is on your plate today, it matters to God, whether it is ordinary or extraordinary. Work done with your whole heart, as for Him, is never wasted.',
    verse: { passageId: 'col_3_23', reflection: '“Work at it with your whole being, as for the Lord.” If you have energy today, offer it to Him in whatever you do: a spreadsheet, a nappy change, a hard conversation. All of it can be worship.' },
    practices: [
      { text: 'Choose two priorities', why: 'Focusing on what matters most keeps a busy day from scattering you.' },
      { text: 'Pause even on a full day', why: 'A short break protects tomorrow’s energy.' },
      { text: 'Tell God your hopes', why: 'About family, work or anything else, He wants to hear them.' },
    ],
  },
  {
    slot: 'O3',
    title: 'Release',
    hormones: { oestrogen: 'high', progesterone: 'rising', note: 'Your likely ovulation day. The empty follicle begins making progesterone.' },
    body: 'Around today, the follicle opens and releases its egg. Tiny finger-like projections sweep the egg into the fallopian tube, where it can live for about 12 to 24 hours. If sperm are present, fertilisation usually happens there. The empty follicle immediately begins changing into the corpus luteum, which will make progesterone for the rest of the cycle. Ovulation doesn’t always happen on schedule: stress, illness or travel can delay it, which simply moves the rest of your cycle later.',
    symptoms: [
      { text: 'A one-sided twinge', why: 'Some women feel a brief ache low on one side as the follicle releases its egg. It usually lasts minutes to a day or two.' },
      { text: 'Light spotting', why: 'A small dip in oestrogen right after ovulation causes light spotting for a few women.' },
      { text: 'Clear, stretchy discharge', why: 'Mucus is still at its most fertile today.' },
    ],
    encouragement: 'Your body was designed with astonishing care, from the release of a single cell to the beat of your heart. You don’t have to understand it all to be grateful for it. Take a moment today to thank God for how you were made.',
    verse: { passageId: 'gen_1_26_31', reflection: 'At the end of the sixth day, God looked at everything He had made, including humanity, male and female in His image, and called it very good. Your body and all its rhythms are part of that “very good”.' },
    practices: [
      { text: 'Notice any pain', why: 'Mild ovulation pain is common, but severe pain is not and should be checked.' },
      { text: 'Rest and use warmth if you’re sore', why: 'Heat and rest ease mid-cycle twinges.' },
      { text: 'Spend some time outdoors', why: 'Fresh air and movement are good for body and mind.' },
    ],
    watch: 'Get urgent medical help for sudden, severe pain on one side, or pain with fever, vomiting or fainting.',
  },
  {
    slot: 'O4',
    title: 'After the release',
    hormones: { oestrogen: 'falling', progesterone: 'rising', note: 'Oestrogen dips briefly after its peak while progesterone climbs.' },
    body: 'The corpus luteum, the follicle’s leftover shell, is now making progesterone. Progesterone raises your resting body temperature by roughly 0.2 to 0.5 °C, which is how temperature charting confirms that ovulation has already happened. It also thickens your cervical mucus again, so discharge becomes stickier or drier, and starts preparing the lining of the uterus to be nourishing and stable.',
    symptoms: [
      { text: 'Thicker or drier discharge', why: 'Progesterone changes cervical mucus.' },
      { text: 'Feeling a little warmer', why: 'Your body temperature rises slightly after ovulation.' },
      { text: 'Calmer, or a small dip in mood', why: 'Some women feel calmer as progesterone rises; others feel a brief dip as oestrogen falls after its peak.' },
    ],
    encouragement: 'You are God’s workmanship, made on purpose and for a purpose. That is true whether this has been a high-energy week or a hard one. Your value was settled long before today.',
    verse: { passageId: 'eph_2_10', reflection: '“Workmanship” describes something crafted with skill and care. You were made by God, for good works He has already prepared. You don’t have to invent your purpose; you get to walk into it.' },
    practices: [
      { text: 'Keep meals regular', why: 'Your energy needs start rising slightly after ovulation, so you may notice more hunger over the coming days.' },
      { text: 'Protect your sleep', why: 'Progesterone and a warmer body can affect sleep later in the cycle, so good habits now help.' },
      { text: 'Look back on the first half of your cycle', why: 'Noticing what went well helps you plan for next month.' },
    ],
  },
];
