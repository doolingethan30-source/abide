import { forwardRef, ReactNode, useState } from 'react';
import {
  Animated, GestureResponderEvent, Platform, Pressable, PressableProps, PressableStateCallbackType, StyleProp, View, ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { duration, ease } from '@/theme/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle> | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>);
  children?: ReactNode | ((state: PressableStateCallbackType) => ReactNode);
  /** how far it sinks when pressed; small for big cards, more for chips */
  scaleTo?: number;
  /** a soft tap felt in the hand: 'select' for choices, 'light' for actions */
  haptic?: 'select' | 'light';
};

export function tapFeel(kind: 'select' | 'light' = 'light') {
  if (Platform.OS === 'web') return;
  (kind === 'select' ? Haptics.selectionAsync() : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)).catch(() => undefined);
}

/**
 * A Pressable that gently sinks under her finger and eases back when she lets
 * go. A drop-in for Pressable (style and children may still be functions of
 * `pressed`). With reduced motion it only dims slightly.
 */
export const PressableScale = forwardRef<View, Props>(function PressableScale(
  { style, children, scaleTo = 0.97, haptic, onPressIn, onPressOut, onPress, disabled, ...rest },
  ref,
) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0));
  const [pressed, setPressed] = useState(false);
  const to = (x: number) =>
    (x || reduce
      ? Animated.timing(v, {
          toValue: x,
          duration: x ? duration.press : duration.release,
          easing: x ? ease.press : ease.out,
          useNativeDriver: Platform.OS !== 'web',
        })
      : // Letting go: a soft spring back, lively but never bouncy.
        Animated.spring(v, { toValue: 0, damping: 14, stiffness: 220, mass: 0.6, useNativeDriver: Platform.OS !== 'web' })
    ).start();

  const state = { pressed, hovered: false } as PressableStateCallbackType;
  const resolved = typeof style === 'function' ? style(state) : style;
  const content = typeof children === 'function' ? children(state) : children;
  // A disabled control keeps its own faded look; motion never overrides it.
  const motion = disabled
    ? null
    : {
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [1, reduce ? 0.8 : 0.92] }),
        transform: [{ scale: reduce ? 1 : v.interpolate({ inputRange: [0, 1], outputRange: [1, scaleTo] }) }],
      };

  return (
    <AnimatedPressable
      ref={ref}
      {...rest}
      disabled={disabled}
      onPressIn={(e: GestureResponderEvent) => {
        setPressed(true);
        to(1);
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        setPressed(false);
        to(0);
        onPressOut?.(e);
      }}
      onPress={(e: GestureResponderEvent) => {
        if (haptic) tapFeel(haptic);
        onPress?.(e);
      }}
      style={[resolved, motion]}
    >
      {content}
    </AnimatedPressable>
  );
});
