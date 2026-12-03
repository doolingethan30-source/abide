import { router } from 'expo-router';
import { useState } from 'react';
import { AgeQuestion } from '@/components/AgeQuestion';
import { Button } from '@/components/Button';
import { Checkbox, Field, Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { signUpAgeData } from '@/data/age';
import type { GuardianConsent } from '@/domain/age';
import { formatLong } from '@/domain/dates';
import { emailProblem, passwordProblem } from '@/domain/validation';
import { supabase } from '@/lib/supabase';

export default function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState<{ birthDate: string; guardian: GuardianConsent | null } | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    setError(null);
    const emailErr = emailProblem(email);
    if (emailErr) return setError(emailErr);
    const pwProblem = passwordProblem(password);
    if (pwProblem) return setError(pwProblem);
    if (!age) return setError('Please tell us your date of birth first.');
    if (!agreed) return setError('Please agree to the Terms of Use and Privacy Policy.');
    setBusy(true);
    const { error: err } = await supabase().auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: 'abide://auth-callback', data: signUpAgeData(age.birthDate, age.guardian) },
    });
    setBusy(false);
    if (err) {
      if (/registered/i.test(err.message)) return setError('An account with this email already exists. Try signing in.');
      if (/16 and older|guardian/i.test(err.message)) return setError(err.message);
      return setError('We couldn’t create your account. Please try again.');
    }
    setSent(true);
  };

  if (sent) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Welcome" title="Check your email" />
        <Text>We sent a confirmation link to {email.trim()}. Open it on this phone, then come back and sign in.</Text>
        <Button label="Back to sign in" onPress={() => router.replace('/(auth)')} />
      </Screen>
    );
  }

  if (!age) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Welcome" title="Create your account" />
        <Text>First, when were you born?</Text>
        <AgeQuestion onDone={(birthDate, guardian) => setAge({ birthDate, guardian })} onUnder13={{ label: 'Back to sign in', onPress: () => router.replace('/(auth)') }} />
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Welcome" title="Create your account" onBack={() => setAge(null)} />
      <Text variant="small" color="textMuted">
        Date of birth: {formatLong(age.birthDate)}{age.guardian ? ` · Permission from ${age.guardian.name.trim()}` : ''}
      </Text>
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
      <Text variant="caption" color="textMuted">At least 10 characters, with upper and lower case letters and a number.</Text>
      <Checkbox
        label={age.guardian
          ? 'I agree to the Terms of Use and Privacy Policy, and (with my parent or guardian’s permission) consent to Abide storing the health and faith details I choose to log'
          : 'I agree to the Terms of Use and Privacy Policy, and consent to Abide storing the health and faith details I choose to log'}
        checked={agreed}
        onChange={setAgreed}
      />
      {!!error && <Text variant="small" color="danger" accessibilityLiveRegion="polite">{error}</Text>}
      <Button label="Create account" onPress={submit} loading={busy} />
      <Note icon="shield">
        Abide is a personal journal and tracker; it doesn’t diagnose and isn’t contraception. You can export or delete your data at any time.
      </Note>
      <Button label="Read the Terms of Use" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terms' } })} />
      <Button label="Read the Privacy Policy" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })} />
    </Screen>
  );
}
