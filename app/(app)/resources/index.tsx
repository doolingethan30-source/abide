import { router } from 'expo-router';
import { Note, ScreenHeader } from '@/components/Misc';
import { PremiumLock } from '@/components/PremiumLock';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { hasAccess } from '@/domain/features';
import { resourcesForToday, resourceToday } from '@/domain/resources';
import { usePersonal } from '@/hooks/usePersonal';
import { useSubscription } from '@/providers/SubscriptionProvider';

export default function Resources() {
  const { premium } = useSubscription();
  const unlocked = hasAccess('resources', premium);
  const { needs, seed, today } = usePersonal();
  const { recommended, ordered } = resourcesForToday(needs, today, seed);
  const open = (id: string) => router.push(unlocked ? { pathname: '/resources/[id]', params: { id } } : '/subscription/paywall');
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Learn" title="Wellness resources" />
      <Text color="textMuted">Short, faith-based reads for your body, mind and soul.</Text>
      {!unlocked && (
        <PremiumLock title="Faith-based wellness reads" body="Rest, body image, hormones, sleep, anxiety, food, pain and community, each with Scripture, a reflection and a prayer." />
      )}
      <Surface tone="sage" size="lg" onPress={() => open(recommended.id)} accessibilityLabel={`Recommended for you today: ${recommended.title}`}>
        <Text variant="smallMedium" color="sageInk">For you today</Text>
        {!!needs.reason && <Text variant="caption" color="textMuted">{needs.reason}</Text>}
        <Text variant="heading">{recommended.title}</Text>
        <Text color="textMuted">{recommended.summary}</Text>
        <Text variant="small">Today’s practice: {resourceToday(recommended, today, seed).practice}</Text>
      </Surface>
      <Text variant="smallMedium" color="textMuted">More for you</Text>
      {ordered.slice(1).map((r) => (
        <Surface
          key={r.id}
          onPress={() => open(r.id)}
          accessibilityLabel={`${r.title}. ${r.minutes} minute read.`}
          accessibilityHint={unlocked ? 'Opens the reading' : 'Premium feature, opens subscription details'}
        >
          <Text variant="small" color="sageInk">{r.topic} · {r.minutes} min</Text>
          <Text variant="bodyMedium">{r.title}</Text>
          <Text variant="small" color="textMuted">{r.summary}</Text>
        </Surface>
      ))}
      <Note>General information to encourage you, not medical advice.</Note>
    </Screen>
  );
}
