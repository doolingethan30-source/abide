import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { dailyEncouragement, seedFrom } from '@/domain/dailyEncouragement';
import type { ISODate } from '@/domain/dates';
import { hasAccess } from '@/domain/features';
import { useAuth } from '@/providers/AuthProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';
import { Icon } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';
import { VerseCard } from './VerseCard';
import { PremiumLock } from './PremiumLock';

interface Props {
  date: ISODate;
  logged: { symptoms: readonly string[]; moods: readonly string[] } | null;
  /** show the journaling prompt (Premium) as well as the prayer */
  showPrompt?: boolean;
}

/**
 * Today's encouragement for what she logged. A new combination every day:
 * acknowledgement, a biblical truth, a verse and a practical tip,
 * plus a prayer and journaling prompt with Premium.
 */
export function DailyEncouragementCard({ date, logged, showPrompt = false }: Props) {
  const { session } = useAuth();
  const { premium } = useSubscription();
  const e = dailyEncouragement(logged, date, seedFrom(session?.user.id));
  const prayers = hasAccess('tailored_prayers', premium);
  if (!hasAccess('encouragement', premium)) {
    return <PremiumLock compact title="Encouragement for what you log" body="A word, a biblical truth and a prayer written for how you are today." />;
  }
  const prompts = hasAccess('journal_prompts', premium);

  return (
    <>
      <Surface tone="lavender" size="lg">
        <Text variant="small" color="lavenderInk">{e.title}</Text>
        {!!e.acknowledgement && <Text variant="bodyMedium">{e.acknowledgement}</Text>}
        <Text>{e.truth}</Text>
        <View style={styles.row}>
          <Icon name="check" size={16} color="sageInk" />
          <Text variant="small" style={styles.flex}>{e.tip}</Text>
        </View>
        {prayers ? (
          <View style={styles.block}>
            <Text variant="smallMedium" color="lavenderInk">Pray</Text>
            <Text variant="verse">{e.prayer}</Text>
            {showPrompt && prompts && (
              <>
                <Text variant="smallMedium" color="lavenderInk">Journal</Text>
                <Text>{e.prompt}</Text>
              </>
            )}
          </View>
        ) : (
          <Text
            variant="smallMedium"
            color="lavenderInk"
            onPress={() => router.push('/subscription/paywall')}
            accessibilityRole="link"
          >
            A prayer written for this, and a daily journaling prompt, come with Abide Premium
          </Text>
        )}
      </Surface>
      <VerseCard passageId={e.passageId} title="Scripture for today" />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start' },
  block: { gap: space.xs, marginTop: space.xs },
  flex: { flex: 1 },
});
