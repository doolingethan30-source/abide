import { CONDITION_LEARN } from '../src/content/conditionLearn';
import { PHASE_LEARN } from '../src/content/phaseLearn';
import { CONDITION_GUIDES } from '../src/domain/conditions';

const PHASES = ['menstrual', 'follicular', 'ovulation', 'luteal'] as const;

describe('quick-read guides', () => {
  it('gives every phase a 30-second version, tiles, a fact and a 3-question quiz', () => {
    for (const p of PHASES) {
      const l = PHASE_LEARN[p];
      expect(l.quick).toHaveLength(3);
      expect(l.facts.length).toBeGreaterThanOrEqual(2);
      expect(l.didYouKnow.fact.length).toBeGreaterThan(10);
      expect(l.quiz).toHaveLength(3);
    }
  });
  it('mixes myths and facts, and explains every answer', () => {
    const all = [...PHASES.flatMap((p) => PHASE_LEARN[p].quiz), ...Object.values(CONDITION_LEARN).flatMap((c) => c.quiz)];
    expect(all.some((q) => q.fact)).toBe(true);
    expect(all.some((q) => !q.fact)).toBe(true);
    for (const q of all) expect(q.why.length).toBeGreaterThan(20);
  });
  it('covers every condition guide', () => {
    for (const id of Object.keys(CONDITION_GUIDES)) {
      expect(CONDITION_LEARN[id as keyof typeof CONDITION_LEARN].quiz.length).toBe(3);
    }
  });
});
