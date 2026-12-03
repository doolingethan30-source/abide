import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { syncReminders } from '@/lib/reminders';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { usePersonal } from './usePersonal';
import { useCycle } from './useCycle';

/**
 * Keeps scheduled reminders current: on launch, whenever predictions change
 * (e.g. after logging a period), and when the app comes back to the
 * foreground.
 */
export function useReminderSync() {
  const { summary, isLoading, today, life } = useCycle();
  const { premium, loading: subLoading } = useSubscription();
  const { seed, cycle } = usePersonal();
  const name = cycle.profile?.displayName ?? null;
  // Re-plan when her predicted phases, season or plan change.
  const signature = `${today}|${summary.current?.nextPeriodStart ?? ''}|${summary.typicalCycleLength}|${summary.typicalPeriodLength}|${life.stage}|${life.dueDate}|${life.birthDate}|${premium}|${name}`;
  const personal = { seed, name };
  const latest = useRef({ summary, life, premium, personal });

  useEffect(() => {
    latest.current = { summary, life, premium, personal };
  });

  useEffect(() => {
    if (isLoading || subLoading) return;
    syncReminders(latest.current.summary, undefined, latest.current.life, false, latest.current.premium, { personal: latest.current.personal }).catch((e) => console.warn('Could not schedule reminders', e?.message));
  }, [signature, isLoading, subLoading]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncReminders(latest.current.summary, undefined, latest.current.life, false, latest.current.premium, { personal: latest.current.personal }).catch(() => undefined);
    });
    return () => sub.remove();
  }, []);
}
