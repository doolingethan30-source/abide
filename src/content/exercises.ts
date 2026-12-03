/**
 * The movement library. Every exercise says how to do it with just your body
 * and, where it makes sense, what to pick up if you have weights at home.
 * General wellbeing only: no medicine, no promises. Stop if anything hurts.
 */
import type { Phase } from '@/domain/cycle';

export type FamilyKey = 'march' | 'squat' | 'lunge' | 'bridge' | 'sidebend' | 'fold' | 'dance' | 'pushup' | 'press' | 'curl' | 'calfraise' | 'kickback';
export type MoveKind = 'strength' | 'cardio' | 'mobility';

export interface Move {
  id: string;
  name: string;
  family: FamilyKey;
  kind: MoveKind;
  /** how many or how long */
  reps: string;
  /** why it works, in plain words */
  why: string;
  /** what it should look and feel like */
  cue: string;
  /** how to do it with only your body */
  body: string;
  /** what to pick up, and how, if she has weights. Absent when weights don't suit it. */
  weights?: string;
  /** the parts of the cycle it suits best */
  phases: Phase[];
  /** 1 gentle, 2 steady, 3 stronger */
  effort: 1 | 2 | 3;
}

const ALL: Phase[] = ['menstrual', 'follicular', 'ovulation', 'luteal'];
const GO: Phase[] = ['follicular', 'ovulation'];
const SLOW: Phase[] = ['menstrual', 'luteal'];

