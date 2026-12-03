import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { ColorName, elevation, radius, space } from '@/theme/tokens';
import { GlassLayer, useGlassFrame } from './GlassLayer';
import { PressableScale } from './PressableScale';

interface Props {
  children: ReactNode;
  tone?: Extract<ColorName, 'surface' | 'surfaceRaised' | 'blush' | 'sage' | 'lavender' | 'background'>;
  style?: ViewStyle;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  size?: 'md' | 'lg';
}

/**
 * A card. Plain cards are like fine stationery: raised off the cream page
 * with a hairline edge and the softest shadow. Tinted cards (sage, blush,
 * lavender) mark something special and sit flat. Large cards are rounder.
 * With the Premium glass look it is frosted and see-through (the colours come
 * from the theme already translucent, never so clear that text is hard to read).
 */
export function Surface({ children, tone = 'surfaceRaised', style, onPress, accessibilityLabel, accessibilityHint, size = 'md' }: Props) {
  const { colors, scheme, glass } = useTheme();
  const frame = useGlassFrame();
  const plain = tone === 'surfaceRaised' || tone === 'surface' || tone === 'background';
  const paper = plain && !glass ? [styles.edge, { borderColor: colors.line }, scheme === 'light' ? elevation.card : elevation.none] : null;
  // 'surface' (the old sand card) now renders as stationery too, so every plain card matches.
  const bg = tone === 'surface' ? colors.surfaceRaised : colors[tone];
  const base = [styles.base, size === 'lg' && styles.large, { backgroundColor: bg }, paper, frame, style];
  if (!onPress) {
    return (
      <View style={base}>
        <GlassLayer radius={size === 'lg' ? radius.lg : radius.md} />
        {children}
      </View>
    );
  }
  return (
    <PressableScale
      scaleTo={0.985}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [...base, pressed && styles.pressed]}
    >
      <GlassLayer radius={size === 'lg' ? radius.lg : radius.md} />
      {children}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.md, padding: space.card, gap: 10 },
  edge: { borderWidth: StyleSheet.hairlineWidth },
  large: { borderRadius: radius.lg, padding: space.cardLg, gap: 14 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
});
