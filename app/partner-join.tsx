import { isAdult, PARTNER_ADULTS_ONLY } from '@/domain/age';
import { localISODate } from '@/domain/dates';
import { useQueryClient } from '@tanstack/react-query';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Button } from '@/components/Button';
import { Field, Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { redeemPartnerInvite, usePartnerLink } from '@/data/partner';
import { useProfile } from '@/data/profile';
import { INVALID_CODE, normaliseCode, redeemErrorMessage, savePendingCode } from '@/lib/partnerInvite';
import { useAuth } from '@/providers/AuthProvider';

/**
 * Where a partner enters her invite code. Opened from her invite link
 * (abide://partner-join?code=ABCD-2345), from the sign-in screen, or from
 * Me. Works whether or not he has an account yet.
 */
export default function PartnerJoin() {
  const params = useLocalSearchParams<{ code?: string }>();
  const { session, loading } = useAuth();
  const profile = useProfile(!!session);
  const link = usePartnerLink(!!session);
  const qc = useQueryClient();
  const [code, setCode] = useState(normaliseCode(params.code) ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Not signed in yet: keep the code for after sign-up.
  useEffect(() => {
    const c = normaliseCode(params.code);
    if (c && !session) savePendingCode(c);
  }, [params.code, session]);

  if (loading || (session && (profile.isLoading || link.isLoading))) return <Loading />;

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!session) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Partner" title="Join your partner" onBack={back} />
        <Text>You’ve been invited to Abide, to support your partner through her cycle and every season.</Text>
        {normaliseCode(code) && (
          <Surface tone="sage">
            <Text variant="small" color="sageInk">Your code</Text>
            <Text variant="heading" selectable>{normaliseCode(code)}</Text>
            <Text variant="small" color="textMuted">We’ll fill it in for you after you sign up.</Text>
          </Surface>
        )}
        <Button label="Create my account" onPress={() => router.replace('/(auth)/sign-up')} />
        <Button label="I already have an account" variant="secondary" onPress={() => router.replace('/(auth)')} />
      </Screen>
    );
  }

  if (!profile.data?.onboardedAt) {
    // Onboarding picks up the saved code (saved below) and starts at the partner step.
    return <PendingThenOnboarding code={normaliseCode(code)} />;
  }

  if (link.data) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Partner" title="Already linked" onBack={back} />
        <Text>
          {link.data.role === 'partner'
            ? `You’re already linked with ${link.data.otherName ?? 'your partner'}.`
            : 'This account is already linked with a partner. Unlink in Me → Share with my partner first.'}
        </Text>
        <Button label="Go to Abide" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  if (!isAdult(profile.data.birthDate, localISODate())) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Partner" title="Link with your partner" onBack={back} />
        <Text>{PARTNER_ADULTS_ONLY}</Text>
        <Button label="Go to Abide" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const isTracker = profile.data.appRole !== 'partner';

  const link_ = async () => {
    setError(null);
    const c = normaliseCode(code);
    if (!c) return setError('Enter the 8-character code from her Abide app, like ABCD-2345.');
    setBusy(true);
    try {
      const ok = await redeemPartnerInvite(c);
      if (!ok) return setError(INVALID_CODE);
      await Promise.all([qc.invalidateQueries({ queryKey: ['profile'] }), qc.invalidateQueries({ queryKey: ['partner'] })]);
      Alert.alert('You’re linked', 'You’ll see what she chooses to share, with ideas for loving her well.');
      router.replace('/');
    } catch (e) {
      setError(redeemErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const confirm = () => {
    if (!isTracker) return link_();
    Alert.alert(
      'Use this account to support your partner?',
      'This account becomes a partner account: you’ll see what she shares instead of tracking a cycle here. Anything already logged in this account stays saved.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes, link', onPress: link_ },
      ],
    );
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Partner" title="Link with your partner" onBack={back} />
      <Text>Enter the code from her Abide app (Me → Share with my partner). It works once, within 24 hours.</Text>
      <Field label="Invite code" value={code} onChangeText={(t) => setCode(t.toUpperCase())} autoCapitalize="characters" autoCorrect={false} placeholder="ABCD-2345" maxLength={9} error={error} />
      <Button label="Link" onPress={confirm} loading={busy} />
      {isTracker && (
        <Note icon="info">This is for the person supporting her. If you track your own cycle, ask your partner to enter your code on their phone instead.</Note>
      )}
    </Screen>
  );
}

function PendingThenOnboarding({ code }: { code: string | null }) {
  const [ready, setReady] = useState(!code);
  useEffect(() => {
    if (code) savePendingCode(code).finally(() => setReady(true));
  }, [code]);
  return ready ? <Redirect href="/onboarding" /> : <Loading />;
}
