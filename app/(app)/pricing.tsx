import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { localISODate } from '@/domain/dates';
import { FREE_FEATURES_SUMMARY, PREMIUM_BENEFITS } from '@/domain/features';
import {
  LAUNCH_DATE, LAUNCH_LOCK_MONTHS, LAUNCH_PRICE_DAYS, lastLaunchDay, launchPriceKeptUntil, launchPricingActive, longDate, PLANS, TRIAL_DAYS,
} from '@/domain/plans';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';

/** How pricing works: Free and Premium, launch and standard prices, the trial, cancelling, and her partner. */
export default function Pricing() {
  const { premium, server } = useSubscription();
  const today = localISODate();
  const launching = launchPricingActive(today);
  const last = lastLaunchDay();
  const keptUntil = premium ? launchPriceKeptUntil(server.runStartedAt, today) : null;
  const weeks = LAUNCH_PRICE_DAYS / 7;

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Abide Premium" title="How pricing works" subtitle="Simple, honest and the same for everyone." />

      {keptUntil && (
        <Surface tone="sage" size="lg">
          <View style={styles.row}>
            <Icon name="check-circle" size={18} color="sageInk" />
            <Text variant="bodyMedium">Your launch price is kept</Text>
          </View>
          <Text color="textMuted">{`You joined in the launch weeks, so you keep your launch price until ${longDate(keptUntil)}, as long as you stay subscribed.`}</Text>
        </Surface>
      )}

      <SectionTitle>Free, always</SectionTitle>
      <Surface size="lg" style={styles.list}>
        {FREE_FEATURES_SUMMARY.map((f) => (
          <View key={f} style={styles.item}>
            <Icon name="check" size={16} color="sageInk" />
            <Text variant="small" style={styles.flex}>{f}</Text>
          </View>
        ))}
      </Surface>

      <SectionTitle>Premium adds</SectionTitle>
      <Surface tone="lavender" size="lg" style={styles.list}>
        {PREMIUM_BENEFITS.map((b) => (
          <View key={b.title} style={styles.item}>
            <Icon name="plus" size={16} color="lavenderInk" />
            <Text variant="small" style={styles.flex}>{b.title}</Text>
          </View>
        ))}
      </Surface>

      <SectionTitle>Prices</SectionTitle>
      <Surface size="lg" style={styles.list}>
        <View style={styles.tableRow}>
          <Text variant="caption" color="textMuted" style={styles.planCol}>Plan</Text>
          <Text variant="caption" color="textMuted" style={styles.priceCol}>Launch</Text>
          <Text variant="caption" color="textMuted" style={styles.priceCol}>After launch</Text>
        </View>
        {PLANS.map((p) => (
          <View key={p.id} style={styles.tableRow}>
            <Text variant="bodyMedium" style={styles.planCol}>{p.name}</Text>
            <Text style={styles.priceCol} color={launching ? 'text' : 'textMuted'}>{`R${p.fallbackPriceZar}`}</Text>
            <Text style={styles.priceCol} color={launching ? 'textMuted' : 'text'}>{`R${p.standardPriceZar}`}</Text>
          </View>
        ))}
        <Text variant="small" color="textMuted">Prices are in rand and charged by Apple or Google, including VAT. The store shows the exact price before you confirm.</Text>
      </Surface>

      <SectionTitle>Launch prices</SectionTitle>
      <Surface tone="blush" size="lg" style={styles.list}>
        <Step n={1} text={last && LAUNCH_DATE ? `Launch prices are for the first ${weeks} weeks: ${longDate(LAUNCH_DATE)} to ${longDate(last)}.` : `Launch prices are for the first ${weeks} weeks after Abide launches.`} />
        <Step n={2} text={`Join in those ${weeks} weeks and you keep your launch price for ${LAUNCH_LOCK_MONTHS} months from the day you join, as long as you stay subscribed.`} />
        <Step n={3} text="After that, your plan moves to the regular price. Apple or Google will let you know before it changes." />
        <Step n={4} text={`Anyone who joins after the ${weeks} weeks, or cancels and comes back later, pays the regular price. Switching to a different plan after the ${weeks} weeks is charged at that plan’s current price.`} />
      </Surface>

      <SectionTitle>Trying and cancelling</SectionTitle>
      <Surface size="lg" style={styles.list}>
        <Step n={1} text={`Every plan starts with a ${TRIAL_DAYS}-day free trial if you haven’t had one before. Abide reminds you before it ends.`} />
        <Step n={2} text="Cancel any time in your App Store or Google Play subscription settings, at least 24 hours before your plan renews." />
        <Step n={3} text="Premium carries on until the end of what you’ve paid for, then Abide goes back to Free. Nothing you’ve logged is lost." />
      </Surface>

      <SectionTitle>Your partner</SectionTitle>
      <Surface tone="sage" size="lg">
        <Text>Your partner never pays. Your Premium covers their side of Abide. If your Premium ends, their view pauses until it’s active again.</Text>
      </Surface>

      <Note icon="lock">Safety and urgent-help information is free for everyone, always.</Note>
      {!premium && <Button label="See Abide Premium" onPress={() => router.push('/subscription/paywall')} />}
    </Screen>
  );
}

function Step({ n, text }: { n: number; text: string }) {
  return (
    <View style={styles.item}>
      <Text variant="smallMedium" style={styles.num}>{`${n}.`}</Text>
      <Text variant="small" style={styles.flex}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  list: { gap: space.sm },
  item: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
  num: { width: 18 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingBottom: space.xs },
  planCol: { flex: 1.4 },
  priceCol: { flex: 1, textAlign: 'right' },
});
