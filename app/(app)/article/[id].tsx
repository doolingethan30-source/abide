import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { ScreenHeader } from '@/components/Misc';
import { OpenSection, readMinutes } from '@/components/Learn';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { getArticle } from '@/domain/contentSchedule';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';

/** A weekly article. Marriage articles are part of Premium's relationship guidance. */
export default function Article() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { premium } = useSubscription();
  const a = getArticle(id ?? '');
  if (!a) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Read" title="Article" />
        <EmptyState icon="book" title="This article isn’t here" body="It may have been moved. There’s plenty more to read in Learn." />
      </Screen>
    );
  }
  const marriage = a.kind === 'Marriage' || a.kind === 'Marriage preparation';
  if (!hasAccess('weekly_articles', premium)) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Read" title={a.title} />
        <Text color="textMuted">The weekly articles are part of Abide Premium.</Text>
        <Button label="See Abide Premium" onPress={() => router.replace('/subscription/paywall')} />
      </Screen>
    );
  }
  if (marriage && !hasAccess('relationship', premium)) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Read" title={a.title} />
        <Text color="textMuted">Weekly marriage articles are part of Abide Premium’s relationship guidance.</Text>
        <Button label="See Abide Premium" onPress={() => router.replace('/subscription/paywall')} />
      </Screen>
    );
  }
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow={`${a.kind} · ${readMinutes(a.summary, a.sections.map((s) => s.body))} min read`} title={a.title} />
      <Surface tone="blush" size="lg">
        <Text variant="smallMedium" color="blushDeep">The short version</Text>
        <Text variant="lead">{a.summary}</Text>
      </Surface>
      <Text variant="small" color="textMuted">{`${a.sections.length} parts. Tap one to open it.`}</Text>
      {a.sections.map((s, i) => (
        <OpenSection key={s.heading} title={s.heading} tint={(['blush', 'lavender', 'sage'] as const)[i % 3]} defaultOpen={i === 0}>
          <Text>{s.body}</Text>
        </OpenSection>
      ))}
      <Surface tone="sage" size="lg">
        <Text variant="smallMedium" color="sageInk">Take this with you</Text>
        <Text variant="verse">{a.takeaway}</Text>
      </Surface>
      {a.passageId && <VerseCard passageId={a.passageId} tone="surface" />}
    </Screen>
  );
}
