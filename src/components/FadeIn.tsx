import { Children, Fragment, isValidElement, ReactNode, useEffect, useState } from 'react';
import { Animated, Platform, StyleProp, ViewStyle } from 'react-native';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { duration, ease, stagger } from '@/theme/motion';

/**
 * A quiet entrance: fades in and rises a few points, settling softly.
 * Runs on the native thread, once, and not at all with reduced motion.
 */
export function FadeIn({ children, delay = 0, style, rise = 14 }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle>; rise?: number }) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(reduce ? 1 : 0));
  useEffect(() => {
    if (reduce) {
      v.setValue(1);
      return;
    }
    const a = Animated.timing(v, { toValue: 1, duration: duration.enter, delay, easing: ease.out, useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [v, delay, reduce]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v,
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] }) },
            { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** Flattens fragments so each visible block on a page is its own item. */
function items(children: ReactNode, prefix = ''): { key: string; node: ReactNode }[] {
  return Children.toArray(children).flatMap((c, i) => {
    const key = `${prefix}${isValidElement(c) && c.key != null ? c.key : i}`;
    if (isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment) return items(c.props.children, `${key}/`);
    return [{ key, node: c }];
  });
}

/**
 * Blocks of a page appear one after another, a breath apart, the first time
 * they show. Later blocks (for example once data loads) arrive the same way.
 */
export function Stagger({ children }: { children: ReactNode }) {
  return (
    <>
      {items(children).map(({ key, node }, i) => (
        <FadeIn key={key} delay={Math.min(i, stagger.max) * stagger.step}>
          {node}
        </FadeIn>
      ))}
    </>
  );
}
