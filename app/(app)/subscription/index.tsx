import { router } from 'expo-router';
import { Platform } from 'react-native';
import { openManageSubscription, restorePurchases } from '@/billing/revenuecat';
import { Button } from '@/components/Button';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { formatLong, localISODate } from '@/domain/dates';
import { launchPriceKeptUntil, longDate, TRIAL_DAYS } from '@/domain/plans';
import { priceChangeNote, storeName } from '@/domain/subscriptionCopy';
import { priceLineFor, usePlanOptions } from '@/hooks/usePlanOptions';
import { useSubscription } from '@/providers/SubscriptionProvider';

/** Her plan, price and renewal date, with the store's own management. */
export default function ManageSubscription() {
  const { state, trial, entitlement, loading, refresh, billingReady, server } = useSubscription();
  const keptUntil = launchPriceKeptUntil(server.runStartedAt, localISODate());
  const { options } = usePlanOptions();
  const store = storeName(Platform.OS);

  if (loading) return <Loading />;

  const restore = billingReady ? (
    <Button
      label="Restore purchases"
      variant="quiet"
      onPress={async () => {
        await restorePurchases().catch(() => null);
        await refresh();
      }}
    />
  ) : null;

  if (state === 'free' || state === 'expired' || !entitlement) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Abide Premium" title="Subscription" />
        <Surface tone="sage" size="lg">
          <Text variant="heading">{state === 'expired' ? 'Your Premium has ended' : 'You’re on Abide Free'}</Text>
          <Text>
            {state === 'expired'
              ? 'You’re back on the free version. Tracking, your daily cycle guide and every safety message are still yours, and everything you logged is safe.'
              : 'Tracking, your daily cycle guide and every safety message are yours, free always.'}
          </Text>
        </Surface>
        <Button label={state === 'expired' ? 'See Premium plans' : `Try Premium free for ${TRIAL_DAYS} days`} onPress={() => router.push('/subscription/paywall')} />
        {restore}
      </Screen>
    );
  }

  const plan = entitlement.plan;
  const priceLine = priceLineFor(options, plan);
  const date = entitlement.expiresAt ? formatLong(localISODate(new Date(entitlement.expiresAt))) : null;

  return (
    <Screen edges={['top', 'bottom']} onRefresh={refresh}>
      <ScreenHeader eyebrow="Abide Premium" title="Subscription" />

      {entitlement.billingIssue && (
        <Surface tone="blush">
          <Text variant="bodyMedium">There’s a problem with your payment</Text>
          <Text variant="small">{store} couldn’t take your last payment. Update your payment details to keep Premium.</Text>
          <Button label="Update payment details" variant="secondary" onPress={() => openManageSubscription()} />
        </Surface>
      )}

      <Surface size="lg">
        <Text variant="small" color="textMuted">
          Abide Premium · {plan ? plan.name : 'Previous plan'}{trial.active ? ' · Free trial' : ''}
        </Text>
        <Text variant="title">{priceLine ?? 'Premium'}</Text>
        {trial.active ? (
          <Text>
            {trial.daysLeft <= 1 ? 'Your free trial ends today' : `${trial.daysLeft} days left of your free trial`}
            {date ? ` (until ${date})` : ''}.
            {trial.willConvert
              ? ` After that, ${store} charges ${priceLine ?? 'your plan’s price'} unless you cancel before then.`
              : ' You’ve cancelled, so you won’t be charged and Premium ends with the trial.'}
          </Text>
        ) : entitlement.willRenew ? (
          <Text>{date ? `Renews on ${date}` : 'Renews automatically'}{priceLine ? ` at ${priceLine}` : ''}.</Text>
        ) : (
          <Text>Cancelled. Premium stays on{date ? ` until ${date}` : ' until the end of your paid period'}, then Abide goes back to the free version.</Text>
        )}
        {!plan && (
          <Text variant="small" color="textMuted">You’re on an earlier Abide plan. You keep Premium until it ends; after that you can choose one of the new plans.</Text>
        )}
      </Surface>

      {plan && <Button label="Change plan" variant="secondary" onPress={() => router.push('/subscription/paywall')} />}
      <Button label="Manage subscription" variant="secondary" onPress={() => openManageSubscription()} />
      {restore}
      {keptUntil && <Note icon="tag">{`Your launch price is kept until ${longDate(keptUntil)}, as long as you stay subscribed.`}</Note>}
      <Button label="How pricing works" variant="quiet" onPress={() => router.push('/pricing')} />
      <Note>Cancel or change your payment method in your {store} subscription settings. No questions asked.</Note>
      <Surface tone="surfaceRaised">
        <Text variant="bodyMedium">{priceChangeNote(Platform.OS).title}</Text>
        <Text variant="small" color="textMuted">{priceChangeNote(Platform.OS).body}</Text>
      </Surface>
    </Screen>
  );
}
