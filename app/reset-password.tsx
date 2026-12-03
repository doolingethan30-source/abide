import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button } from '@/components/Button';
import { Field } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { passwordProblem } from '@/domain/validation';
import { supabase } from '@/lib/supabase';

/** Opened from the password-reset email. */
export default function ResetPassword() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const [stage, setStage] = useState<'exchanging' | 'form' | 'invalid' | 'done'>(code ? 'exchanging' : 'invalid');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!code) return;
    supabase()
      .auth.exchangeCodeForSession(code)
      .then(({ error: e }) => setStage(e ? 'invalid' : 'form'))
      .catch(() => setStage('invalid'));
  }, [code]);

  const save = async () => {
    const problem = passwordProblem(password);
    if (problem) return setError(problem);
    setBusy(true);
    const { error: e } = await supabase().auth.updateUser({ password });
    setBusy(false);
    if (e) return setError('We couldn’t update your password. Please request a new link.');
    setStage('done');
  };

  if (stage === 'exchanging') return <Loading label="Checking your link" />;
  return (
    <Screen edges={['top', 'bottom']}>
      <Text variant="title" accessibilityRole="header">Choose a new password</Text>
      {stage === 'invalid' && <Text color="textMuted">This link has expired or was already used. Request a new one from the sign-in screen.</Text>}
      {stage === 'form' && (
        <>
          <Field label="New password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" error={error} />
          <Button label="Save password" onPress={save} loading={busy} />
        </>
      )}
      {stage === 'done' && <Text>Your password is updated.</Text>}
      {stage !== 'form' && <Button label="Continue" onPress={() => router.replace('/')} />}
    </Screen>
  );
}
