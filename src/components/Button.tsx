import { ActivityIndicator, StyleSheet, View, ViewStyle } from 'react-native';
import { HIT, radius, space } from '@/theme/tokens';
import { Icon, IconName } from './Icon';
import { Text } from './Text';
import { useColors, useThemed, useThemedValue } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from './PressableScale';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
}

const makeBG = (colors: Palette): Record<Variant, string> => ({
  primary: colors.primary,
  secondary: colors.sage,
  quiet: 'transparent',
  danger: 'transparent',
});
const FG: Record<Variant, 'onPrimary' | 'text' | 'sageInk' | 'danger'> = {
  primary: 'onPrimary',
  secondary: 'text',
  quiet: 'sageInk',
  danger: 'danger',
};

export function Button({ label, onPress, variant = 'primary', icon, loading, disabled, style, accessibilityHint }: Props) {
  const colors = useColors();
  const styles = useThemed(makeStyles);
  const BG = useThemedValue(makeBG);
  const inactive = disabled || loading;
  return (
    <PressableScale
      onPress={onPress}
      haptic={variant === 'primary' ? 'light' : undefined}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: BG[variant] },
        variant === 'danger' && styles.dangerOutline,
        inactive && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[FG[variant]]} />
      ) : (
        <View style={styles.row}>
          {icon && <Icon name={icon} size={18} color={FG[variant]} />}
          <Text variant="bodyMedium" color={FG[variant]}>
            {label}
          </Text>
        </View>
      )}
    </PressableScale>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  base: {
    minHeight: HIT + 6,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  dangerOutline: { borderWidth: 1, borderColor: colors.danger },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
