import type { Phase } from '@/domain/cycle';
import type { LearnExtras } from '@/domain/learn';

/**
 * The quick-read layer for each phase guide. Gentle and general: no
 * diagnosis, and every number is a typical range, not a rule.
 */
export const PHASE_LEARN: Record<Phase, LearnExtras> = {
  menstrual: {
    quick: [
      'Your womb sheds its lining. Day 1 is your first day of real bleeding.',
      'Hormones are at their lowest, so tiredness and cramps are common.',
      'Rest, warmth and iron-rich food are your friends this week.',
    ],
    facts: [
      { value: 'Day 1', label: 'your cycle starts on the first day of bleeding' },
      { value: '2–7 days', label: 'how long a period usually lasts' },
      { value: '21–35 days', label: 'a typical adult cycle' },
      { value: 'Lowest', label: 'oestrogen and progesterone right now' },
    ],
    didYouKnow: {
      fact: 'Your period is the start of your cycle, not the end.',
      why: 'Cycle day 1 is the first day of real bleeding (not spotting). Everything else in the month is counted from there.',
    },
    quiz: [
      { text: 'A period that lasts seven days is too long.', fact: false, why: 'Periods usually last between two and seven days. Bleeding for longer than that, or very heavy bleeding, is worth checking with a doctor.' },
      { text: 'You should avoid all exercise on your period.', fact: false, why: 'Gentle movement like walking or stretching can ease cramps for many women. Rest when you need to; there are no rules.' },
      { text: 'Warmth on your tummy can ease period cramps.', fact: true, why: 'A heat pad or warm bath relaxes the muscles of the womb, and many women find it helps.' },
    ],
  },
  follicular: {
    quick: [
      'Oestrogen rises and rebuilds the lining of your womb.',
      'Many women notice energy, focus and mood lifting.',
      'Discharge changes from dry, to creamy, to wetter.',
    ],
    facts: [
      { value: 'Rising', label: 'oestrogen, rebuilding your lining' },
      { value: '1', label: 'follicle usually takes the lead' },
      { value: 'Varies', label: 'this phase’s length, more than any other' },
      { value: 'Creamy', label: 'then wetter: how discharge changes' },
    ],
    didYouKnow: {
      fact: 'Most of the difference in cycle length happens in this phase.',
      why: 'The days before ovulation vary the most, while the days after stay steadier. So a longer cycle usually just means a later ovulation.',
    },
    quiz: [
      { text: 'This phase is the same length every month.', fact: false, why: 'It changes the most from month to month, which is why your cycle length can shift.' },
      { text: 'Rising oestrogen rebuilds the lining of your womb.', fact: true, why: 'As follicles grow they make oestrogen, which thickens the lining again after your period.' },
      { text: 'You can’t get pregnant in the days just after your period.', fact: false, why: 'With a shorter cycle, the fertile window can begin soon after bleeding stops, because sperm can live for up to five days.' },
    ],
  },
  ovulation: {
    quick: [
      'Your ovary releases one egg, usually once a cycle.',
      'Your fertile window is about six days, not one.',
      'Clear, stretchy discharge is your body’s clearest sign.',
    ],
    facts: [
      { value: '12–24 h', label: 'how long the egg lives' },
      { value: '6 days', label: 'your fertile window' },
      { value: '24–36 h', label: 'from the LH surge to ovulation' },
      { value: '+0.2–0.5°C', label: 'your temperature rise afterwards' },
    ],
    didYouKnow: {
      fact: 'Ovulation is about 14 days before your next period, not always on day 14.',
      why: 'It’s timed from your next period, not from day 1, so a longer cycle simply means a later ovulation.',
    },
    quiz: [
      { text: 'You always ovulate on day 14.', fact: false, why: 'Ovulation is usually about 14 days before your next period, so it moves with your cycle length.' },
      { text: 'You can only get pregnant on the day you ovulate.', fact: false, why: 'Sperm can live for up to five days, so the fertile window is about six days long.' },
      { text: 'Clear, stretchy discharge can be a sign you’re near ovulation.', fact: true, why: 'Rising oestrogen makes it slippery, like raw egg white, around your most fertile days.' },
    ],
  },
  luteal: {
    quick: [
      'Progesterone leads, warming your body and calming your mind.',
      'Near the end, hormones fall and PMS signs may show up.',
      'Steady meals, gentle movement and earlier nights help.',
    ],
    facts: [
      { value: '12–14 days', label: 'how long it lasts for most women' },
      { value: '~1 week', label: 'after ovulation, progesterone peaks' },
      { value: 'Warmer', label: 'your resting temperature stays up' },
      { value: 'Up to 3 in 4', label: 'women notice some PMS signs' },
    ],
    didYouKnow: {
      fact: 'Your body warms up a little after ovulation.',
      why: 'Progesterone raises your resting temperature slightly, which is why some women feel warmer or sleep differently before a period.',
    },
    quiz: [
      { text: 'This phase is usually steadier in length than the first half of the cycle.', fact: true, why: 'For most women it lasts about 12 to 14 days each month.' },
      { text: 'Feeling low before your period means something is wrong with you.', fact: false, why: 'Hormone changes affect mood for many women. If it’s severe or gets in the way of life, talk to your doctor: help is available.' },
      { text: 'Progesterone raises your body temperature slightly.', fact: true, why: 'That small rise after ovulation is what temperature charts look for.' },
    ],
  },
};
