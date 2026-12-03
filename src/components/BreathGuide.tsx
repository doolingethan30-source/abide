import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

const NATIVE = Platform.OS !== 'web';

/** A gentle breathing circle: in for four, out for six. */
export function BreathGuide() {
  const { solid: c } = useTheme();
  const reduce = useReduceMotion();
  const [scale] = useState(() => new Animated.Value(0.62));
  const [label, setLabel] = useState('Breathe in');
  useEffect(() => {
    if (reduce) return;
    let alive = true;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
        Animated.timing(scale, { toValue: 0.62, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      ]),
    );
    loop.start();
    const timers: ReturnType<typeof setTimeout>[] = [];
    const tick = () => {
      if (!alive) return;
      setLabel('Breathe in');
      timers.push(setTimeout(() => alive && setLabel('Slowly out'), 4000));
      timers.push(setTimeout(tick, 10000));
    };
    tick();
    return () => {
      alive = false;
      loop.stop();
      timers.forEach(clearTimeout);
    };
  }, [scale, reduce]);
  return (
    <View style={styles.breath} accessibilityLabel="Breathing guide: in for four, out for six">
      <Animated.View style={[styles.orb, { backgroundColor: c.lavender, borderColor: c.lavenderInk, transform: [{ scale }] }]} />
      <Text variant="smallMedium" style={styles.breathText}>{reduce ? 'In for four, out for six' : label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  breath: { alignItems: 'center', justifyContent: 'center', height: 170, gap: 8 },
  orb: { position: 'absolute', top: 6, width: 130, height: 130, borderRadius: 65, borderWidth: 2, opacity: 0.9 },
  breathText: { position: 'absolute', bottom: 0 },
});
