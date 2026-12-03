import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { CareCheckCard, Greeting } from '@/components/TodayBits';
import { DiscoverCubes } from '@/components/DiscoverCubes';
import { PartnerNudgeToday } from '@/components/PartnerNudgeToday';
import { MenopauseToday } from '@/screens/stages/MenopauseToday';
import { PostpartumToday } from '@/screens/stages/PostpartumToday';
import { PregnancyToday } from '@/screens/stages/PregnancyToday';
import { Calendar } from '@/components/Calendar';
import { Note } from '@/components/Misc';
import { TodayGlow } from '@/components/TodayGlow';
import { Screen } from '@/components/Screen';
import { ErrorState, friendlyError, Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseLine } from '@/components/VerseLine';
import { CycleHero } from '@/components/CycleHero';
import { todayStyleFor } from '@/domain/todayStyle';
import { useTheme } from '@/theme/ThemeProvider';
import { diffDays, ISODate } from '@/domain/dates';
import { confidenceNote, nextPeriodLine, PHASE_BODY_NOTE, PHASE_LABEL, PREDICTION_DISCLAIMER } from '@/domain/cycleCopy';
import { devotionalFor } from '@/domain/devotionals';
import { shouldShowCareCheck } from '@/domain/encouragement';
import { hasAccess } from '@/domain/features';
import { verseOfTheDay } from '@/domain/scripture/match';
import { useCycle } from '@/hooks/useCycle';
import { useCycleDay } from '@/hooks/useCycleDay';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';

export default function Today() {
  const cycle = useCycle();
  const daily = useCycleDay();
  const { premium } = useSubscription();
  const [month, setMonth] = useState<ISODate>(cycle.today);
  const { prefs, customAllowed } = useTheme();
  const heroStyle = todayStyleFor(prefs.todayStyle, customAllowed, cycle.today);

  if (cycle.isLoading) return <Loading label="Loading your calendar" />;
  if (cycle.error && !cycle.logs.length) {
    return (
      <Screen>
        <ErrorState message={friendlyError(cycle.error)} onRetry={cycle.refetch} />
      </Screen>
    );
  }

  if (cycle.life.stage === 'pregnancy') return <PregnancyToday />;
  if (cycle.life.stage === 'postpartum') return <PostpartumToday />;
  if (cycle.life.stage === 'menopause' && hasAccess('life_stages', premium)) return <MenopauseToday month={month} onChangeMonth={setMonth} />;

  const { summary, today, profile } = cycle;
  const current = summary.current;
  const name = profile?.displayName;
  const openDay = (day: ISODate) => router.push({ pathname: '/log/[date]', params: { date: day } });
  const ovulationDay = current ? diffDays(current.start, current.ovulation) + 1 : 14;

  return (
    <Screen onRefresh={cycle.refetch} refreshing={cycle.isRefetching}>
      <TodayGlow />
      <Greeting today={today} name={name} />

      {shouldShowCareCheck(cycle.logs, today) && <CareCheckCard />}

      {current && current.daysLate >= 7 && hasAccess('late_period_note', premium) && (
        <Surface tone="sage" size="lg">
          <Text variant="bodyMedium">Your period is {current.daysLate} days late</Text>
          <Text color="textMuted">
            Cycles can shift for many reasons, like stress, illness or travel. If you could be pregnant, a home pregnancy test can tell you. If you are, Abide can walk with you week by week.
          </Text>
          <Button label="I’m pregnant" variant="secondary" onPress={() => router.push('/settings/life-stage')} />
        </Surface>
      )}

      {/* Cycle day and phase: one of four looks, a new one each week unless she keeps one. */}
      {/* Her cycle, today's verse and the month sit close together so they share one screen. */}
      <View style={styles.trio}>
        {current ? (
          <CycleHero
            style={heroStyle}
            cycleLength={summary.typicalCycleLength}
            periodLength={summary.typicalPeriodLength}
            ovulationDay={ovulationDay}
            cycleDay={current.cycleDay}
            phaseLabel={PHASE_LABEL[current.phase]}
            nextLine={nextPeriodLine(current.daysUntilNextPeriod, current.daysLate)}
          />
        ) : (
          <Surface size="lg" onPress={() => openDay(today)} accessibilityLabel="Log your period to begin">
            <Text variant="heading">Let’s find your rhythm</Text>
            <Text color="textMuted">Tap a day on the calendar when your period starts, and Abide will begin to learn your cycle.</Text>
          </Surface>
        )}

        {/* Today's verse, between her cycle and the calendar, then the month. */}
        <VerseLine
          rule={heroStyle === 'petals' || heroStyle === 'compact'}
          passageId={hasAccess('daily_verse', premium) ? (daily ? daily.day.verse.passageId : verseOfTheDay(today)) : null}
          fallback={current ? PHASE_BODY_NOTE[current.phase] : 'Your cycle, your season, held in God’s hands.'}
          onPress={
            current && hasAccess('devotionals', premium)
              ? () =>
                  router.push({
                    pathname: '/devotional',
                    params: {
                      id: devotionalFor(current.phase, current.cycleDay).id,
                    },
                  })
              : undefined
          }
        />
        <Calendar month={month} today={today} markers={cycle.markers} loggedDays={cycle.loggedDays} onSelectDay={openDay} onChangeMonth={setMonth} compact />
      </View>
      <Note>{`${confidenceNote(summary.confidence, summary.irregular)} ${PREDICTION_DISCLAIMER}`}</Note>

      {/* Pokes, hugs, prayers and compliments with her partner, while linked. */}
      <PartnerNudgeToday />

      {/* Three things to discover; everything else lives on Explore. */}
      {hasAccess('discover_cubes', premium) && <DiscoverCubes phase={current?.phase ?? null} today={today} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  trio: { gap: space.md },
});
