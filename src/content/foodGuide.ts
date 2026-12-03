/**
 * What to eat, by part of the cycle and by how she feels. Everyday food
 * ideas only: no supplements, no doses, no diets, no promises. Worded as
 * "many women find" because every body is different.
 */
import type { Phase } from '@/domain/cycle';

export interface FoodIdea {
  food: string;
  why: string;
}

export interface PhaseFood {
  title: string;
  /** a sentence on what the body is doing and often wants */
  lead: string;
  foods: FoodIdea[];
  /** easy things to actually put on a plate */
  meals: string[];
}

export const PHASE_FOOD: Record<Phase, PhaseFood> = {
  menstrual: {
    title: 'Your period',
    lead: 'You are losing a little blood and often feel tired or tender. Warm, nourishing food that is easy to digest tends to feel best.',
    foods: [
      { food: 'Lentils, beans and chickpeas', why: 'Plant iron and protein to help replace what you lose. Add lemon or peppers for vitamin C, which helps your body use the iron.' },
      { food: 'Lean red meat, chicken or eggs', why: 'Easy-to-absorb iron and protein if you eat them.' },
      { food: 'Dark leafy greens', why: 'Spinach, kale and chard bring iron, magnesium and folate.' },
      { food: 'Oily fish, walnuts or chia', why: 'Omega-3 fats are linked with calmer inflammation, and many women find they help with period pain.' },
      { food: 'Ginger, peppermint or chamomile tea', why: 'Warm, soothing, and kind to a sensitive tummy.' },
      { food: 'Dark chocolate (70% or more)', why: 'A little magnesium and a lot of comfort, with less sugar than milk chocolate.' },
    ],
    meals: ['Lentil and vegetable soup with wholegrain bread', 'Beef or bean stew with sweet potato', 'Spinach and egg scramble on toast', 'Porridge with berries and a spoon of nut butter'],
  },
  follicular: {
    title: 'After your period',
    lead: 'Energy is climbing and appetite is often lighter, so fresh, crunchy, colourful food feels good.',
    foods: [
      { food: 'Berries, citrus and kiwi', why: 'Vitamin C and fibre, light and refreshing as your energy rises.' },
      { food: 'Eggs, yoghurt or tofu', why: 'Protein to support the energy you are building and keep you full.' },
      { food: 'Fermented foods', why: 'Yoghurt, kefir, sauerkraut or kimchi are good for your gut, and many women feel better when digestion is happy.' },
      { food: 'Salads with seeds', why: 'Pumpkin and sunflower seeds add zinc and healthy fats.' },
      { food: 'Sprouts, broccoli and cauliflower', why: 'Fibre and plant compounds that help your body process hormones.' },
      { food: 'Oats and quinoa', why: 'Slow-release carbohydrates for steady energy through a busy week.' },
    ],
    meals: ['Greek yoghurt with berries and seeds', 'Big colourful salad with chicken or chickpeas', 'Veggie omelette with wholegrain toast', 'Stir-fry with broccoli and brown rice'],
  },
  ovulation: {
    title: 'Around ovulation',
    lead: 'Energy and mood are often at their peak. Your body likes light, fibre-rich food and good fats.',
    foods: [
      { food: 'Leafy greens, peppers and tomatoes', why: 'Fibre and antioxidants. Lots of colour keeps meals light and fresh.' },
      { food: 'Quinoa, brown rice and wholegrains', why: 'Steady energy for the active days many women have now.' },
      { food: 'Avocado, olive oil and nuts', why: 'Healthy fats that support hormone-making and keep you satisfied.' },
      { food: 'Salmon, sardines or eggs', why: 'Protein and omega-3 fats.' },
      { food: 'Fruit and plenty of water', why: 'You may feel warmer and sweat more now, so fluid matters.' },
      { food: 'Fibre-rich vegetables', why: 'Asparagus, courgette and green beans help digestion keep up.' },
    ],
    meals: ['Salmon, avocado and rice bowl', 'Tuna and bean salad with lemon and olive oil', 'Quinoa with roasted vegetables and feta', 'Smoothie with fruit, spinach and yoghurt'],
  },
  luteal: {
    title: 'The week or two before your period',
    lead: 'Progesterone slows digestion, cravings often rise and energy dips. Steady, fibre-rich meals tend to help most.',
    foods: [
      { food: 'Sweet potato, oats and brown rice', why: 'Slow-release carbs calm cravings and give steady energy and a calmer mood.' },
      { food: 'Bananas, nuts and seeds', why: 'Magnesium and vitamin B6, which many women find helpful for mood and tension.' },
      { food: 'Leafy greens and beans', why: 'Fibre and magnesium to help with bloating and a sluggish gut.' },
      { food: 'Eggs, chicken or fish', why: 'Protein with each meal keeps blood sugar steadier and cravings quieter.' },
      { food: 'Dark chocolate', why: 'A small piece satisfies the craving without a sugar crash.' },
      { food: 'Herbal tea', why: 'Peppermint, ginger or rooibos give you a warm break instead of another coffee.' },
    ],
    meals: ['Overnight oats with banana and walnuts', 'Chicken and sweet potato traybake', 'Bean chilli with brown rice', 'Wholegrain toast with peanut butter and fruit'],
  },
};

