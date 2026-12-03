import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { TRIAL_DAYS } from '@/domain/plans';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';
import { Button } from './Button';
import { Icon, IconName } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';

const ITEMS: { icon: IconName; text: string }[] = [
  { icon: 'sun', text: 'Today’s Scripture with a reflection for your cycle day' },
  { icon: 'feather', text: 'Encouragement and a prayer for what you log' },
  { icon: 'book-open', text: 'Devotionals, reading plans and Your Space' },
  { icon: 'heart', text: 'Guidance for your relationship season' },
];

/** For free users on Today: one quiet card instead of a stack of locks. */
export function PremiumTeaser() {
  const { state } = useSubscription();
  return (
    <Surface tone="lavender" size="lg">
      <View style={styles.row}>
        <Icon name="lock" size={14} color="lavenderInk" />
        <Text variant="smallMedium" color="lavenderInk">Available on Premium</Text>
      </View>
      <Text variant="heading">More for today, with Premium</Text>
      {ITEMS.map((i) => (
        <View key={i.text} style={styles.row}>
          <Icon name={i.icon} size={16} color="lavenderInk" />
          <Text variant="small" style={styles.flex}>{i.text}</Text>
        </View>
      ))}
      <Button
        label={state === 'free' ? `Try Premium free for ${TRIAL_DAYS} days` : 'See Premium'}
        variant="secondary"
        onPress={() => router.push('/subscription/paywall')}
      />
    </Surface>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
});
