/**
 * The tips library: gentle, everyday ideas for each part of her cycle, in
 * four groups. General wellbeing only: no medicine, no doses, no promises.
 * Worded as "many women find…" because every body is different.
 */
import type { IconName } from '@/components/Icon';
import type { Phase } from '@/domain/cycle';
import type { PassageId } from '@/domain/scripture/references';

export type TipCategory = 'food' | 'move' | 'rest' | 'soul';

export interface Tip {
  id: string;
  title: string;
  category: TipCategory;
  icon: IconName;
  /** the parts of the cycle it suits best */
  phases: Phase[];
  /** one line that says what to do */
  short: string;
  /** why it may help, in plain words */
  why: string;
  /** a short, honest note in a friend's voice. For soul tips, where faith is the point, it is the faith line. */
  withGod: string;
  passageId?: PassageId;
}

export const TIP_CATEGORIES: { id: TipCategory; label: string; blurb: string }[] = [
  { id: 'food', label: 'Eat', blurb: 'Nourishing, simple food' },
  { id: 'move', label: 'Move', blurb: 'Gentle to strong movement' },
  { id: 'rest', label: 'Rest', blurb: 'Comfort and recovery' },
  { id: 'soul', label: 'Soul', blurb: 'Heart, prayer and people' },
];

const ALL: Phase[] = ['menstrual', 'follicular', 'ovulation', 'luteal'];

