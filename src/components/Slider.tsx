import { useState } from 'react';
import { useHoldBackSwipe } from '@/hooks/useEdgeOnlyBackSwipe';
import { GestureResponderEvent, LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { HIT, space } from '@/theme/tokens';
import { Text } from './Text';

interface Props {
  label: string;
  value: number; // 0–100
  onChange: (v: number) => void;
  left: string;
  right: string;
}

/** A simple 0–100 slider: drag or tap; screen readers swipe up and down to adjust. */
export function Slider({ label, value, onChange, left, right }: Props) {
  const styles = useThemed(makeStyles);
  const holdBack = useHoldBackSwipe();
  const [w, setW] = useState(1);
  // While dragging, only this slider moves; the app updates once she lets go, so it stays smooth.
  const [drag, setDrag] = useState<number | null>(null);
  const shown = drag ?? value;
  const at = (e: GestureResponderEvent) => setDrag(Math.round(Math.min(1, Math.max(0, e.nativeEvent.locationX / w)) * 100));
  const grab = (e: GestureResponderEvent) => {
    holdBack(true);
    at(e);
  };
  const release = () => {
    holdBack(false);
    if (drag !== null) onChange(drag);
    setDrag(null);
  };
  return (
    <View style={styles.root}>
      <View style={styles.labels}>
        <Text variant="smallMedium">{label}</Text>
        <Text variant="small" color="textMuted">{shown}%</Text>
      </View>
      <View
        style={styles.hit}
        onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width || 1)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={grab}
        onResponderMove={at}
        onResponderRelease={release}
        onResponderTerminate={release}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: shown }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onChange(Math.min(100, Math.max(0, value + (e.nativeEvent.actionName === 'increment' ? 10 : -10))))}
      >
        <View style={styles.track} pointerEvents="none">
          <View style={[styles.fill, { width: `${shown}%` }]} />
        </View>
        <View pointerEvents="none" style={[styles.thumb, { left: (shown / 100) * w - 13 }]} />
      </View>
      <View style={styles.labels}>
        <Text variant="caption" color="textMuted">{left}</Text>
        <Text variant="caption" color="textMuted">{right}</Text>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: space.xxs },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  hit: { height: HIT, justifyContent: 'center' },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.progressTrack, overflow: 'hidden' },
  fill: { height: 8, backgroundColor: colors.control },
  thumb: {
    position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: colors.surfaceRaised,
    borderWidth: 2, borderColor: colors.control, top: (HIT - 26) / 2,
  },
});
