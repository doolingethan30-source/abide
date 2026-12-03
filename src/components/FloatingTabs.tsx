import { router, Tabs } from 'expo-router';
import type { ComponentProps, ComponentType, ReactNode } from 'react';
import { Animated, LayoutRectangle, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from './Icon';
import { GlassLayer, useGlassFrame } from './GlassLayer';
import { TabBarSpace } from './TabBarSpace';
import { useEffect, useRef, useState } from 'react';
import { PressableScale, tapFeel } from './PressableScale';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { duration, ease } from '@/theme/motion';
import { Text } from './Text';
import { localISODate } from '@/domain/dates';

import { HIT, radius, space } from '@/theme/tokens';
import { useColors, useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

export type TabSpec = Record<string, { label: string; icon: IconName; plus?: boolean; hint?: string }>;
export type QuickSheet = ComponentType<{ open: boolean; onClose: () => void; bottom: number }>;

type SceneProps = { current: { progress: Animated.Value } };

/** Tabs drift a little in the direction of travel while they cross-fade, settling with a faint scale. */
export const tabScene = ({ current }: SceneProps) => ({
  sceneStyle: {
    opacity: current.progress.interpolate({ inputRange: [-1, -0.6, 0, 0.6, 1], outputRange: [0, 0, 1, 0, 0] }),
    transform: [
      { translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-28, 0, 28] }) },
      { scale: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.985, 1, 0.985] }) },
    ],
  },
});
export const tabSpec = { animation: 'timing' as const, config: { duration: duration.base + 40, easing: ease.out } };

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/**
 * Today · Explore · (+) · Prayer · Me. The centre button opens quick actions
 * (log today first). Insights lives in Explore as "Your patterns", so it has
 * no tab of its own.
 */
export function TabBar({ state, navigation, onHeight, tabs, quick: Quick }: BottomTabBarProps & { onHeight: (h: number) => void; tabs: TabSpec; quick?: QuickSheet }) {
  const styles = useThemed(makeStyles);
  const insets = useSafeAreaInsets();
  const frame = useGlassFrame();
  const { solid } = useTheme();
  const bottom = Math.max(insets.bottom, space.sm);
  const reduce = useReduceMotion();
  // Where each tab sits, so the sage pill can glide to the chosen one.
  const [slots, setSlots] = useState<Record<number, LayoutRectangle>>({});
  const [x] = useState(() => new Animated.Value(0));
  const target = slots[state.index];
  // The first placement is instant; after that the pill glides.
  const placed = useRef(false);
  const shown = !!target;
  useEffect(() => {
    if (!target) return;
    if (!placed.current || reduce) {
      x.setValue(target.x);
      placed.current = true;
      return;
    }
    const a = Animated.timing(x, { toValue: target.x, duration: duration.base + 60, easing: ease.out, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [target, x, reduce]);
  const pillSize = Object.values(slots).find((l) => l.width > 0);
  const [quick, setQuick] = useState(false);
  const [barHeight, setBarHeight] = useState(74);
  return (
    // Floats over the screen: no container behind it, so it blends into the page.
    <View
      pointerEvents="box-none"
      style={[styles.dock, { bottom }]}
      onLayout={(e) => {
        setBarHeight(e.nativeEvent.layout.height);
        onHeight(Math.ceil(e.nativeEvent.layout.height + bottom + space.sm));
      }}
    >
    {Quick && <Quick open={quick} onClose={() => setQuick(false)} bottom={barHeight + bottom} />}
    {/* Always opaque, so nothing behind it ever shows through; glass adds only the edge, sheen and shadow. */}
    <View style={[styles.bar, frame, { backgroundColor: solid.nav }]} accessibilityRole="tablist">
      <GlassLayer strong radius={radius.xl} replay={state.index} />
      {pillSize && target && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pill,
            { width: pillSize.width, height: pillSize.height, top: pillSize.y, backgroundColor: solid.sage, transform: [{ translateX: x }] },
          ]}
        />
      )}
      {state.routes.map((route, index) => {
        const tab = tabs[route.name];
        if (!tab) return null;
        const focused = state.index === index;
        if (tab.plus) {
          return (
            <PressableScale
              key={route.key}
              scaleTo={0.9}
              haptic="light"
              onPress={() => setQuick(true)}
              onLongPress={route.name === 'log' ? () => router.push({ pathname: '/log/[date]', params: { date: localISODate() } }) : undefined}
              accessibilityRole="button"
              accessibilityLabel="Quick actions"
              accessibilityHint={tab.hint}
              style={styles.plusWrap}
            >
              <View style={styles.plus}>
                <Icon name="plus" size={28} color="onPrimary" />
              </View>
            </PressableScale>
          );
        }
        return (
          <PressableScale
            key={route.key}
            scaleTo={0.92}
            onLayout={(e) => {
              const l = e.nativeEvent.layout;
              setSlots((prev) => (prev[index]?.x === l.x && prev[index]?.width === l.width && prev[index]?.y === l.y ? prev : { ...prev, [index]: l }));
            }}
            onPress={() => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) {
                tapFeel('select');
                navigation.navigate(route.name);
              }
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            // Until the bar is measured, the chosen tab carries its own pill.
            style={[styles.tab, focused && !shown && [styles.tabOn, { backgroundColor: solid.sage }]]}
          >
            <TabIcon icon={tab.icon} label={tab.label} focused={focused} />
          </PressableScale>
        );
      })}
    </View>
    </View>
  );
}

/** The icon lifts slightly and settles when its tab becomes active. */
function TabIcon({ icon, label, focused }: { icon: IconName; label: string; focused: boolean }) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(focused ? 1 : 0));
  useEffect(() => {
    if (reduce) {
      v.setValue(focused ? 1 : 0);
      return;
    }
    const a = Animated.timing(v, { toValue: focused ? 1 : 0, duration: duration.base + 60, easing: ease.out, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [focused, v, reduce]);
  return (
    <>
      <Animated.View
        style={{
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -1.5] }) },
            { scale: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1.12, 1.06] }) },
          ],
        }}
      >
        <Icon name={icon} size={22} color={focused ? 'navActive' : 'navInactive'} />
      </Animated.View>
      <Text variant="caption" color={focused ? 'navActive' : 'navInactive'}>{label}</Text>
    </>
  );
}

/** A screen group with the floating tab bar: the screens are its children (<Tabs.Screen …/>). */
export function FloatingTabs({ tabs, quick, children }: { tabs: TabSpec; quick?: QuickSheet; children: ReactNode }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  // A close first guess (bar about 74pt), corrected once the bar is measured.
  const [space_, setSpace] = useState(74 + Math.max(insets.bottom, space.sm) + space.sm);
  return (
    <TabBarSpace.Provider value={space_}>
      <Tabs
        tabBar={(props) => <TabBar {...props} tabs={tabs} quick={quick} onHeight={setSpace} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: colors.background },
          ...(reduce ? { animation: 'none' as const } : { sceneStyleInterpolator: tabScene, transitionSpec: tabSpec }),
        }}
      >
        {children}
      </Tabs>
    </TabBarSpace.Provider>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  // A soft, rounded dock floating just above the bottom edge.
  dock: { position: 'absolute', left: space.sm, right: space.sm },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.nav,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: space.xs,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  tabOn: { borderRadius: radius.lg },
  pill: { position: 'absolute', left: 0, borderRadius: radius.lg },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: HIT + 6, gap: 2, marginHorizontal: 2, paddingVertical: 4 },
  plusWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  plus: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