export const MOVES: Move[] = [
  { id: 'squat', name: 'Squat', family: 'squat', kind: 'strength', reps: '3 rounds of 10', why: 'Squats work the biggest muscles in your body, your thighs and bum, so a few reps give you strength you use every day: standing up, climbing stairs, carrying shopping.', cue: 'Hips back like you’re sitting on a chair. Knees over toes, chest up.', body: 'Feet shoulder-width apart, arms out in front. Lower slowly, pause, stand tall. Too easy? Take 3 seconds to go down.', weights: 'Hold one dumbbell (4 to 8 kg) against your chest, or a full backpack or a 5 litre water bottle.', phases: [...GO, 'luteal'], effort: 2 },
  { id: 'sumo-squat', name: 'Wide squat', family: 'squat', kind: 'strength', reps: '3 rounds of 12', why: 'The wide stance brings in your inner thighs and bum as well, and sitting lower helps your hips open up and move more freely.', cue: 'Feet wide, toes turned out. Sink straight down and squeeze your inner thighs on the way up.', body: 'Hands together at your chest. Go as low as feels strong.', weights: 'Hold one heavier dumbbell (6 to 10 kg) hanging between your legs.', phases: ALL, effort: 2 },
  { id: 'wall-sit', name: 'Wall sit', family: 'squat', kind: 'strength', reps: '3 holds of 20 to 40 seconds', why: 'Holding still keeps your thigh muscles working without any impact, which builds stamina and strength in a way that is gentle on the joints.', cue: 'Back flat on the wall, knees over ankles, thighs as level as you can manage.', body: 'Slide down the wall and just hold. Breathe out slowly. Come up sooner if your legs shake too much.', phases: [...GO, 'luteal'], effort: 2 },
  { id: 'lunge', name: 'Lunge', family: 'lunge', kind: 'strength', reps: '3 rounds of 8 each side', why: 'Working one leg at a time builds strength and balance together, and it shows up any weak side so you can even it out.', cue: 'Step forward and lower until both knees bend. Push through the front heel to stand.', body: 'Hold on to a chair or counter if you need balance. Keep your torso tall.', weights: 'Hold a dumbbell (3 to 6 kg) in each hand by your sides.', phases: GO, effort: 3 },
  { id: 'reverse-lunge', name: 'Reverse lunge', family: 'lunge', kind: 'strength', reps: '3 rounds of 8 each side', why: 'Stepping back keeps your weight over the front leg, so you get the same strength and balance work with less strain on your knees.', cue: 'Step back instead of forward. Kinder on the knees and easier to balance.', body: 'Step back, lower, and push through the front foot to return.', weights: 'Dumbbells (3 to 6 kg) at your sides, or hold one at your chest.', phases: [...GO, 'luteal'], effort: 2 },
  { id: 'bridge', name: 'Glute bridge', family: 'bridge', kind: 'strength', reps: '3 rounds of 12', why: 'It strengthens your bum, hamstrings and lower back muscles, which support your pelvis and can ease that achy, tight feeling around your period.', cue: 'Lie on your back, feet flat. Press your hips up and squeeze, then lower slowly.', body: 'Pause for a second at the top. For more challenge, lift one foot off the floor at the top.', weights: 'Rest a dumbbell (5 to 10 kg) or a bag of rice across your hips.', phases: ALL, effort: 1 },
  { id: 'hip-thrust', name: 'Hip thrust', family: 'bridge', kind: 'strength', reps: '3 rounds of 10', why: 'It is one of the best ways to build bum strength, and strong hips take pressure off your lower back.', cue: 'Shoulder blades on a sofa or bed edge. Drive your hips up until your body is a flat line.', body: 'Squeeze hard at the top, chin tucked, lower with control.', weights: 'A dumbbell (8 to 15 kg) across your hips. Pad it with a folded towel.', phases: GO, effort: 3 },
  { id: 'wall-pushup', name: 'Wall or knee push-up', family: 'pushup', kind: 'strength', reps: '3 rounds of 8 to 12', why: 'Push-ups build your chest, shoulders, arms and core in one move. Starting at a wall lets you build up at your own pace.', cue: 'Body in one line, elbows about 45 degrees from your ribs. Lower, then press away.', body: 'Start with hands on a wall or counter. Progress to the floor on your knees, then toes.', phases: [...GO, 'luteal'], effort: 2 },
  { id: 'shoulder-press', name: 'Shoulder press', family: 'press', kind: 'strength', reps: '3 rounds of 10', why: 'It strengthens your shoulders and upper back, which helps your posture, especially if you spend a lot of time at a desk or on your phone.', cue: 'Hands at shoulder height, press up without arching your back, lower slowly.', body: 'No weights? Use two full water bottles or tins of beans, or press against the resistance of your own clasped hands.', weights: 'Dumbbells of 2 to 5 kg in each hand, or a resistance band under your feet.', phases: GO, effort: 2 },
  { id: 'bicep-curl', name: 'Arm curl', family: 'curl', kind: 'strength', reps: '3 rounds of 12', why: 'It builds the arm strength that makes carrying bags, kids and groceries easier, and it is a lovely small win on a low-energy day.', cue: 'Elbows tucked at your sides. Curl up, squeeze, lower for a count of three.', body: 'Use a full water bottle or a bag of flour in each hand, or a loaded tote bag.', weights: 'Dumbbells of 2 to 5 kg, or a band under your feet.', phases: [...GO, 'luteal'], effort: 1 },
  { id: 'calf-raise', name: 'Calf raise', family: 'calfraise', kind: 'strength', reps: '3 rounds of 15', why: 'Strong calves help your balance and push-off when you walk, and the pumping action helps blood flow in your legs, which can feel good when they are heavy.', cue: 'Rise up on your toes, pause, lower slowly. Hold the wall for balance.', body: 'Do them on the edge of a step for more range. One leg at a time is harder.', weights: 'Hold a dumbbell (4 to 8 kg) in each hand.', phases: ALL, effort: 1 },
  { id: 'kickback', name: 'Glute kickback', family: 'kickback', kind: 'strength', reps: '2 rounds of 12 each side', why: 'It wakes up the bum muscles that often switch off when we sit all day, and it is slow and small enough for a low-energy day.', cue: 'Hold on, lean forward slightly and send one leg back, squeezing your bum. No arching.', body: 'Slow and small. Feel it in the bum, not the lower back.', weights: 'An ankle weight (1 to 2 kg), or a band around your ankles.', phases: ALL, effort: 1 },
  { id: 'march', name: 'Easy march', family: 'march', kind: 'cardio', reps: '1 to 3 minutes', why: 'Marching raises your heart rate gently, loosens your hips and warms your muscles up, so it works as a warm-up or a whole easy workout.', cue: 'Lift your knees gently and swing your arms. Keep it light and rhythmic.', body: 'On the spot or around the room. Speed it up for a warm-up, slow it down to wind down.', phases: ALL, effort: 1 },
  { id: 'high-knees', name: 'Brisk knees', family: 'march', kind: 'cardio', reps: '4 rounds of 30 seconds', why: 'Quicker, higher knees push your heart rate up for a short burst, which is good for fitness and often lifts mood.', cue: 'Drive your knees up higher and pump your arms. Land softly.', body: 'No jumping needed: keep one foot on the floor at all times.', phases: GO, effort: 3 },
  { id: 'dance', name: 'Free dance', family: 'dance', kind: 'cardio', reps: 'Until the song ends', why: 'Dancing moves your whole body, raises your heart rate and tends to lift your mood, because it is hard to stay flat when you are moving to music you love.', cue: 'Sway, reach and let your arms move. There are no wrong steps.', body: 'Put on a song you love and move. Two or three songs counts as a workout.', phases: ALL, effort: 2 },
  { id: 'step-ups', name: 'Step-ups', family: 'march', kind: 'cardio', reps: '3 rounds of 10 each leg', why: 'Each step works your legs one side at a time, which builds strength and balance and is a good practical move for stairs.', cue: 'Step up onto a sturdy step, stand tall, step down slowly.', body: 'Use the bottom stair or a sturdy low box. Hold the rail if you need to.', weights: 'A dumbbell (3 to 6 kg) in each hand.', phases: [...GO, 'luteal'], effort: 2 },
  { id: 'side-stretch', name: 'Side stretch', family: 'sidebend', kind: 'mobility', reps: '30 seconds each side', why: 'Reaching over lengthens the sides of your body and gives your ribs room to move, which often relieves a tight, tired back and shoulders.', cue: 'Reach up, then lean away from the long side. Keep your hips still.', body: 'Breathe out as you lean. It should feel like a long stretch, never a pinch.', phases: ALL, effort: 1 },
  { id: 'forward-fold', name: 'Forward fold', family: 'fold', kind: 'mobility', reps: '30 to 45 seconds', why: 'Letting your upper body hang gently stretches the back of your legs and your lower back, and the slow breathing helps you settle.', cue: 'Soft knees. Let your head and arms hang heavy.', body: 'Bend your knees as much as you like. Hold opposite elbows and sway gently.', phases: ALL, effort: 1 },
  { id: 'hip-circles', name: 'Hip openers', family: 'dance', kind: 'mobility', reps: '1 minute each direction', why: 'Slow hip circles loosen the joints and muscles around your pelvis, which many women find eases stiffness and a heavy, cramp-prone lower back.', cue: 'Hands on hips, draw slow, wide circles with your hips.', body: 'Go slowly and big. Great for tight lower backs and cramps.', phases: SLOW, effort: 1 },
];

export const MOVE_BY_ID: Record<string, Move> = Object.fromEntries(MOVES.map((m) => [m.id, m]));
export const MOVE_KIND_LABEL: Record<MoveKind, string> = { strength: 'Strength', cardio: 'Get moving', mobility: 'Stretch and ease' };
