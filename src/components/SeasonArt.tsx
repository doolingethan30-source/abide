import { ReactNode, useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { PARTNER_SEASONS, SeasonKey } from '@/content/partnerSeasons';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useColors } from '@/theme/ThemeProvider';
import { Botanical, Motif } from './Botanical';

const NATIVE = Platform.OS !== 'web';

/** A slow, barely-there drift, like a leaf on still air. */
function Drift({ children, amount = 4, period = 4200 }: { children: ReactNode; amount?: number; period?: number }) {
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
      style={{
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [amount, -amount] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-1.5deg', '1.5deg'] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

const COMPANION: Record<Motif, Motif> = {
  moon: 'sprig', seed: 'fern', bloom: 'sprig', olive: 'branch', lily: 'fern', sprig: 'seed', nest: 'olive', sun: 'branch', fern: 'sprig', branch: 'olive',
};

/**
 * An editorial botanical panel for a season: a soft tint, a large line
 * drawing set to the right (drifting very gently), a faint companion
 * drawing, and a fine horizon line. Theme colours throughout.
 */
export function SeasonArt({ season, height = 170, rounded = 28, motif: motifIn, tone: toneIn }: { season?: SeasonKey; height?: number; rounded?: number; motif?: Motif; tone?: 'sage' | 'blush' | 'lavender' }) {
  const c = useColors();
  const s = season ? PARTNER_SEASONS[season] : null;
  const motif = motifIn ?? s?.motif ?? 'sprig';
  const tone = toneIn ?? s?.tone ?? 'sage';
  const bg = c[tone];
  const ink = tone === 'sage' ? c.sageInk : tone === 'lavender' ? c.lavenderInk : c.blushDeep;
  const big = height * 1.08;
  return (
    <View style={[styles.panel, { height, borderRadius: rounded, backgroundColor: bg }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={height} style={StyleSheet.absoluteFill} viewBox={`0 0 320 ${height}`} preserveAspectRatio="none">
        <Path d={`M0 ${height * 0.78} C 90 ${height * 0.7} 200 ${height * 0.86} 320 ${height * 0.74}`} stroke={ink} strokeOpacity={0.22} strokeWidth={1} fill="none" />
        <Circle cx={36} cy={height * 0.24} r={2} fill={ink} fillOpacity={0.35} />
        <Circle cx={58} cy={height * 0.14} r={1.3} fill={ink} fillOpacity={0.3} />
        <Circle cx={120} cy={height * 0.3} r={1.6} fill={ink} fillOpacity={0.25} />
      </Svg>
      <View style={[styles.companion, { left: -height * 0.12, bottom: -height * 0.18 }]}>
        <Botanical motif={COMPANION[motif]} size={height * 0.75} tone={tone} opacity={0.35} />
      </View>
      <View style={[styles.hero, { right: -big * 0.06, top: (height - big) / 2 }]}>
        <Drift>
          <Botanical motif={motif} size={big} tone={tone} />
        </Drift>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { overflow: 'hidden' },
  companion: { position: 'absolute' },
  hero: { position: 'absolute' },
});
