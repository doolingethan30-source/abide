import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { Phase } from '@/domain/cycle';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { withAlpha } from '@/theme/glass';
import { useTheme } from '@/theme/ThemeProvider';
import { duration, ease } from '@/theme/motion';
import { fonts } from '@/theme/tokens';
import { Text } from './Text';

interface Props {
  cycleLength: number;
  periodLength: number;
  ovulationDay: number; // cycle day
  cycleDay: number;
  /** e.g. "Next period in about 15 days", shown when she taps the ring */
  nextLine: string;
  size?: number;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function polar(cx: number, cy: number, r: number, angle: number) {
  const a = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arc(cx: number, cy: number, r: number, start: number, end: number) {
  const s = polar(cx, cy, r, end);
  const e = polar(cx, cy, r, start);
  const large = end - start <= 180 ? 0 : 1;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
}

/**
 * Abide's signature cycle ring. From the outside in:
 *  - the four phases as soft, rounded arcs,
 *  - a fine progress ring that fills to today,
 *  - a quiet day dial (a tick per day, longer each week),
 *  - a glass centre showing the cycle day (tap to see the next period).
 * Today glows on the phase ring and breathes gently. Movement is skipped when
 * the phone asks to reduce motion. Uses the same cycle numbers as before.
 */
export function CycleRing({ cycleLength, periodLength, ovulationDay, cycleDay, nextLine, size = 212 }: Props) {
  const { solid: c, scheme, glass } = useTheme();
  const reduceMotion = useReduceMotion();
  const len = Math.max(cycleLength, cycleDay, 1);
  const day = Math.min(cycleDay, len);
  const deg = (d: number) => (d / len) * 360;

  const cx = size / 2;
  const cy = size / 2;
  const rPhase = size / 2 - 14;
  const rProgress = rPhase - 13;
  const rTicks = rProgress - 7;
  const rCentre = rTicks - 8;
  const gap = 3.2;

  const segments = ([
    { phase: 'menstrual', from: 0, to: periodLength, color: c.period },
    { phase: 'follicular', from: periodLength, to: Math.max(periodLength, ovulationDay - 3), color: c.fertile },
    { phase: 'ovulation', from: Math.max(periodLength, ovulationDay - 3), to: Math.min(len, ovulationDay + 1), color: c.ovulation },
    { phase: 'luteal', from: Math.min(len, ovulationDay + 1), to: len, color: c.lavenderDeep },
  ] as { phase: Phase; from: number; to: number; color: string }[]).filter((s) => s.to > s.from);

  // Progress and the glowing marker ease to today when the day changes.
  const [progress] = useState(() => new Animated.Value(reduceMotion ? day : 0));
  const [pulse] = useState(() => new Animated.Value(0));
  const [showNext, setShowNext] = useState(false);
  const [swap] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(day);
      return;
    }
    Animated.timing(progress, { toValue: day, duration: 1100, delay: 120, easing: ease.out, useNativeDriver: false }).start();
  }, [day, progress, reduceMotion]);

  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reduceMotion]);

  const toggle = () => {
    const next = !showNext;
    if (reduceMotion) {
      setShowNext(next);
      return;
    }
    Animated.timing(swap, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setShowNext(next);
      Animated.timing(swap, { toValue: 1, duration: duration.base, easing: ease.out, useNativeDriver: true }).start();
    });
  };

  const circumference = 2 * Math.PI * rProgress;
  const dashOffset = progress.interpolate({ inputRange: [0, len], outputRange: [circumference, 0], extrapolate: 'clamp' });
  const rotation = progress.interpolate({ inputRange: [0, len], outputRange: ['0deg', '360deg'], extrapolate: 'clamp' });
  const markerAngleDay = Math.max(0.5, day - 0.5);
  const markerOffset = deg(markerAngleDay) - deg(day); // centre the marker in today's slot

  const dark = scheme === 'dark';
  const accent = c.control;
  const centreFill = glass ? withAlpha(dark ? '#FFFFFF' : '#FFFFFF', dark ? 0.06 : 0.45) : c.surfaceRaised;

  return (
    <Pressable
      onPress={toggle}
      accessibilityRole="button"
      accessibilityLabel={`Cycle day ${cycleDay} of about ${cycleLength}. ${nextLine}.`}
      accessibilityHint="Switches between your cycle day and your next period"
      style={({ pressed }) => [{ width: size, height: size }, pressed && styles.pressed]}
    >
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="centre" cx="50%" cy="40%" r="60%">
            <Stop offset="0" stopColor={dark ? '#FFFFFF' : '#FFFFFF'} stopOpacity={dark ? 0.08 : 0.7} />
            <Stop offset="1" stopColor={dark ? '#FFFFFF' : '#FFFFFF'} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="aura" cx="50%" cy="50%" r="50%">
            <Stop offset="0.55" stopColor={c.blush} stopOpacity={dark ? 0.16 : 0.55} />
            <Stop offset="1" stopColor={c.lavender} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="prog" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={c.blushDeep} />
            <Stop offset="1" stopColor={c.lavenderInk} />
          </LinearGradient>
        </Defs>

        {/* A soft glow behind the whole ring */}
        <Circle cx={cx} cy={cy} r={size / 2} fill="url(#aura)" />

        {/* Faint outer halo and track */}
        <Circle cx={cx} cy={cy} r={rPhase + 9} fill="none" stroke={withAlpha(accent, dark ? 0.12 : 0.08)} strokeWidth={1} />
        <Circle cx={cx} cy={cy} r={rPhase} fill="none" stroke={withAlpha(c.line, 0.9)} strokeWidth={12} />

        {/* The four phases */}
        {segments.map((s) => (
          <Path
            key={s.phase}
            d={arc(cx, cy, rPhase, deg(s.from) + gap / 2, deg(s.to) - gap / 2)}
            stroke={s.color}
            strokeWidth={12}
            strokeLinecap="round"
            fill="none"
          />
        ))}

        {/* Progress to today */}
        <Circle cx={cx} cy={cy} r={rProgress} fill="none" stroke={withAlpha(c.line, 0.8)} strokeWidth={3} />
        <G rotation={-90} origin={`${cx}, ${cy}`}>
          <AnimatedCircle
            cx={cx}
            cy={cy}
            r={rProgress}
            fill="none"
            stroke="url(#prog)"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={dashOffset}
          />
        </G>

        {/* Day dial */}
        {Array.from({ length: len }, (_, i) => {
          const a = deg(i);
          const long = i % 7 === 0;
          const p1 = polar(cx, cy, rTicks, a);
          const p2 = polar(cx, cy, rTicks - (long ? 6 : 3), a);
          return (
            <Line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={i < day ? accent : c.textFaint}
              strokeOpacity={i < day ? 0.75 : 0.45}
              strokeWidth={long ? 1.5 : 1}
              strokeLinecap="round"
            />
          );
        })}

        {/* Glass centre */}
        <Circle cx={cx} cy={cy} r={rCentre} fill={centreFill} stroke={withAlpha('#FFFFFF', dark ? 0.12 : 0.8)} strokeWidth={1} />
        <Circle cx={cx} cy={cy} r={rCentre} fill="url(#centre)" />
      </Svg>

      {/* Today's marker: rides the phase ring, glowing and breathing gently */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ rotate: rotation }, { rotate: `${markerOffset}deg` }] }]}>
        <View style={[styles.markerSlot, { left: cx - 14, top: cy - rPhase - 14 }]}>
          <Animated.View
            style={[
              styles.halo,
              {
                backgroundColor: withAlpha(accent, dark ? 0.4 : 0.3),
                opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
                transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.15] }) }],
              },
            ]}
          />
          <View style={[styles.dot, { backgroundColor: c.surfaceRaised, borderColor: accent, shadowColor: accent }]} />
        </View>
      </Animated.View>

      {/* Centre text */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.centre]}>
        <Animated.View style={[styles.centreInner, { opacity: swap, transform: [{ scale: swap.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }] }]}>
          {showNext ? (
            <>
              <Text variant="caption" color="sageInk" style={styles.kickerSmall}>NEXT PERIOD</Text>
              <Text center color="text" style={[styles.next, { maxWidth: rCentre * 1.55 }]}>{nextLine.replace(/^Next period /i, '').replace(/\.$/, '')}</Text>
            </>
          ) : (
            <>
              <Text variant="caption" color="sageInk" style={styles.kicker}>DAY</Text>
              <Text style={styles.number}>{cycleDay}</Text>
              <Text variant="caption" color="textMuted">of {cycleLength}</Text>
            </>
          )}
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { transform: [{ scale: 0.97 }] },
  markerSlot: { position: 'absolute', width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 28, height: 28, borderRadius: 14 },
  dot: {
    width: 16, height: 16, borderRadius: 8, borderWidth: 3,
    shadowOpacity: 0.7, shadowRadius: 6, shadowOffset: { width: 0, height: 0 }, elevation: 4,
  },
  centre: { alignItems: 'center', justifyContent: 'center' },
  centreInner: { alignItems: 'center' },
  kicker: { letterSpacing: 2 },
  kickerSmall: { letterSpacing: 1, fontSize: 11 },
  number: { fontFamily: fonts.serif, fontSize: 48, lineHeight: 54, letterSpacing: -1 },
  next: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 21 },
});
