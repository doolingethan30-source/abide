import { useQuery } from '@tanstack/react-query';
import { keys } from '@/lib/queryClient';
import { requireUserId, supabase } from '@/lib/supabase';

/** Server-verified subscription state, written only by the RevenueCat webhook. */
export interface ServerSubscription {
  active: boolean;
  willRenew: boolean;
  paidMonths: number;
  expiresAt: string | null;
  billingIssue: boolean;
  resetPending: boolean;
  store: string | null;
  productId: string | null;
  lastChargedPrice: number | null;
  lastChargedCurrency: string | null;
  /** when her current, unbroken subscription began */
  runStartedAt: string | null;
}

export const NO_SUBSCRIPTION: ServerSubscription = {
  active: false,
  willRenew: false,
  paidMonths: 0,
  expiresAt: null,
  billingIssue: false,
  resetPending: false,
  store: null,
  productId: null,
  lastChargedPrice: null,
  lastChargedCurrency: null,
  runStartedAt: null,
};

export function useServerSubscription(enabled = true) {
  return useQuery({
    queryKey: keys.subscription,
    enabled,
    queryFn: async (): Promise<ServerSubscription> => {
      const userId = await requireUserId();
      const { data, error } = await supabase()
        .from('subscription_state')
        .select('active, will_renew, paid_months, expires_at, billing_issue, reset_pending, store, product_id, last_charged_price, last_charged_currency, run_started_at')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return NO_SUBSCRIPTION;
      return {
        active: data.active,
        willRenew: data.will_renew,
        paidMonths: data.paid_months,
        expiresAt: data.expires_at,
        billingIssue: data.billing_issue,
        resetPending: data.reset_pending,
        store: data.store,
        productId: data.product_id,
        lastChargedPrice: data.last_charged_price === null ? null : Number(data.last_charged_price),
        lastChargedCurrency: data.last_charged_currency,
        runStartedAt: data.run_started_at ?? null,
      };
    },
  });
}
