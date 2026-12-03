import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { supabase } from '@/lib/supabase';

/** Opened from the email-confirmation link (PKCE code exchange). */
export default function AuthCallback() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const [exchangeFailed, setFailed] = useState(false);
  const failed = !code || exchangeFailed;

  useEffect(() => {
    if (!code) return;
    supabase()
      .auth.exchangeCodeForSession(code)
      .then(({ error }) => (error ? setFailed(true) : router.replace('/')))
      .catch(() => setFailed(true));
  }, [code]);

  if (!failed) return <Loading label="Confirming your email" />;
  return (
    <Screen edges={['top', 'bottom']}>
      <Text variant="title">This link didn’t work</Text>
      <Text color="textMuted">It may have expired or already been used. Your email may already be confirmed — try signing in.</Text>
      <Button label="Go to sign in" onPress={() => router.replace('/')} />
    </Screen>
  );
}