export const TIPS: Tip[] = [
  // Eat
  { id: 'iron-meals', title: 'Iron-rich meals', category: 'food', icon: 'heart', phases: ['menstrual'], short: 'Lentils, beans, spinach, eggs or lean meat.', why: 'Bleeding loses a little iron, and iron helps your body make energy. Pairing it with something rich in vitamin C, such as citrus or peppers, helps your body absorb it.', withGod: 'I know, “eat more iron” sounds like boring advice. But the tired, flat feeling on day two is real, and a proper meal genuinely helps.' },
  { id: 'warm-comfort', title: 'Warm, simple food', category: 'food', icon: 'coffee', phases: ['menstrual'], short: 'Soup, stew, porridge or a warm bowl of rice.', why: 'Appetite can dip at the start of a period. Warm, soft food is easy to digest and comforting when you feel tired.', withGod: 'Nobody needs to be impressive about food this week. Warm and easy is enough.' },
  { id: 'water', title: 'Water through the day', category: 'food', icon: 'droplet', phases: ALL, short: 'Keep a bottle with you and sip often.', why: 'Staying hydrated can ease headaches and help bloating feel less heavy, and it supports your energy in every phase.', withGod: 'Boring, but it’s the one that makes a real difference to headaches for a lot of us. Fill the bottle once and you’ve basically done it.' },
  { id: 'ginger-tea', title: 'Ginger or peppermint tea', category: 'food', icon: 'coffee', phases: ['menstrual', 'luteal'], short: 'A warm cup when your tummy feels unsettled.', why: 'Many women find a warm herbal tea soothing when their stomach feels tender or bloated, and the ritual itself is calming.', withGod: 'Make it a ritual: kettle on, sit down, phone away. The tea helps a little and the pause helps more.' },
  { id: 'fresh-colour', title: 'Fresh, colourful plates', category: 'food', icon: 'sun', phases: ['follicular'], short: 'Salads, berries, citrus and crunchy vegetables.', why: 'Energy is rising and appetite often turns lighter, so fresh food tends to feel good now.', withGod: 'This is the stretch of the month when food usually feels easy. Enjoy it, it doesn’t last all month.' },
  { id: 'protein-start', title: 'Protein at breakfast', category: 'food', icon: 'sun', phases: ['follicular', 'luteal'], short: 'Eggs, yoghurt, nuts or beans to start the day.', why: 'Protein with your first meal can keep energy steadier through the morning and soften mid-morning slumps.', withGod: 'If you skip breakfast and crash at ten, this is why. Even an egg and a piece of toast counts.' },
  { id: 'fibre', title: 'Fibre-rich foods', category: 'food', icon: 'heart', phases: ['ovulation', 'luteal'], short: 'Oats, beans, vegetables and wholegrain bread.', why: 'Progesterone slows digestion in the second half of the cycle. Fibre and water help keep things moving comfortably.', withGod: 'Nobody talks about it, but a sluggish gut is a very real part of the second half of the month. This really helps.' },
  { id: 'slow-carbs', title: 'Slow-release carbohydrates', category: 'food', icon: 'battery-charging', phases: ['luteal'], short: 'Oats, brown rice, sweet potato or wholegrain toast.', why: 'These foods release energy slowly. Many women find steadier meals take the edge off cravings and mood dips before a period.', withGod: 'Craving carbs before your period isn’t weakness. Your body is asking for steady fuel, so give it some.' },
  { id: 'small-treat', title: 'A small, kind treat', category: 'food', icon: 'smile', phases: ['luteal', 'menstrual'], short: 'A square of dark chocolate, or a handful of nuts and seeds.', why: 'Cravings are normal and not a failing. A small, satisfying portion enjoyed slowly can feel better than fighting the craving all day.', withGod: 'Have the chocolate. Enjoy it. Guilt makes the craving louder, not quieter.' },
  { id: 'less-salt', title: 'Go easy on very salty food', category: 'food', icon: 'droplet', phases: ['luteal'], short: 'Choose fresh food over salty snacks and take-aways.', why: 'Salt can make the puffy, bloated feeling before a period feel stronger.', withGod: 'Not a rule, just a nudge. If you fancy chips, have the chips, and drink some water after.' },
  { id: 'less-caffeine', title: 'Less caffeine when you feel tense', category: 'food', icon: 'coffee', phases: ['luteal'], short: 'Swap one cup for water or herbal tea.', why: 'Caffeine can add to jitteriness and make sleep lighter, which are already common before a period.', withGod: 'If you’re already wired and snappy, another coffee won’t help. Not forever, just this week.' },
  { id: 'good-fats', title: 'Oily fish, avocado or walnuts', category: 'food', icon: 'heart', phases: ['ovulation', 'luteal'], short: 'Sardines, salmon, avocado or a handful of walnuts.', why: 'Healthy fats are part of a balanced diet that supports your general wellbeing through the whole month.', withGod: 'Think of it as feeding your brain. Sardines on toast is weirdly good.' },

  // Move
  { id: 'gentle-walk', title: 'A gentle walk', category: 'move', icon: 'activity', phases: ['menstrual', 'luteal'], short: 'Ten to twenty minutes, at an easy pace.', why: 'Light movement can ease stiffness and cramps for some women, and fresh air lifts the mood.', withGod: 'On a cramp day, ten minutes round the block is plenty. You don’t have to “work out”.' },
  { id: 'soft-stretch', title: 'Slow stretching', category: 'move', icon: 'wind', phases: ['menstrual', 'luteal'], short: 'Child’s pose, a gentle twist and slow breathing.', why: 'Stretching releases tight muscles in the back and hips, which often feel heavy around your period.', withGod: 'Hips and lower back hold so much tension. Do it on the floor, with a cushion, in your pyjamas.' },
  { id: 'strength', title: 'Build strength', category: 'move', icon: 'award', phases: ['follicular', 'ovulation'], short: 'Weights, resistance bands or body-weight exercises.', why: 'Oestrogen is rising and many women feel strong and well-recovered now, so it can be a good time to push a little.', withGod: 'This is the stretch of the month when lifting feels good. Go a little harder if you feel like it, and stop when you’ve had enough.' },
  { id: 'dance-run', title: 'Dance, run or swim', category: 'move', icon: 'music', phases: ['ovulation', 'follicular'], short: 'Something that gets your heart pumping and makes you smile.', why: 'Energy and mood are often at their best around ovulation, which suits more lively movement.', withGod: 'Put your favourite song on and move. It doesn’t have to be a workout to count.' },
  { id: 'daylight', title: 'Time outside in daylight', category: 'move', icon: 'sun', phases: ['follicular', 'ovulation', 'luteal'], short: 'Take your walk, coffee or quiet time outdoors.', why: 'Natural light helps your body clock and sleep, and many women find it lifts the mood.', withGod: 'Twenty minutes outside does more for your mood than scrolling ever will. Promise.' },
  { id: 'low-impact', title: 'Low-impact workouts', category: 'move', icon: 'activity', phases: ['luteal'], short: 'Pilates, yoga, cycling or a brisk walk.', why: 'You may feel slower or heavier before your period. Steady, kinder movement still helps mood and sleep.', withGod: 'Slower weeks aren’t lost weeks. Going gently is still showing up.' },
  { id: 'after-meal-walk', title: 'A short walk after meals', category: 'move', icon: 'activity', phases: ['luteal', 'ovulation'], short: 'Ten minutes after lunch or supper.', why: 'A little movement helps digestion, which can be slower in the second half of the cycle.', withGod: 'Ten minutes is all it takes. Bonus points if it’s with someone you like.' },

  // Rest
  { id: 'warmth', title: 'Warmth on your tummy', category: 'rest', icon: 'thermometer', phases: ['menstrual'], short: 'A hot-water bottle, heat pack or warm bath.', why: 'Warmth relaxes tense muscles, and many women find it eases period pain.', withGod: 'Hot-water bottle, blanket, something on in the background. You’re allowed to do nothing.' },
  { id: 'slow-morning', title: 'A slower morning', category: 'rest', icon: 'clock', phases: ['menstrual'], short: 'Plan fewer things on your heaviest days.', why: 'Hormones are at their lowest at the start of your period. Giving yourself space is wise, not lazy.', withGod: 'Cancel what you can. The world will cope without you for a morning.' },
  { id: 'earlier-night', title: 'An earlier night', category: 'rest', icon: 'moon', phases: ['menstrual', 'luteal'], short: 'Aim to be in bed thirty minutes sooner.', why: 'Sleep is often lighter before a period, and extra rest helps mood, pain and energy.', withGod: 'Thirty minutes earlier is a big deal on a low week. It’s the cheapest fix there is.' },
  { id: 'screens-off', title: 'Screens away before bed', category: 'rest', icon: 'smartphone', phases: ['luteal'], short: 'Put your phone down for the last half hour.', why: 'Bright screens can make it harder to fall asleep, and sleep can already be restless before a period.', withGod: 'The hardest habit on this list, I know. Even three nights a week helps.' },
  { id: 'lighter-week', title: 'Leave space in your week', category: 'rest', icon: 'shield', phases: ['luteal'], short: 'Say no to one thing, and say it kindly.', why: 'Lower resilience before a period can make ordinary demands feel heavier. A little margin protects your peace.', withGod: 'You know those weeks where everything feels like too much? A kind no beforehand is the trick.' },
  { id: 'slow-breath', title: 'Slow breathing', category: 'rest', icon: 'wind', phases: ALL, short: 'Breathe in for four, out for six, for a minute or two.', why: 'Longer out-breaths help your body settle, which can ease tension and worry in any phase.', withGod: 'It takes a minute and you can do it anywhere: in the car, at your desk, in the loo at a party.' },
  { id: 'steady-sleep', title: 'A steady sleep rhythm', category: 'rest', icon: 'moon', phases: ['follicular', 'ovulation'], short: 'Go to bed and wake at similar times each day.', why: 'A regular rhythm supports your mood and energy, and it builds good habits you can lean on before your period.', withGod: 'Boring and so effective. Your body loves knowing what to expect.' },
  { id: 'start-fresh', title: 'Begin something new', category: 'rest', icon: 'edit-3', phases: ['follicular'], short: 'Plan, start a project or try something you have put off.', why: 'Energy and motivation often rise now. It is a good moment to begin, then rest when you need to.', withGod: 'Use this window. When the energy turns up, that’s the moment to start the thing you’ve been putting off.' },

  // Soul
  { id: 'rest-in-god', title: 'Rest in God’s care', category: 'soul', icon: 'heart', phases: ['menstrual'], short: 'Come as you are, tired or tender, and sit with Him.', why: 'Rest is a gift, not a reward. You do not have to earn God’s closeness on a hard day.', withGod: 'Jesus invites you, “Come to Me, all who are weary.” You are welcome just as you are.', passageId: 'matt_11_28_30' },
  { id: 'morning-psalm', title: 'A psalm in the morning', category: 'soul', icon: 'book-open', phases: ['follicular', 'menstrual'], short: 'Read one psalm slowly before the day begins.', why: 'A small, steady habit anchors the day and is easier to keep when your energy is rising.', withGod: 'The psalms give you words for every mood. Let one of them become your prayer today.', passageId: 'ps_121_1_2' },
  { id: 'gratitude', title: 'Name three thankful things', category: 'soul', icon: 'smile', phases: ['ovulation', 'follicular'], short: 'Say them aloud, or write them down.', why: 'Noticing what is good turns the heart towards thankfulness and often lifts the mood.', withGod: 'Thankfulness turns our eyes from what is lacking to the God who gives.' },
  { id: 'encourage', title: 'Encourage someone', category: 'soul', icon: 'message-circle', phases: ['ovulation'], short: 'Send a kind message or pray for a friend by name.', why: 'Many women feel more outgoing and connected around ovulation, so it is a lovely time to reach out.', withGod: 'Encouragement is a ministry anyone can offer. Ask who God is putting on your heart.' },
  { id: 'friends', title: 'Time with your people', category: 'soul', icon: 'users', phases: ['ovulation', 'follicular'], short: 'Coffee with a friend, or time with your church family.', why: 'Social energy is often higher now. Good company is good for the soul.', withGod: 'God made us for fellowship. Gather with people who point you back to Him.' },
  { id: 'tell-god', title: 'Tell God how you really feel', category: 'soul', icon: 'feather', phases: ['luteal'], short: 'Name the feeling, then hand it to Him.', why: 'Feelings can be louder before a period. Putting them into words in prayer makes them lighter to carry.', withGod: 'He is not shocked by your feelings. Tell Him everything, and trust that He listens.', passageId: 'phil_4_6_7' },
  { id: 'small-sabbath', title: 'A small Sabbath', category: 'soul', icon: 'sun', phases: ['luteal', 'menstrual'], short: 'One unhurried hour with no tasks, only quiet.', why: 'God built rest into the week. A short, protected pause is often enough to feel restored.', withGod: 'Rest is holy. Receive an hour of quiet as a gift, not something to earn.', passageId: 'ps_46_10' },
  { id: 'worship', title: 'Put on worship music', category: 'soul', icon: 'music', phases: ALL, short: 'Sing along, or just listen as you work or rest.', why: 'Music shifts mood quickly, and worship turns the heart to God on any kind of day.', withGod: 'Sing it to Him, even if quietly. Worship lifts the heart to Jesus on every kind of day.' },
  { id: 'made-by-god', title: 'Remember how you are made', category: 'soul', icon: 'heart', phases: ['luteal', 'menstrual'], short: 'Say Psalm 139:14 over your body today.', why: 'Your body is not a problem to fix. It is a wonder, doing exactly what it was made to do.', withGod: 'You are not a problem to fix. You are His handiwork, loved in every phase.', passageId: 'ps_139_14' },
];
