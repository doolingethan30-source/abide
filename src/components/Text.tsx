import { Text as RNText, TextProps, StyleSheet } from 'react-native';
import { ColorName, type, TypeVariant } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';

export interface AppTextProps extends TextProps {
  variant?: TypeVariant;
  color?: ColorName;
  center?: boolean;
}

export function Text({ variant = 'body', color = 'text', center, style, ...rest }: AppTextProps) {
  const { colors, fontMap } = useTheme();
  const base = type[variant];
  // On his side, headings use his look's font (also where a style asks for the serif).
  const fam = fontMap ? (StyleSheet.flatten([base, style]).fontFamily as string | undefined) : undefined;
  const swap = fam ? fontMap?.[fam] : undefined;
  return (
    <RNText
      maxFontSizeMultiplier={1.6}
      style={[base, { color: colors[color] }, center && styles.center, style, swap ? { fontFamily: swap, fontStyle: 'normal' } : null]}
      {...rest}
    />
  );
}

/** A heading that screen readers announce as a heading. */
export function Heading(props: AppTextProps) {
  return <Text accessibilityRole="header" variant="heading" {...props} />;
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
