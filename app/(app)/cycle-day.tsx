import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { HormoneSnapshot, InsightList, PHASE_TONE } from '@/components/CycleContent';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { SymptomCard } from '@/components/SymptomCard';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { DAILY_CONTENT_NOTE } from '@/content/cycleDays';
import { PHASE_GUIDES } from '@/content/phaseGuide';
import { seedFrom } from '@/domain/dailyEncouragement';
import { guidesForLog } from '@/domain/symptomGuide';
import { useCycle } from '@/hooks/useCycle';
import { useCycleDay } from '@/hooks/useCycleDay';
import { useAuth } from '@/providers/AuthProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { PremiumLock } from '@/components/PremiumLock';
import { space } from '@/theme/tokens';

/**
 * Today's guide: a new page for every day of her cycle, matched to her own
 * dates. The same all day (it changes at midnight, never on refresh).
 */
export default function CycleDayScreen() {
  const today = useCycleDay();
  const cycle = useCycle();
  const { session } = useAuth();
  const { premium } = useSubscription();

  if (!today) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader title="Today in your cycle" />
        <Text color="textMuted">Log the first day of your period and Abide will begin a new guide for every day of your cycle, matched to your own rhythm.</Text>
        <Button label="Log today" onPress={() => router.push({ pathname: '/log/[date]', params: { date: cycle.today } })} />
      </Screen>
    );
  }

  const { pick, day, cycleDay } = today;
  const tone = PHASE_TONE[pick.phase];
  const logged = cycle.todayLog ? guidesForLog(cycle.todayLog) : [];

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Today in your cycle" title={`Day ${cycleDay}`} />
      <View style={styles.head}>
        <Text variant="title">{day.title}</Text>
        <Text color="textMuted">{pick.where}</Text>
      </View>

      <Section icon="activity" title="What’s happening in your body" />
      <HormoneSnapshot day={day} />
      <Text>{day.body}</Text>

      <Section icon="thermometer" title="What you might notice, and why" />
      <InsightList items={day.symptoms} icon="circle" />
      <Text variant="small" color="textMuted">Not everyone feels these, and some days you may notice nothing at all. That’s normal too.</Text>

      {logged.length > 0 && (
        <>
          <Section icon="edit-3" title="For what you logged today" />
          {logged.map((g) => (
            <SymptomCard key={g.id} guide={g} phase={pick.phase} pick={pick} date={cycle.today} seed={seedFrom(session?.user.id) + 1} concerns={[]} />
          ))}
        </>
      )}

      {premium ? (
        <>
          <Surface tone={tone} size="lg">
            <Text variant="smallMedium" color="textMuted">Encouragement for today</Text>
            <Text variant="verse">{day.encouragement}</Text>
          </Surface>

          <VerseCard passageId={day.verse.passageId} title="Today’s Scripture" tone="sage" />
          <Text>{day.verse.reflection}</Text>
        </>
      ) : (
        <PremiumLock compact title="Encouragement and Scripture for today" body="A word for this day of your cycle, and a Bible verse with a short reflection." />
      )}

      <Section icon="sun" title="Ideas for today" />
      <InsightList items={day.practices} icon="check" />

      {day.watch && (
        <Surface tone="blush">
          <View style={styles.row}>
            <Icon name="alert-circle" size={18} color="danger" />
            <Text variant="smallMedium" style={styles.flex}>When to see a doctor</Text>
          </View>
          <Text variant="small">{day.watch}</Text>
        </Surface>
      )}

      <Surface onPress={() => router.push({ pathname: '/phases/[id]', params: { id: pick.phase } })} accessibilityHint="Opens the guide to this phase">
        <View style={styles.row}>
          <Icon name="compass" size={18} color="sageInk" />
          <View style={styles.flex}>
            <Text variant="bodyMedium">Understand the {PHASE_GUIDES[pick.phase].name.toLowerCase()}</Text>
            <Text variant="small" color="textMuted">The bigger picture: hormones, feelings, energy and what’s normal.</Text>
          </View>
          <Icon name="chevron-right" color="textFaint" />
        </View>
      </Surface>

      <Note>{DAILY_CONTENT_NOTE}</Note>
    </Screen>
  );
}

function Section({ icon, title }: { icon: Parameters<typeof Icon>[0]['name']; title: string }) {
  return (
    <View style={styles.row}>
      <Icon name={icon} size={18} color="sageInk" />
      <SectionTitle>{title}</SectionTitle>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.xxs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
});
