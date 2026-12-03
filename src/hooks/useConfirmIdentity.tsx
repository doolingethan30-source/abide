import { ReactNode, useCallback, useState } from 'react';
import { Modal } from 'react-native';
import { Screen } from '@/components/Screen';
import { useLock } from '@/providers/LockProvider';
import {
  authenticateWithBiometrics, biometricAvailable, biometricEnabled, confirmWithDevice, deviceAuthLevel,
} from '@/security/pinStore';
import { VerifyPin } from '@/screens/VerifyPin';

/**
 * Before anything sensitive (exporting, deleting, turning the lock off),
 * make sure it's really her holding the phone:
 *  - with a PIN: Face ID if she uses it, otherwise her PIN;
 *  - with Face ID only: Face ID, falling back to the phone's passcode;
 *  - with no lock: the phone's own Face ID or passcode, if it has one.
 * Render `gate` somewhere on the screen; it shows the PIN pad when needed.
 */
export function useConfirmIdentity(): { confirm: (reason: string) => Promise<boolean>; gate: ReactNode } {
  const { mode } = useLock();
  const [pending, setPending] = useState<((ok: boolean) => void) | null>(null);

  const confirm = useCallback(
    async (reason: string) => {
      if (mode === 'pin') {
        const [on, bio] = await Promise.all([biometricEnabled(), biometricAvailable().catch(() => ({ available: false, label: '' }))]);
        if (on && bio.available && (await authenticateWithBiometrics(reason))) return true;
        return new Promise<boolean>((resolve) => setPending(() => resolve));
      }
      if ((await deviceAuthLevel()) === 'none') return true;
      return confirmWithDevice(reason);
    },
    [mode],
  );

  const finish = (ok: boolean) => {
    pending?.(ok);
    setPending(null);
  };

  const gate = (
    <Modal visible={!!pending} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => finish(false)}>
      <Screen scroll={false} edges={['top', 'bottom']}>
        <VerifyPin onVerified={() => finish(true)} onCancel={() => finish(false)} />
      </Screen>
    </Modal>
  );
  return { confirm, gate };
}
