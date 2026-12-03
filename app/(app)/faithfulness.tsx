import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { EmptyState, ErrorState, friendlyError, Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { formatLong, formatMonthYear } from '@/domain/dates';
import { faithfulnessTimeline } from '@/domain/insights';
import { usePrayers } from '@/data/prayers';
import { space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { withPremium } from '@/components/withPremium';

function Faithfulness() {
  const styles = useThemed(makeStyles);
  const prayers = usePrayers();
  if (prayers.isLoading) return <Loading />;
  if (prayers.error) return <ErrorState message={friendlyError(prayers.error)} onRetry={prayers.refetch} />;
  const groups = faithfulnessTimeline(prayers.data ?? []);
  const byId = new Map((prayers.data ?? []).map((p) => [p.id, p]));

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Faith" title="God’s faithfulness" />
      {groups.length === 0 ? (
        <EmptyState icon="feather" title="Your story is still being written" body="When you mark a prayer as answered, it will appear here." />
      ) : (
        groups.map((g) => (
          <View key={g.month} style={styles.month}>
            <Text variant="heading" accessibilityRole="header">{formatMonthYear(`${g.month}-01`)}</Text>
            {g.items.map((item) => {
              const p = byId.get(item.id);
              return (
                <View key={item.id} style={styles.entry}>
                  <View style={styles.rail} />
                  <Surface style={styles.flex} onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: item.id } })}>
                    <Text variant="caption" color="sageInk">{formatLong(item.answeredOn!)}</Text>
                    <Text variant="bodyMedium">{item.title}</Text>
                    {p?.answerNote ? <Text color="textMuted">{p.answerNote}</Text> : null}
                  </Surface>
                </View>
              );
            })}
          </View>
        ))
      )}
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  month: { gap: space.sm },
  entry: { flexDirection: 'row', gap: space.sm },
  rail: { width: 3, borderRadius: 2, backgroundColor: colors.sageDeep },
  flex: { flex: 1 },
});

export default withPremium(Faithfulness, 'prayer_requests', { title: 'God’s faithfulness', body: 'See the prayers God has answered, and remember His faithfulness.' });
