import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Icon, IconName } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle, ToggleRow } from '@/components/Misc';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useConfirmIdentity } from '@/hooks/useConfirmIdentity';
import { useLock } from '@/providers/LockProvider';
import { LOCK_AFTER_OPTIONS, LockMode } from '@/security/pinPolicy';
import {
  authenticateWithBiometrics, biometricAvailable, biometricEnabled, clearPin, confirmWithDevice, deviceAuthLevel,
  saveLockAfterMs, setBiometricEnabled, setDeviceLockEnabled,
} from '@/security/pinStore';
import { PinSetup } from '@/screens/PinSetup';
import { VerifyPin } from '@/screens/VerifyPin';
import { radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

export default function SecuritySettings() {
  const styles = useThemed(makeStyles);
  const { mode, lockAfterMs, refreshPinState } = useLock();
  const { confirm, gate } = useConfirmIdentity();
  const [changing, setChanging] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [bio, setBio] = useState({ available: false, label: 'Face ID' });
  const [deviceLevel, setDeviceLevel] = useState<'biometric' | 'passcode' | 'none'>('none');
  const [bioOn, setBioOn] = useState(false);

  useEffect(() => {
    biometricAvailable().then(setBio).catch(() => undefined);
    biometricEnabled().then(setBioOn).catch(() => undefined);
    deviceAuthLevel().then(setDeviceLevel).catch(() => undefined);
  }, [mode, changing]);

  if (verifying) {
    return (
      <Screen edges={['top', 'bottom']} scroll={false}>
        <VerifyPin onVerified={() => { setVerifying(false); setChanging(true); }} onCancel={() => setVerifying(false)} />
      </Screen>
    );
  }

  if (changing) {
    return (
      <PinSetup
        title={mode === 'pin' ? 'Choose a new PIN' : 'Choose a PIN'}
        intro="You’ll use this to open Abide."
        onDone={async () => {
          await setDeviceLockEnabled(false);
          await refreshPinState();
          setChanging(false);
        }}
        onSkip={() => setChanging(false)}
      />
    );
  }

  const faceLabel = bio.available ? bio.label : 'your phone’s passcode';
  const OPTIONS: { mode: LockMode; icon: IconName; title: string; detail: string; disabled?: boolean }[] = [
    { mode: 'off', icon: 'unlock', title: 'No lock', detail: 'Abide opens straight away.' },
    {
      mode: 'device',
      icon: 'smile',
      title: bio.available ? bio.label : 'Phone passcode',
      detail: deviceLevel === 'none'
        ? 'Set up Face ID, a fingerprint or a passcode on your phone first.'
        : `Open Abide with ${faceLabel}. Your phone’s passcode is the backup.`,
      disabled: deviceLevel === 'none',
    },
    { mode: 'pin', icon: 'grid', title: 'Abide PIN', detail: `A PIN just for Abide${bio.available ? `, with ${bio.label} if you like` : ''}.` },
  ];

  const choose = async (next: LockMode) => {
    if (next === mode) return;
    // Loosening or changing the lock needs her to prove it's her first.
    if (mode !== 'off' && !(await confirm('Confirm it’s you'))) return;
    if (next === 'pin') {
      setChanging(true);
      return;
    }
    if (next === 'device') {
      if (!(await confirmWithDevice(`Lock Abide with ${faceLabel}`))) return;
      await clearPin();
      await setDeviceLockEnabled(true);
    } else {
      const off = await new Promise<boolean>((resolve) =>
        Alert.alert('Turn off the lock?', 'Anyone with your unlocked phone could open Abide and see what you’ve logged.', [
          { text: 'Keep it on', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Turn off', style: 'destructive', onPress: () => resolve(true) },
        ]),
      );
      if (!off) return;
      await clearPin();
      await setDeviceLockEnabled(false);
    }
    await refreshPinState();
  };

  const toggleBio = async (on: boolean) => {
    if (on && !(await authenticateWithBiometrics(`Turn on ${bio.label}`))) return;
    await setBiometricEnabled(on);
    setBioOn(on);
  };

  const setAfter = async (ms: number) => {
    await saveLockAfterMs(ms);
    await refreshPinState();
  };

  return (
    <Screen edges={['top', 'bottom']}>
      {gate}
      <ScreenHeader eyebrow="Settings" title="App lock" />
      <Text color="textMuted">Choose how Abide keeps what you log just between you and God. You can change this any time.</Text>

      <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel="How Abide locks">
        {OPTIONS.map((o) => {
          const on = o.mode === mode;
          return (
            <PressableScale
              key={o.mode}
              scaleTo={0.985}
              haptic="select"
              disabled={o.disabled}
              onPress={() => choose(o.mode)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, disabled: o.disabled }}
              accessibilityLabel={`${o.title}. ${o.detail}`}
              style={[styles.option, on && styles.optionOn, o.disabled && styles.optionOff]}
            >
              <View style={[styles.optionIcon, on && styles.optionIconOn]}>
                <Icon name={o.icon} size={20} color={on ? 'onControl' : 'sageInk'} />
              </View>
              <View style={styles.flex}>
                <Text variant="bodyMedium">{o.title}</Text>
                <Text variant="small" color="textMuted">{o.detail}</Text>
              </View>
              <Icon name={on ? 'check-circle' : 'circle'} size={20} color={on ? 'control' : 'textFaint'} />
            </PressableScale>
          );
        })}
      </View>

      {mode === 'pin' && (
        <>
          <Button label="Change PIN" variant="secondary" icon="edit-2" onPress={() => setVerifying(true)} />
          {bio.available && <ToggleRow label={`Also unlock with ${bio.label}`} value={bioOn} onChange={toggleBio} />}
        </>
      )}

      {mode !== 'off' && (
        <>
          <SectionTitle>Lock again</SectionTitle>
          <Chips
            label="When Abide locks again after you leave it"
            multiple={false}
            options={LOCK_AFTER_OPTIONS.map((o) => ({ id: String(o.ms), label: o.label }))}
            selected={[String(lockAfterMs)]}
            onChange={(sel) => sel[0] !== undefined && setAfter(Number(sel[0]))}
          />
          <Text variant="small" color="textMuted">Abide always locks when it first opens, and hides its contents in the app switcher.</Text>
        </>
      )}

      <Note icon="shield">
        Your PIN is never stored, only a protected fingerprint of it in your phone’s secure keychain. Face ID, fingerprints and your phone’s passcode are checked by your phone; Abide only learns whether it was you. Safety numbers stay reachable from the lock screen, even when Abide is locked.
      </Note>
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  options: { gap: space.sm },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg,
    backgroundColor: colors.surfaceRaised, borderWidth: 1.5, borderColor: colors.line,
  },
  optionOn: { borderColor: colors.control, backgroundColor: colors.surfaceRaised },
  optionOff: { opacity: 0.5 },
  optionIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.sage },
  optionIconOn: { backgroundColor: colors.control },
  flex: { flex: 1 },
});
