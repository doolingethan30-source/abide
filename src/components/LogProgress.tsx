import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { withAlpha } from '@/theme/glass';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import { Text } from './Text';

/** A thin gradient ribbon showing how many sections of today she has filled in. */
export function LogProgress({ done, total }: { done: number; total: number }) {
  const { solid: c } = useTheme();
  const pct = Math.max(0, Math.min(1, total ? done / total : 0));
  return (
    <View style={styles.row} accessible accessibilityLabel={`${done} of ${total} sections logged`}>
      <View style={[styles.track, { backgroundColor: withAlpha(c.line, 0.9) }]}>
        <Svg width="100%" height={6} preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="logbar" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={c.blushDeep} />
              <Stop offset="1" stopColor={c.lavenderInk} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={`${pct * 100}%`} height={6} rx={3} fill="url(#logbar)" />
        </Svg>
      </View>
      <Text variant="caption" color="textMuted">{done} of {total} sections</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
});
