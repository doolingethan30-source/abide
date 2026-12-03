import { MOVES } from '../src/content/exercises';
import { workoutFor } from '../src/domain/workout';

const PHASES = ['menstrual', 'follicular', 'ovulation', 'luteal', null] as const;

describe('daily workout', () => {
  it('gives five different moves for any phase on any day', () => {
    for (const p of PHASES) {
      for (let d = 1; d <= 28; d++) {
        const w = workoutFor(`2026-11-${String(d).padStart(2, '0')}`, p);
        expect(w.moves).toHaveLength(5);
        expect(new Set(w.moves.map((m) => m.id)).size).toBe(5);
        expect(w.moves.some((m) => m.kind === 'mobility')).toBe(true);
      }
    }
  });
  it('is the same on one day and changes across days', () => {
    expect(workoutFor('2026-11-18', 'follicular')).toEqual(workoutFor('2026-11-18', 'follicular'));
    const ids = new Set(Array.from({ length: 14 }, (_, i) => workoutFor(`2026-11-${String(i + 1).padStart(2, '0')}`, 'ovulation').moves.map((m) => m.id).join()));
    expect(ids.size).toBeGreaterThan(8);
  });
  it('keeps period days gentle', () => {
    for (let d = 1; d <= 28; d++) {
      for (const m of workoutFor(`2026-11-${String(d).padStart(2, '0')}`, 'menstrual').moves) expect(m.effort).toBe(1);
    }
  });
});

describe('movement library', () => {
  it('has clear, safe wording and equipment advice for strength moves', () => {
    expect(MOVES.length).toBeGreaterThanOrEqual(15);
    expect(new Set(MOVES.map((m) => m.id)).size).toBe(MOVES.length);
    for (const m of MOVES) {
      expect(m.cue.length).toBeGreaterThan(20);
      expect(m.body.length).toBeGreaterThan(20);
      expect(`${m.body} ${m.weights ?? ''}`).not.toMatch(/\bcure\b|guarantee|\bmg\b|diagnos/i);
    }
    expect(MOVES.filter((m) => m.kind === 'strength' && m.weights).length).toBeGreaterThanOrEqual(8);
  });
});
