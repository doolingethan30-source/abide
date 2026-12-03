import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { PinDots, PinPad } from '@/components/PinPad';
import { Text } from '@/components/Text';
import { lockoutStatus, PIN_MAX_LENGTH, recordFailure, RESET_ATTEMPTS } from '@/security/pinPolicy';
import { checkPin, loadAttempts, saveAttempts, storedPinLength } from '@/security/pinStore';
import { space } from '@/theme/tokens';

/**
 * Ask for the current PIN before changing it. Wrong tries count towards the
 * same lockout as the lock screen, so this can't be used to guess the PIN.
 */
export function VerifyPin({ onVerified, onCancel }: { onVerified: () => void; onCancel: () => void }) {
  const [pin, setPin] = useState('');
  const [length, setLength] = useState(PIN_MAX_LENGTH);
  const [message, setMessage] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    storedPinLength().then((n) => setLength(n ?? PIN_MAX_LENGTH)).catch(() => undefined);
  }, []);

  const submit = async (candidate: string) => {
    const before = lockoutStatus(await loadAttempts(), Date.now());
    if (before.requiresSignIn || before.waitMs > 0) {
      setPin('');
      setMessage(before.requiresSignIn ? 'Too many attempts. Lock Abide and sign in again to reset your PIN.' : `Please wait ${Math.ceil(before.waitMs / 1000)} seconds and try again.`);
      return;
    }
    setChecking(true);
    await new Promise((r) => setTimeout(r, 16));
    try {
      if (await checkPin(candidate)) {
        await saveAttempts(RESET_ATTEMPTS);
        onVerified();
        return;
      }
      const next = recordFailure(await loadAttempts(), Date.now());
      await saveAttempts(next);
      setMessage('That PIN didn’t match. Try again.');
      setPin('');
    } finally {
      setChecking(false);
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.top}>
        <Text variant="heading" center accessibilityRole="header">Enter your current PIN</Text>
        <PinDots filled={pin.length} length={length} />
        <Text variant="small" center color={message ? 'danger' : 'textMuted'} accessibilityLiveRegion="polite">{message ?? ' '}</Text>
      </View>
      <PinPad
        value={pin}
        length={length}
        disabled={checking}
        onChange={(next) => {
          setMessage(null);
          setPin(next);
          if (next.length === length) submit(next);
        }}
      />
      <Button label="Cancel" variant="quiet" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'space-between', padding: space.lg, gap: space.lg },
  top: { gap: space.md, alignItems: 'center', marginTop: space.xl },
});
