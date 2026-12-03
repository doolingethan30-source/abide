import { ReactNode, useEffect, useId, useState } from 'react';
import { Animated, Easing, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { InsightTopic } from '@/domain/insightTopics';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { mix } from '@/theme/color';
import { useTheme } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { Botanical } from './Botanical';

type Tone = 'sage' | 'blush' | 'lavender';

/** The colours a tone is drawn in: a tint, a gradient pair, and the inks for line and highlight. */
export function toneColors(c: Palette, tone: Tone) {
  const base = c[tone];
  const ink = tone === 'sage' ? c.sageInk : tone === 'lavender' ? c.lavenderInk : c.blushDeep;
  const accent = tone === 'blush' ? c.sageDeep : c.blushDeep;
  return {
    ink,
    accent,
    /** top-left of a cover */
    from: mix(base, c.surfaceRaised, 0.38),
    /** bottom-right of a cover */
    to: mix(base, tone === 'blush' ? c.lavender : tone === 'sage' ? c.blush : c.blush, 0.32),
    tint: base,
    ink2: tone === 'lavender' ? c.lavenderDeep : tone === 'sage' ? c.sageDeep : c.blushDeep,
  };
}

interface Ink {
  stroke: string;
  fill: string;
  accent: string;
  soft: string;
  /** accent as a soft fill */
  fa: string;
  w: number;
}

const drop = (x: number, y: number, s: number, ink: Ink, key: string, filled = true) => (
  <Path
    key={key}
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -1 C 0.55 -0.25 0.9 0.15 0.9 0.5 A0.9 0.9 0 0 1 -0.9 0.5 C -0.9 0.15 -0.55 -0.25 0 -1 Z"
    fill={filled ? ink.accent : ink.fill}
    stroke={ink.stroke}
    strokeWidth={ink.w / s}
    strokeLinejoin="round"
  />
);

const sparkle = (x: number, y: number, r: number, color: string, key: string) => (
  <Path key={key} d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} fill={color} />
);

