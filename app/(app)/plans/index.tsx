import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { usePlanProgress } from '@/data/plans';
import { hasAccess } from '@/domain/features';
import { isPlanFinished, READING_PLANS } from '@/domain/readingPlans';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { withPremium } from '@/components/withPremium';

function ReadingPlans() {
  const styles = useThemed(makeStyles);
  const progress = usePlanProgress();
  const { premium } = useSubscription();
  if (progress.isLoading) return <Loading />;
  const done = progress.data ?? {};

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Faith" title="Bible reading plans" />
      <Text color="textMuted">Short plans of five to seven days. Each day has a reading, a reflection, a question and a prayer.</Text>
      {READING_PLANS.map((p) => {
        const unlocked = hasAccess('reading_plans', premium);
        const completed = done[p.id] ?? [];
        const finished = isPlanFinished(p, completed);
        const started = completed.length > 0;
        return (
          <Surface
            key={p.id}
            size="lg"
            onPress={() => router.push(unlocked ? { pathname: '/plans/[id]', params: { id: p.id } } : '/subscription/paywall')}
            accessibilityLabel={`${p.title}. ${p.days.length} days. ${finished ? 'Finished' : started ? `${completed.length} days done` : ''}`}
            accessibilityHint={unlocked ? 'Opens the plan' : 'Premium plan, opens subscription details'}
          >
            <View style={styles.top}>
              <Text variant="small" color="sageInk" style={styles.flex}>{p.forWhom}</Text>
              {!unlocked && <Icon name="lock" size={16} color="textMuted" />}
            </View>
            <Text variant="heading">{p.title}</Text>
            <Text color="textMuted">{p.summary}</Text>
            <View style={styles.track} accessibilityElementsHidden>
              <View style={[styles.fill, { width: `${(completed.length / p.days.length) * 100}%` }]} />
            </View>
            <Text variant="caption" color="textMuted">
              {finished ? 'Finished · read again any time' : started ? `${completed.length} of ${p.days.length} days` : `${p.days.length} days`}
            </Text>
          </Surface>
        );
      })}
      <Note>Readings appear in the Bible translation you choose in Me → Bible translation.</Note>
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  flex: { flex: 1 },
  track: { height: 6, borderRadius: radius.pill, backgroundColor: colors.progressTrack, overflow: 'hidden', marginTop: space.xs },
  fill: { height: 6, backgroundColor: colors.progress },
});

export default withPremium(ReadingPlans, 'reading_plans', { title: 'Bible reading plans', body: 'Short Bible reading plans for every season: worry to peace, fearfully made, strength in hard days and more.' });
