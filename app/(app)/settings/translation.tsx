import { router } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError } from '@/components/States';
import { Text } from '@/components/Text';
import { Translation, useProfile, useUpdateProfile } from '@/data/profile';
import {
  BUNDLED_ORDER, canChooseTranslation, LICENSED_TRANSLATIONS_LIVE, TRANSLATION_NAMES, TRANSLATION_NOTES, translationFor, useScriptureConfig,
} from '@/data/scripture';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { HIT, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';

/** Copyrighted translations Abide can show once each publisher grants a licence. */
const LICENSED: Translation[] = ['ESV', 'NLT', 'NIV', 'MSG', 'TPT'];


export default function TranslationSettings() {
  const styles = useThemed(makeStyles);
  const profile = useProfile();
  const update = useUpdateProfile();
  const scripture = useScriptureConfig();
  const { premium } = useSubscription();
  const cfg = scripture.data;
  const current = translationFor(premium, profile.data?.translation, cfg);
  // Copyrighted translations only appear once their licence is live; nothing unfinished is shown.
  const liveLicensed = LICENSED.filter((t) => LICENSED_TRANSLATIONS_LIVE && !!cfg?.translations.includes(t));

  const choose = async (t: Translation) => {
    if (!canChooseTranslation(t, premium, cfg)) return router.push('/subscription/paywall');
    try {
      await update.mutateAsync({ translation: t });
    } catch (e) {
      Alert.alert('Not saved', friendlyError(e));
    }
  };

  const row = (t: Translation, detail: string | null, enabled: boolean) => {
    const selected = current === t;
    return (
      <PressableScale
        key={t}
        disabled={!enabled || update.isPending}
        onPress={() => choose(t)}
        accessibilityRole="radio"
        accessibilityState={{ selected, disabled: !enabled }}
        accessibilityLabel={`${TRANSLATION_NAMES[t]}${detail ? `. ${detail}` : ''}`}
        style={styles.row}
      >
        <View style={styles.flex}>
          <Text color={enabled ? 'text' : 'textFaint'}>{TRANSLATION_NAMES[t]} ({t})</Text>
          {!!detail && <Text variant="caption" color={enabled ? 'textMuted' : 'textFaint'}>{detail}</Text>}
        </View>
        {selected && <Icon name="check" color="sageInk" />}
      </PressableScale>
    );
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Bible translation" />

      <SectionTitle>Works offline</SectionTitle>
      <View>{BUNDLED_ORDER.map((t) => {
        const open = premium || t === 'BSB';
        return row(t, open ? TRANSLATION_NOTES[t] ?? null : 'Available on Premium', true);
      })}</View>
      {!premium && <Text variant="small" color="textMuted">The Berean Standard Bible is free. Choosing another translation is part of Premium.</Text>}

      {liveLicensed.length > 0 && (
        <>
          <SectionTitle>More translations</SectionTitle>
          <View>
            {liveLicensed.map((t) => {
              const detail = cfg?.free === t ? 'Included free' : premium ? null : 'Abide Premium';
              return row(t, detail, true);
            })}
          </View>
        </>
      )}

      <Note>
        The Berean Standard Bible, World English Bible, American Standard Version and Bible in Basic English are in the public domain, so they work offline.
      </Note>
      {LICENSED_TRANSLATIONS_LIVE && !premium && cfg?.translations.some((t) => LICENSED.includes(t) && cfg.free !== t) && (
        <Button label="See Abide Premium" variant="secondary" onPress={() => router.push('/subscription/paywall')} />
      )}
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  row: { minHeight: HIT + 12, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  flex: { flex: 1 },
});
