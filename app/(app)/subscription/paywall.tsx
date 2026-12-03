import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { hasPremium, isUserCancelled, PlanOption, purchasePlan, restorePurchases } from '@/billing/revenuecat';
import { Button } from '@/components/Button';
import { Icon, IconName } from '@/components/Icon';
import { Note, ScreenHeader } from '@/components/Misc';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { ALWAYS_FREE_LINE, FREE_FEATURES_SUMMARY, PREMIUM_BENEFITS } from '@/domain/features';
import { DEFAULT_PLAN, launchPriceNote, PlanId, TRIAL_DAYS, trialTerms } from '@/domain/plans';
import { priceChangeNote, renewalTerms } from '@/domain/subscriptionCopy';
import { usePlanOptions } from '@/hooks/usePlanOptions';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

/**
 * "Choose how you walk with Abide." Free or Premium, with all three plans
 * visible at once (yearly selected). Also used to switch plans: the store
 * handles the change.
 */
export default function Paywall() {
  const styles = useThemed(makeStyles);
  const { premium, entitlement, billingReady, refresh } = useSubscription();
  const { options, fromStore, loading, error, online } = usePlanOptions();
  const currentPlan = entitlement?.plan?.id ?? null;
  const [selected, setSelected] = useState<PlanId>(currentPlan === 'yearly' ? 'sixMonth' : DEFAULT_PLAN);
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);
  const option = options.find((o) => o.plan.id === selected) ?? options[options.length - 1];
  const switching = premium;
  const trial = !switching && option.trial;
  const canBuy = billingReady && online && fromStore && !!option.pkg && option.plan.id !== currentPlan;

  const buy = async () => {
    setBusy('buy');
    try {
      const info = await purchasePlan(option, entitlement?.productId ?? null);
      await refresh();
      if (hasPremium(info)) {
        Alert.alert(
          switching ? 'Plan changed' : 'Welcome to Abide Premium',
          switching ? 'Your new plan starts when the store applies the change.' : trial ? `Your ${TRIAL_DAYS}-day free trial has started. We’ll remind you before it ends.` : 'Thank you for supporting Abide.',
        );
        router.back();
      }
    } catch (e) {
      if (!isUserCancelled(e)) Alert.alert('That didn’t go through', 'You haven’t been charged. Please try again, or check your store payment details.');
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    setBusy('restore');
    try {
      const info = await restorePurchases();
      await refresh();
      Alert.alert(hasPremium(info) ? 'Purchases restored' : 'Nothing to restore', hasPremium(info) ? 'Premium is active again.' : 'We couldn’t find an active Abide subscription for this store account.');
    } catch {
      Alert.alert('Couldn’t restore', 'Check your connection and try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title="" />
      <View style={styles.head}>
        <Text variant="display" accessibilityRole="header">{switching ? 'Change your plan.' : 'Choose how you walk with Abide.'}</Text>
        <Text variant="title" color="textMuted">{switching ? 'The store switches you over.' : 'Free, or Premium.'}</Text>
      </View>

      {!switching && (
        <Surface tone="sage" size="lg">
          <View style={styles.row}>
            <Icon name="check-circle" color="sageInk" />
            <Text variant="heading">Always free</Text>
          </View>
          <Text>{ALWAYS_FREE_LINE}</Text>
          {FREE_FEATURES_SUMMARY.map((f) => (
            <View key={f} style={styles.item}>
              <Icon name="check" size={16} color="sageInk" />
              <Text variant="small" style={styles.flex}>{f}</Text>
            </View>
          ))}
        </Surface>
      )}

      {!switching && (
        <Surface tone="lavender" size="lg">
          <View style={styles.row}>
            <Icon name="star" color="lavenderInk" />
            <Text variant="heading">Premium</Text>
          </View>
          <Text>Everything free, plus a deeper, more personal walk with God through every season.</Text>
          {PREMIUM_BENEFITS.map((b) => (
            <View key={b.title} style={styles.item}>
              <Icon name={b.icon as IconName} size={18} color="lavenderInk" />
              <View style={styles.flex}>
                <Text variant="bodyMedium">{b.title}</Text>
                <Text variant="small" color="textMuted">{b.body}</Text>
              </View>
            </View>
          ))}
        </Surface>
      )}

      <View style={styles.plans} accessibilityRole="radiogroup" accessibilityLabel="Premium plans">
        {options.map((o) => (
          <PlanCard key={o.plan.id} option={o} selected={o.plan.id === selected} current={o.plan.id === currentPlan} onSelect={() => setSelected(o.plan.id)} />
        ))}
      </View>

      {!!launchPriceNote(new Date().toISOString().slice(0, 10)) && <Note icon="tag">{launchPriceNote(new Date().toISOString().slice(0, 10))}</Note>}

      <Text center>{switching ? `${option.priceString} ${option.plan.per}, renewing ${option.plan.renews}.` : trialTerms(option.plan, option.priceString, trial)}</Text>

      {!billingReady ? (
        <Note icon="smartphone">Premium is available in the Abide app from Google Play or the App Store.</Note>
      ) : !online ? (
        <Note icon="wifi-off">Connect to the internet to choose a plan.</Note>
      ) : error && !loading ? (
        <Note icon="alert-circle">We couldn’t reach the store just now, so these are our usual prices. Please try again in a moment.</Note>
      ) : null}

      <Button
        label={switching ? (option.plan.id === currentPlan ? 'This is your plan' : `Switch to ${option.plan.name.toLowerCase()}`) : trial ? `Try Premium free for ${TRIAL_DAYS} days` : `Subscribe for ${option.priceString} ${option.plan.per}`}
        onPress={buy}
        loading={busy === 'buy' || loading}
        disabled={!canBuy || !!busy}
      />
      <Text variant="caption" color="textMuted" center>{renewalTerms(Platform.OS, option.plan, option.priceString, trial)}</Text>
      <Text variant="caption" color="textMuted" center>{priceChangeNote(Platform.OS).body}</Text>

      {billingReady && <Button label="Restore purchases" variant="quiet" onPress={restore} loading={busy === 'restore'} disabled={!!busy} />}
      <View style={styles.links}>
        <Button label="Terms" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terms' } })} />
        <Button label="Privacy" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })} />
      </View>
    </Screen>
  );
}

