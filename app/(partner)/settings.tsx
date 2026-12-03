import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, Linking } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Field, Note, ScreenHeader, SectionTitle, ToggleRow } from '@/components/Misc';
import { NudgePushToggle } from '@/components/NudgePushToggle';
import { Screen } from '@/components/Screen';
import { friendlyError, Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { formatTime, NotificationSettings } from '@/domain/notifications';
import { deleteMyAccount } from '@/data/account';
import { usePartnerLink, useUnlinkPartner } from '@/data/partner';
import { env } from '@/lib/env';
import { applyUpdatePrefs, loadUpdatePrefs, PartnerUpdatePrefs } from '@/lib/push';
import { ensurePermission, loadReminderSettings, markAsked, saveReminderSettings, syncReminders } from '@/lib/reminders';
import { useAuth } from '@/providers/AuthProvider';
import { useLock } from '@/providers/LockProvider';
import { clearPin } from '@/security/pinStore';
import { PinSetup } from '@/screens/PinSetup';

const DAYS = [
  { id: '1', label: 'Mon' }, { id: '2', label: 'Tue' }, { id: '3', label: 'Wed' }, { id: '4', label: 'Thu' },
  { id: '5', label: 'Fri' }, { id: '6', label: 'Sat' }, { id: '0', label: 'Sun' },
];
const QUIET = [
  { id: `${21 * 60}-${7 * 60}`, label: 'Quiet 21:00–07:00' },
  { id: `${21 * 60 + 30}-${7 * 60}`, label: 'Quiet 21:30–07:00' },
  { id: `${22 * 60 + 30}-${6 * 60 + 30}`, label: 'Quiet 22:30–06:30' },
  { id: `${20 * 60}-${8 * 60}`, label: 'Quiet 20:00–08:00' },
];
const TIMES = [
  { id: '7:0', label: 'Morning 07:00' },
  { id: '12:30', label: 'Lunchtime 12:30' },
  { id: '17:30', label: 'After work 17:30' },
  { id: '20:30', label: 'Evening 20:30' },
];

export default function PartnerSettings() {
  const { signOut } = useAuth();
  const { pinEnabled, refreshPinState } = useLock();
  const link = usePartnerLink();
  const unlink = useUnlinkPartner();
  const qc = useQueryClient();
  const settings = useQuery({ queryKey: ['reminderSettings'], queryFn: () => loadReminderSettings(true), staleTime: Infinity });
  const updates = useQuery({ queryKey: ['partnerUpdatePrefs'], queryFn: loadUpdatePrefs, staleTime: Infinity });
  const [pinSetup, setPinSetup] = useState(false);
  const [confirm, setConfirm] = useState('');

  if (!settings.data || !updates.data) return <Loading />;
  if (pinSetup) return <PinSetup title="Choose a PIN" intro="You’ll use this to open Abide." onDone={() => setPinSetup(false)} onSkip={() => setPinSetup(false)} />;

  const s = settings.data;
  const apply = async (next: NotificationSettings) => {
    await saveReminderSettings(next);
    qc.setQueryData(['reminderSettings'], next);
    await syncReminders(null, next, null, true);
  };
  const toggle = async (on: boolean) => {
    await markAsked();
    if (on && !(await ensurePermission())) {
      Alert.alert('Notifications are off for Abide', 'You can allow them in your phone’s settings.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open settings', onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    await apply({ ...s, enabled: on });
  };

  const u = updates.data;
  const herName = link.data?.otherName ?? 'her';
  const applyUpdates = async (next: PartnerUpdatePrefs) => {
    if (next.enabled && !(await ensurePermission())) {
      Alert.alert('Notifications are off for Abide', 'You can allow them in your phone’s settings.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open settings', onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    qc.setQueryData(['partnerUpdatePrefs'], next);
    try {
      await applyUpdatePrefs(next);
    } catch (e) {
      Alert.alert('Couldn’t turn on updates', friendlyError(e));
      qc.setQueryData(['partnerUpdatePrefs'], { ...next, enabled: false });
    }
  };

  const removeLink = () =>
    Alert.alert('Unlink from your partner?', 'You’ll stop seeing what she shares. She can invite you again later.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Unlink', style: 'destructive', onPress: () => unlink.mutate(undefined, { onError: (e) => Alert.alert('Not unlinked', friendlyError(e)) }) },
    ]);

  const remove = () =>
    Alert.alert('Delete your account?', 'Your Abide account will be permanently deleted. Her data is not affected.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMyAccount().then(clearPin).catch((e) => Alert.alert('Not deleted', friendlyError(e))) },
    ]);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title="Settings" />

      <SectionTitle>Reminders</SectionTitle>
      <ToggleRow label="Send me love tips" detail="A short idea for loving her well, at most once a day. Never anything private." value={s.enabled} onChange={toggle} />
      {s.enabled && (
        <>
          <Chips
            label="Time"
            multiple={false}
            options={TIMES}
            selected={[`${s.hour}:${s.minute}`]}
            onChange={(sel) => {
              const [h, m] = (sel[0] ?? '').split(':').map(Number);
              if (Number.isFinite(h)) apply({ ...s, hour: h, minute: m });
            }}
          />
          <Text variant="caption" color="textMuted">Currently {formatTime(s.hour, s.minute)}</Text>
          <Chips label="Days" options={DAYS} selected={s.days.map(String)} onChange={(sel) => apply({ ...s, days: sel.map(Number) })} />
        </>
      )}

      <SectionTitle>Updates from {herName}</SectionTitle>
      <ToggleRow
        label={`When ${herName} checks in`}
        detail="If she chooses, you’ll get a gentle nudge when she logs her day, at most every few hours. It never says what she logged; open Abide to see what she shares."
        value={u.enabled}
        onChange={(v) => applyUpdates({ ...u, enabled: v })}
      />
      {u.enabled && (
        <Chips
          label="Quiet hours"
          multiple={false}
          options={QUIET}
          selected={[`${u.quietStart}-${u.quietEnd}`]}
          onChange={(sel) => {
            const [a, b] = (sel[0] ?? '').split('-').map(Number);
            if (Number.isFinite(a) && Number.isFinite(b)) applyUpdates({ ...u, quietStart: a, quietEnd: b });
          }}
        />
      )}

      <SectionTitle>Pokes and compliments</SectionTitle>
      <NudgePushToggle />
      <Note icon="droplet">When {herName} shares her theme, Abide wears her colours on your phone too, and changes when she changes hers.</Note>

      <SectionTitle>Security</SectionTitle>
      <Button label={pinEnabled ? 'Change PIN' : 'Lock Abide with a PIN'} variant="secondary" onPress={() => setPinSetup(true)} />
      {pinEnabled && (
        <Button label="Turn off PIN" variant="quiet" onPress={async () => { await clearPin(); await refreshPinState(); }} />
      )}

      {link.data?.role === 'partner' && (
        <>
          <SectionTitle>Your link</SectionTitle>
          <Text color="textMuted">Linked with {link.data.otherName ?? 'your partner'}.</Text>
          <Button label="Unlink" variant="danger" onPress={removeLink} />
        </>
      )}

      <SectionTitle>Account</SectionTitle>
      <Button label="Sign out" variant="secondary" onPress={() => signOut()} />
      <Field label="Type DELETE to delete your account" value={confirm} onChangeText={setConfirm} autoCapitalize="characters" autoCorrect={false} />
      <Button label="Delete my account" variant="danger" disabled={confirm !== 'DELETE'} onPress={remove} />
      <Button label="Privacy Policy" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })} />
      <Button label="Terms of Use" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terms' } })} />
      <Note icon="lock">Abide shows you only what she chooses to share.</Note>
    </Screen>
  );
}
