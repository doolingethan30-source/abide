import { router } from 'expo-router';
import { YourSpaceCard } from '@/components/YourSpace';
import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { CareCheckCard, Greeting, PlanCard, ReminderInvite, SteadyCard } from '@/components/TodayBits';
import { VerseCard } from '@/components/VerseCard';
import { DailyEncouragementCard } from '@/components/DailyEncouragementCard';
import { PremiumLock } from '@/components/PremiumLock';
import { SafetyCard } from '@/components/SafetyCard';
import { Button } from '@/components/Button';
import { recentLogged } from '@/domain/dailyEncouragement';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { shouldShowCareCheck } from '@/domain/encouragement';
import { stageNudge } from '@/domain/lifeStage';
import {
  daysToGoLabel, pregnancyProgress, PREGNANCY_DISCLAIMER, PREGNANCY_EMERGENCY, PREGNANCY_WARNING_SIGNS, weekGuide, weekLabel, weeklyPrayer, weeklyVerse,
} from '@/domain/pregnancy';
import { useCycle } from '@/hooks/useCycle';
import { space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

const TRIMESTER_LABEL = { 1: 'First trimester', 2: 'Second trimester', 3: 'Third trimester' } as const;

export function PregnancyToday() {
  const styles = useThemed(makeStyles);
  const cycle = useCycle();
  const due = cycle.life.dueDate!;
  const p = pregnancyProgress(due, cycle.today);
  const g = weekGuide(p.week);
  const nudge = stageNudge(cycle.life, cycle.today);
  const progress = Math.min(1, Math.max(0, p.daysPregnant / 280));
  const { premium } = useSubscription();
  const logged = recentLogged(cycle.logs, cycle.todayLog, cycle.today);

  if (!hasAccess('life_stages', premium)) {
    // Free: no week-by-week guide, but the warning signs, help lines and general information stay.
    return (
      <Screen onRefresh={cycle.refetch} refreshing={cycle.isRefetching}>
        <Greeting today={cycle.today} name={cycle.profile?.displayName} />
        {shouldShowCareCheck(cycle.logs, cycle.today) && <CareCheckCard />}
        <PremiumLock
          title="Walk through your pregnancy week by week"
          body="Your baby’s growth and size, what’s changing in your body, the feelings each trimester can bring, and a verse and prayer for every week."
        />
        <SafetyCard title="Call your clinic straight away if you have" items={PREGNANCY_WARNING_SIGNS} footer={PREGNANCY_EMERGENCY} />
        <Button label="General pregnancy information" variant="secondary" onPress={() => router.push('/pregnancy')} />
        <Note>{PREGNANCY_DISCLAIMER}</Note>
      </Screen>
    );
  }

  return (
    <Screen onRefresh={cycle.refetch} refreshing={cycle.isRefetching}>
      <Greeting today={cycle.today} name={cycle.profile?.displayName} />
      {shouldShowCareCheck(cycle.logs, cycle.today) && <CareCheckCard />}

      <Surface size="lg">
        <Text variant="small" color="textMuted">{TRIMESTER_LABEL[p.trimester]}</Text>
        <Text variant="display">{weekLabel(p)}</Text>
        <Text variant="bodyMedium">{daysToGoLabel(p)}</Text>
        <View style={styles.track} accessibilityLabel={`${Math.round(progress * 100)} percent of the way to your due date`}>
          <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        </View>
        <Text color="textMuted">Your baby is about the size of {g.size}.</Text>
      </Surface>

      {p.outOfRange && (
        <Note icon="alert-circle">These dates don’t look quite right. Please check your due date in Me → Life stage.</Note>
      )}
      {nudge && (
        <Surface tone="sage" onPress={() => router.push('/settings/life-stage')}>
          <Text>{nudge}</Text>
        </Surface>
      )}

      <Surface tone="sage" size="lg" onPress={() => router.push('/pregnancy')} accessibilityHint="Opens this week’s full guide">
        <Text variant="small" color="sageInk">Baby this week</Text>
        <Text>{g.baby}</Text>
        <Text variant="small" color="sageInk">Your body</Text>
        <Text>{g.body}</Text>
        <View style={styles.row}>
          <Icon name="book-open" size={16} color="sageInk" />
          <Text variant="smallMedium" color="sageInk">This week’s guide and warning signs</Text>
        </View>
      </Surface>

      <Surface tone="lavender" size="lg">
        <Text variant="small" color="lavenderInk">Your heart</Text>
        <Text>{g.heart}</Text>
      </Surface>

      <VerseCard passageId={weeklyVerse(p.week)} title="A verse for this week" />
      <Surface>
        <Text variant="smallMedium" color="textMuted">Pray</Text>
        <Text variant="verse">{weeklyPrayer(p.week)}</Text>
      </Surface>

      <DailyEncouragementCard date={cycle.today} logged={logged} />
      <PlanCard stage={cycle.life.stage} recent={logged} />
      <YourSpaceCard />
      <SteadyCard line="Pregnancy can bring big feelings. Take one minute to breathe a prayer." />
      <ReminderInvite />
      <Note>{PREGNANCY_DISCLAIMER}</Note>
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  track: { height: 8, borderRadius: 4, backgroundColor: colors.background, overflow: 'hidden', marginVertical: space.xs },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.progress },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
