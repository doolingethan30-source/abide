import { router } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { PremiumLock } from '@/components/PremiumLock';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { hasAccess } from '@/domain/features';
import { getResource, resourceToday } from '@/domain/resources';
import { usePersonal } from '@/hooks/usePersonal';
import { useSubscription } from '@/providers/SubscriptionProvider';

export default function ResourceReading() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { premium } = useSubscription();
  const { seed, today } = usePersonal();
  const r = getResource(id);
  if (!r) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Wellness" title="Not found" />
        <EmptyState icon="book" title="This reading isn’t here" body="It may have been moved. Find more in Wellness resources." action={{ label: 'Wellness resources', onPress: () => router.replace('/resources') }} />
      </Screen>
    );
  }
  if (!hasAccess('resources', premium)) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Wellness" title={r.title} />
        <PremiumLock title={r.title} body={r.summary} />
      </Screen>
    );
  }
  const day = resourceToday(r, today, seed);
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Wellness" title={r.title} />
      <Text variant="small" color="textMuted">{r.topic} · {r.minutes} minute read</Text>
      <Surface tone="sage">
        <Text variant="smallMedium" color="sageInk">Today’s practice</Text>
        <Text>{day.practice}</Text>
      </Surface>
      {r.sections.map((s, i) => (
        <SectionBlock key={s.heading ?? i} heading={s.heading} body={s.body} />
      ))}
      <VerseCard passageId={r.passageId} tone="sage" />
      <Surface tone="lavender">
        <Text variant="smallMedium" color="lavenderInk">Reflect</Text>
        <Text>{day.reflect}</Text>
      </Surface>
      <Surface>
        <Text variant="smallMedium" color="textMuted">Pray</Text>
        <Text variant="verse">{day.prayer}</Text>
      </Surface>
      <Note>General information to encourage you, not medical advice.</Note>
    </Screen>
  );
}

function SectionBlock({ heading, body }: { heading?: string; body: string }) {
  return (
    <>
      {!!heading && <SectionTitle>{heading}</SectionTitle>}
      <Text>{body}</Text>
    </>
  );
}
