import { useState } from 'react';
import { Button } from '@/components/Button';
import { Field, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { supabase } from '@/lib/supabase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');

  const submit = async () => {
    if (!email.trim()) return;
    setState('busy');
    // Same message whether or not the account exists, so emails can't be probed.
    await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: 'abide://reset-password' }).catch(() => undefined);
    setState('sent');
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Account" title="Reset your password" />
      {state === 'sent' ? (
        <Text>If an account exists for {email.trim()}, a reset link is on its way. Open it on this phone.</Text>
      ) : (
        <>
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
          <Button label="Send reset link" onPress={submit} loading={state === 'busy'} />
        </>
      )}
    </Screen>
  );
}
