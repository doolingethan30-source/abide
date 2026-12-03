import { Tip, TIP_CATEGORIES, TipCategory, TIPS } from '@/content/tips';
import type { Phase } from './cycle';

export type PhaseFilter = Phase | 'all';
export type CategoryFilter = TipCategory | 'all';

export const PHASE_FILTERS: { id: PhaseFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'menstrual', label: 'Period' },
  { id: 'follicular', label: 'Follicular' },
  { id: 'ovulation', label: 'Ovulation' },
  { id: 'luteal', label: 'Luteal' },
];

/** Tips for a phase and group, kept in the order they were written. */
export function tipsFor(phase: PhaseFilter, category: CategoryFilter): Tip[] {
  return TIPS.filter((t) => (phase === 'all' || t.phases.includes(phase)) && (category === 'all' || t.category === category));
}

export function categoryLabel(id: TipCategory): string {
  return TIP_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

/** Tips grouped by category, skipping empty groups. */
export function groupTips(tips: Tip[]): { id: TipCategory; label: string; tips: Tip[] }[] {
  return TIP_CATEGORIES.map((c) => ({ id: c.id, label: c.label, tips: tips.filter((t) => t.category === c.id) })).filter((g) => g.tips.length > 0);
}
