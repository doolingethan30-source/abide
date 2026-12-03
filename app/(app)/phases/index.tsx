import { router } from 'expo-router';
import { ScreenHeader } from '@/components/Misc';
import { Icon } from '@/components/Icon';
import { SeasonArt } from '@/components/SeasonArt';
import { Surface } from '@/components/Surface';
import { StyleSheet, View } from 'react-native';
import { radius, space } from '@/theme/tokens';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { PHASE_GUIDES, PHASE_ORDER } from '@/content/phaseGuide';
import { useCycle } from '@/hooks/useCycle';

/** The four phases of the cycle, explained. */
export default function Phases() {
  const cycle = useCycle();
  const now = cycle.summary.current?.phase;
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Learn" title="Your cycle, explained" subtitle="Four seasons in every cycle. Your daily guide goes day by day; these explain the bigger picture." />
      {PHASE_ORDER.map((p) => (
        <Surface key={p} size="lg" onPress={() => router.push({ pathname: '/phases/[id]', params: { id: p } })} accessibilityLabel={`${PHASE_GUIDES[p].name}${p === now ? ', you’re here' : ''}`} style={styles.card}>
          <SeasonArt season={p} height={120} rounded={radius.md} />
          <View style={styles.row}>
            <View style={styles.flex}>
              {p === now && <Text variant="eyebrow" color="sageInk">You’re here</Text>}
              <Text variant="heading">{PHASE_GUIDES[p].name}</Text>
            </View>
            <Icon name="chevron-right" color="textFaint" />
          </View>
        </Surface>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: space.sm, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.xs, paddingBottom: space.xxs },
  flex: { flex: 1 },
});
