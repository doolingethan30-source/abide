/**
 * A different short workout each day, shaped by where she is in her cycle:
 * gentler when she is bleeding or before her period, stronger when energy
 * is usually higher. Pure and deterministic, so the same day always gives
 * the same plan and tomorrow gives a new one.
 */
import { Move, MOVES } from '@/content/exercises';
import type { Phase } from './cycle';

export interface Workout {
  title: string;
  blurb: string;
  moves: Move[];
}

const TITLES: Record<Phase | 'any', { title: string; blurb: string }> = {
  menstrual: { title: 'Soft and slow', blurb: 'Gentle movement for a tender few days. Stop whenever you like.' },
  follicular: { title: 'Rising strength', blurb: 'Energy is usually climbing, so it is a good time to build.' },
  ovulation: { title: 'Full of life', blurb: 'Many women feel their strongest now. Go for it if you feel it.' },
  luteal: { title: 'Steady and kind', blurb: 'Moderate and steady, with plenty of stretching to finish.' },
  any: { title: 'Today’s movement', blurb: 'A balanced mix to get you moving.' },
};

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** A small seeded random number generator (mulberry32). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const ORDER = { cardio: 0, strength: 1, mobility: 2 } as const;

/** Five moves for a day: a warm-up, strength, and a stretch to finish. */
export function workoutFor(date: string, phase: Phase | null, count = 5): Workout {
  const cap = phase === 'menstrual' ? 1 : phase === 'luteal' ? 2 : 3;
  const fits = MOVES.filter((m) => m.effort <= cap && (!phase || m.phases.includes(phase)));
  const pool = fits.length >= count ? fits : MOVES.filter((m) => m.effort <= Math.max(cap, 2));
  const rand = rng(hash(`${date}|${phase ?? 'any'}`));
  const mix = shuffled(pool, rand);

  const chosen: Move[] = [];
  const take = (pred: (m: Move) => boolean) => {
    const m = mix.find((x) => pred(x) && !chosen.includes(x) && !chosen.some((c) => c.family === x.family)) ?? mix.find((x) => pred(x) && !chosen.includes(x));
    if (m) chosen.push(m);
  };
  take((m) => m.kind === 'cardio');
  take((m) => m.kind === 'mobility');
  while (chosen.length < count) {
    const before = chosen.length;
    take((m) => m.kind === 'strength');
    if (chosen.length === before) take(() => true);
    if (chosen.length === before) break;
  }
  chosen.sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
  const t = TITLES[phase ?? 'any'];
  return { title: t.title, blurb: t.blurb, moves: chosen };
}
