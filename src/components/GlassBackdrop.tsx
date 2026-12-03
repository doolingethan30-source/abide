import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Image, LayoutChangeEvent, Platform, StyleSheet, View } from 'react-native';
import { Backdrop, backgroundFor } from '@/content/photos';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { photoOffset, washFor } from '@/theme/outdoor';
import { skyWash } from '@/theme/sky';
import { localISODate } from '@/domain/dates';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { glowAlpha, glowColors } from '@/theme/glass';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * The immersive background the glass sits on: a soft wash from cream into
 * the theme's sage, with gentle glows of its colours. Drawn once per screen,
 * behind everything; nothing on it moves, so scrolling stays smooth.
 */
export function GlassBackdrop() {
  const { solid, glass, scheme, active } = useTheme();
  const photo = backgroundFor(localISODate());
  if (photo) return <PhotoBackdrop photo={photo} />;
  if (!glass) return active.sky ? <SkyBackdrop sky={active.sky} /> : null;
  const [a, b, c] = glowColors(solid);
  const alpha = glowAlpha(glass.intensity);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="wash" x1="0" y1="0" x2="0.3" y2="1">
            <Stop offset="0" stopColor={solid.background} stopOpacity={1} />
            <Stop offset="1" stopColor={solid.sageDeep} stopOpacity={alpha * 0.9} />
          </LinearGradient>
          <RadialGradient id="g1" cx="10%" cy="8%" r="65%">
            <Stop offset="0" stopColor={a} stopOpacity={alpha} />
            <Stop offset="1" stopColor={a} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="g2" cx="100%" cy="42%" r="60%">
            <Stop offset="0" stopColor={b} stopOpacity={alpha} />
            <Stop offset="1" stopColor={b} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="g3" cx="15%" cy="92%" r="60%">
            <Stop offset="0" stopColor={c} stopOpacity={alpha * 0.8} />
            <Stop offset="1" stopColor={c} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="g4" cx="88%" cy="88%" r="45%">
            <Stop offset="0" stopColor={a} stopOpacity={alpha * 0.9} />
            <Stop offset="1" stopColor={a} stopOpacity={0} />
          </RadialGradient>
          {/* A soft beam of light across the page, so the glass has something to catch. */}
          <LinearGradient id="beam" x1="0" y1="0" x2="1" y2="0.6">
            <Stop offset="0.2" stopColor="#FFFFFF" stopOpacity={0} />
            <Stop offset="0.42" stopColor="#FFFFFF" stopOpacity={scheme === 'dark' ? 0.05 : 0.28} />
            <Stop offset="0.62" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={solid.background} />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#wash)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#g1)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#g2)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#g3)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#g4)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#beam)" />
      </Svg>
    </View>
  );
}

/**
 * Her photo behind the whole screen, like looking out of a window. It is
 * softened with the page colour (gently tinted by the photo itself) only as
 * much as that photo needs for words to read clearly: bright skies stay vivid,
 * darker scenes get a little more. It drifts very slowly, like light moving
 * outside; that stops for anyone who prefers reduced motion.
 */
function PhotoBackdrop({ photo }: { photo: Backdrop }) {
  const { solid, scheme } = useTheme();
  const reduce = useReduceMotion();
  // Sized from the screen's own frame (on a computer, the demo is a phone-width column).
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (Math.round(w) !== width || Math.round(h) !== height) setSize({ width: Math.round(w), height: Math.round(h) });
  };
  const top = photoOffset(width, height, photo.tone.focus);
  const wash = useMemo(() => washFor(solid, scheme, photo.tone), [solid, scheme, photo.tone]);
  const [drift] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) return;
    const native = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, { toValue: 1, duration: 28000, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
        Animated.timing(drift, { toValue: 0, duration: 28000, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [drift, reduce]);
  const motion = {
    transform: [
      { scale: drift.interpolate({ inputRange: [0, 1], outputRange: [1.04, 1.1] }) },
      { translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] }) },
    ],
  };
  return (
    <View pointerEvents="none" onLayout={onLayout} style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* A soft, blurred copy fills any space below the photo, behind the sheet. */}
      <Image source={photo.source} resizeMode="cover" blurRadius={24} style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors />
      {width > 0 && <Animated.Image
        source={photo.source}
        resizeMode="cover"
        style={[{ position: 'absolute', left: 0, top, width, height: (width * 16) / 9 }, motion]}
        accessibilityIgnoresInvertColors
      />}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="photoWash" x1="0" y1="0" x2="0" y2="1">
            {wash.stops.map(([offset, opacity]) => (
              <Stop key={offset} offset={offset} stopColor={wash.color} stopOpacity={opacity} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#photoWash)" />
      </Svg>
    </View>
  );
}

/**
 * A photo theme's sky: the colour of its sky at the very top, a warm glow of
 * its horizon below, fading into the page by about halfway down.
 */
function SkyBackdrop({ sky }: { sky: [string, string] }) {
  const { solid, scheme } = useTheme();
  const w = useMemo(() => skyWash(solid, scheme, sky), [solid, scheme, sky]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={w.top} stopOpacity={w.alpha} />
            <Stop offset="0.22" stopColor={w.glow} stopOpacity={w.alpha * 0.85} />
            <Stop offset="0.55" stopColor={w.glow} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#sky)" />
      </Svg>
    </View>
  );
}
