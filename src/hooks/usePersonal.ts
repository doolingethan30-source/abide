import { useMemo } from 'react';
import { needsFor, personSeed } from '@/domain/personal';
import { useAuth } from '@/providers/AuthProvider';
import { useCycle } from './useCycle';

/** What she seems to need today, plus her personal number for daily picks. */
export function usePersonal() {
  const cycle = useCycle();
  const { session } = useAuth();
  const seed = personSeed(session?.user.id);
  const phase = cycle.summary.current?.phase ?? null;
  const needs = useMemo(
    () => needsFor({ logs: cycle.logs, today: cycle.today, phase, stage: cycle.life.stage }),
    [cycle.logs, cycle.today, phase, cycle.life.stage],
  );
  return { cycle, needs, seed, today: cycle.today };
}
