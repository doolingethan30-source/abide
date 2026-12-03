import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { localISODate } from '@/domain/dates';
import { getDevotional, PHASE_THEME } from '@/domain/devotionals';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useProfile } from '@/data/profile';
import { STAGE_REFLECTION, stageLabel } from '@/domain/relationship';

export default function Devotional() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { premium } = useSubscription();
  const profile = useProfile();
  const stage = profile.data?.relationshipStatus ?? null;
  const d = getDevotional(id ?? '');

  if (!d) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Devotional" title="Devotional" />
        <EmptyState icon="feather" title="Today’s devotional is resting" body="Open a devotional from your Today screen or a reading plan." />
      </Screen>
    );
  }
  if (!hasAccess('devotionals', premium)) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Devotional" title={d.title} />
        <Text color="textMuted">Daily cycle-phase devotionals are part of Abide Premium.</Text>
        <Button label="See Abide Premium" onPress={() => router.replace('/subscription/paywall')} />
      </Screen>
    );
  }
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Devotional" title={d.title} />
      <Text variant="small" color="sageInk">{PHASE_THEME[d.phase]}</Text>
      <VerseCard passageId={d.passageId} tone="sage" />
      <Text>{d.body}</Text>
      <Surface tone="lavender">
        <Text variant="smallMedium" color="lavenderInk">Pray</Text>
        <Text variant="verse">{d.prayer}</Text>
      </Surface>
      <Surface>
        <Text variant="smallMedium" color="textMuted">Reflect</Text>
        <Text>{d.reflect}</Text>
      </Surface>
      {stage && (
        <Surface tone="sage">
          <Text variant="smallMedium" color="sageInk">For your season · {stageLabel(stage)}</Text>
          <Text>{STAGE_REFLECTION[stage][d.phase]}</Text>
        </Surface>
      )}
      <Button
        label="Write in today’s prayer journal"
        variant="secondary"
        icon="edit-3"
        onPress={() => router.push({ pathname: '/log/[date]', params: { date: localISODate() } })}
      />
    </Screen>
  );
}
