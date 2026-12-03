import { BlurView } from 'expo-blur';
import { useEffect, useId, useState } from 'react';
import { Animated, LayoutChangeEvent, Platform, StyleSheet, View } from 'react-native';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { duration, ease } from '@/theme/motion';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { blurIntensity, withAlpha } from '@/theme/glass';
import { useTheme } from '@/theme/ThemeProvider';
import { radius as radii } from '@/theme/tokens';

/**
 * Everything that makes a panel read as real glass, layered inside it:
 *  1. backdrop blur (iPhone and web; Android uses the layers below alone so
 *     scrolling stays smooth),
 *  2. a luminous top-to-bottom gradient: bright at the top edge, a touch of
 *     depth at the bottom,
 *  3. a faint diagonal reflection,
 *  4. a thin inner highlight just inside the edge,
 *  5. a soft band of light that sweeps across once as the panel appears
 *     (and again when `replay` changes), like light catching glass.
 * The panel's own background (already translucent from the theme) sits
 * underneath. The layers are clipped to the panel's corners here, so the
 * panel itself keeps its shadow. Renders nothing when glass is off.
 */
export function GlassLayer({ strong = false, radius = radii.md, replay }: { strong?: boolean; radius?: number; replay?: unknown }) {
  const { glass, scheme } = useTheme();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (!glass) return null;
  const dark = scheme === 'dark';
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
      {Platform.OS !== 'android' && glass.blur > 0 && (
        <BlurView
          intensity={blurIntensity(glass.blur, strong)}
          tint={dark ? 'systemUltraThinMaterialDark' : 'systemUltraThinMaterialLight'}
          style={StyleSheet.absoluteFill}
        />
      )}
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id={`d${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.1 : 0.42} />
            <Stop offset="0.38" stopColor="#FFFFFF" stopOpacity={dark ? 0.02 : 0.08} />
            <Stop offset="1" stopColor={dark ? '#000000' : '#5C6B56'} stopOpacity={dark ? 0.16 : 0.06} />
          </LinearGradient>
          <LinearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0.28" stopColor="#FFFFFF" stopOpacity={0} />
            <Stop offset="0.36" stopColor="#FFFFFF" stopOpacity={dark ? 0.05 : 0.16} />
            <Stop offset="0.42" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#d${id})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#r${id})`} />
      </Svg>
      <Sheen dark={dark} replay={replay} />
      <View
        style={[
          StyleSheet.absoluteFill,
          { margin: 1, borderRadius: Math.max(0, radius - 1), borderWidth: 1, borderColor: withAlpha('#FFFFFF', dark ? 0.08 : 0.38) },
        ]}
      />
    </View>
  );
}

/** The sweep of light: one pass, on the native thread, skipped with reduced motion. */
function Sheen({ dark, replay }: { dark: boolean; replay?: unknown }) {
  const reduce = useReduceMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [width, setWidth] = useState(0);
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce || width === 0) return;
    v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration: duration.sheen, delay: 220, easing: ease.inOut, useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [v, width, reduce, replay]);
  if (reduce) return null;
  const band = Math.max(90, width * 0.45);
  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}>
      {width > 0 && (
        <Animated.View
          style={{
            position: 'absolute', top: -40, bottom: -40, width: band,
            opacity: v.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-band * 1.4, width + band * 0.4] }) }, { rotate: '18deg' }],
          }}
        >
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
                <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={dark ? 0.09 : 0.3} />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill={`url(#s${id})`} />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}

/**
 * The luminous edge and soft, deep shadow that lift a glass panel off the
 * background (empty when glass is off). Not clipped, so the shadow shows.
 */
export function useGlassFrame() {
  const { glass, scheme } = useTheme();
  if (!glass) return null;
  const dark = scheme === 'dark';
  return {
    borderWidth: 1,
    borderColor: withAlpha('#FFFFFF', dark ? 0.16 : 0.85),
    shadowColor: dark ? '#000000' : '#2E3B2A',
    shadowOpacity: dark ? 0.45 : 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
  };
}
