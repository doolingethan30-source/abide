// RevenueCat → Abide webhook.
//
// RevenueCat validates every purchase with Apple / Google and then calls this
// function. We:
//   1. check the shared secret in the Authorization header,
//   2. store the event once (its id makes retries harmless),
//   3. replay all of that user's events to work out her consecutive paid
//      periods, and
//   4. confirm the current entitlement with RevenueCat's REST API, so a
//      missed or out-of-order webhook can't leave her stuck with or without
//      premium,
// then upsert `subscription_state`, which the app reads (read-only).
//
// Deploy:  supabase functions deploy revenuecat-webhook --no-verify-jwt
// Secrets: REVENUECAT_WEBHOOK_AUTH, REVENUECAT_SECRET_API_KEY,
//          (optional) ACCEPT_SANDBOX_EVENTS=true for test projects.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { isUuid, json, requireEnv, safeEqual } from '../_shared/http.ts';
import { ENTITLEMENT_ID } from '../_shared/plans.ts';
import { reconcileWithStore, replayEvents, StoreEvent, StreakState } from '../_shared/subscriptionStreak.ts';

interface RcEvent {
  id: string;
  type: string;
  app_user_id?: string;
  original_app_user_id?: string;
  aliases?: string[];
  transferred_from?: string[];
  transferred_to?: string[];
  event_timestamp_ms: number;
  expiration_at_ms?: number | null;
  product_id?: string | null;
  new_product_id?: string | null;
  store?: string;
  price_in_purchased_currency?: number | null;
  currency?: string | null;
  environment?: 'SANDBOX' | 'PRODUCTION';
}

const supabase = createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false },
});

/** Our app logs users into RevenueCat with their Supabase user id. */
function userIdsFor(e: RcEvent): string[] {
  const candidates = [
    e.app_user_id,
    e.original_app_user_id,
    ...(e.aliases ?? []),
    ...(e.transferred_from ?? []),
    ...(e.transferred_to ?? []),
  ];
  return [...new Set(candidates.filter(isUuid))];
}

async function fetchStoreStatus(userId: string): Promise<{ active: boolean; expiresAt: number | null; willRenew: boolean; store: string | null } | null> {
  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
    headers: { Authorization: `Bearer ${requireEnv('REVENUECAT_SECRET_API_KEY')}` },
  });
  if (!res.ok) {
    console.error('RevenueCat lookup failed', res.status);
    return null;
  }
  const body = await res.json();
  const entitlement = body?.subscriber?.entitlements?.[ENTITLEMENT_ID];
  if (!entitlement) return { active: false, expiresAt: null, willRenew: false, store: null };
  const expiresAt = entitlement.expires_date ? Date.parse(entitlement.expires_date) : null;
  const sub = body?.subscriber?.subscriptions?.[entitlement.product_identifier] ?? {};
  return {
    active: expiresAt === null || expiresAt > Date.now(),
    expiresAt,
    willRenew: !sub.unsubscribe_detected_at && !sub.billing_issues_detected_at,
    store: sub.store ?? null,
  };
}

async function recompute(userId: string): Promise<void> {
  const { data: rows, error } = await supabase
    .from('subscription_events')
    .select('id, type, event_at, expires_at, product_id, price, currency, store')
    .eq('user_id', userId)
    .order('event_at', { ascending: true });
  if (error) throw error;

  const events: StoreEvent[] = (rows ?? []).map((r) => ({
    id: r.id,
    type: r.type,
    at: Date.parse(r.event_at),
    expiresAt: r.expires_at ? Date.parse(r.expires_at) : null,
    productId: r.product_id,
    priceCharged: r.price === null ? null : Number(r.price),
    currency: r.currency,
  }));

  let state: StreakState = replayEvents(events);
  const store = await fetchStoreStatus(userId);
  if (store) state = reconcileWithStore(state, store, Date.now());

  const lastStore = [...(rows ?? [])].reverse().find((r) => r.store)?.store ?? store?.store ?? null;
  const iso = (ms: number | null) => (ms === null ? null : new Date(ms).toISOString());

  const { error: upsertError } = await supabase.from('subscription_state').upsert({
    user_id: userId,
    active: state.active,
    will_renew: state.willRenew,
    paid_months: state.paidMonths,
    run_started_at: iso(state.runStartedAt),
    expires_at: iso(state.expiresAt),
    billing_issue: state.billingIssue,
    reset_pending: state.resetPending,
    store: lastStore,
    product_id: state.productId,
    last_charged_price: state.lastChargedPrice,
    last_charged_currency: state.lastChargedCurrency,
    last_event_at: iso(state.lastEventAt),
    updated_at: new Date().toISOString(),
  });
  if (upsertError) throw upsertError;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);

  const expected = `Bearer ${requireEnv('REVENUECAT_WEBHOOK_AUTH')}`;
  if (!safeEqual(req.headers.get('Authorization') ?? '', expected)) {
    return json({ error: 'unauthorised' }, 401);
  }

  let event: RcEvent;
  try {
    event = (await req.json()).event;
    if (!event?.id || !event?.type || !event?.event_timestamp_ms) throw new Error('bad payload');
  } catch {
    return json({ error: 'invalid payload' }, 400);
  }

  if (event.type === 'TEST') return json({ ok: true, test: true });

  const userIds = userIdsFor(event);
  if (userIds.length === 0) {
    // Purchases made before sign-in use an anonymous RevenueCat id; they are
    // linked when the app calls Purchases.logIn() and arrive again as TRANSFER.
    return json({ ok: true, ignored: 'no Abide user id' });
  }

  const applies = event.environment !== 'SANDBOX' || Deno.env.get('ACCEPT_SANDBOX_EVENTS') === 'true';
  const primary = isUuid(event.app_user_id) ? event.app_user_id : userIds[0];

  const { error: insertError } = await supabase.from('subscription_events').upsert(
    {
      id: event.id,
      user_id: primary,
      type: applies ? event.type : `SANDBOX_IGNORED:${event.type}`,
      event_at: new Date(event.event_timestamp_ms).toISOString(),
      expires_at: event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
      product_id: event.type === 'PRODUCT_CHANGE' ? event.new_product_id ?? event.product_id : event.product_id,
      store: event.store ?? null,
      price: event.price_in_purchased_currency ?? null,
      currency: event.currency ?? null,
      environment: event.environment ?? null,
    },
    { onConflict: 'id', ignoreDuplicates: true },
  );
  if (insertError) {
    console.error('event insert failed', insertError);
    return json({ error: 'storage failed' }, 500); // RevenueCat retries
  }

  try {
    for (const id of userIds) await recompute(id);
  } catch (err) {
    console.error('recompute failed', err);
    return json({ error: 'recompute failed' }, 500);
  }
  return json({ ok: true });
});
