/**
 * The "how" behind each tip: a time, a few simple steps and, for movement,
 * short exercises with a plain explanation of why each works. General wellbeing only, no medicine and
 * no promises. Every body is different, so each step is "if it feels okay".
 */
export interface TipDetail {
  time: string;
  how: string[];
  /** ids from the movement library, shown as exercise cards */
  moves?: string[];
  /** shows the guided breathing circle */
  breath?: boolean;
}

export const TIP_DETAILS: Record<string, TipDetail> = {
  // Eat
  'iron-meals': { time: 'At one or two meals', how: ['Pick one: lentils, beans, spinach, eggs or lean meat.', 'Add something with vitamin C, like a squeeze of lemon, peppers or an orange.', 'Have tea or coffee an hour away from the meal if you can.'] },
  'warm-comfort': { time: '10 minutes to make', how: ['Choose something soft and warm: soup, porridge, stew or rice.', 'Keep it simple. One pot is plenty.', 'Eat it sitting down, not standing at the counter.'] },
  water: { time: 'All day', how: ['Fill a bottle in the morning and keep it where you can see it.', 'Take a few sips each time you check your phone.', 'Warm water or herbal tea counts too.'] },
  'ginger-tea': { time: '5 minutes', how: ['Steep fresh ginger slices or a peppermint tea bag in hot water.', 'Sip slowly while it is warm.', 'Stop if it doesn’t sit well with you.'] },
  'fresh-colour': { time: 'At one meal', how: ['Add two colours to your plate, such as berries and greens.', 'Keep the crunch: raw carrot, cucumber, peppers.', 'Squeeze lemon or lime over the top.'] },
  'protein-start': { time: '5 minutes', how: ['Choose a protein: eggs, yoghurt, nut butter or beans.', 'Add a slow carb like oats or wholegrain toast.', 'Eat within an hour or two of waking, if you can.'] },
  fibre: { time: 'Through the day', how: ['Swap one refined food for a wholegrain one.', 'Add beans or a handful of vegetables to a meal.', 'Drink water alongside, because fibre needs it.'] },
  'slow-carbs': { time: 'At one or two meals', how: ['Choose oats, brown rice, sweet potato or wholegrain bread.', 'Put some protein or fat with it.', 'Eat regularly so you don’t get to the hangry stage.'] },
  'small-treat': { time: '2 minutes', how: ['Choose the thing you actually want.', 'Have a small portion, on a plate, sitting down.', 'Enjoy it. Really taste it.'] },
  'less-salt': { time: 'Through the day', how: ['Swap one salty snack for fresh fruit, nuts or yoghurt.', 'Taste your food before you add salt.', 'Have water with your meal.'] },
  'less-caffeine': { time: 'Through the day', how: ['Replace your afternoon cup with water or herbal tea.', 'Switch to half-strength if you want the taste.', 'Notice how your body feels by evening.'] },
  'good-fats': { time: 'At one meal', how: ['Add avocado, a few walnuts or a tin of sardines.', 'Pair it with vegetables or wholegrain bread.', 'A small handful is enough.'] },

  // Move
  'gentle-walk': {
    time: '10 to 20 minutes',
    how: ['Put on comfy shoes. Pick an easy route.', 'Walk at a pace where you could chat.', 'Turn around sooner if you feel drained. That counts.'],
    moves: ['march', 'calf-raise', 'kickback', 'side-stretch', 'forward-fold'],
  },
  'soft-stretch': {
    time: '5 to 10 minutes',
    how: ['Find a quiet corner and breathe out slowly with each stretch.', 'Hold each one for about 30 seconds, no bouncing.', 'Back off if anything pinches or pulls sharply.'],
    moves: ['side-stretch', 'forward-fold', 'hip-circles', 'bridge', 'calf-raise'],
  },
  strength: {
    time: '15 to 25 minutes',
    how: ['Warm up with a minute of marching on the spot.', 'Do each move for 2 or 3 rounds, with a rest in between.', 'Stop a couple of reps before it feels hard to keep good form.'],
    moves: ['squat', 'reverse-lunge', 'bridge', 'wall-pushup', 'shoulder-press', 'bicep-curl'],
  },
  'dance-run': {
    time: '10 to 30 minutes',
    how: ['Pick your favourite playlist, or a route you love.', 'Start easy for the first couple of minutes.', 'Go as hard as feels fun, then cool down with a slow walk.'],
    moves: ['dance', 'march', 'high-knees', 'squat', 'calf-raise'],
  },
  daylight: { time: '15 to 20 minutes', how: ['Go outside, even if it is cloudy. It is still brighter than indoors.', 'Take your coffee, call or walk with you.', 'Try to get it in before midday.'] },
  'low-impact': {
    time: '15 to 30 minutes',
    how: ['Choose yoga, pilates, cycling or a brisk walk.', 'Keep your breathing smooth the whole time.', 'Finish with a few minutes of stretching.'],
    moves: ['bridge', 'kickback', 'step-ups', 'side-stretch', 'bicep-curl'],
  },
  'after-meal-walk': {
    time: '10 minutes',
    how: ['Wait a few minutes after eating, then head out.', 'Keep the pace easy and comfortable.', 'Do it after your biggest meal if you can only manage one.'],
    moves: ['march', 'calf-raise', 'side-stretch', 'hip-circles', 'kickback'],
  },

  // Rest
  warmth: { time: '15 to 30 minutes', how: ['Fill a hot-water bottle or heat a wheat bag.', 'Place it on your lower tummy or back.', 'Keep it warm, not hot, and put a cloth between it and your skin.'] },
  'slow-morning': { time: 'One morning', how: ['Look at your day and move one thing to another time.', 'Set your alarm ten minutes later, or leave it be.', 'Start with something slow: a drink, a window, a few quiet minutes.'] },
  'earlier-night': { time: 'Tonight', how: ['Pick a bedtime thirty minutes earlier than usual.', 'Start winding down an hour before: lights low, tidy, wash your face.', 'Get in bed even if you don’t fall asleep straight away.'] },
  'screens-off': { time: 'Last 30 minutes', how: ['Plug your phone in across the room.', 'Read, stretch or write your thoughts down instead.', 'Keep lights low so your body can feel it’s evening.'] },
  'lighter-week': { time: '5 minutes', how: ['Look ahead to the next few days.', 'Pick one thing you can say no to, move or share.', 'A simple “I can’t this week, thank you for thinking of me” is enough.'] },
  'slow-breath': { time: '1 to 2 minutes', how: ['Sit comfortably and let your shoulders drop.', 'Breathe in through your nose for four.', 'Breathe out slowly through your mouth for six. Repeat.'], breath: true },
  'steady-sleep': { time: 'Every day', how: ['Pick a wake-up time you can keep, even at weekends.', 'Count back eight hours to find a good bedtime.', 'Get daylight within an hour of waking.'] },
  'start-fresh': { time: '15 minutes', how: ['Write down the thing you keep putting off.', 'Break it into the very first small step.', 'Do just that step today.'] },

  // Soul
  'rest-in-god': { time: '5 minutes', how: ['Sit somewhere comfortable, hands open.', 'Tell Him how you are today, tired bits and all.', 'Stay quiet for a minute and just be there.'] },
  'morning-psalm': { time: '5 minutes', how: ['Open a Psalm and read it slowly, once.', 'Pick the line that stands out and say it again.', 'Carry that line into your day.'] },
  gratitude: { time: '3 minutes', how: ['Think of three things from the last day, big or small.', 'Say them out loud or write them down.', 'Notice how your body feels afterwards.'] },
  encourage: { time: '5 minutes', how: ['Think of someone who could use a kind word.', 'Send a short, specific message about what you appreciate.', 'If you pray, pray for them by name.'] },
  friends: { time: 'An hour or two', how: ['Message a friend or arrange a coffee.', 'Suggest something easy and low-pressure.', 'Be present: phone away for a bit.'] },
  'tell-god': { time: '5 minutes', how: ['Name what you’re feeling, as honestly as you can.', 'Say it to Him, in your own words.', 'Finish by handing it over, even if it feels messy.'] },
  'small-sabbath': { time: 'One hour', how: ['Choose an hour and put it in your calendar.', 'No tasks, no scrolling. Tea, a window, a blanket.', 'Let yourself be bored for a little.'] },
  worship: { time: 'A song or two', how: ['Put on songs you love.', 'Sing along or just listen.', 'Let yourself sit afterwards for a moment.'] },
  'made-by-god': { time: '2 minutes', how: ['Place a hand over your heart or tummy.', 'Say Psalm 139:14 slowly.', 'Add one thing you’re thankful your body has done this week.'] },
};
