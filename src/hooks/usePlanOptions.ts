import { useQuery } from '@tanstack/react-query';
import { fallbackPlanOptions, getPlanOptions, PlanOption } from '@/billing/revenuecat';
import type { PlanConfig } from '@/domain/plans';
import { useIsOnline } from '@/lib/network';
import { useSubscription } from '@/providers/SubscriptionProvider';

/**
 * The three plans with live store prices. Until the store answers (or if it
 * can't be reached), the fallback prices from src/domain/plans.ts are shown,
 * marked `fromStore: false` so purchases wait for real store products.
 */
export function usePlanOptions() {
  const { billingReady } = useSubscription();
  const online = useIsOnline();
  const q = useQuery({
    queryKey: ['planOptions'],
    queryFn: getPlanOptions,
    enabled: billingReady && online,
    staleTime: 10 * 60_000,
    retry: 1,
  });
  const options: PlanOption[] = q.data ?? fallbackPlanOptions();
  return { options, fromStore: !!q.data && q.data.some((o) => o.pkg), loading: q.isLoading && billingReady && online, error: q.isError, online, refetch: q.refetch };
}

/** "R750 a year" for a plan, from the store when known. */
export function priceLineFor(options: PlanOption[], plan: PlanConfig | null): string | null {
  if (!plan) return null;
  const o = options.find((x) => x.plan.id === plan.id);
  return o ? `${o.priceString} ${plan.per}` : null;
}
