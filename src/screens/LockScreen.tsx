import { useCallback, useEffect, useState } from 'react';
import { GlassBackdrop } from '@/components/GlassBackdrop';
import { Alert, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { PinDots, PinPad } from '@/components/PinPad';
import { Text } from '@/components/Text';
import { useAuth } from '@/providers/AuthProvider';
import { LockMode, lockoutStatus, LockoutStatus, PIN_MAX_LENGTH, recordFailure, RESET_ATTEMPTS } from '@/security/pinPolicy';
import { HelpNowButton } from '@/components/HelpNow';
import {
  authenticateWithBiometrics, biometricAvailable, biometricEnabled, checkPin, confirmWithDevice, loadAttempts, pinNeedsUpgrade, saveAttempts, storedPinLength,
} from '@/security/pinStore';
import { space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

export function LockScreen({ onUnlocked, mode = 'pin' }: { onUnlocked: () => void; mode?: LockMode }) {
  if (mode === 'device') return <DeviceLockScreen onUnlocked={onUnlocked} />;
  return <PinLockScreen onUnlocked={onUnlocked} />;
}

/** Locked with Face ID / fingerprint, and the phone's own passcode as backup. */
function DeviceLockScreen({ onUnlocked }: { onUnlocked: () => void }) {
  const styles = useThemed(makeStyles);
  const { signOut } = useAuth();
  const [label, setLabel] = useState('Face ID');
  const [failed, setFailed] = useState(false);
  const unlock = useCallback(async () => {
    setFailed(false);
    if (await confirmWithDevice('Unlock Abide')) onUnlocked();
    else setFailed(true);
  }, [onUnlocked]);
  useEffect(() => {
    biometricAvailable().then((b) => setLabel(b.available ? b.label : 'your passcode')).catch(() => undefined);
    // Ask straight away when the lock appears.
    confirmWithDevice('Unlock Abide').then((ok) => (ok ? onUnlocked() : setFailed(true)));
  }, [onUnlocked]);
  return (
    <SafeAreaView style={styles.root}>
      <GlassBackdrop />
      <View style={styles.top}>
        <Text variant="display" center accessibilityRole="header">Abide</Text>
        <Text center color="textMuted">Abide is locked</Text>
        <Text variant="small" center color="textMuted" accessibilityLiveRegion="polite">
          {failed ? 'Not unlocked. Try again when you’re ready.' : ' '}
        </Text>
      </View>
      <View style={styles.actions}>
        <Button label={`Unlock with ${label}`} icon="unlock" onPress={unlock} style={styles.wide} />
        <HelpNowButton />
        <Button
          label="Sign out instead"
          variant="quiet"
          onPress={() =>
            Alert.alert('Sign out?', 'You can sign in again with your email and password. Your data stays safe in your account.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
            ])
          }
        />
      </View>
    </SafeAreaView>
  );
}

function PinLockScreen({ onUnlocked }: { onUnlocked: () => void }) {
  const styles = useThemed(makeStyles);
  const { signOut } = useAuth();
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<LockoutStatus>({ requiresSignIn: false, waitMs: 0, attemptsLeft: 10 });
  const [message, setMessage] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [slowCheck, setSlowCheck] = useState(false);
  const [bio, setBio] = useState<{ on: boolean; label: string }>({ on: false, label: 'Face ID' });
  const [, setTick] = useState(0);
  const [pinLength, setPinLength] = useState<number>(PIN_MAX_LENGTH);

  const tryBiometrics = useCallback(async () => {
    if (await authenticateWithBiometrics()) {
      await saveAttempts(RESET_ATTEMPTS);
      onUnlocked();
    }
  }, [onUnlocked]);

  useEffect(() => {
    (async () => {
      setPinLength((await storedPinLength()) ?? PIN_MAX_LENGTH);
      const attempts = await loadAttempts();
      setStatus(lockoutStatus(attempts, Date.now()));
      const [enabled, avail] = await Promise.all([biometricEnabled(), biometricAvailable()]);
      const on = enabled && avail.available;
      setBio({ on, label: avail.label });
      if (on && !lockoutStatus(attempts, Date.now()).requiresSignIn) tryBiometrics();
    })();
  }, [tryBiometrics]);

  // Count down any wait between attempts.
  useEffect(() => {
    if (status.waitMs <= 0) return;
    const t = setInterval(async () => {
      setTick((t) => t + 1);
      setStatus(lockoutStatus(await loadAttempts(), Date.now()));
    }, 1000);
    return () => clearInterval(t);
  }, [status.waitMs]);

  const submit = useCallback(
    async (candidate: string) => {
      setChecking(true);
      try {
        // Old-format PINs take a few seconds to check once; say so, and let
        // the screen draw the last dot before the work starts.
        if (await pinNeedsUpgrade()) setSlowCheck(true);
        await new Promise((r) => setTimeout(r, 16));
        if (await checkPin(candidate)) {
          await saveAttempts(RESET_ATTEMPTS);
          onUnlocked();
          return;
        }
        const next = recordFailure(await loadAttempts(), Date.now());
        await saveAttempts(next);
        const s = lockoutStatus(next, Date.now());
        setStatus(s);
        setMessage(s.requiresSignIn ? null : 'That PIN didn’t match. Try again.');
        setPin('');
      } finally {
        setChecking(false);
        setSlowCheck(false);
      }
    },
    [onUnlocked],
  );

  const onChange = (next: string) => {
    setMessage(null);
    setPin(next);
    // Check exactly once, when she has entered as many digits as her PIN has.
    // Every check that fails counts towards the lockout.
    if (next.length === pinLength) submit(next);
  };

  const forgot = () =>
    Alert.alert(
      'Reset your PIN',
      'You’ll be signed out. Sign in again with your email and password, then choose a new PIN. Your data is safe in your account.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
      ],
    );

  const waitSeconds = Math.ceil(status.waitMs / 1000);

  return (
    <SafeAreaView style={styles.root}>
      <GlassBackdrop />
      <View style={styles.top}>
        <Text variant="display" center accessibilityRole="header">Abide</Text>
        <Text center color="textMuted">
          {status.requiresSignIn ? 'Too many attempts.' : 'Enter your PIN'}
        </Text>
        <PinDots filled={pin.length} length={pinLength} />
        <Text variant="small" color={message ? 'danger' : 'textMuted'} center accessibilityLiveRegion="polite">
          {status.requiresSignIn
            ? 'For your privacy, please sign in again to reset your PIN.'
            : waitSeconds > 0
              ? `Please wait ${waitSeconds} seconds before trying again.`
              : slowCheck
                ? 'One moment… making unlocking faster from now on.'
                : message ?? ' '}
        </Text>
      </View>

      {status.requiresSignIn ? (
        <Button label="Sign in again" onPress={() => signOut()} style={styles.wide} />
      ) : (
        <PinPad
          value={pin}
          length={pinLength}
          onChange={onChange}
          disabled={checking || waitSeconds > 0}
          extraKey={bio.on ? { label: `Unlock with ${bio.label}`, icon: 'smile', onPress: tryBiometrics } : null}
        />
      )}

      <View>
        <HelpNowButton />
        <Button label="Forgot PIN?" variant="quiet" onPress={forgot} />
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, justifyContent: 'space-between', padding: space.lg },
  top: { marginTop: space.xxl, gap: space.xs },
  wide: { alignSelf: 'stretch' },
  actions: { gap: space.sm, marginBottom: space.lg },
});
