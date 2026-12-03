import { Easing } from 'react-native';

/**
 * Abide's motion language: quick to respond, slow to settle, never bouncy.
 * Everything uses these, so the whole app moves the same way.
 */
export const ease = {
  /** settling into place (entrances, indicators): a soft "ease-out-quint" */
  out: Easing.bezier(0.22, 1, 0.36, 1),
  /** moving between two states */
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  /** the instant response to a touch */
  press: Easing.out(Easing.quad),
};

export const duration = {
  press: 90,
  release: 240,
  quick: 180,
  base: 260,
  enter: 420,
  sheen: 1400,
};

/** Delay between items that appear one after another, and the cap, so long pages never wait. */
export const stagger = { step: 55, max: 8 };
