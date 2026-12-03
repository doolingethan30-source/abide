import { useEffect, useState } from 'react';
import { testPushMessage } from '@/domain/nudges';
import { applyNudgePush, loadNudgePush, sendTestPush } from '@/lib/push';
import { Button } from './Button';
import { ToggleRow } from './Misc';
import { Text } from './Text';

/** "Tell me when my partner pokes me" (on this phone). */
export function NudgePushToggle() {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [test, setTest] = useState<{ ok: boolean; text: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const runTest = async () => {
    setTest(null);
    setTesting(true);
    try {
      setTest(testPushMessage(await sendTestPush()));
    } catch {
      setTest(testPushMessage(null));
    } finally {
      setTesting(false);
    }
  };
  useEffect(() => {
    loadNudgePush().then(setOn).catch(() => undefined);
  }, []);
  const change = async (v: boolean) => {
    setError(null);
    setBusy(true);
    setOn(v);
    try {
      await applyNudgePush(v);
    } catch (e) {
      setOn(!v);
      setError((e as Error)?.message ?? 'That didn’t work. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <ToggleRow
        label="Notify me about pokes and compliments"
        detail="A notification on this phone when your partner sends one. It shows who sent what kind, never the words, and stays quiet overnight."
        value={on}
        disabled={busy}
        onChange={change}
      />
      {!!error && <Text variant="small" color="danger">{error}</Text>}
      {on && <Button label="Send me a test notification" icon="bell" variant="quiet" loading={testing} onPress={runTest} />}
      {!!test && <Text variant="small" color={test.ok ? 'sageInk' : 'danger'} accessibilityLiveRegion="polite">{test.text}</Text>}
    </>
  );
}
