import { router, useLocalSearchParams } from 'expo-router';
import { useEdgeOnlyBackSwipe } from '@/hooks/useEdgeOnlyBackSwipe';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader } from '@/components/Misc';
import { PremiumLock } from '@/components/PremiumLock';
import { Screen } from '@/components/Screen';
import { friendlyError, Loading, EmptyState } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { usePlanProgress, useResetPlan, useSetDayDone } from '@/data/plans';
import { hasAccess } from '@/domain/features';
import { getPlan, isPlanFinished, nextDayIndex } from '@/domain/readingPlans';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { HIT, radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';

export default function PlanScreen() {
  useEdgeOnlyBackSwipe();
  const styles = useThemed(makeStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = getPlan(id ?? '');
  const progress = usePlanProgress();
  const { premium } = useSubscription();
  const setDone = useSetDayDone();
  const reset = useResetPlan();
  const [chosen, setChosen] = useState<number | null>(null);

  if (!plan) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Reading plan" title="Reading plan" />
        <EmptyState icon="book" title="This plan isn’t here" body="It may have been moved or renamed. Your other reading plans are waiting for you." action={{ label: 'See reading plans', onPress: () => router.replace('/plans') }} />
      </Screen>
    );
  }
  if (!hasAccess('reading_plans', premium)) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Reading plan" title={plan.title} />
        <PremiumLock title={plan.title} body={`${plan.summary} All reading plans except “Rest for your body” are part of Abide Premium.`} />
      </Screen>
    );
  }
  if (progress.isLoading) return <Loading />;

  const completed = progress.data?.[plan.id] ?? [];
  const index = chosen ?? nextDayIndex(plan, completed);
  const day = plan.days[index];
  const isDone = completed.includes(index);
  const finished = isPlanFinished(plan, completed);

  const toggle = () =>
    setDone.mutate(
      { planId: plan.id, day: index, done: !isDone },
      {
        onSuccess: () => {
          if (!isDone && index < plan.days.length - 1) setChosen(index + 1);
        },
        onError: (e) => Alert.alert('Not saved', friendlyError(e)),
      },
    );

  const startAgain = () =>
    Alert.alert('Start this plan again?', 'Your ticks for this plan will be cleared.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Start again', onPress: () => reset.mutate(plan.id, { onSuccess: () => setChosen(0) }) },
    ]);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Reading plan" title={plan.title} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.days}>
        {plan.days.map((d, n) => {
          const on = n === index;
          const ticked = completed.includes(n);
          return (
            <PressableScale
              key={d.title}
              onPress={() => setChosen(n)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`Day ${n + 1}, ${d.title}${ticked ? ', done' : ''}`}
              style={[styles.day, on && styles.dayOn, ticked && !on && styles.dayDone]}
            >
              {ticked ? <Icon name="check" size={16} color={on ? 'surface' : 'sageInk'} /> : <Text variant="smallMedium" color={on ? 'surface' : 'text'}>{n + 1}</Text>}
            </PressableScale>
          );
        })}
      </ScrollView>

      <Text variant="small" color="textMuted">Day {index + 1} of {plan.days.length}</Text>
      <Text variant="title" accessibilityRole="header">{day.title}</Text>
      <VerseCard passageId={day.passageId} title="Read" tone="sage" />
      <Text>{day.reflection}</Text>
      <Surface tone="lavender">
        <Text variant="smallMedium" color="lavenderInk">Reflect</Text>
        <Text>{day.question}</Text>
      </Surface>
      <Surface>
        <Text variant="smallMedium" color="textMuted">Pray</Text>
        <Text variant="verse">{day.prayer}</Text>
      </Surface>

      <Button
        label={isDone ? 'Done · tap to undo' : index === plan.days.length - 1 ? 'Finish the plan' : 'Mark today as done'}
        variant={isDone ? 'secondary' : 'primary'}
        onPress={toggle}
        loading={setDone.isPending}
      />
      {finished && (
        <Surface tone="sage">
          <Text variant="bodyMedium">You finished “{plan.title}”.</Text>
          <Text color="textMuted">Well done. You can read it again any time, or choose another plan.</Text>
          <Button label="See all plans" variant="secondary" onPress={() => router.replace('/plans')} />
        </Surface>
      )}
      {completed.length > 0 && <Button label="Start this plan again" variant="quiet" onPress={startAgain} />}
      <Note>Readings appear in your chosen Bible translation.</Note>
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  days: { gap: space.xs, paddingVertical: space.xs },
  day: {
    width: HIT, height: HIT, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line,
  },
  dayOn: { backgroundColor: colors.control, borderColor: colors.control },
  dayDone: { backgroundColor: colors.sage },
});
