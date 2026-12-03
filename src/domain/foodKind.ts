/** Which small illustration suits a food, chosen from its name. Pure logic, no UI. */
export type FoodKind =
  | 'greens' | 'egg' | 'fish' | 'avocado' | 'berries' | 'tea' | 'nuts' | 'oats' | 'potato' | 'beans'
  | 'chocolate' | 'banana' | 'citrus' | 'water' | 'yoghurt' | 'meat' | 'soup' | 'bowl';

const RULES: [FoodKind, RegExp][] = [
  ['tea', /tea|coffee|drinks/i],
  ['water', /water|fluid|broth|rehydration|thirst/i],
  ['soup', /soup|stew/i],
  ['chocolate', /chocolate|cocoa/i],
  ['fish', /fish|salmon|sardine|tuna|omega/i],
  ['egg', /\beggs?\b|omelette|scramble/i],
  ['meat', /meat|chicken|turkey|liver|beef|poultry/i],
  ['avocado', /avocado|olive oil|good fats/i],
  ['berries', /berr|fruit|cherr|strawberr|melon|kiwi|prune|pear|dates|apple/i],
  ['greens', /green|spinach|kale|salad|veg|broccoli|sprout|cucumber|celery|courgette|asparagus|cauliflower/i],
  ['citrus', /citrus|orange|lemon|lime|pepper|vitamin c/i],
  ['banana', /banana/i],
  ['yoghurt', /yoghurt|kefir|milk|fermented|cheese|sauerkraut|kimchi/i],
  ['nuts', /nut|seed|almond|walnut|flax|chia|pumpkin|sunflower/i],
  ['beans', /lentil|bean|chickpea|tofu|hummus/i],
  ['potato', /sweet potato|potato/i],
  ['oats', /oat|rice|quinoa|grain|bread|toast|cracker|popcorn|cereal|carb|pasta/i],
];

export function foodKind(text: string): FoodKind {
  return RULES.find(([, re]) => re.test(text))?.[0] ?? 'bowl';
}
