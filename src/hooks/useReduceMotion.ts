import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

// Known once for the whole app, so screens that open later never start an
// animation before learning that she asked for less motion.
let current = false;
const listeners = new Set<(v: boolean) => void>();
let started = false;
function start() {
  if (started) return;
  started = true;
  AccessibilityInfo.isReduceMotionEnabled()
    .then((v) => {
      current = v;
      listeners.forEach((l) => l(v));
    })
    .catch(() => undefined);
  AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
    current = v;
    listeners.forEach((l) => l(v));
  });
}
start();

/** The latest known setting, for code outside React (e.g. navigation options). */
export function reduceMotionNow(): boolean {
  return current;
}

/** True when she has asked her phone to reduce motion; animations are skipped then. */
export function useReduceMotion(): boolean {
  return useSyncExternalStore(subscribe, reduceMotionNow, reduceMotionNow);
}

function subscribe(cb: () => void) {
  const l = () => cb();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