/** One illustration per topic, on a 120 × 120 canvas, in one fine line with a soft tint. */
function draw(topic: InsightTopic, ink: Ink): ReactNode {
  const line = { stroke: ink.stroke, strokeWidth: ink.w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (topic) {
    case 'hormones':
      return [
        <Path key="a" d="M8 74 C 26 18 48 16 62 58 S 96 108 114 40" fill="none" {...line} />,
        <Path key="b" d="M8 94 C 28 96 46 90 62 52 S 98 26 114 66" fill="none" {...line} stroke={ink.accent} />,
        <Circle key="c1" cx={62} cy={56} r={7} fill={ink.fill} {...line} />,
        <Circle key="c2" cx={22} cy={52} r={3.6} fill={ink.fa} />,
        <Circle key="c3" cx={96} cy={86} r={4.6} fill={ink.fill} {...line} />,
        <Circle key="c4" cx={100} cy={20} r={2.4} fill={ink.fa} />,
        <Circle key="c5" cx={38} cy={108} r={2.2} fill={ink.stroke} />,
      ];
    case 'cravings':
      return [
        <Path key="f" d="M60 32 C 84 32 100 56 92 82 C 88 98 72 108 60 108 C 48 108 32 98 28 82 C 20 56 36 32 60 32 Z" fill={ink.fa} {...line} />,
        <Path key="f2" d="M60 44 C 74 50 80 70 72 92" fill="none" {...line} strokeOpacity={0.55} />,
        <Path key="f3" d="M46 58 C 42 70 46 84 52 94" fill="none" {...line} strokeOpacity={0.55} />,
        <Path key="s" d="M60 32 C 60 24 62 20 68 14" fill="none" {...line} />,
        <Path key="l" d="M62 26 C 74 12 92 14 98 24 C 86 34 70 34 62 26 Z" fill={ink.fill} {...line} />,
        <Circle key="b1" cx={20} cy={88} r={7} fill={ink.fill} {...line} />,
        <Circle key="b2" cx={106} cy={96} r={5} fill={ink.fill} {...line} />,
        sparkle(24, 30, 6, ink.accent, 'sp'),
      ];
    case 'mood':
      return [
        <Circle key="sun" cx={74} cy={44} r={18} fill={ink.fa} {...line} />,
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (Math.PI / 4) * i - Math.PI / 2;
          return <Path key={`r${i}`} d={`M${74 + Math.cos(a) * 24} ${44 + Math.sin(a) * 24} L${74 + Math.cos(a) * 31} ${44 + Math.sin(a) * 31}`} fill="none" {...line} />;
        }),
        <Path key="cl" d="M28 98 C 10 98 10 72 32 72 C 34 54 62 50 68 68 C 86 64 98 80 90 94 C 88 98 84 98 80 98 Z" fill={ink.fill} {...line} />,
        <Path key="cl2" d="M40 86 C 46 82 54 82 58 86" fill="none" {...line} strokeOpacity={0.5} />,
      ];
    case 'sleep':
      return [
        <Path key="m" d="M72 16 A 38 38 0 1 0 104 78 A 31 31 0 1 1 72 16 Z" fill={ink.fill} {...line} />,
        sparkle(98, 30, 8, ink.accent, 's1'),
        sparkle(22, 36, 5, ink.accent, 's2'),
        sparkle(36, 100, 4, ink.stroke, 's3'),
        <Path key="z1" d="M84 86 H98 L84 102 H98" fill="none" {...line} />,
        <Path key="z2" d="M64 98 H72 L64 108 H72" fill="none" {...line} strokeOpacity={0.6} />,
      ];
    case 'pain':
      return [
        <Path key="cup" d="M28 56 H84 C 84 84 74 100 56 100 C 38 100 28 84 28 56 Z" fill={ink.fill} {...line} />,
        <Path key="h" d="M84 62 C 102 60 102 84 80 86" fill="none" {...line} />,
        <Path key="sa" d="M20 106 H92" fill="none" {...line} />,
        <Path key="st1" d="M44 46 C 38 38 50 34 44 24" fill="none" {...line} />,
        <Path key="st2" d="M58 46 C 52 36 64 32 58 20" fill="none" {...line} stroke={ink.accent} />,
        <Path key="st3" d="M72 46 C 66 38 78 34 72 26" fill="none" {...line} />,
        <Path key="hrt" d="M56 88 C 44 78 42 68 49 66 C 53 65 56 68 56 70 C 56 68 59 65 63 66 C 70 68 68 78 56 88 Z" fill={ink.fa} stroke="none" />,
      ];
    case 'energy':
      return [
        <Circle key="s" cx={60} cy={58} r={20} fill={ink.fa} {...line} />,
        ...Array.from({ length: 12 }, (_, i) => {
          const a = (Math.PI / 6) * i;
          const long = i % 2 === 0;
          return <Path key={`r${i}`} d={`M${60 + Math.cos(a) * 28} ${58 + Math.sin(a) * 28} L${60 + Math.cos(a) * (long ? 42 : 36)} ${58 + Math.sin(a) * (long ? 42 : 36)}`} fill="none" {...line} />;
        }),
        <Path key="l1" d="M20 112 C 26 100 36 96 46 98 C 42 108 32 114 20 112 Z" fill={ink.fill} {...line} />,
        <Path key="l2" d="M100 112 C 94 100 84 96 74 98 C 78 108 88 114 100 112 Z" fill={ink.fill} {...line} />,
      ];
    case 'fertility':
      return [
        <Ellipse key="o" cx={60} cy={60} rx={46} ry={46} fill="none" stroke={ink.stroke} strokeWidth={ink.w * 0.8} strokeDasharray="1 6" strokeLinecap="round" />,
        <Circle key="egg" cx={98} cy={30} r={7} fill={ink.fa} {...line} />,
        <Circle key="egg2" cx={98} cy={30} r={2.4} fill={ink.fill} />,
        <Path key="st" d="M60 108 C 60 96 59 88 60 78" fill="none" {...line} />,
        <Path key="pl" d="M40 56 C 40 74 50 80 60 80 C 50 70 46 62 40 56 Z" fill={ink.fill} {...line} />,
        <Path key="pr" d="M80 56 C 80 74 70 80 60 80 C 70 70 74 62 80 56 Z" fill={ink.fill} {...line} />,
        <Path key="pc" d="M60 80 C 46 70 46 50 60 34 C 74 50 74 70 60 80 Z" fill={ink.fa} {...line} />,
        <Path key="lf" d="M60 100 C 50 98 42 92 40 84 C 50 84 58 90 60 100 Z" fill={ink.fill} {...line} />,
      ];
    case 'skin':
      return [
        drop(50, 66, 30, ink, 'd1'),
        drop(88, 48, 16, ink, 'd2', false),
        drop(30, 28, 11, ink, 'd3', false),
        <Path key="l" d="M70 112 C 70 94 82 84 100 84 C 100 100 88 112 70 112 Z" fill={ink.fill} {...line} />,
        <Path key="lm" d="M72 110 C 82 102 90 96 98 88" fill="none" {...line} strokeOpacity={0.6} />,
      ];
    case 'digestion':
      return [
        <Path key="w1" d="M10 50 C 28 38 40 62 60 50 S 92 38 110 50" fill="none" {...line} />,
        <Path key="w2" d="M10 70 C 28 58 40 82 60 70 S 92 58 110 70" fill="none" {...line} stroke={ink.accent} />,
        <Path key="w3" d="M10 90 C 28 78 40 102 60 90 S 92 78 110 90" fill="none" {...line} />,
        <Path key="l1" d="M60 30 C 48 26 40 16 40 8 C 52 10 60 18 60 30 Z" fill={ink.fill} {...line} />,
        <Path key="l2" d="M60 30 C 72 26 80 16 80 8 C 68 10 60 18 60 30 Z" fill={ink.fill} {...line} />,
      ];
    case 'breasts':
      return [
        <Path key="h" d="M60 102 C 18 72 22 32 46 32 C 55 32 60 38 60 44 C 60 38 65 32 74 32 C 98 32 102 72 60 102 Z" fill={ink.fill} {...line} />,
        <Path key="hi" d="M40 50 C 38 58 40 64 44 70" fill="none" {...line} strokeOpacity={0.5} />,
        <Path key="l1" d="M92 96 C 92 84 100 76 112 76 C 112 88 104 96 92 96 Z" fill={ink.fa} {...line} />,
        <Path key="l2" d="M28 100 C 28 90 22 84 12 84 C 12 94 18 100 28 100 Z" fill={ink.fa} {...line} />,
        sparkle(100, 24, 6, ink.accent, 'sp'),
      ];
    case 'flow':
      return [
        drop(58, 62, 34, ink, 'd1'),
        drop(96, 82, 13, ink, 'd2', false),
        drop(22, 90, 9, ink, 'd3', false),
        <Path key="r1" d="M30 108 C 46 112 70 112 92 106" fill="none" {...line} strokeOpacity={0.55} />,
        <Path key="m" d="M92 22 A 12 12 0 1 0 102 40 A 9 9 0 1 1 92 22 Z" fill={ink.fill} {...line} />,
      ];
    case 'body':
      return null;
  }
}

