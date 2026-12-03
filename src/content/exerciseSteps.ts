/**
 * Plain, numbered steps for each exercise, plus where she will feel it and an
 * easier and a harder way. Kept apart from the movement library so the wording
 * can be improved without touching it.
 */
export type Gear = 'none' | 'mat' | 'wall' | 'chair' | 'weights';

export interface MoveSteps {
  steps: [string, string, string];
  feel: string[];
  easier: string;
  harder: string;
  gear: Gear;
}

export const GEAR_LABEL: Record<Gear, string> = {
  none: 'No equipment',
  mat: 'A mat or towel',
  wall: 'A wall',
  chair: 'A chair',
  weights: 'Weights if you like',
};

export const MOVE_STEPS: Record<string, MoveSteps> = {
  squat: { steps: ['Stand with your feet a little wider than your hips.', 'Push your hips back and bend your knees, as if you are sitting on a chair.', 'Press through your heels to stand up tall.'], feel: ['Thighs', 'Bum'], easier: 'Sit down onto a chair and stand up again.', harder: 'Hold a weight at your chest, or lower for three slow counts.', gear: 'weights' },
  'sumo-squat': { steps: ['Stand with your feet wide and your toes turned out.', 'Bend your knees and sink straight down.', 'Squeeze your inner thighs as you stand up.'], feel: ['Inner thighs', 'Bum'], easier: 'Do a smaller dip, not so deep.', harder: 'Hold one weight hanging between your legs.', gear: 'weights' },
  'wall-sit': { steps: ['Lean your back flat against a wall.', 'Slide down until your knees are bent, like sitting on a chair.', 'Hold, breathing slowly, then slide back up.'], feel: ['Thighs'], easier: 'Don’t go as low, and hold for 15 seconds.', harder: 'Hold for longer, or lower until your thighs are level.', gear: 'wall' },
  lunge: { steps: ['Stand tall, then step one foot forward.', 'Bend both knees and lower straight down.', 'Push through your front heel to step back to standing.'], feel: ['Thighs', 'Bum', 'Balance'], easier: 'Hold on to a counter or chair.', harder: 'Hold a weight in each hand.', gear: 'weights' },
  'reverse-lunge': { steps: ['Stand tall with your hands on your hips.', 'Step one foot back and bend both knees.', 'Push through your front foot to come back up.'], feel: ['Thighs', 'Bum'], easier: 'Make the step smaller, or hold a counter.', harder: 'Hold a weight in each hand.', gear: 'weights' },
  bridge: { steps: ['Lie on your back with your knees bent and feet flat.', 'Press through your feet and lift your hips.', 'Squeeze your bum at the top, then lower slowly.'], feel: ['Bum', 'Back of thighs'], easier: 'Lift only a little way.', harder: 'Rest a weight across your hips, or lift one foot.', gear: 'mat' },
  'hip-thrust': { steps: ['Sit on the floor with your shoulders against a sofa or bed edge.', 'Plant your feet and push your hips up until you are level.', 'Squeeze at the top, then lower with control.'], feel: ['Bum'], easier: 'Do a normal glute bridge on the floor.', harder: 'Rest a weight on your hips.', gear: 'weights' },
  'wall-pushup': { steps: ['Stand an arm’s length from a wall with your hands on it.', 'Bend your elbows and bring your chest towards the wall.', 'Push back to straight arms.'], feel: ['Chest', 'Arms', 'Tummy'], easier: 'Stand closer to the wall.', harder: 'Use a counter, then the floor on your knees.', gear: 'wall' },
  'shoulder-press': { steps: ['Hold something in each hand at shoulder height.', 'Press straight up without arching your back.', 'Lower slowly back to your shoulders.'], feel: ['Shoulders', 'Arms'], easier: 'Use nothing, or very light bottles.', harder: 'Use heavier weights or press more slowly.', gear: 'weights' },
  'bicep-curl': { steps: ['Stand with your elbows tucked into your sides.', 'Bend your elbows and curl your hands up to your shoulders.', 'Lower slowly for three counts.'], feel: ['Front of arms'], easier: 'Use light bottles.', harder: 'Use heavier weights and go slower.', gear: 'weights' },
  'calf-raise': { steps: ['Stand tall and hold a wall or counter.', 'Rise up onto your toes.', 'Lower your heels slowly.'], feel: ['Calves'], easier: 'Rise only a little.', harder: 'Do it on one leg at a time.', gear: 'wall' },
  kickback: { steps: ['Hold a counter and lean forward slightly.', 'Send one leg back, keeping it straight.', 'Squeeze your bum, then bring it back in.'], feel: ['Bum'], easier: 'Make the kick smaller.', harder: 'Add an ankle weight or a band.', gear: 'chair' },
  march: { steps: ['Stand tall with your arms relaxed.', 'Lift one knee, then the other, like a slow march.', 'Swing your arms and keep breathing easily.'], feel: ['Legs', 'Heart rate'], easier: 'March slowly and keep your knees low.', harder: 'Lift your knees higher and speed up.', gear: 'none' },
  'high-knees': { steps: ['Stand tall and start marching.', 'Lift your knees higher and pump your arms.', 'Keep one foot on the floor and land softly.'], feel: ['Legs', 'Heart rate'], easier: 'Go back to a gentle march.', harder: 'Go faster for 30 seconds.', gear: 'none' },
  dance: { steps: ['Put on a song you love.', 'Sway your hips and let your arms move.', 'Keep going until the song ends.'], feel: ['Whole body', 'Mood'], easier: 'Just sway side to side.', harder: 'Add bigger steps and arms.', gear: 'none' },
  'step-ups': { steps: ['Stand facing a sturdy step or the bottom stair.', 'Step up with one foot, then bring the other up.', 'Step back down slowly and swap sides.'], feel: ['Thighs', 'Bum', 'Balance'], easier: 'Hold the rail.', harder: 'Hold a weight in each hand.', gear: 'weights' },
  'side-stretch': { steps: ['Stand tall and reach both arms overhead.', 'Lean gently to one side, keeping your hips still.', 'Breathe out, hold, then switch sides.'], feel: ['Sides of your body', 'Back'], easier: 'Rest one hand on your hip.', harder: 'Hold each side for a full minute.', gear: 'none' },
  'forward-fold': { steps: ['Stand with your knees soft.', 'Fold forward and let your head and arms hang.', 'Breathe slowly and sway a little.'], feel: ['Back of legs', 'Lower back'], easier: 'Bend your knees more, or rest your hands on a chair.', harder: 'Straighten your legs a little more.', gear: 'none' },
  'hip-circles': { steps: ['Stand with your hands on your hips.', 'Draw a slow, wide circle with your hips.', 'Do half in one direction, then switch.'], feel: ['Hips', 'Lower back'], easier: 'Make the circles smaller.', harder: 'Circle as wide as you can.', gear: 'none' },
};
