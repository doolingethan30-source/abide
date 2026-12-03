import { Children, createContext, Fragment, isValidElement, ReactNode, useContext, useState } from 'react';
import { StyleSheet, Switch, TextInput, TextInputProps, View } from 'react-native';
import { router } from 'expo-router';
import { elevation, fonts, HIT, radius, space } from '@/theme/tokens';
import { Botanical, Motif } from './Botanical';
import { GlassLayer, useGlassFrame } from './GlassLayer';
import { Icon, IconName } from './Icon';
import { Text } from './Text';
import { useColors, useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from './PressableScale';

/** Small print for medical / prediction disclaimers. */
export function Note({ children, icon = 'info' }: { children: ReactNode; icon?: IconName }) {
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.note}>
      <Icon name={icon} size={16} color="textMuted" />
      <Text variant="caption" color="textMuted" style={styles.flex}>{children}</Text>
    </View>
  );
}

/** A round back button, like iOS. */
export function BackButton({ onBack }: { onBack?: () => void }) {
  const styles = useThemed(makeStyles);
  return (
    <PressableScale
      scaleTo={0.9}
      onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
      accessibilityRole="button"
      accessibilityLabel="Back"
      hitSlop={10}
      style={styles.back}
    >
      <Icon name="chevron-left" size={22} />
    </PressableScale>
  );
}

/**
 * The top of every pushed screen: a round back button (and any actions) on
 * one line, then a large serif title, like iOS large titles. An optional
 * eyebrow sits above the title and a lead paragraph below it.
 */
export function ScreenHeader({ title, onBack, right, eyebrow, subtitle }: { title: string; onBack?: () => void; right?: ReactNode; eyebrow?: string; subtitle?: string }) {
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.header}>
      <View style={styles.headerBar}>
        <BackButton onBack={onBack} />
        <View style={styles.flex} />
        {right}
      </View>
      {!!eyebrow && <Text variant="eyebrow" color="sageInk">{eyebrow}</Text>}
      <Text variant="title" accessibilityRole="header" numberOfLines={3}>{title}</Text>
      {!!subtitle && <Text variant="lead" color="textMuted">{subtitle}</Text>}
    </View>
  );
}

/**
 * The title of a main tab (Today, Insights, Prayer, Me): an eyebrow, a large
 * serif title, an optional line beneath, and a small botanical flourish.
 */
export function PageTitle({ title, accent, eyebrow, subtitle, motif = 'sprig', right }: { title: string; /** a word set in italics after the title, like her name */ accent?: string; eyebrow?: string; subtitle?: string; motif?: Motif; right?: ReactNode }) {
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.pageTitle}>
      <View style={styles.flex}>
        {!!eyebrow && <Text variant="eyebrow" color="sageInk">{eyebrow}</Text>}
        <Text variant="display" accessibilityRole="header">
          {title}
          {accent ? <Text variant="display" style={styles.accent}>{accent}</Text> : null}
        </Text>
        {!!subtitle && <Text variant="lead" color="textMuted">{subtitle}</Text>}
      </View>
      {right ?? (
        <View style={styles.flourish} pointerEvents="none">
          <Botanical motif={motif} size={64} tone="sage" opacity={0.85} />
        </View>
      )}
    </View>
  );
}

/** A section heading in the serif, with breathing room above. */
export function SectionTitle({ children, eyebrow }: { children: ReactNode; eyebrow?: string }) {
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.section}>
      {!!eyebrow && <Text variant="eyebrow" color="textMuted">{eyebrow}</Text>}
      <Text variant="heading" accessibilityRole="header">{children}</Text>
    </View>
  );
}

/** Small capitals above a title or group. */
export function Eyebrow({ children, color = 'textMuted' }: { children: ReactNode; color?: 'textMuted' | 'sageInk' | 'lavenderInk' | 'blushDeep' }) {
  return <Text variant="eyebrow" color={color}>{children}</Text>;
}

/** An icon in a soft circle: the standard way Abide shows a feature icon. */
export function IconBadge({ name, tone = 'sage', size = 36 }: { name: IconName; tone?: 'sage' | 'blush' | 'lavender' | 'surface' | 'danger'; size?: number }) {
  const colors = useColors();
  const bg = tone === 'danger' ? colors.blush : colors[tone];
  const ink = tone === 'sage' ? 'sageInk' : tone === 'lavender' ? 'lavenderInk' : tone === 'danger' ? 'danger' : tone === 'blush' ? 'blushDeep' : 'text';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={Math.round(size * 0.5)} color={ink} />
    </View>
  );
}

