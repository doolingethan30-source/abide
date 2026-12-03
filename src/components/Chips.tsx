import { StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ColorName, HIT, radius, space } from '@/theme/tokens';
import { Text } from './Text';
import { useColors, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from './PressableScale';

interface Option {
  id: string;
  label: string;
}

interface Props {
  options: readonly Option[];
  selected: string[];
  onChange: (next: string[]) => void;
  multiple?: boolean;
  tone?: Extract<ColorName, 'blush' | 'sage' | 'lavender'>;
  label: string; // accessibility group label
}

/** Toggleable chips. Single-select when `multiple` is false. */
export function Chips({ options, selected, onChange, multiple = true, tone = 'sage', label }: Props) {
  const colors = useColors();
  const styles = useThemed(makeStyles);
  const toggle = (id: string) => {
    Haptics.selectionAsync().catch(() => undefined);
    if (multiple) {
      onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
    } else {
      onChange(selected.includes(id) ? [] : [id]);
    }
  };
  return (
    <View style={styles.wrap} accessibilityLabel={label} accessibilityRole={multiple ? undefined : 'radiogroup'}>
      {options.map((o) => {
        const on = selected.includes(o.id);
        return (
          <PressableScale
            key={o.id}
            scaleTo={0.94}
            haptic="select"
            onPress={() => toggle(o.id)}
            accessibilityRole={multiple ? 'checkbox' : 'radio'}
            accessibilityState={multiple ? { checked: on } : { selected: on }}
            accessibilityLabel={o.label}
            hitSlop={4}
            style={({ pressed }) => [
              styles.chip,
              on ? { backgroundColor: colors[tone], borderColor: colors[tone] } : styles.off,
              pressed && styles.pressed,
            ]}
          >
            <Text variant="smallMedium" color={on ? 'text' : 'textMuted'}>
              {o.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  chip: {
    minHeight: HIT - 6,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
  },
  off: { backgroundColor: colors.surfaceRaised, borderColor: colors.line },
  pressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
});
