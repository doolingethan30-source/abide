import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { formatLong } from '@/domain/dates';
import { hasAccess } from '@/domain/features';
import type { LifeStage } from '@/domain/lifeStage';
import { isPlanFinished, nextDayIndex, READING_PLANS, ReadingPlan, suggestPlan } from '@/domain/readingPlans';
import { usePlanProgress } from '@/data/plans';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { hasBeenAsked, markAsked } from '@/lib/reminders';
import { space } from '@/theme/tokens';
import { Button } from './Button';
import { Icon } from './Icon';
import { PageTitle } from './Misc';
import { Surface } from './Surface';
import { Text } from './Text';
import { TrialNotice } from './TrialNotice';

/** "Good morning" before noon, "Good afternoon" until 5, then "Good evening". */
export function greetingFor(hour: number): string {
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

export function Greeting({ today, name }: { today: string; name?: string | null }) {
  return (
    <>
      <PageTitle eyebrow={formatLong(today)} title={`${greetingFor(new Date().getHours())}${name ? ', ' : ''}`} accent={name ?? undefined} motif="sprig" />
      <TrialNotice />
    </>
  );
}

export function ReminderInvite() {
  const qc = useQueryClient();
  const asked = useQuery({ queryKey: ['reminderAsked'], queryFn: hasBeenAsked, staleTime: Infinity });
  if (asked.data !== false) return null;
  const dismiss = async () => {
    await markAsked();
    qc.setQueryData(['reminderAsked'], true);
  };
  return (
    <Surface size="lg">
      <View style={styles.row}>
        <Icon name="bell" color="sageInk" />
        <Text variant="bodyMedium" style={styles.flex}>Want a gentle nudge now and then?</Text>
      </View>
      <Text color="textMuted">Abide can send kind (and occasionally funny) reminders at a time that suits you. You choose the days and the kinds.</Text>
      <Button label="Choose my reminders" icon="bell" variant="secondary" onPress={async () => { await dismiss(); router.push('/settings/notifications'); }} />
      <Button label="No thanks" variant="quiet" onPress={dismiss} />
    </Surface>
  );
}

/** Entry point to the "Steady my heart" practice. */
export function SteadyCard({ line }: { line?: string }) {
  return (
    <Surface tone="lavender" onPress={() => router.push('/steady')} accessibilityHint="Opens a one-minute practice to bring your feelings to God">
      <View style={styles.row}>
        <Icon name="wind" color="lavenderInk" />
        <View style={styles.flex}>
          <Text variant="bodyMedium">Steady my heart</Text>
          <Text variant="small" color="textMuted">{line ?? 'Feelings running high? Take one minute to breathe a prayer and bring them to God.'}</Text>
        </View>
        <Icon name="chevron-right" color="textFaint" />
      </View>
    </Surface>
  );
}

export function CareCheckCard() {
  return (
    <Surface tone="lavender" onPress={() => router.push('/encouragement?care=1')} accessibilityHint="Opens support options">
      <Text variant="bodyMedium">You’ve had a few heavy days.</Text>
      <Text variant="small" color="textMuted">You don’t have to carry this alone. Tap for some gentle next steps.</Text>
    </Surface>
  );
}

const styles = StyleSheet.create({
  greeting: { gap: 2, marginTop: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
});

/** Continue the plan she's reading, or suggest one that fits her season. */
export function PlanCard({ stage, recent, conditions }: {
  stage: LifeStage;
  recent: { symptoms: readonly string[]; moods: readonly string[] } | null;
  conditions?: readonly string[];
}) {
  const progress = usePlanProgress();
  const { premium } = useSubscription();
  if (progress.isLoading) return null;
  const done = progress.data ?? {};
  const inProgress = READING_PLANS.find((p) => (done[p.id]?.length ?? 0) > 0 && !isPlanFinished(p, done[p.id]));
  const suggestion = suggestPlan(stage, recent, conditions);
  const usable = (p: ReadingPlan) => hasAccess('reading_plans', premium);
  const plan = inProgress ?? (usable(suggestion) ? suggestion : READING_PLANS[0]);
  const completed = done[plan.id] ?? [];
  const day = plan.days[nextDayIndex(plan, completed)];
  return (
    <Surface tone="sage" size="lg" onPress={() => router.push({ pathname: '/plans/[id]', params: { id: plan.id } })} accessibilityHint="Opens the reading plan">
      <View style={styles.row}>
        <Icon name="book-open" color="sageInk" />
        <Text variant="small" color="sageInk" style={styles.flex}>
          {inProgress ? `Your reading plan · day ${nextDayIndex(plan, completed) + 1} of ${plan.days.length}` : 'A reading plan for you'}
        </Text>
      </View>
      <Text variant="heading">{inProgress ? day.title : plan.title}</Text>
      <Text color="textMuted">{inProgress ? plan.title : plan.summary}</Text>
    </Surface>
  );
}
