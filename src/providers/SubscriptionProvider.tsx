import { useQuery } from '@tanstack/react-query';
import { AppState } from 'react-native';
import type { CustomerInfo } from 'react-native-purchases';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { billingAvailable, EntitlementInfo, entitlementInfo, getCustomerInfo, onCustomerInfoChange } from '@/billing/revenuecat';
import { NO_SUBSCRIPTION, ServerSubscription, useServerSubscription } from '@/data/subscription';
import { Feature, hasAccess } from '@/domain/features';
import { planForProduct } from '@/domain/plans';
import { NO_TRIAL, TrialState, trialFrom } from '@/domain/trial';
import { keys, queryClient } from '@/lib/queryClient';
import { useAuth } from './AuthProvider';

export type AccountState = 'free' | 'trial' | 'premium' | 'expired';

interface SubscriptionState {
  /** Premium unlocked: a verified "premium" entitlement, including during the store's free trial */
  premium: boolean;
  /** on a plan and past the trial (paying) */
  subscribed: boolean;
  /** the store's free trial, while it lasts */
  trial: TrialState;
  /** free, trial, premium, or expired (had Premium before, now free) */
  state: AccountState;
  /** her current entitlement as the store reports it */
  entitlement: EntitlementInfo | null;
  loading: boolean;
  billingReady: boolean;
  customerInfo: CustomerInfo | null;
  server: ServerSubscription;
  refresh: () => Promise<void>;
}

export const Ctx = createContext<SubscriptionState>({
  premium: false,
  subscribed: false,
  trial: NO_TRIAL,
  state: 'free',
  entitlement: null,
  loading: true,
  billingReady: false,
  customerInfo: null,
  server: NO_SUBSCRIPTION,
  refresh: async () => undefined,
});

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const infoKey = useMemo(() => ['customerInfo', userId] as const, [userId]);

  const info = useQuery({
    queryKey: infoKey,
    queryFn: getCustomerInfo,
    enabled: !!userId && billingAvailable(),
    staleTime: 60_000,
  });
  const server = useServerSubscription(!!userId);
  const [now, setNow] = useState(() => Date.now());

  // RevenueCat pushes updates after purchases, renewals, trials ending and restores.
  useEffect(() => {
    if (!userId) return;
    return onCustomerInfoChange((next) => {
      queryClient.setQueryData(infoKey, next);
      // The webhook updates the server shortly after; pick that up too.
      setTimeout(() => queryClient.invalidateQueries({ queryKey: keys.subscription }), 4000);
    });
  }, [userId, infoKey]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active') return;
      setNow(Date.now());
      queryClient.invalidateQueries({ queryKey: infoKey });
    });
    return () => sub.remove();
  }, [infoKey]);

  const refresh = useCallback(async () => {
    setNow(Date.now());
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: infoKey }),
      queryClient.invalidateQueries({ queryKey: keys.subscription }),
    ]);
  }, [infoKey]);

  const value = useMemo<SubscriptionState>(() => {
    // RevenueCat's SDK returns the entitlement it verified with Google/Apple
    // (cached on device for offline use). If billing isn't configured on this
    // build, fall back to the server-verified state from the webhook.
    const signedIn = !!userId;
    const fromStore = billingAvailable() ? entitlementInfo(info.data) : null;
    const fromServer: EntitlementInfo | null = !billingAvailable() && server.data?.active
      ? {
          active: true,
          inTrial: false,
          plan: planForProduct(server.data.productId),
          productId: server.data.productId,
          expiresAt: server.data.expiresAt,
          willRenew: server.data.willRenew,
          billingIssue: server.data.billingIssue,
        }
      : null;
    const entitlement = signedIn ? fromStore ?? fromServer : null;
    const premium = !!entitlement?.active;
    const trial = premium ? trialFrom(entitlement, now) : NO_TRIAL;
    const subscribed = premium && !trial.active;
    const hadBefore = !!server.data?.expiresAt || !!info.data?.latestExpirationDate;
    const state: AccountState = trial.active ? 'trial' : premium ? 'premium' : hadBefore ? 'expired' : 'free';
    return {
      premium,
      subscribed,
      trial,
      state,
      entitlement,
      loading: signedIn && ((billingAvailable() && info.isLoading) || server.isLoading),
      billingReady: billingAvailable(),
      customerInfo: info.data ?? null,
      server: server.data ?? NO_SUBSCRIPTION,
      refresh,
    };
  }, [userId, info.data, info.isLoading, server.data, server.isLoading, now, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSubscription = () => useContext(Ctx);

/** Can she use this feature right now? Every screen asks this one question. */
export function useAccess(): (feature: Feature) => boolean {
  const { premium } = useSubscription();
  return useCallback((feature: Feature) => hasAccess(feature, premium), [premium]);
}