function PlanCard({ option, selected, current, onSelect }: { option: PlanOption; selected: boolean; current: boolean; onSelect: () => void }) {
  const styles = useThemed(makeStyles);
  const { plan, priceString, perMonthString } = option;
  return (
    <PressableScale
      scaleTo={0.98}
      haptic="select"
      onPress={onSelect}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${priceString} ${plan.per}${perMonthString ? `, ${perMonthString}` : ''}${plan.badge ? `, ${plan.badge}` : ''}${current ? ', your current plan' : ''}`}
      style={[styles.plan, selected && styles.planOn]}
    >
      <Icon name={selected ? 'check-circle' : 'circle'} size={20} color={selected ? 'control' : 'textFaint'} />
      <View style={styles.flex}>
        <Text variant="bodyMedium">{priceString} {plan.per}</Text>
        {(perMonthString || current) && (
          <Text variant="small" color="textMuted">{[perMonthString, current ? 'Your current plan' : null].filter(Boolean).join(' · ')}</Text>
        )}
      </View>
      {plan.badge && (
        <View style={styles.badge}>
          <Text variant="caption" color="onPrimary">{plan.badge}</Text>
        </View>
      )}
    </PressableScale>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  head: { gap: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  item: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
  plans: { gap: space.sm },
  plan: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg,
    backgroundColor: colors.surfaceRaised, borderWidth: 1.5, borderColor: colors.line,
  },
  planOn: { borderColor: colors.control, backgroundColor: colors.surfaceRaised },
  badge: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 3 },
  links: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
});
