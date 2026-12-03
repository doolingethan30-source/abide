import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { DEFAULT_TRANSLATION, isBundled, TRANSLATION_NAMES, usePassage, useSavedVerses, useToggleSavedVerse, translationFor, useScriptureConfig } from '@/data/scripture';
import { useProfile } from '@/data/profile';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { hasAccess } from '@/domain/features';
import { Icon } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';
import { PressableScale } from './PressableScale';

interface Props {
  passageId: string;
  title?: string;
  line?: string; // one gentle line under the verse
  tone?: 'surface' | 'sage' | 'lavender' | 'blush';
}

export function VerseCard({ passageId, title, line, tone = 'surface' }: Props) {
  const { premium } = useSubscription();
  const profile = useProfile();
  const scripture = useScriptureConfig();
  const translation = translationFor(premium, profile.data?.translation, scripture.data);
  const passage = usePassage(passageId, translation);
  const canSave = hasAccess('saved_verses', premium);
  const saved = useSavedVerses(canSave);
  const toggle = useToggleSavedVerse();
  const isSaved = saved.data?.includes(passageId) ?? false;

  const onSave = () => {
    if (!canSave) return router.push('/subscription/paywall');
    toggle.mutate({ id: passageId, saved: isSaved });
  };

  const p = passage.data;
  return (
    <Surface tone={tone} size="lg">
      <View style={styles.top}>
        {title ? <Text variant="smallMedium" color="textMuted" style={styles.flex}>{title}</Text> : <View style={styles.flex} />}
        <PressableScale
          onPress={onSave}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={isSaved ? 'Remove from saved verses' : 'Save this verse'}
          accessibilityState={{ selected: isSaved }}
        >
          <Icon name="bookmark" color={isSaved ? 'sageInk' : 'textMuted'} />
        </PressableScale>
        {p && isBundled(p.translation) && (
          <PressableScale
            onPress={() => router.push({ pathname: '/share-verse', params: { id: passageId, t: p.translation } })}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Share this verse as an image"
            style={styles.share}
          >
            <Icon name="share" color="textMuted" />
          </PressableScale>
        )}
      </View>
      {p ? (
        <>
          <Text variant="verse">{p.text}</Text>
          <Text variant="small" color="textMuted">
            {p.reference} · {p.translation}
            {p.fallback ? ` (showing ${TRANSLATION_NAMES[DEFAULT_TRANSLATION]}; your translation couldn’t load)` : ''}
          </Text>
          {!!p.copyright && <Text variant="caption" color="textFaint">{p.copyright}</Text>}
        </>
      ) : (
        <Text color="textMuted">This verse couldn’t load.</Text>
      )}
      {!!line && <Text variant="bodyMedium">{line}</Text>}
    </Surface>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  share: { marginLeft: 20 },
  flex: { flex: 1 },
});
