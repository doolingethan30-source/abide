import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { EmptyState, ErrorState, friendlyError, Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { hasAccess } from '@/domain/features';
import { useSavedVerses } from '@/data/scripture';
import { useSubscription } from '@/providers/SubscriptionProvider';

export default function SavedVerses() {
  const { premium } = useSubscription();
  const unlocked = hasAccess('saved_verses', premium);
  const saved = useSavedVerses(unlocked);

  return (
    <Screen edges={['top', 'bottom']} onRefresh={saved.refetch} refreshing={saved.isRefetching}>
      <ScreenHeader eyebrow="Faith" title="Saved verses" />
      {!unlocked ? (
        <>
          <Text color="textMuted">Keep the verses that meet you, all in one place, with Abide Premium.</Text>
          <Button label="See Abide Premium" onPress={() => router.push('/subscription/paywall')} />
        </>
      ) : saved.isLoading ? (
        <Loading />
      ) : saved.error ? (
        <ErrorState message={friendlyError(saved.error)} onRetry={saved.refetch} />
      ) : saved.data?.length ? (
        saved.data.map((id) => <VerseCard key={id} passageId={id} />)
      ) : (
        <EmptyState icon="bookmark" title="No saved verses yet" body="Tap the bookmark on any verse to keep it here." />
      )}
    </Screen>
  );
}
