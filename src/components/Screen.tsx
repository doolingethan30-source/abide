import { ReactNode, useState } from 'react';
import { Animated, Image, KeyboardAvoidingView, Platform, RefreshControl, StyleSheet, useWindowDimensions, View, ViewStyle } from 'react-native';
import { foliageFor } from '@/content/photos';
import { localISODate } from '@/domain/dates';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { radius, space } from '@/theme/tokens';
import { FadeIn, Stagger } from './FadeIn';
import { GlassBackdrop } from './GlassBackdrop';
import { GlassLayer } from './GlassLayer';
import { OfflineBanner } from './OfflineBanner';
import { useTabBarSpace } from './TabBarSpace';
import { useColors, useTheme, useThemed } from '@/theme/ThemeProvider';
import { outdoorWindow } from '@/theme/outdoor';
import type { Palette } from '@/theme/palette';

interface Props {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: ViewStyle;
  refreshing?: boolean;
  onRefresh?: () => void;
  footer?: ReactNode;
}

/** Page container: safe areas, readable width on tablets, pull-to-refresh, offline banner. */
export function Screen({ children, scroll = true, edges = ['top'], contentStyle, refreshing, onRefresh, footer }: Props) {
  const colors = useColors();
  const styles = useThemed(makeStyles);
  // Inside the tabs, the scrolling area stops above the floating bar.
  const tabBar = useTabBarSpace();
  // The outdoor look: a clear window onto her photo at the top, and the page
  // on a frosted sheet that scrolls up over it.
  const { outdoor } = useTheme();
  const { width: screenW, height } = useWindowDimensions();
  const [scrollY] = useState(() => new Animated.Value(0));
  const reduce = useReduceMotion();
  const branch = outdoor ? foliageFor(localISODate()) : null;
  const window = outdoor ? outdoorWindow(height) : 0;
  const sheet = outdoor ? [styles.sheet, { backgroundColor: outdoor.sheet }] : null;
  const inner = outdoor ? <GlassLayer radius={SHEET_RADIUS} /> : null;
  const body = scroll ? (
    <Animated.ScrollView
      scrollEventThrottle={16}
      onScroll={branch ? Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: Platform.OS !== 'web' }) : undefined}
      contentContainerStyle={[styles.content, outdoor && [styles.outdoorContent, { paddingTop: window }], !outdoor && contentStyle]}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.sageInk} /> : undefined}
    >
      <View style={[sheet, outdoor && contentStyle]}>
        {inner}
        <View style={styles.column}>
          <Stagger>{children}</Stagger>
        </View>
      </View>
    </Animated.ScrollView>
  ) : (
    <View style={[styles.content, styles.fill, outdoor && [styles.outdoorContent, { paddingTop: window }], !outdoor && contentStyle]}>
      <View style={[styles.fill, sheet, outdoor && contentStyle]}>
        {inner}
        <FadeIn style={[styles.column, styles.fill]}>{children}</FadeIn>
      </View>
    </View>
  );

  // The branches drift up a little slower than the page, so they feel nearer.
  const w = Math.min(screenW, 560 + 2 * 20);
  const leafW = branch ? (branch.place === 'top' ? w : w * 0.66) : 0;
  const leafH = branch ? leafW / branch.aspect : 0;
  const foliage = branch ? (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        branch.place === 'top' ? { left: 0 } : { right: -8 },
        { width: leafW, height: leafH },
        styles.foliage,
        scroll && !reduce ? { transform: [{ translateY: scrollY.interpolate({ inputRange: [0, 600], outputRange: [0, -720], extrapolateLeft: 'clamp' }) }] } : null,
      ]}
    >
      <Image source={branch.source} resizeMode="contain" style={{ width: leafW, height: leafH }} accessibilityIgnoresInvertColors />
    </Animated.View>
  ) : null;

  return (
    <SafeAreaView style={styles.root} edges={edges}>
      <GlassBackdrop />
      <OfflineBanner />
      <KeyboardAvoidingView style={[styles.fill, tabBar > 0 && { marginBottom: tabBar }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
        {footer}
      </KeyboardAvoidingView>
      {foliage}
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  content: { paddingHorizontal: space.gutter, paddingTop: space.md, paddingBottom: space.xxl + space.md },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: space.lg },
  // On the outdoor look the sheet runs edge to edge and to the bottom of the screen.
  outdoorContent: { paddingHorizontal: 0, paddingBottom: 0, flexGrow: 1 },
  foliage: { position: 'absolute', top: 0 },
  sheet: {
    flexGrow: 1,
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    paddingHorizontal: space.gutter,
    paddingTop: space.lg,
    paddingBottom: space.xxl + space.md,
  },
});

const SHEET_RADIUS = radius.lg + 8;
