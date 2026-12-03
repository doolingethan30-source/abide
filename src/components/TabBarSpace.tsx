import { createContext, useContext } from 'react';

/**
 * Height taken by the floating tab bar (from the bottom of the screen to the
 * top of the bar, plus a small gap). Screens inside the tabs end their
 * scrolling area this far up, so content never sits under the bar, while
 * their background still runs behind it. Zero outside the tabs.
 */
export const TabBarSpace = createContext(0);
export const useTabBarSpace = () => useContext(TabBarSpace);
