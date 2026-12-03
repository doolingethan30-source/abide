import { router, useLocalSearchParams } from 'expo-router';
import { useEdgeOnlyBackSwipe } from '@/hooks/useEdgeOnlyBackSwipe';
import { useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { ColorPicker } from '@/components/ColorPicker';
import { Field, Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { PremiumLock } from '@/components/PremiumLock';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { ThemePreview } from '@/components/ThemePreview';
import { buildPalette, ROLE_LABELS, ROLE_ORDER, Scheme, ThemeDefinition, ThemeRoles } from '@/theme/palette';
import type { Palette } from '@/theme/palette';
import { findTheme, useTheme, useThemed } from '@/theme/ThemeProvider';
import { cleanName, newThemeId } from '@/theme/themeStore';
import { HIT, radius, space } from '@/theme/tokens';
import { PressableScale } from '@/components/PressableScale';

/** Create or edit one of her themes, with a live preview. */
export default function ThemeEdit() {
  useEdgeOnlyBackSwipe();
  const styles = useThemed(makeStyles);
  const { id, from } = useLocalSearchParams<{ id?: string; from?: string }>();
  const { prefs, scheme: currentScheme, customAllowed, update } = useTheme();
  const existing = id ? prefs.saved.find((t) => t.id === id) : undefined;
  const base = existing ?? findTheme(prefs, from ?? 'abide');

  const [name, setName] = useState(existing ? existing.name : `${base.name} (mine)`);
  const [light, setLight] = useState<ThemeRoles>(base.light);
  const [dark, setDark] = useState<ThemeRoles>(base.dark);
  const [scheme, setScheme] = useState<Scheme>(currentScheme);
  const [editing, setEditing] = useState<keyof ThemeRoles | null>(null);

  const roles = scheme === 'dark' ? dark : light;
  const setRoles = scheme === 'dark' ? setDark : setLight;
  const report = useMemo(() => buildPalette(roles), [roles]);
  // Only mention adjustments to colours she has changed herself.
  const startRoles = scheme === 'dark' ? base.dark : base.light;
  const changedAndAdjusted = report.adjusted.filter((k) => roles[k] !== startRoles[k]);

  if (!customAllowed) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Settings" title="Custom theme" />
        <PremiumLock title="Custom themes" body="Choose any colours for the whole app and your home-screen widget, in light and dark, and save as many themes as you like." />
      </Screen>
    );
  }

  const save = () => {
    const theme: ThemeDefinition = { id: existing?.id ?? newThemeId(), name: cleanName(name), light, dark };
    update((p) => ({
      ...p,
      activeId: theme.id,
      saved: existing ? p.saved.map((t) => (t.id === theme.id ? theme : t)) : [...p.saved, theme],
    }));
    router.back();
  };

  const remove = () =>
    Alert.alert('Delete this theme?', `“${existing?.name}” will be removed from this phone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          update((p) => ({ ...p, activeId: p.activeId === existing?.id ? 'abide' : p.activeId, saved: p.saved.filter((t) => t.id !== existing?.id) }));
          router.back();
        },
      },
    ]);

  const against = (k: keyof ThemeRoles): { label: string; color: string } | undefined => {
    if (k === 'text') return { label: 'on your background', color: roles.background };
    if (k === 'background' || k === 'card') return { label: 'with your text', color: roles.text };
    if (k === 'navigation') return { label: 'with your text', color: roles.text };
    return { label: 'on your background', color: roles.background };
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title={existing ? 'Edit theme' : 'New theme'} />
      <Field label="Name" value={name} onChangeText={setName} maxLength={30} />

      <View style={styles.segment} accessibilityRole="radiogroup">
        {(['light', 'dark'] as Scheme[]).map((s) => (
          <PressableScale
            key={s}
            onPress={() => setScheme(s)}
            accessibilityRole="radio"
            accessibilityState={{ selected: scheme === s }}
            style={[styles.segmentItem, scheme === s && styles.segmentOn]}
          >
            <Text variant="smallMedium" color={scheme === s ? 'onPrimary' : 'text'}>{s === 'light' ? 'Light colours' : 'Dark colours'}</Text>
          </PressableScale>
        ))}
      </View>

      <ThemePreview p={report.palette} />
      {changedAndAdjusted.length > 0 && (
        <Note icon="eye">
          To keep everything easy to read, Abide gently adjusts: {changedAndAdjusted.map((k) => ROLE_LABELS[k].label.toLowerCase()).join(', ')}.
        </Note>
      )}

      <SectionTitle>Colours</SectionTitle>
      <View>
        {ROLE_ORDER.map((k) => (
          <PressableScale
            key={k}
            onPress={() => setEditing(k)}
            accessibilityRole="button"
            accessibilityLabel={`${ROLE_LABELS[k].label}, ${roles[k]}. Change colour`}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={[styles.swatch, { backgroundColor: roles[k] }]} />
            <View style={styles.flex}>
              <Text>{ROLE_LABELS[k].label}</Text>
              <Text variant="caption" color="textMuted">{ROLE_LABELS[k].hint}</Text>
            </View>
            <Text variant="small" color="textMuted">{roles[k]}</Text>
          </PressableScale>
        ))}
      </View>

      <Button label="Save and use this theme" onPress={save} />
      {existing && <Button label="Delete theme" variant="danger" onPress={remove} />}

      <ColorPicker
        visible={!!editing}
        title={editing ? ROLE_LABELS[editing].label : ''}
        value={editing ? roles[editing] : '#000000'}
        against={editing ? against(editing) : undefined}
        onCancel={() => setEditing(null)}
        onDone={(hex) => {
          if (editing) setRoles((r) => ({ ...r, [editing]: hex }));
          setEditing(null);
        }}
      />
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  segment: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.pill, padding: 4, gap: 4 },
  segmentItem: { flex: 1, minHeight: HIT - 4, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.primary },
  row: {
    minHeight: HIT + 12, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.xs,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line,
  },
  swatch: { width: 32, height: 32, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
});
