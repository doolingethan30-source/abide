import { useMemo } from 'react';
import { buildDayMarkers, summarizeCycle } from '@/domain/cycle';
import { localISODate } from '@/domain/dates';
import { useLogs } from '@/data/logs';
import { useProfile } from '@/data/profile';
import { lifeStageFrom, showsCyclePredictions } from '@/domain/lifeStage';

/** Today's date, cycle summary and calendar markers, derived from her logs. */
export function useCycle() {
  const logs = useLogs();
  const profile = useProfile();
  const today = localISODate();

  const derived = useMemo(() => {
    const list = logs.data ?? [];
    const summary = summarizeCycle(
      list,
      {
        defaultCycleLength: profile.data?.defaultCycleLength ?? 28,
        defaultPeriodLength: profile.data?.defaultPeriodLength ?? 5,
        lastPeriodStartHint: profile.data?.lastPeriodStartHint ?? null,
      },
      today,
    );
    const life = lifeStageFrom(profile.data?.trackingMode, profile.data?.dueDate ?? null, profile.data?.babyBirthDate ?? null);
    // In pregnancy and after birth, period predictions don't apply.
    const shown = showsCyclePredictions(life) ? summary : { ...summary, current: null, predictedPeriods: [], fertileWindows: [] };
    return {
      summary: shown,
      life,
      markers: buildDayMarkers(shown, list),
      loggedDays: new Set(list.map((l) => l.date)),
      todayLog: list.find((l) => l.date === today) ?? null,
    };
  }, [logs.data, profile.data, today]);

  return {
    today,
    logs: logs.data ?? [],
    profile: profile.data ?? null,
    ...derived,
    isLoading: logs.isLoading || profile.isLoading,
    error: logs.error ?? profile.error,
    refetch: async () => {
      await Promise.all([logs.refetch(), profile.refetch()]);
    },
    isRefetching: logs.isRefetching || profile.isRefetching,
  };
}
