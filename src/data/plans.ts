import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { requireUserId, supabase } from '@/lib/supabase';

export const planKeys = { progress: ['planProgress'] as const };

/** Days finished in each plan, keyed by plan id (zero-based day indexes). */
export type PlanProgressMap = Record<string, number[]>;

export function usePlanProgress(enabled = true) {
  return useQuery({
    queryKey: planKeys.progress,
    enabled,
    queryFn: async (): Promise<PlanProgressMap> => {
      const userId = await requireUserId();
      const { data, error } = await supabase()
        .from('reading_plan_progress')
        .select('plan_id, day_index')
        .eq('user_id', userId);
      if (error) throw error;
      const out: PlanProgressMap = {};
      for (const r of data ?? []) (out[r.plan_id] ??= []).push(r.day_index);
      for (const k of Object.keys(out)) out[k].sort((a, b) => a - b);
      return out;
    },
  });
}

/** Tick or un-tick a day. Updates the screen straight away. */
export function useSetDayDone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ planId, day, done }: { planId: string; day: number; done: boolean }) => {
      const userId = await requireUserId();
      const table = supabase().from('reading_plan_progress');
      const { error } = done
        ? await table.upsert({ user_id: userId, plan_id: planId, day_index: day }, { onConflict: 'user_id,plan_id,day_index', ignoreDuplicates: true })
        : await table.delete().eq('user_id', userId).eq('plan_id', planId).eq('day_index', day);
      if (error) throw error;
    },
    onMutate: async ({ planId, day, done }) => {
      await qc.cancelQueries({ queryKey: planKeys.progress });
      const before = qc.getQueryData<PlanProgressMap>(planKeys.progress);
      const next: PlanProgressMap = { ...(before ?? {}) };
      const days = new Set(next[planId] ?? []);
      if (done) days.add(day);
      else days.delete(day);
      next[planId] = [...days].sort((a, b) => a - b);
      qc.setQueryData(planKeys.progress, next);
      return { before };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(planKeys.progress, ctx.before);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: planKeys.progress }),
  });
}

/** Start a plan again from day one. */
export function useResetPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (planId: string) => {
      const userId = await requireUserId();
      const { error } = await supabase().from('reading_plan_progress').delete().eq('user_id', userId).eq('plan_id', planId);
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: planKeys.progress }),
  });
}
