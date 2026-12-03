import { FEELING_FOOD, FOOD_NOTE, PHASE_FOOD } from '../src/content/foodGuide';

const text = JSON.stringify([PHASE_FOOD, FEELING_FOOD, FOOD_NOTE]);

describe('food guide', () => {
  it('covers every phase with foods and meals', () => {
    for (const p of Object.values(PHASE_FOOD)) {
      expect(p.foods.length).toBeGreaterThanOrEqual(5);
      expect(p.meals.length).toBeGreaterThanOrEqual(3);
    }
    expect(Object.keys(PHASE_FOOD)).toHaveLength(4);
  });
  it('has healthy options and a tip for each feeling', () => {
    expect(FEELING_FOOD.length).toBeGreaterThanOrEqual(10);
    expect(new Set(FEELING_FOOD.map((f) => f.id)).size).toBe(FEELING_FOOD.length);
    for (const f of FEELING_FOOD) {
      expect(f.foods.length).toBeGreaterThanOrEqual(4);
      expect(f.tip.length).toBeGreaterThan(20);
    }
  });
  it('makes no medical or dosing claims', () => {
    expect(text).not.toMatch(/\bcure[sd]?\b|guarantee|diagnos|prescri|\bmg\b|\bsupplement/i);
    expect(text).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });
});

describe('food art and exercise steps', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { foodKind } = require('../src/domain/foodKind');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { MOVES } = require('../src/content/exercises');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { MOVE_STEPS } = require('../src/content/exerciseSteps');
  it('gives most foods their own illustration', () => {
    const all = [...Object.values(PHASE_FOOD).flatMap((p) => p.foods), ...FEELING_FOOD.flatMap((f) => f.foods)];
    const plain = all.filter((f) => foodKind(f.food) === 'bowl');
    expect(plain.length / all.length).toBeLessThan(0.15);
  });
  it('has three plain steps and an easier and harder way for every exercise', () => {
    for (const m of MOVES) {
      const s = MOVE_STEPS[m.id];
      expect(s).toBeDefined();
      expect(s.steps).toHaveLength(3);
      expect(s.feel.length).toBeGreaterThan(0);
      expect(s.easier.length).toBeGreaterThan(8);
      expect(s.harder.length).toBeGreaterThan(8);
    }
  });
});
