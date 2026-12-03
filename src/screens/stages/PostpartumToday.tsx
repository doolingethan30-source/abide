import { router } from 'expo-router';
import { YourSpaceCard } from '@/components/YourSpace';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { Greeting, PlanCard, ReminderInvite, SteadyCard } from '@/components/TodayBits';
import { VerseCard } from '@/components/VerseCard';
import { DailyEncouragementCard } from '@/components/DailyEncouragementCard';
import { PremiumLock } from '@/components/PremiumLock';
import { SafetyCard } from '@/components/SafetyCard';
import { recentLogged } from '@/domain/dailyEncouragement';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { stageNudge } from '@/domain/lifeStage';
import {
  hasCheckedIn, POSTPARTUM_DISCLAIMER, POSTPARTUM_URGENT_SIGNS, postpartumDay, postpartumGuide, postpartumLabel, postpartumWellbeing,
} from '@/domain/postpartum';
import { useCycle } from '@/hooks/useCycle';
import { space } from '@/theme/tokens';

export function PostpartumToday() {
  const cycle = useCycle();
  const birth = cycle.life.birthDate!;
  const day = postpartumDay(birth, cycle.today);
  const g = postpartumGuide(day);
  const checkedIn = hasCheckedIn(cycle.todayLog);
  const wellbeing = postpartumWellbeing(cycle.logs, birth, cycle.today);
  const nudge = stageNudge(cycle.life, cycle.today);
  const { premium } = useSubscription();
  const unlocked = hasAccess('life_stages', premium);
  const logged = recentLogged(cycle.logs, cycle.todayLog, cycle.today);

  return (
    <Screen onRefresh={cycle.refetch} refreshing={cycle.isRefetching}>
      <Greeting today={cycle.today} name={cycle.profile?.displayName} />

      <Surface size="lg">
        <Text variant="small" color="textMuted">With your baby</Text>
        <Text variant="display">{postpartumLabel(day)}</Text>
        <Text color="textMuted">{g.title}</Text>
      </Surface>

      {!checkedIn ? (
        <Surface tone="blush" size="lg">
          <Text variant="heading">How are you today, really?</Text>
          <Text>Not the baby. You. A one-minute check-in on your mind, body and soul.</Text>
          <Button label="Check in" icon="heart" onPress={() => router.push('/checkin')} />
        </Surface>
      ) : (
        <Surface tone={wellbeing.level === 'okay' ? 'sage' : 'blush'} size="lg">
          <Text variant="heading">{wellbeing.title}</Text>
          <Text>{wellbeing.body}</Text>
          {wellbeing.level !== 'okay' && <Button label="Support and warning signs" variant="secondary" onPress={() => router.push('/postpartum')} />}
          <Button label="Update today’s check-in" variant="quiet" onPress={() => router.push('/checkin')} />
        </Surface>
      )}

      {nudge && (
        <Surface tone="sage" onPress={() => router.push('/settings/life-stage')}>
          <Text>{nudge}</Text>
        </Surface>
      )}

      {!unlocked && (
        <>
          <PremiumLock
            title="Your recovery guide for the first year"
            body="What’s happening in your body and heart week by week after birth, practical tips, and Scripture for each season with your baby."
          />
          <SafetyCard title="Get help straight away if you have" items={POSTPARTUM_URGENT_SIGNS} footer="Call 112 from a mobile, or go to your nearest emergency unit." />
          <Button label="General after-birth information" variant="secondary" onPress={() => router.push('/postpartum')} />
          <Note>{POSTPARTUM_DISCLAIMER}</Note>
        </>
      )}

      {unlocked && (
      <>
      <Surface size="lg" onPress={() => router.push('/postpartum')} accessibilityHint="Opens your recovery guide">
        <Text variant="small" color="textMuted">Your body</Text>
        <Text>{g.body}</Text>
        <Text variant="small" color="textMuted">Your heart</Text>
        <Text>{g.heart}</Text>
        <Text variant="small" color="textMuted">Try this</Text>
        <Text>{g.tip}</Text>
        <View style={styles.row}>
          <Icon name="book-open" size={16} color="sageInk" />
          <Text variant="smallMedium" color="sageInk">Recovery guide and warning signs</Text>
        </View>
      </Surface>

      <VerseCard passageId={g.passageId} title="For you this week" tone="sage" />
      <DailyEncouragementCard date={cycle.today} logged={logged} />
      <PlanCard stage={cycle.life.stage} recent={logged} />
      <YourSpaceCard />
      <SteadyCard line="Tired, tearful or overwhelmed? Take one minute to breathe a prayer." />
      <ReminderInvite />
      <Note>{POSTPARTUM_DISCLAIMER}</Note>
      </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: space.sm } });
