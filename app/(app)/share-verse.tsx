import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, StyleSheet, Text as RNText, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { Button } from '@/components/Button';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { Text } from '@/components/Text';
import { Translation } from '@/data/profile';
import { bundledPassage, DEFAULT_TRANSLATION, isBundled } from '@/data/scripture';
import { CARD_THEMES, CardTheme, verseFontSize } from '@/domain/shareCard';
import { fonts, radius, space } from '@/theme/tokens';
import { PressableScale } from '@/components/PressableScale';

/** Share a verse as an image. Only public-domain translations can be shared. */
export default function ShareVerse() {
  const { id, t } = useLocalSearchParams<{ id: string; t?: string }>();
  const wanted = t as Translation | undefined;
  const passage = bundledPassage(id ?? '', isBundled(wanted) ? wanted : DEFAULT_TRANSLATION);
  const [theme, setTheme] = useState<CardTheme>(CARD_THEMES[0]);
  const [busy, setBusy] = useState(false);
  const card = useRef<View>(null);

  if (!passage) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Share" title="Share a verse" />
        <EmptyState icon="bookmark" title="Choose a verse first" body="Open any verse in Abide and tap share to make a beautiful card." />
      </Screen>
    );
  }

  const share = async () => {
    setBusy(true);
    try {
      const uri = await captureRef(card, { format: 'png', quality: 1, result: 'tmpfile', width: 1080 });
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Sharing isn’t available', 'This device can’t share images.');
        return;
      }
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share this verse', UTI: 'public.png' });
    } catch {
      Alert.alert('Couldn’t share', 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const size = verseFontSize(passage.text);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Share" title="Share a verse" />

      <View ref={card} collapsable={false} style={[styles.card, size >= 18 && styles.portrait, { backgroundColor: theme.background }]}>
        <RNText style={[styles.quote, { color: theme.accent }]} accessibilityElementsHidden>“</RNText>
        <RNText style={[styles.verse, { color: theme.text, fontSize: size, lineHeight: Math.round(size * 1.42) }]}>{passage.text}</RNText>
        <RNText style={[styles.ref, { color: theme.muted }]}>{passage.reference} · {passage.translation}</RNText>
        <View style={styles.brand}>
          <View style={[styles.rule, { backgroundColor: theme.accent }]} />
          <RNText style={[styles.wordmark, { color: theme.text }]}>Abide</RNText>
        </View>
      </View>

      <Text variant="smallMedium" color="textMuted">Style</Text>
      <View style={styles.themes}>
        {CARD_THEMES.map((c) => (
          <PressableScale
            key={c.id}
            onPress={() => setTheme(c)}
            accessibilityRole="radio"
            accessibilityState={{ selected: c.id === theme.id }}
            accessibilityLabel={c.name}
            style={[styles.swatch, { backgroundColor: c.background, borderColor: c.id === theme.id ? c.text : 'transparent' }]}
          >
            <RNText style={[styles.swatchText, { color: c.text }]}>Aa</RNText>
          </PressableScale>
        ))}
      </View>

      <Button label="Share image" icon="share" onPress={share} loading={busy} />
      <Note>Shares a picture of this verse to WhatsApp, Instagram, messages or anywhere else. Nothing else from Abide is included.</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%', borderRadius: radius.lg, padding: space.xl,
    justifyContent: 'center', gap: space.md, overflow: 'hidden',
  },
  // Short verses use the 4:5 shape Instagram prefers; long readings grow to fit.
  portrait: { aspectRatio: 4 / 5 },
  quote: { fontFamily: fonts.serif, fontSize: 64, lineHeight: 64, marginBottom: -space.md },
  verse: { fontFamily: fonts.serifItalic },
  ref: { fontFamily: fonts.sansMedium, fontSize: 14, letterSpacing: 0.3 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.sm },
  rule: { width: 24, height: 2, borderRadius: 1 },
  wordmark: { fontFamily: fonts.serifSemibold, fontSize: 18, letterSpacing: 0.4 },
  themes: { flexDirection: 'row', gap: space.sm },
  swatch: { width: 52, height: 52, borderRadius: radius.pill, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatchText: { fontFamily: fonts.serifItalic, fontSize: 18 },
});
