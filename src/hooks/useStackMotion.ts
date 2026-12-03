import { Platform } from 'react-native';
import { useReduceMotion } from './useReduceMotion';

/**
 * How pages open and close. iPhone keeps its native slide (with the soft
 * parallax and edge shadow, and swipe-back); Android gets the same feel.
 * Sheets rise from the bottom. With reduced motion everything simply fades.
 */
export function useStackMotion() {
  const reduce = useReduceMotion();
  const page = reduce
    ? ({ animation: 'fade', animationDuration: 200 } as const)
    : Platform.OS === 'android'
      ? ({ animation: 'ios_from_right', animationDuration: 340 } as const)
      : ({ animation: 'default', gestureEnabled: true, fullScreenGestureEnabled: true } as const);
  const sheet = reduce
    ? ({ presentation: 'modal', animation: 'fade', animationDuration: 200 } as const)
    : Platform.OS === 'android'
      ? ({ presentation: 'modal', animation: 'fade_from_bottom', animationDuration: 320 } as const)
      : ({ presentation: 'modal' } as const);
  /** switching between sign-in, onboarding and the app: a calm cross-fade */
  const section = { animation: 'fade', animationDuration: reduce ? 150 : 280 } as const;
  return { page, sheet, section };
}