/**
 * The illustration for an insight topic, in theme colours: hormones as two
 * crossing waves, cravings as a fig, mood as sun through cloud, sleep as moon
 * and stars, aches as a warm cup, energy as a sunburst, fertility as a bud
 * with its dotted orbit, and so on. Never emoji.
 */
export function TopicArt({ topic, size = 96, tone = 'sage', opacity = 1 }: { topic: InsightTopic; size?: number; tone?: Tone; opacity?: number }) {
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  if (topic === 'body') return <Botanical motif="sprig" size={size} tone={tone} opacity={opacity} />;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" opacity={opacity} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {draw(topic, { stroke: t.ink, fill: t.tint, accent: t.accent, soft: t.from, fa: mix(t.accent, t.tint, 0.55), w: 1.7 })}
    </Svg>
  );
}

const NATIVE = Platform.OS !== 'web';

/** A slow, barely-there float, like a petal on still air. Off with Reduce Motion. */
export function Float({ children, amount = 5, period = 4800, style }: { children: ReactNode; amount?: number; period?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: period, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
        Animated.timing(v, { toValue: 0, duration: period, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, reduce, period]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        style,
        { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [amount, -amount] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '2deg'] }) }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * The painted ground of an insight cover: a diagonal wash of two tones, a
 * soft glow, an organic blob behind the illustration and a few hairline arcs,
 * like a page of a printed wellness magazine. Fills its parent.
 */
export function CoverGround({ tone, variant = 0 }: { tone: Tone; variant?: number }) {
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const blobs = [
    'M62 6 C 86 -2 108 18 104 44 C 100 70 112 84 88 98 C 62 112 36 100 30 76 C 24 52 38 14 62 6 Z',
    'M70 10 C 98 8 112 34 100 58 C 90 80 98 100 70 106 C 44 112 20 92 26 62 C 30 34 46 12 70 10 Z',
    'M56 4 C 84 10 104 30 98 58 C 94 82 80 108 52 104 C 24 100 12 74 22 48 C 30 24 38 0 56 4 Z',
  ];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={t.from} />
          <Stop offset="1" stopColor={t.to} />
        </LinearGradient>
        <RadialGradient id={`r${id}`} cx="0.82" cy="0.18" rx="0.7" ry="0.7">
          <Stop offset="0" stopColor={c.surfaceRaised} stopOpacity={0.75} />
          <Stop offset="1" stopColor={c.surfaceRaised} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d="M0 0 H100 V100 H0 Z" fill={`url(#g${id})`} />
      <Path d="M0 0 H100 V100 H0 Z" fill={`url(#r${id})`} />
      <G opacity={0.55}>
        <Path d={blobs[variant % blobs.length]} fill={t.tint} transform="translate(8 14) scale(0.92)" />
      </G>
      <Path d="M-4 84 C 24 70 52 98 104 70" stroke={t.ink} strokeOpacity={0.22} strokeWidth={0.35} fill="none" />
      <Path d="M-4 92 C 30 80 60 104 104 82" stroke={t.ink} strokeOpacity={0.14} strokeWidth={0.35} fill="none" />
    </Svg>
  );
}

/** A small round-cornered tile holding a topic drawing, for lists. */
export function TopicBadge({ topic, size = 64, tone = 'sage' }: { topic: InsightTopic; size?: number; tone?: Tone }) {
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size * 0.36, backgroundColor: t.from }]}>
      <View style={{ position: 'absolute', right: -size * 0.18, top: -size * 0.18, width: size * 0.7, height: size * 0.7, borderRadius: size, backgroundColor: t.tint, opacity: 0.6 }} />
      <TopicArt topic={topic} size={size * 0.82} tone={tone} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
