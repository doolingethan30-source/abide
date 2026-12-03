import { router } from 'expo-router';
import { useEdgeOnlyBackSwipe } from '@/hooks/useEdgeOnlyBackSwipe';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { PremiumLock } from '@/components/PremiumLock';
import { Slider } from '@/components/Slider';
import { Surface } from '@/components/Surface';
import { ToggleRow } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { ThemePreview } from '@/components/ThemePreview';
import { paletteFor, PRESETS, ThemeDefinition } from '@/theme/palette';
import { useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { MAX_SAVED_THEMES, ThemeMode } from '@/theme/themeStore';
import { HIT, radius, space } from '@/theme/tokens';
import { PressableScale } from '@/components/PressableScale';
import { TodayStylePicker } from '@/components/TodayStylePicker';

const MODES: { id: ThemeMode; label: string }[] = [
  { id: 'system', label: 'Match phone' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export default function Themes() {
  useEdgeOnlyBackSwipe();
  const styles = useThemed(makeStyles);
  const { prefs, scheme, customAllowed, active, update } = useTheme();

  const choose = (t: ThemeDefinition) => {
    if (!customAllowed && t.id !== 'abide') return router.push('/subscription/paywall');
    update((p) => ({ ...p, activeId: t.id }));
  };

  const create = () => {
    if (!customAllowed) return router.push('/subscription/paywall');
    if (prefs.saved.length >= MAX_SAVED_THEMES) {
      Alert.alert('That’s plenty of themes', `You can keep up to ${MAX_SAVED_THEMES}. Delete one to make another.`);
      return;
    }
    router.push({ pathname: '/settings/theme-edit', params: { from: active.id } });
  };

  const card = (t: ThemeDefinition, editable: boolean) => {
    const selected = active.id === t.id;
    const locked = !customAllowed && t.id !== 'abide';
    return (
      <PressableScale
        key={t.id}
        onPress={() => choose(t)}
        onLongPress={editable ? () => router.push({ pathname: '/settings/theme-edit', params: { id: t.id } }) : undefined}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={`${t.name} theme${locked ? ', Abide Premium' : ''}`}
        style={({ pressed }) => [styles.card, selected && styles.cardOn, pressed && styles.pressed]}
      >
        <ThemePreview p={paletteFor(t, scheme)} compact />
        <View style={styles.cardLabel}>
          <Text variant="smallMedium" style={styles.flex} numberOfLines={1}>{t.name}</Text>
          {selected ? <Icon name="check" size={16} color="sageInk" /> : locked ? <Icon name="lock" size={14} color="textMuted" /> : null}
        </View>
        {editable && (
          <Button label="Edit" variant="quiet" onPress={() => router.push({ pathname: '/settings/theme-edit', params: { id: t.id } })} />
        )}
      </PressableScale>
    );
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Themes" />

      <SectionTitle>Appearance</SectionTitle>
      <View style={styles.segment} accessibilityRole="radiogroup">
        {MODES.map((m) => {
          const on = prefs.mode === m.id;
          return (
            <PressableScale
              key={m.id}
              onPress={() => update((p) => ({ ...p, mode: m.id }))}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={[styles.segmentItem, on && styles.segmentOn]}
            >
              <Text variant="smallMedium" color={on ? 'onPrimary' : 'text'}>{m.label}</Text>
            </PressableScale>
          );
        })}
      </View>

      {!customAllowed && (
        <PremiumLock
          compact
          title="Make Abide yours"
          body="Choose any colours for the whole app and your home-screen widget, in light and dark, with ready-made palettes and themes you save. Your themes are kept if Premium pauses."
        />
      )}

      <SectionTitle>Your Today screen</SectionTitle>
      <TodayStylePicker />

      <SectionTitle>Glass look</SectionTitle>
      {customAllowed ? (
        <Surface size="lg">
          <ToggleRow
            label="Frosted glass cards"
            detail="Cards become softly see-through over a gentle glow of your theme’s colours."
            value={prefs.glass.enabled}
            onChange={(v) => update((p) => ({ ...p, glass: { ...p.glass, enabled: v } }))}
          />
          {prefs.glass.enabled && (
            <>
              <Slider label="Glow intensity" left="Subtle" right="Vivid" value={prefs.glass.intensity} onChange={(v) => update((p) => ({ ...p, glass: { ...p.glass, intensity: v } }))} />
              <Slider label="Transparency" left="Solid" right="Clear" value={prefs.glass.transparency} onChange={(v) => update((p) => ({ ...p, glass: { ...p.glass, transparency: v } }))} />
              <Slider label="Blur" left="Sharp" right="Frosted" value={prefs.glass.blur} onChange={(v) => update((p) => ({ ...p, glass: { ...p.glass, blur: v } }))} />
              <Text variant="caption" color="textMuted">Abide keeps cards solid enough for text to stay easy to read, however clear you choose.</Text>
            </>
          )}
        </Surface>
      ) : (
        <Surface onPress={() => router.push('/subscription/paywall')} accessibilityHint="Abide Premium. Opens subscription details">
          <Text variant="bodyMedium">Frosted glass cards</Text>
          <Text variant="small" color="textMuted">A softly see-through glass look with adjustable glow, transparency and blur. Part of Abide Premium; the classic cream-and-sage design stays yours for free.</Text>
        </Surface>
      )}

      <SectionTitle>Ready-made palettes</SectionTitle>
      <View style={styles.grid}>{PRESETS.map((t) => card(t, false))}</View>

      <SectionTitle>My themes</SectionTitle>
      {prefs.saved.length ? (
        <View style={styles.grid}>{prefs.saved.map((t) => card(t, customAllowed))}</View>
      ) : (
        <Text color="textMuted">Make your own from any palette: pick colours for backgrounds, text, buttons, the tab bar, checkboxes, the calendar and progress.</Text>
      )}
      <Button label="Create a theme" icon="plus" variant="secondary" onPress={create} />

      <Note icon="eye">
        Whatever colours you choose, Abide keeps text and buttons easy to read by adjusting them slightly when needed (WCAG contrast). Your home-screen widget follows your theme.
      </Note>
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  segment: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.pill, padding: 4, gap: 4 },
  segmentItem: { flex: 1, minHeight: HIT - 4, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.primary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  card: { width: '47.5%', gap: space.xs, padding: space.xs, borderRadius: radius.md, borderWidth: 2, borderColor: 'transparent' },
  cardOn: { borderColor: colors.control },
  cardLabel: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: 4 },
  pressed: { opacity: 0.8 },
  flex: { flex: 1 },
});
