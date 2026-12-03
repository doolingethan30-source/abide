import { router } from 'expo-router';
import { YourSpaceCard } from '@/components/YourSpace';
import { StyleSheet, View } from 'react-native';
import { Calendar } from '@/components/Calendar';
import { Icon } from '@/components/Icon';
import { Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { CareCheckCard, Greeting, PlanCard, ReminderInvite, SteadyCard } from '@/components/TodayBits';
import { VerseCard } from '@/components/VerseCard';
import { DailyEncouragementCard } from '@/components/DailyEncouragementCard';
import { recentLogged } from '@/domain/dailyEncouragement';
import { ISODate, toDayNumber } from '@/domain/dates';
import { shouldShowCareCheck } from '@/domain/encouragement';
import { ageFromBirthYear, MENOPAUSE_SEASON, menopauseOutlook, transitionSigns } from '@/domain/menopause';
import { useCycle } from '@/hooks/useCycle';
import { space } from '@/theme/tokens';

const LEVEL_TITLE = {
  none: 'No clear signs in your logs yet',
  possible: 'Some possible signs of perimenopause',
  likely: 'Your logs show signs of perimenopause',
  reached: 'You may have reached menopause',
} as const;

export function MenopauseToday({ month, onChangeMonth }: { month: ISODate; onChangeMonth: (m: ISODate) => void }) {
  const cycle = useCycle();
  const { today, profile, summary } = cycle;
  const age = profile?.birthYear ? ageFromBirthYear(profile.birthYear, today) : null;
  const outlook = profile?.birthYear ? menopauseOutlook(profile.birthYear, today, profile.motherMenopauseAge) : null;
  const signs = transitionSigns(summary.periods, summary.cycleLengths, cycle.logs, today, age);
  const season = MENOPAUSE_SEASON[toDayNumber(today) % MENOPAUSE_SEASON.length];

  return (
    <Screen onRefresh={cycle.refetch} refreshing={cycle.isRefetching}>
      <Greeting today={today} name={profile?.displayName} />
      {shouldShowCareCheck(cycle.logs, today) && <CareCheckCard />}

      <Surface size="lg" onPress={() => router.push('/menopause')} accessibilityHint="Opens your menopause guide">
        <Text variant="small" color="textMuted">Your season</Text>
        <Text variant="heading">{outlook ? outlook.headline : 'When might menopause come?'}</Text>
        <Text>{outlook ? outlook.body : 'Add the year you were born in Me → Life stage, and Abide will estimate your likely window.'}</Text>
        <View style={styles.row}>
          <Icon name="book-open" size={16} color="sageInk" />
          <Text variant="smallMedium" color="sageInk">Understand the change</Text>
        </View>
      </Surface>

      <Surface tone="sage" size="lg">
        <Text variant="heading">{LEVEL_TITLE[signs.level]}</Text>
        {signs.reasons.length ? (
          signs.reasons.map((r) => (
            <View key={r} style={styles.tip}>
              <Icon name="check" size={16} color="sageInk" />
              <Text style={styles.flex}>{r}</Text>
            </View>
          ))
        ) : (
          <Text>Keep logging your periods and symptoms. Abide will gently point out patterns as they appear.</Text>
        )}
        {signs.monthsSinceLastPeriod !== null && signs.level !== 'reached' && (
          <Text variant="small" color="textMuted">
            Months since your last logged period: {signs.monthsSinceLastPeriod}. Menopause is confirmed after 12 months in a row.
          </Text>
        )}
        <Text variant="caption" color="textMuted">Patterns from your own logs, not a diagnosis.</Text>
      </Surface>

      <SteadyCard line="Hormones can make feelings rise fast. Take one minute to bring them to God." />

      <Surface tone="lavender" size="lg">
        <Text variant="heading">{season.title}</Text>
        <Text>{season.body}</Text>
      </Surface>
      <VerseCard passageId={season.passageId} />
      <DailyEncouragementCard date={cycle.today} logged={recentLogged(cycle.logs, cycle.todayLog, cycle.today)} />
      <PlanCard stage="menopause" recent={recentLogged(cycle.logs, cycle.todayLog, cycle.today)} />
      <YourSpaceCard />

      <Calendar month={month} today={today} markers={cycle.markers} loggedDays={cycle.loggedDays} onSelectDay={(d) => router.push({ pathname: '/log/[date]', params: { date: d } })} onChangeMonth={onChangeMonth} />
      <Note>Periods often become irregular in perimenopause, so predictions are less reliable. You can still become pregnant until you’ve gone 12 months without a period.</Note>
      <ReminderInvite />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  tip: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
