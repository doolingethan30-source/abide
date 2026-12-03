import { useEffect, useState } from 'react';
import { GlassBackdrop } from '@/components/GlassBackdrop';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { ToggleRow } from '@/components/Misc';
import { PinDots, PinPad } from '@/components/PinPad';
import { Text } from '@/components/Text';
import { useLock } from '@/providers/LockProvider';
import { PIN_MAX_LENGTH, PIN_MIN_LENGTH, validatePinFormat } from '@/security/pinPolicy';
import { authenticateWithBiometrics, biometricAvailable, setBiometricEnabled, setPin } from '@/security/pinStore';
import { space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

interface Props {
  title: string;
  intro: string;
  onDone: () => void | Promise<void>;
  onSkip?: () => void | Promise<void>;
  busy?: boolean;
  error?: string | null;
}

/** Choose a PIN (4–6 digits), confirm it, then optionally turn on biometrics. */
export function PinSetup({ title, intro, onDone, onSkip, busy, error }: Props) {
  const styles = useThemed(makeStyles);
  const { refreshPinState } = useLock();
  const [stage, setStage] = useState<'choose' | 'confirm' | 'biometric'>('choose');
  const [first, setFirst] = useState('');
  const [entry, setEntry] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [bio, setBio] = useState({ available: false, label: 'Face ID' });
  const [bioOn, setBioOn] = useState(false);

  useEffect(() => {
    biometricAvailable().then(setBio).catch(() => undefined);
  }, []);

  const chooseNext = () => {
    const problem = validatePinFormat(entry);
    if (problem) return setMessage(problem);
    setFirst(entry);
    setEntry('');
    setMessage(null);
    setStage('confirm');
  };

  const onConfirmChange = async (next: string) => {
    setEntry(next);
    setMessage(null);
    if (next.length < first.length) return;
    if (next !== first) {
      setMessage('Those PINs didn’t match. Let’s start again.');
      setFirst('');
      setEntry('');
      setStage('choose');
      return;
    }
    setSaving(true);
    try {
      await setPin(next);
      await refreshPinState();
      setStage(bio.available ? 'biometric' : 'choose');
      if (!bio.available) await onDone();
    } catch {
      setMessage('We couldn’t save your PIN on this device. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleBio = async (on: boolean) => {
    if (on && !(await authenticateWithBiometrics(`Turn on ${bio.label} for Abide`))) return;
    await setBiometricEnabled(on);
    setBioOn(on);
  };

  if (stage === 'biometric') {
    return (
      <SafeAreaView style={styles.root}>
      <GlassBackdrop />
        <View style={styles.top}>
          <Text variant="title" accessibilityRole="header">Unlock with {bio.label}?</Text>
          <Text color="textMuted">Your PIN always works too. Abide never sees or stores your face or fingerprint.</Text>
          <ToggleRow label={`Use ${bio.label}`} value={bioOn} onChange={toggleBio} />
        </View>
        {!!error && <Text color="danger" variant="small">{error}</Text>}
        <Button label="Done" onPress={() => onDone()} loading={busy} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <GlassBackdrop />
      <View style={styles.top}>
        <Text variant="title" accessibilityRole="header">{stage === 'choose' ? title : 'Enter it once more'}</Text>
        <Text color="textMuted">{stage === 'choose' ? intro : 'Just to be sure.'}</Text>
        <PinDots filled={entry.length} length={stage === 'confirm' ? first.length : Math.max(PIN_MIN_LENGTH, entry.length)} />
        <Text variant="small" color={message ? 'danger' : 'textMuted'} center accessibilityLiveRegion="polite">
          {message ?? (stage === 'choose' ? `${PIN_MIN_LENGTH} to ${PIN_MAX_LENGTH} digits` : ' ')}
        </Text>
      </View>
      <PinPad
        value={entry}
        length={stage === 'confirm' ? first.length : PIN_MAX_LENGTH}
        onChange={stage === 'confirm' ? onConfirmChange : (v) => { setMessage(null); setEntry(v); }}
        disabled={saving}
      />
      <View style={styles.actions}>
        {stage === 'choose' && <Button label="Next" onPress={chooseNext} disabled={entry.length < PIN_MIN_LENGTH} />}
        {onSkip && stage === 'choose' && <Button label="Set up later" variant="quiet" onPress={() => onSkip()} />}
        {!!error && <Text color="danger" variant="small">{error}</Text>}
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, padding: space.lg, justifyContent: 'space-between' },
  top: { marginTop: space.xl, gap: space.xs },
  actions: { gap: space.xs },
});
