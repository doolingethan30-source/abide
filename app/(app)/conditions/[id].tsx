import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { PremiumLock } from '@/components/PremiumLock';
import { SafetyCard } from '@/components/SafetyCard';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { MythOrFact, OpenSection, QuickTake, readMinutes } from '@/components/Learn';
import { CONDITION_LEARN } from '@/content/conditionLearn';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { CONDITION_DISCLAIMER, CONDITION_GUIDES, conditionInsight, isConditionId } from '@/domain/conditions';
import { hasAccess } from '@/domain/features';
import { toDayNumber } from '@/domain/dates';
import { useCycle } from '@/hooks/useCycle';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';

function Bullets({ items, icon = 'circle' as const }: { items: readonly string[]; icon?: 'circle' | 'check' | 'help-circle' | 'user-check' }) {
  return (
    <>
      {items.map((t) => (
        <View key={t} style={styles.row}>
          <Icon name={icon} size={icon === 'circle' ? 10 : 16} color="sageInk" />
          <Text style={styles.flex}>{t}</Text>
        </View>
      ))}
    </>
  );
}

export default function ConditionGuideScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cycle = useCycle();
  const { premium } = useSubscription();
  if (!isConditionId(id)) return <Loading />;
  const g = CONDITION_GUIDES[id];
  const learn = CONDITION_LEARN[id];
  // The guide is free; the record built from her own logs is a Premium summary.
  const unlocked = hasAccess('condition_summaries', premium);

  const insight = conditionInsight(
    id,
    cycle.logs,
    cycle.summary.periods.filter((p) => !p.estimated).map((p) => p.start),
    cycle.today,
  );
  const tracking = cycle.profile?.conditions.includes(id);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow={`Learn · ${readMinutes(g.what, g.diagnosis, g.care, g.common, g.selfCare)} min read`} title={g.name} />
      <QuickTake points={learn.quick} />
      <Text>{g.what}</Text>

      {tracking && !unlocked ? (
        <PremiumLock compact title="Your record from your logs" body="A summary of your symptoms and cycles to show your doctor." />
      ) : tracking ? (
        <Surface tone="sage" size="lg">
          <Text variant="small" color="sageInk">From your logs · to show your doctor</Text>
          <Text variant="heading">{insight.title}</Text>
          {insight.lines.map((l) => <Text key={l}>{l}</Text>)}
        </Surface>
      ) : (
        <Surface tone="sage">
          <Text>Turn on support for {g.name} to add its symptoms to your daily log and see your record here.</Text>
          <Button label="Turn on support" variant="secondary" onPress={() => router.push('/settings/conditions')} />
        </Surface>
      )}

      <SectionTitle>Want more? Tap to open</SectionTitle>
      <OpenSection title="Common signs" tint="blush" defaultOpen>
        <Bullets items={g.common} />
      </OpenSection>
      <OpenSection title="How it’s diagnosed" tint="lavender">
        <Text>{g.diagnosis}</Text>
      </OpenSection>
      <OpenSection title="Treatment and care" tint="sage">
        <Text>{g.care}</Text>
      </OpenSection>
      <OpenSection title="What may help day to day" tint="blush">
        <Bullets items={g.selfCare} icon="check" />
      </OpenSection>
      <OpenSection title="Questions to ask your doctor" tint="lavender">
        <Bullets items={g.askDoctor} icon="help-circle" />
      </OpenSection>

      <SectionTitle>For your heart</SectionTitle>
      {g.heart.map((h) => (
        <Surface key={h.title} tone="lavender">
          <Text variant="bodyMedium">{h.title}</Text>
          <Text>{h.body}</Text>
        </Surface>
      ))}
      <VerseCard passageId={g.heart[toDayNumber(cycle.today) % g.heart.length].passageId} tone="sage" />
      <Surface>
        <Text variant="smallMedium" color="textMuted">Pray</Text>
        <Text variant="verse">{g.prayer}</Text>
      </Surface>
      <Button label="Steady my heart" icon="wind" variant="secondary" onPress={() => router.push('/steady')} />

      <SectionTitle>See your doctor if</SectionTitle>
      <Bullets items={g.seeDoctor} icon="user-check" />
      <SafetyCard title="Get help straight away if you have" items={g.urgent} footer="Call 112 from a mobile, or go to your nearest emergency unit." />
      <MythOrFact questions={learn.quiz} topic={g.name} />
      <Note>{`${CONDITION_DISCLAIMER} Source: ${g.source}`}</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
