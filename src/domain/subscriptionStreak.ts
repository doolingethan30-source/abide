/**
 * Subscription state from verified store events (delivered by RevenueCat
 * webhooks and processed on the server): whether Premium is active, when it
 * renews, and how many paid periods the current run has lasted.
 *
 * Rules:
 *  1. A new subscription starts a run at paid period 1.
 *  2. Each successful renewal adds one paid month.
 *  3. Turning off auto-renew ("cancelling") marks the run to be reset. If she
 *     turns auto-renew back on before the paid period ends, nothing was ever
 *     interrupted, so the run continues. Once the subscription actually
 *     expires, the run resets to 0, and any later purchase starts a new run.
 *  4. A failed payment does not reset the run while the store is still
 *     retrying (grace / billing retry). If it ends in expiry, it resets.
 *  5. Events can arrive late or twice. They are de-duplicated by id and
 *     applied in timestamp order, so the outcome doesn't depend on delivery.
 *
 * No imports: shared verbatim with supabase/functions/_shared.
 */

export type StoreEventType =
  | 'INITIAL_PURCHASE'
  | 'RENEWAL'
  | 'CANCELLATION'
  | 'UNCANCELLATION'
  | 'BILLING_ISSUE'
  | 'EXPIRATION'
  | 'PRODUCT_CHANGE'
  | 'SUBSCRIPTION_PAUSED'
  | 'TRANSFER'
  | 'TEST'
  | string;

export interface StoreEvent {
  id: string;
  type: StoreEventType;
  /** milliseconds since epoch, from the store/RevenueCat */
  at: number;
  expiresAt?: number | null;
  productId?: string | null;
  /** amount actually charged for this period, if the event carries it */
  priceCharged?: number | null;
  currency?: string | null;
}

export interface StreakState {
  active: boolean;
  willRenew: boolean;
  /** consecutive paid months in the current run */
  paidMonths: number;
  runStartedAt: number | null;
  expiresAt: number | null;
  billingIssue: boolean;
  resetPending: boolean;
  productId: string | null;
  lastChargedPrice: number | null;
  lastChargedCurrency: string | null;
  lastEventAt: number | null;
}

export const EMPTY_STREAK: StreakState = {
  active: false,
  willRenew: false,
  paidMonths: 0,
  runStartedAt: null,
  expiresAt: null,
  billingIssue: false,
  resetPending: false,
  productId: null,
  lastChargedPrice: null,
  lastChargedCurrency: null,
  lastEventAt: null,
};

function startRun(state: StreakState, e: StoreEvent): StreakState {
  return {
    ...state,
    active: true,
    willRenew: true,
    paidMonths: 1,
    runStartedAt: e.at,
    expiresAt: e.expiresAt ?? state.expiresAt,
    billingIssue: false,
    resetPending: false,
    productId: e.productId ?? state.productId,
    lastChargedPrice: e.priceCharged ?? null,
    lastChargedCurrency: e.currency ?? null,
  };
}

export function applyEvent(state: StreakState, e: StoreEvent): StreakState {
  const next: StreakState = { ...state, lastEventAt: Math.max(state.lastEventAt ?? 0, e.at) };

  switch (e.type) {
    case 'INITIAL_PURCHASE':
      return { ...startRun(next, e), lastEventAt: next.lastEventAt };

    case 'RENEWAL': {
      // RevenueCat also uses RENEWAL when a lapsed subscriber comes back.
      if (!state.active || state.paidMonths === 0) {
        return { ...startRun(next, e), lastEventAt: next.lastEventAt };
      }
      return {
        ...next,
        active: true,
        willRenew: true,
        paidMonths: state.paidMonths + 1,
        expiresAt: e.expiresAt ?? state.expiresAt,
        billingIssue: false,
        resetPending: false,
        productId: e.productId ?? state.productId,
        lastChargedPrice: e.priceCharged ?? state.lastChargedPrice,
        lastChargedCurrency: e.currency ?? state.lastChargedCurrency,
      };
    }

    case 'CANCELLATION':
      if (!state.active) return next;
      return { ...next, willRenew: false, resetPending: true };

    case 'UNCANCELLATION':
      if (!state.active) return next;
      return { ...next, willRenew: true, resetPending: false };

    case 'BILLING_ISSUE':
      return { ...next, billingIssue: true };

    case 'SUBSCRIPTION_PAUSED':
    case 'EXPIRATION':
      return {
        ...next,
        active: false,
        willRenew: false,
        paidMonths: 0,
        runStartedAt: null,
        expiresAt: e.expiresAt ?? state.expiresAt,
        billingIssue: false,
        resetPending: false,
      };

    case 'PRODUCT_CHANGE':
      // A plan change: same run, new plan from the next renewal.
      return { ...next, productId: e.productId ?? state.productId };

    default:
      return next;
  }
}

/** Fold events into a state, de-duplicating by id and ordering by time. */
export function replayEvents(events: StoreEvent[], initial: StreakState = EMPTY_STREAK): StreakState {
  const seen = new Set<string>();
  const ordered = events
    .filter((e) => {
      if (seen.has(e.id)) return false;
      seen.add(e.id);
      return true;
    })
    .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  return ordered.reduce(applyEvent, initial);
}

/**
 * If the store says the subscription is no longer active (e.g. we missed the
 * EXPIRATION webhook), treat that as an expiry so the run resets.
 */
export function reconcileWithStore(
  state: StreakState,
  store: { active: boolean; expiresAt: number | null; willRenew: boolean },
  now: number,
): StreakState {
  if (!store.active && state.active && (store.expiresAt === null || store.expiresAt <= now)) {
    return applyEvent(state, { id: `reconcile-${now}`, type: 'EXPIRATION', at: now, expiresAt: store.expiresAt });
  }
  if (store.active) {
    return { ...state, active: true, expiresAt: store.expiresAt ?? state.expiresAt, willRenew: store.willRenew };
  }
  return state;
}
