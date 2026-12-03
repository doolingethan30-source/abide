import { StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { HIT, space } from '@/theme/tokens';
import { Text } from './Text';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from './PressableScale';

interface Props {
  left: string;
  right: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}

const STEPS = [1, 2, 3, 4, 5];

/**
 * A five-step scale between two phrases ("Far from God ↔ Close to God").
 * Discrete steps instead of a free slider: easier to tap, clearer for screen
 * readers, and kinder — there is no "precise" answer to how your soul is.
 */
export function SoulScale({ left, right, value, onChange }: Props) {
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.root}>
      <View style={styles.labels}>
        <Text variant="small" color="textMuted" style={styles.labelLeft}>{left}</Text>
        <Text variant="small" color="textMuted" style={styles.labelRight}>{right}</Text>
      </View>
      <View
        style={styles.track}
        accessibilityRole="adjustable"
        accessibilityLabel={`${left} to ${right}`}
        accessibilityValue={value ? { min: 1, max: 5, now: value, text: `${value} of 5` } : { text: 'Not answered' }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => {
          const current = value ?? 3;
          if (e.nativeEvent.actionName === 'increment') onChange(Math.min(5, current + 1));
          if (e.nativeEvent.actionName === 'decrement') onChange(Math.max(1, current - 1));
        }}
      >
        <View style={styles.rule} />
        {STEPS.map((step) => {
          const on = value === step;
          return (
            <PressableScale
              key={step}
              onPress={() => {
                Haptics.selectionAsync().catch(() => undefined);
                onChange(on ? undefined : step);
              }}
              hitSlop={6}
              style={styles.hit}
              importantForAccessibility="no"
              accessibilityElementsHidden
            >
              <View style={[styles.dot, { width: 12 + step * 2, height: 12 + step * 2 }, on && styles.dotOn]} />
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: space.xs },
  labels: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
  labelLeft: { flex: 1 },
  labelRight: { flex: 1, textAlign: 'right' },
  track: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: HIT },
  rule: { position: 'absolute', left: 12, right: 12, height: 1, backgroundColor: colors.line },
  hit: { width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
  dot: { borderRadius: 999, backgroundColor: colors.surfaceRaised, borderWidth: 1.5, borderColor: colors.control },
  dotOn: { backgroundColor: colors.control, borderColor: colors.control },
});
