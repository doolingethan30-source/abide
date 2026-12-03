import { TIPS, TIP_CATEGORIES } from '../src/content/tips';
import { groupTips, PHASE_FILTERS, tipsFor } from '../src/domain/tips';
import { PASSAGES } from '../src/domain/scripture/references';

const PHASES = ['menstrual', 'follicular', 'ovulation', 'luteal'] as const;

describe('tips library', () => {
  it('has unique ids and complete entries', () => {
    expect(new Set(TIPS.map((t) => t.id)).size).toBe(TIPS.length);
    for (const t of TIPS) {
      expect(t.title.length).toBeGreaterThan(3);
      expect(t.short.length).toBeGreaterThan(10);
      expect(t.why.length).toBeGreaterThan(30);
      expect(t.withGod.length).toBeGreaterThan(30);
      expect(t.phases.length).toBeGreaterThan(0);
      if (t.passageId) expect(PASSAGES).toHaveProperty(t.passageId);
    }
  });

  it('gives every phase tips in every group', () => {
    for (const p of PHASES) for (const c of TIP_CATEGORIES) expect(tipsFor(p, c.id).length).toBeGreaterThanOrEqual(2);
  });

  it('filters by phase and group, and "all" shows everything', () => {
    expect(tipsFor('all', 'all')).toHaveLength(TIPS.length);
    expect(tipsFor('luteal', 'all').every((t) => t.phases.includes('luteal'))).toBe(true);
    expect(tipsFor('all', 'soul').every((t) => t.category === 'soul')).toBe(true);
    expect(PHASE_FILTERS.map((f) => f.id)).toEqual(['all', ...PHASES]);
  });

  it('groups tips without empty groups', () => {
    const g = groupTips(tipsFor('ovulation', 'all'));
    expect(g.every((x) => x.tips.length > 0)).toBe(true);
    expect(g.reduce((n, x) => n + x.tips.length, 0)).toBe(tipsFor('ovulation', 'all').length);
  });

  it('never gives medicine, doses or guarantees, and uses no emoji', () => {
    const all = JSON.stringify(TIPS);
    expect(/\d+\s?(mg|ml|tablets?|capsules?)\b/i.test(all)).toBe(false);
    expect(/\b(cure|guarantee|diagnos|prescri)/i.test(all)).toBe(false);
    expect(/\p{Extended_Pictographic}/u.test(all)).toBe(false);
  });
});

describe('tip details', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { TIP_DETAILS } = require('../src/content/tipDetails');
  it('gives every tip a time and at least three simple steps', () => {
    for (const t of TIPS) {
      const d = TIP_DETAILS[t.id];
      expect(d).toBeDefined();
      expect(d.time.length).toBeGreaterThan(2);
      expect(d.how.length).toBeGreaterThanOrEqual(3);
      expect(`${d.how.join(' ')}`).not.toMatch(/\bmg\b|\bcure\b|guarantee/i);
    }
  });
  it('shows animated exercises on the movement tips that need them', () => {
    for (const id of ['strength', 'gentle-walk', 'soft-stretch', 'dance-run', 'low-impact', 'after-meal-walk']) expect(TIP_DETAILS[id].moves.length).toBeGreaterThanOrEqual(5);
    expect(TIP_DETAILS['slow-breath'].breath).toBe(true);
  });
});

describe('tip moves', () => {
  it('only refer to exercises that exist', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { TIP_DETAILS } = require('../src/content/tipDetails');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { MOVE_BY_ID } = require('../src/content/exercises');
    for (const d of Object.values(TIP_DETAILS) as { moves?: string[] }[]) for (const id of d.moves ?? []) expect(MOVE_BY_ID[id]).toBeDefined();
  });
});
