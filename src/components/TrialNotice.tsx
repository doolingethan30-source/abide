import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { TRIAL_DAYS } from '@/domain/plans';
import { trialLine } from '@/domain/trial';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

const TRY_DISMISSED = 'abide.tryPremium.dismissed';

/**
 * Home-screen line about Premium:
 *  - during the store's free trial: the real days left;
 *  - for free users: a small "Try Premium free" link she can dismiss;
 *  - for paying subscribers: nothing.
 */
export function TrialNotice() {
  const { trial, state, loading, billingReady } = useSubscription();
  const qc = useQueryClient();
  const dismissed = useQuery({
    queryKey: [TRY_DISMISSED],
    queryFn: async () => (await AsyncStorage.getItem(TRY_DISMISSED).catch(() => null)) === '1',
    staleTime: Infinity,
    enabled: state === 'free',
  });

  if (loading) return null;

  if (trial.active) {
    return (
      <PressableScale
        onPress={() => router.push('/subscription')}
        accessibilityRole="button"
        accessibilityLabel={`${trialLine(trial)}. Opens your subscription.`}
        style={styles.pill}
      >
        <Icon name="gift" size={16} color="sageInk" />
        <Text variant="small" color="sageInk" style={styles.flex}>{trialLine(trial)}</Text>
        <Icon name="chevron-right" size={16} color="sageInk" />
      </PressableScale>
    );
  }

  if (state !== 'free' || !billingReady || dismissed.data !== false) return null;
  const dismiss = async () => {
    qc.setQueryData([TRY_DISMISSED], true);
    await AsyncStorage.setItem(TRY_DISMISSED, '1').catch(() => undefined);
  };
  return (
    <View style={styles.pill}>
      <PressableScale onPress={() => router.push('/subscription/paywall')} accessibilityRole="link" style={[styles.row, styles.flex]}>
        <Icon name="star" size={16} color="sageInk" />
        <Text variant="small" color="sageInk">Try Premium free for {TRIAL_DAYS} days</Text>
      </PressableScale>
      <PressableScale onPress={dismiss} accessibilityRole="button" accessibilityLabel="Hide this" hitSlop={10}>
        <Icon name="x" size={16} color="textMuted" />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingVertical: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  flex: { flex: 1 },
});
