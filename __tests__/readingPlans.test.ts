import { BUNDLED, BUNDLED_ORDER } from '../src/data/scripture';
import { hasAccess } from '../src/domain/features';
import { getPlan, isPlanFinished, nextDayIndex, READING_PLANS, suggestPlan } from '../src/domain/readingPlans';
import { PASSAGES } from '../src/domain/scripture/references';

jest.mock('@/lib/supabase', () => ({ supabase: () => ({}), requireUserId: async () => 'u' }));

describe('reading plans', () => {
  it('has complete, unique plans of five to seven days', () => {
    expect(READING_PLANS.length).toBeGreaterThanOrEqual(6);
    expect(new Set(READING_PLANS.map((p) => p.id)).size).toBe(READING_PLANS.length);
    for (const p of READING_PLANS) {
      expect(p.id).toMatch(/^[a-z0-9_-]{1,40}$/); // matches the database check
      expect(p.days.length).toBeGreaterThanOrEqual(5);
      expect(p.days.length).toBeLessThanOrEqual(7);
      for (const d of p.days) {
        expect(PASSAGES).toHaveProperty(d.passageId);
        expect(d.reflection.length).toBeGreaterThan(80);
        expect(d.question).toMatch(/\?$/);
        expect(d.prayer.length).toBeGreaterThan(20);
      }
    }
  });

  it('has every reading in all four bundled translations', () => {
    for (const p of READING_PLANS) for (const d of p.days) for (const t of BUNDLED_ORDER) {
      expect(BUNDLED[t].passages[d.passageId]?.text.length).toBeGreaterThan(20);
    }
  });

  it('keeps exactly one plan free and the rest Premium', () => {
    expect(READING_PLANS.filter((p) => p.free).map((p) => p.id)).toEqual(['rest']);
    expect(hasAccess('reading_plans', false)).toBe(false);
    expect(hasAccess('reading_plans', true)).toBe(true);
  });

  it('moves to the next unfinished day', () => {
    const plan = getPlan('rest')!;
    expect(nextDayIndex(plan, [])).toBe(0);
    expect(nextDayIndex(plan, [0, 1])).toBe(2);
    expect(nextDayIndex(plan, [0, 2])).toBe(1);
    expect(isPlanFinished(plan, [0, 1, 2, 3])).toBe(false);
    expect(isPlanFinished(plan, [0, 1, 2, 3, 4])).toBe(true);
    expect(nextDayIndex(plan, [0, 1, 2, 3, 4])).toBe(4);
  });

  it('suggests a plan that fits her season and what she logged', () => {
    expect(suggestPlan('postpartum', null).id).toBe('newmum');
    expect(suggestPlan('menopause', null).id).toBe('seasons');
    expect(suggestPlan('cycle', { symptoms: [], moods: ['anxious'] }).id).toBe('peace');
    expect(suggestPlan('cycle', { symptoms: [], moods: ['self_critical'] }).id).toBe('made');
    expect(suggestPlan('cycle', { symptoms: ['cramps'], moods: [] }).id).toBe('strength');
    expect(suggestPlan('cycle', null, ['endometriosis']).id).toBe('strength');
    expect(suggestPlan('cycle', null).id).toBe('rest');
  });
});
