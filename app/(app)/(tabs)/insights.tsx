import { router } from 'expo-router';
import { CONDITION_GUIDES, conditionInsight } from '@/domain/conditions';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Note, Row, RowGroup, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { diffDays, formatLong } from '@/domain/dates';
import { confidenceNote, MEDICAL_DISCLAIMER } from '@/domain/cycleCopy';
import { hasAccess } from '@/domain/features';
import { buildInsights, Insight, INSIGHTS_NOTE, MIN_CYCLES_FOR_PATTERNS } from '@/domain/insights';
import { useCycle } from '@/hooks/useCycle';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

export default function Insights() {
  const styles = useThemed(makeStyles);
  const cycle = useCycle();
  const { premium } = useSubscription();
  if (cycle.isLoading) return <Loading />;

  const { summary } = cycle;
  const recent = summary.periods.filter((p) => !p.estimated).slice(-6).reverse();
  const unlocked = hasAccess('insights', premium);
  const insights = unlocked ? buildInsights(cycle.logs, summary.periods, summary.typicalCycleLength) : [];

  return (
    <Screen onRefresh={cycle.refetch} refreshing={cycle.isRefetching}>
      <ScreenHeader eyebrow="Explore" title="Your patterns" subtitle="What your body and soul have been telling you." onBack={() => router.navigate('/explore')} />

      <View style={styles.stats}>
        <Stat label="Typical cycle" value={`${summary.typicalCycleLength} days`} />
        <Stat label="Typical period" value={`${summary.typicalPeriodLength} days`} />
      </View>
      <Note>{confidenceNote(summary.confidence, summary.irregular)}</Note>
      {summary.outsideTypicalRange && (
        <Note icon="alert-circle">
          Some recent cycles were shorter than 21 or longer than 35 days. That can happen for many reasons; if it continues, it’s worth mentioning to your doctor.
        </Note>
      )}

      <RowGroup>
        <Row icon="coffee" label="What to eat, and when" detail="Healthy ideas by cycle phase and by how you feel" onPress={() => router.push('/eat')} />
        <Row icon="activity" label="Today’s movement" detail="A new workout each day, shaped by your cycle" onPress={() => router.push('/move')} />
        <Row icon="compass" label="Tips for every season" detail="Food, movement, rest and soul ideas for each part of your cycle" onPress={() => router.push('/tips')} />
      </RowGroup>

      <SectionTitle>Recent periods</SectionTitle>
      {recent.length === 0 ? (
        <Text color="textMuted">Log your period days and they’ll appear here.</Text>
      ) : (
        recent.map((p) => {
          const real = summary.periods.filter((x) => !x.estimated);
          const next = real[real.findIndex((x) => x.start === p.start) + 1];
          return (
            <View key={p.start} style={styles.periodRow}>
              <Text style={styles.flex}>{formatLong(p.start)}</Text>
              <Text variant="small" color="textMuted">
                {p.length} day{p.length === 1 ? '' : 's'}
                {next ? `, then a ${diffDays(p.start, next.start)}-day cycle` : ''}
              </Text>
            </View>
          );
        })
      )}

      <SectionTitle>Body and soul patterns</SectionTitle>
      {!unlocked ? (
        <Surface tone="sage" size="lg">
          <Text>See gentle patterns from your own logs: pain by cycle day, how your soul feels across the month, your energy highs and top moods.</Text>
          <Button label="See Abide Premium" onPress={() => router.push('/subscription/paywall')} />
        </Surface>
      ) : insights.length === 0 ? (
        <Text color="textMuted">
          Patterns appear after about {MIN_CYCLES_FOR_PATTERNS} full cycles of logging. Keep going — every log helps.
        </Text>
      ) : (
        insights.map((i) => <InsightCard key={i.id} insight={i} />)
      )}

      {hasAccess('condition_summaries', premium) && (cycle.profile?.conditions ?? []).map((c) => {
        const ci = conditionInsight(c, cycle.logs, summary.periods.filter((p) => !p.estimated).map((p) => p.start), cycle.today);
        return (
          <Surface key={c} tone="sage" size="lg" onPress={() => router.push({ pathname: '/conditions/[id]', params: { id: c } })} accessibilityHint="Opens condition support">
            <Text variant="small" color="sageInk">{CONDITION_GUIDES[c].name} · last 3 months</Text>
            <Text variant="heading">{ci.title}</Text>
            {ci.lines.map((l) => <Text key={l}>{l}</Text>)}
          </Surface>
        );
      })}

      <Note>{`${INSIGHTS_NOTE} ${MEDICAL_DISCLAIMER}`}</Note>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const styles = useThemed(makeStyles);
  return (
    <Surface style={styles.flex}>
      <Text variant="small" color="textMuted">{label}</Text>
      <Text variant="title">{value}</Text>
    </Surface>
  );
}

function InsightCard({ insight }: { insight: Insight }) {
  const styles = useThemed(makeStyles);
  return (
    <Surface size="lg">
      <Text variant="heading">{insight.title}</Text>
      <Text>{insight.body}</Text>
      {insight.strip && (
        <View style={styles.strip} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {insight.strip.map((v, i) => (
            <View key={i} style={[styles.bar, { height: 4 + v * 36, opacity: 0.35 + v * 0.65 }]} />
          ))}
        </View>
      )}
      {insight.strip && <Text variant="caption" color="textFaint">Day 1 → day {insight.strip.length} of your cycle</Text>}
    </Surface>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  stats: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1 },
  periodRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.xs, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  strip: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 42 },
  bar: { flex: 1, backgroundColor: colors.progress, borderRadius: 2 },
});
