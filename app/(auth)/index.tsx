import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Field, Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { SeasonArt } from '@/components/SeasonArt';
import { Text } from '@/components/Text';
import { supabase } from '@/lib/supabase';
import { radius, space } from '@/theme/tokens';

/** Sign in. */
export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    const { error: err } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) setError(/confirm/i.test(err.message) ? 'Please confirm your email first. Check your inbox for the link.' : 'That email and password don’t match an account.');
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <SeasonArt motif="olive" tone="sage" height={180} rounded={radius.lg} />
        <Text variant="eyebrow" color="sageInk" style={styles.eyebrow}>A Christ-centred cycle companion</Text>
        <Text variant="display" accessibilityRole="header" style={styles.wordmark}>Abide</Text>
        <Text variant="verse" color="textMuted">“Remain in me, and I in you.”</Text>
        <Text variant="caption" color="textFaint">John 15:4 · WEB</Text>
      </View>
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" error={error} onSubmitEditing={submit} />
      <Button label="Sign in" onPress={submit} loading={busy} />
      <Button label="Create an account" variant="secondary" onPress={() => router.push('/(auth)/sign-up')} />
      <Button label="I have an invite from my partner" variant="quiet" icon="link" onPress={() => router.push('/partner-join')} />
      <Button label="Forgot password?" variant="quiet" onPress={() => router.push('/(auth)/forgot-password')} />
      <Note icon="lock">Your cycle, prayers and journal are private to your account. Nothing is shared unless you choose to share it.</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: space.md, marginBottom: space.md, gap: space.xs },
  eyebrow: { marginTop: space.md },
  wordmark: { fontSize: 46, lineHeight: 52, letterSpacing: -1 },
});