const InGroup = createContext(false);

/**
 * A rounded panel holding a list of rows (glass when the glass look is on),
 * with soft dividers between them.
 */
export function RowGroup({ children }: { children: ReactNode }) {
  const styles = useThemed(makeStyles);
  const frame = useGlassFrame();
  const { scheme, glass } = useTheme();
  const items = Children.toArray(children).flatMap((c) => (isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment ? Children.toArray(c.props.children) : [c]));
  return (
    <View style={[styles.group, !glass && styles.groupEdge, !glass && scheme === 'light' && elevation.card, frame]}>
      <GlassLayer radius={radius.lg} />
      <InGroup.Provider value>
        {items.map((child, i) => (
          <View key={i}>
            {i > 0 && <View style={styles.divider} />}
            {child}
          </View>
        ))}
      </InGroup.Provider>
    </View>
  );
}

export function Row({ icon, label, detail, onPress, danger }: { icon?: IconName; label: string; detail?: string; onPress: () => void; danger?: boolean }) {
  const styles = useThemed(makeStyles);
  const grouped = useContext(InGroup);
  return (
    <PressableScale
      scaleTo={0.985}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      style={({ pressed }) => [styles.row, grouped && styles.rowGrouped, pressed && styles.pressed]}
    >
      {icon && <IconBadge name={icon} tone={danger ? 'danger' : 'sage'} size={34} />}
      <Text style={styles.flex} color={danger ? 'danger' : 'text'}>{label}</Text>
      {detail && <Text variant="small" color="textMuted" numberOfLines={1} style={styles.detail}>{detail}</Text>}
      <Icon name="chevron-right" color="textFaint" />
    </PressableScale>
  );
}

export function ToggleRow({ label, detail, value, onChange, disabled }: { label: string; detail?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const colors = useColors();
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.row}>
      <View style={styles.flex}>
        <Text>{label}</Text>
        {detail && <Text variant="caption" color="textMuted">{detail}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        accessibilityLabel={label}
        trackColor={{ true: colors.control, false: colors.line }}
        thumbColor={colors.white}
      />
    </View>
  );
}

export function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const styles = useThemed(makeStyles);
  return (
    <PressableScale
      scaleTo={0.98}
      haptic="select"
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={styles.checkRow}
    >
      <Icon name={checked ? 'check-square' : 'square'} color={checked ? 'control' : 'textMuted'} />
      <Text style={styles.flex}>{label}</Text>
    </PressableScale>
  );
}

export function Field({ label, error, onFocus, onBlur, ...input }: TextInputProps & { label: string; error?: string | null }) {
  const colors = useColors();
  const styles = useThemed(makeStyles);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text variant="smallMedium" color="textMuted">{label}</Text>
      <TextInput
        placeholderTextColor={colors.textFaint}
        accessibilityLabel={label}
        selectionColor={colors.control}
        style={[styles.input, input.multiline && styles.multiline, focused && styles.inputFocus, !!error && styles.inputError]}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...input}
      />
      {!!error && <Text variant="caption" color="danger" accessibilityLiveRegion="polite">{error}</Text>}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  accent: { fontFamily: fonts.serifItalic },
  flex: { flex: 1 },
  note: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start', paddingVertical: space.xs },
  header: { gap: space.xxs, marginBottom: space.xs },
  headerBar: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: HIT, marginBottom: space.xs },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  section: { marginTop: space.sm, gap: 2 },
  pageTitle: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm, marginTop: space.xs, marginBottom: space.xxs },
  flourish: { marginBottom: -6, marginRight: -8 },
  row: {
    minHeight: HIT + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  rowGrouped: { borderBottomWidth: 0 },
  detail: { maxWidth: '45%', flexShrink: 1 },
  group: { borderRadius: radius.lg, backgroundColor: colors.surfaceRaised, paddingHorizontal: space.md, paddingVertical: space.xxs },
  groupEdge: { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  pressed: { opacity: 0.7 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: HIT },
  field: { gap: 6 },
  input: {
    minHeight: HIT + 4,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
  },
  multiline: { minHeight: 110, textAlignVertical: 'top', paddingTop: space.sm },
  inputFocus: { borderColor: colors.control, borderWidth: 1.5 },
  inputError: { borderColor: colors.danger },
});
