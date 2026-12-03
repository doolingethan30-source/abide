import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { LockMode, lockModeFrom, RELOCK_AFTER_MS, shouldRelock } from '@/security/pinPolicy';
import { deviceLockEnabled, hasPin, loadLockAfterMs } from '@/security/pinStore';
import { LockScreen } from '@/screens/LockScreen';
import { useAuth } from './AuthProvider';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

interface LockState {
  /** a PIN is set (the PIN may also be opened with Face ID) */
  pinEnabled: boolean;
  /** how Abide locks: not at all, with a PIN, or with Face ID / the phone's passcode */
  mode: LockMode;
  lockAfterMs: number;
  refreshPinState: () => Promise<void>;
  lockNow: () => void;
}

const LockContext = createContext<LockState>({ pinEnabled: false, mode: 'off', lockAfterMs: RELOCK_AFTER_MS, refreshPinState: async () => undefined, lockNow: () => undefined });

/**
 * App-wide PIN / biometric lock.
 *  - Locks on launch and after a minute in the background.
 *  - Covers the screen whenever the app isn't active, so health data never
 *    appears in the app switcher.
 */
export function LockProvider({ children }: { children: ReactNode }) {
  const styles = useThemed(makeStyles);
  const { session } = useAuth();
  const [mode, setMode] = useState<LockMode>('off');
  const [lockAfterMs, setLockAfterMs] = useState(RELOCK_AFTER_MS);
  const pinEnabled = mode === 'pin';
  const lockOn = mode !== 'off';
  const [locked, setLocked] = useState(false);
  // Which signed-in user the lock state was last checked for.
  const [checkedFor, setCheckedFor] = useState<string | null>(null);
  const userId = session?.user.id ?? null;
  const checked = userId !== null && checkedFor === userId;
  const [covered, setCovered] = useState(false);
  const backgroundedAt = useRef<number | null>(null);

  const refreshPinState = useCallback(async () => {
    const [pin, device, after] = await Promise.all([hasPin(), deviceLockEnabled(), loadLockAfterMs()]);
    setMode(lockModeFrom(pin, device));
    setLockAfterMs(after);
  }, []);

  // On launch (or sign-in): lock if a PIN exists.
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    Promise.all([hasPin(), deviceLockEnabled(), loadLockAfterMs()]).then(([pin, device, after]) => {
      if (!alive) return;
      const m = lockModeFrom(pin, device);
      setMode(m);
      setLockAfterMs(after);
      setLocked(m !== 'off');
      setCheckedFor(userId);
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setCovered(false);
        if (lockOn && shouldRelock(backgroundedAt.current, Date.now(), lockAfterMs)) setLocked(true);
        backgroundedAt.current = null;
      } else {
        setCovered(true);
        // Only real backgrounding counts: the Face ID prompt or Control Centre
        // make the app briefly "inactive" and must not lock it again.
        if (state === 'background' && backgroundedAt.current === null) backgroundedAt.current = Date.now();
      }
    });
    return () => sub.remove();
  }, [lockOn, lockAfterMs]);

  // Stable, so the lock screen asks for Face ID once, not on every render.
  const unlock = useCallback(() => setLocked(false), []);

  const value: LockState = { pinEnabled, mode, lockAfterMs, refreshPinState, lockNow: () => lockOn && setLocked(true) };

  return (
    <LockContext.Provider value={value}>
      <View style={styles.fill}>
        {children}
        {session && checked && locked && (
          <View style={StyleSheet.absoluteFill}>
            <LockScreen mode={mode} onUnlocked={unlock} />
          </View>
        )}
        {(covered || (session && !checked)) && <View style={[StyleSheet.absoluteFill, styles.cover]} />}
      </View>
    </LockContext.Provider>
  );
}

export const useLock = () => useContext(LockContext);

const makeStyles = (colors: Palette) => StyleSheet.create({
  fill: { flex: 1 },
  cover: { backgroundColor: colors.background },
});
