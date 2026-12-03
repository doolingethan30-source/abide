import { StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { space } from '@/theme/tokens';
import { Icon } from './Icon';
import { Text } from './Text';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from './PressableScale';

interface Props {
  value: string;
  length: number;
  onChange: (next: string) => void;
  disabled?: boolean;
  /** shown in the bottom-left key, e.g. a Face ID button */
  extraKey?: { label: string; icon: 'smile' | 'unlock'; onPress: () => void } | null;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function PinDots({ filled, length }: { filled: number; length: number }) {
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.dots} accessibilityLabel={`${filled} of ${length} digits entered`}>
      {Array.from({ length }, (_, i) => (
        <View key={i} style={[styles.dot, i < filled && styles.dotFilled]} />
      ))}
    </View>
  );
}

export function PinPad({ value, length, onChange, disabled, extraKey }: Props) {
  const styles = useThemed(makeStyles);
  const press = (digit: string) => {
    if (disabled || value.length >= length) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    onChange(value + digit);
  };
  const key = (label: string) => (
    <PressableScale
      scaleTo={0.9}
      haptic="select"
      key={label}
      onPress={() => press(label)}
      disabled={disabled}
      accessibilityRole="keyboardkey"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.key, pressed && styles.keyPressed, disabled && styles.disabled]}
    >
      <Text variant="title">{label}</Text>
    </PressableScale>
  );
  return (
    <View style={styles.pad}>
      {[0, 3, 6].map((row) => (
        <View key={row} style={styles.row}>
          {KEYS.slice(row, row + 3).map(key)}
        </View>
      ))}
      <View style={styles.row}>
        {extraKey ? (
          <PressableScale onPress={extraKey.onPress} accessibilityRole="button" accessibilityLabel={extraKey.label} style={styles.key}>
            <Icon name={extraKey.icon} size={26} color="sageInk" />
          </PressableScale>
        ) : (
          <View style={styles.key} />
        )}
        {key('0')}
        <PressableScale
          onPress={() => onChange(value.slice(0, -1))}
          disabled={disabled || value.length === 0}
          accessibilityRole="button"
          accessibilityLabel="Delete last digit"
          style={styles.key}
        >
          <Icon name="delete" size={24} color="textMuted" />
        </PressableScale>
      </View>
    </View>
  );
}

const KEY = 72;
const makeStyles = (colors: Palette) => StyleSheet.create({
  dots: { flexDirection: 'row', gap: space.md, justifyContent: 'center', marginVertical: space.lg },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: colors.text },
  dotFilled: { backgroundColor: colors.text },
  pad: { gap: space.sm, alignItems: 'center' },
  row: { flexDirection: 'row', gap: space.lg },
  key: { width: KEY, height: KEY, borderRadius: KEY / 2, alignItems: 'center', justifyContent: 'center' },
  keyPressed: { backgroundColor: colors.surface, transform: [{ scale: 0.95 }] },
  disabled: { opacity: 0.4 },
});
