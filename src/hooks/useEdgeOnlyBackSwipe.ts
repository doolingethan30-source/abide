import { useNavigation } from 'expo-router';
import { useCallback, useLayoutEffect } from 'react';

/**
 * On iPhone, Abide pages close when you swipe right anywhere on them. Pages
 * with sliders or sideways-scrolling rows keep swipe-back on the left edge
 * only, so dragging a slider or scrolling cards never closes the page.
 */
export function useEdgeOnlyBackSwipe() {
  const navigation = useNavigation();
  useLayoutEffect(() => {
    navigation.setOptions({ fullScreenGestureEnabled: false });
  }, [navigation]);
}

/** While a finger is on a control (a slider), swipe-back is paused completely. */
export function useHoldBackSwipe() {
  const navigation = useNavigation();
  return useCallback(
    (hold: boolean) => {
      try {
        navigation.setOptions({ gestureEnabled: !hold });
      } catch {
        // not inside a stack (for example a preview); nothing to pause
      }
    },
    [navigation],
  );
}