export interface FeelingFood {
  id: string;
  label: string;
  lead: string;
  foods: FoodIdea[];
  /** one practical line */
  tip: string;
}

export const FEELING_FOOD: FeelingFood[] = [
  {
    id: 'cramps', label: 'Cramps', lead: 'Warm, calming food and certain fats tend to help most.',
    foods: [
      { food: 'Ginger tea or fresh ginger in food', why: 'Warm and settling, and many women find it eases period pain.' },
      { food: 'Salmon, sardines or walnuts', why: 'Omega-3 fats are linked with calmer inflammation.' },
      { food: 'Pumpkin seeds, almonds or dark chocolate', why: 'Magnesium-rich snacks. Magnesium helps muscles relax.' },
      { food: 'Bananas', why: 'Potassium and magnesium, and easy on a tender tummy.' },
      { food: 'Warm soup or broth', why: 'Comforting, hydrating and gentle to digest.' },
    ],
    tip: 'Pair food with a hot-water bottle on your tummy. Many women find the combination helps.',
  },
  {
    id: 'bloating', label: 'Bloated', lead: 'Go for water-rich, high-fibre and gently calming foods.',
    foods: [
      { food: 'Cucumber, melon and celery', why: 'Water-rich and refreshing, good when you feel puffy.' },
      { food: 'Peppermint or fennel tea', why: 'Soothing for a gassy, tight tummy.' },
      { food: 'Bananas and kiwi', why: 'Gentle on digestion and helpful for keeping things moving.' },
      { food: 'Yoghurt or kefir', why: 'Friendly gut bacteria that many women find helpful.' },
      { food: 'Oats and cooked vegetables', why: 'Fibre that is easier to digest than raw, gassy foods.' },
    ],
    tip: 'Eat slowly, sip water through the day, and go easy on very salty or fizzy food for a few days.',
  },
  {
    id: 'tired', label: 'Tired and flat', lead: 'Iron, protein and slow-release carbs help you feel steadier.',
    foods: [
      { food: 'Eggs, beans or lean meat', why: 'Iron and protein for lasting energy.' },
      { food: 'Wholegrain toast, oats or brown rice', why: 'Slow carbs that give steady energy instead of a spike and crash.' },
      { food: 'Citrus, peppers or strawberries', why: 'Vitamin C helps your body use the iron from your meal.' },
      { food: 'Nuts and nut butter', why: 'Healthy fats and protein for a quick, filling snack.' },
      { food: 'Plenty of water', why: 'Even mild dehydration can make you feel more tired.' },
    ],
    tip: 'If you feel exhausted most of the month, or your periods are very heavy, ask your clinic to check your iron.',
  },
  {
    id: 'cravings', label: 'Sweet or salty cravings', lead: 'Cravings are normal. Give your body something satisfying instead of fighting it.',
    foods: [
      { food: 'Fruit with yoghurt or nut butter', why: 'Sweet, filling and steadier than sweets on their own.' },
      { food: 'Dark chocolate', why: 'A square or two is satisfying and gives a little magnesium.' },
      { food: 'Roasted chickpeas or salted nuts', why: 'Salty and crunchy with protein, so you stay full.' },
      { food: 'Dates with almond butter', why: 'Natural sweetness with fat and protein to slow it down.' },
      { food: 'Popcorn or wholegrain crackers with cheese', why: 'Crunchy and salty with fibre.' },
    ],
    tip: 'Eating regular meals with protein often quiets cravings. A treat you enjoy without guilt does less harm than a battle with yourself.',
  },
  {
    id: 'low-mood', label: 'Low or anxious', lead: 'Steady blood sugar and certain nutrients are kind to your mood.',
    foods: [
      { food: 'Oily fish, walnuts or flaxseed', why: 'Omega-3 fats are linked with steadier mood.' },
      { food: 'Oats, sweet potato and brown rice', why: 'Slow carbs help prevent blood-sugar dips that can feel like anxiety.' },
      { food: 'Bananas, eggs and turkey', why: 'Foods with the building blocks for your feel-good chemicals.' },
      { food: 'Leafy greens and pumpkin seeds', why: 'Magnesium, which many women find calming.' },
      { food: 'Herbal tea in place of extra coffee', why: 'Too much caffeine can make jitters and worry feel stronger.' },
    ],
    tip: 'Do not skip meals on a low day. If low mood is heavy or lasts, please talk to a doctor or someone you trust.',
  },
  {
    id: 'headache', label: 'Headache', lead: 'Hydration, regular meals and magnesium-rich food are a good start.',
    foods: [
      { food: 'Water and watery fruit', why: 'Dehydration is a common headache trigger.' },
      { food: 'Regular meals with protein', why: 'Long gaps between meals can bring headaches on.' },
      { food: 'Almonds, pumpkin seeds or leafy greens', why: 'Magnesium-rich foods that some women find helpful.' },
      { food: 'Ginger tea', why: 'Warm and calming, and gentle if you also feel queasy.' },
      { food: 'Oats, rice or toast', why: 'Plain, steady food when your head hurts.' },
    ],
    tip: 'A sudden, severe headache, or one with vision changes, needs urgent medical help.',
  },
  {
    id: 'queasy', label: 'Queasy', lead: 'Small, plain, gentle meals usually go down best.',
    foods: [
      { food: 'Ginger tea or ginger biscuits', why: 'Ginger is a classic for an unsettled stomach.' },
      { food: 'Plain crackers or dry toast', why: 'Bland and easy, especially first thing.' },
      { food: 'Bananas and rice', why: 'Gentle, low in fibre and easy to keep down.' },
      { food: 'Peppermint tea', why: 'Cooling and soothing.' },
      { food: 'Cold or room-temperature food', why: 'Smells less strongly than hot food, so it is easier on a queasy tummy.' },
    ],
    tip: 'Eat small amounts often instead of big meals, and sip fluids slowly.',
  },
  {
    id: 'sleep', label: 'Trouble sleeping', lead: 'What and when you eat can shape your night.',
    foods: [
      { food: 'Warm milk, or a plant milk with a banana', why: 'A comforting, calming bedtime routine.' },
      { food: 'Oats or wholegrain toast in the evening', why: 'A small slow carb can help you feel settled.' },
      { food: 'Kiwi, cherries or almonds', why: 'Small, sleep-friendly snacks many women swear by.' },
      { food: 'Chamomile or rooibos tea', why: 'Caffeine-free and soothing.' },
      { food: 'An earlier, lighter supper', why: 'A big meal right before bed can keep you awake.' },
    ],
    tip: 'Try to stop caffeine by early afternoon, especially in the week before your period.',
  },
  {
    id: 'constipation', label: 'Constipated', lead: 'Fibre and fluid, with some gentle movement, get things going.',
    foods: [
      { food: 'Oats, chia and flaxseed', why: 'Soluble fibre that softens things.' },
      { food: 'Prunes, pears and kiwi', why: 'Natural fruit helpers for a sluggish gut.' },
      { food: 'Beans, lentils and vegetables', why: 'Fibre-rich, and filling too.' },
      { food: 'Wholegrain bread and brown rice', why: 'Gentle everyday fibre.' },
      { food: 'Plenty of water and warm drinks', why: 'Fibre needs fluid to do its job.' },
    ],
    tip: 'A short walk after meals can help. Add fibre gradually so you don’t get gassy.',
  },
  {
    id: 'sore-breasts', label: 'Tender breasts', lead: 'A lighter, lower-salt, higher-fibre plate can feel calmer.',
    foods: [
      { food: 'Flaxseed, oats and whole grains', why: 'Fibre may help your body clear hormones, and many women feel less tender.' },
      { food: 'Fruit and vegetables', why: 'Fresh and less salty, which can reduce that heavy, swollen feeling.' },
      { food: 'Oily fish or walnuts', why: 'Omega-3 fats are linked with less inflammation.' },
      { food: 'Herbal or decaf drinks', why: 'Some women notice less tenderness when they cut back on caffeine.' },
      { food: 'Water', why: 'Helps with the puffy, full feeling.' },
    ],
    tip: 'A supportive, comfortable bra helps too. Any new lump or one-sided change needs a check.',
  },
  {
    id: 'heavy', label: 'Heavy period', lead: 'Look after your iron and keep your fluids up.',
    foods: [
      { food: 'Red meat, liver or dark poultry', why: 'The most easily absorbed iron, if you eat meat.' },
      { food: 'Lentils, beans and tofu', why: 'Plant iron, best with vitamin C.' },
      { food: 'Spinach, kale and fortified cereal', why: 'More iron and folate.' },
      { food: 'Oranges, peppers and berries', why: 'Vitamin C to help absorb the iron.' },
      { food: 'Water, broth or oral rehydration drinks', why: 'Replaces what you lose.' },
    ],
    tip: 'If you soak a pad or tampon in an hour, pass large clots or feel faint, get medical help.',
  },
];

export const FOOD_NOTE = 'This is everyday food guidance, not a diet or medical advice. If you have an allergy, a medical condition or an eating disorder, follow your own plan and talk to your doctor or a dietitian.';
