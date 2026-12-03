import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { HelpNowButton } from '@/components/HelpNow';
import { Note, Row, RowGroup, ScreenHeader, SectionTitle, ToggleRow } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { deleteMyData, exportMyData, signOutOtherDevices } from '@/data/account';
import { usePartnerLink, useShares } from '@/data/partner';
import { useProfile } from '@/data/profile';
import { isAdult } from '@/domain/age';
import { localISODate } from '@/domain/dates';
import { DELETE_OPTIONS, DeleteKind, ExportFormat } from '@/domain/dataExport';
import { useConfirmIdentity } from '@/hooks/useConfirmIdentity';
import { useCycle } from '@/hooks/useCycle';
import { loadReminderSettings, saveReminderSettings, syncReminders } from '@/lib/reminders';
import { useLock } from '@/providers/LockProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

const LOCK_LABEL = { off: 'Off', pin: 'Abide PIN', device: 'Face ID or passcode' } as const;

/**
 * Her privacy in one place: what's protected, quick controls, a copy of her
 * data, and deleting some or all of it. Every sensitive action asks her to
 * confirm it's really her first.
 */
export default function PrivacySettings() {
  const styles = useThemed(makeStyles);
  const qc = useQueryClient();
  const cycle = useCycle();
  const { premium } = useSubscription();
  const { mode } = useLock();
  const { confirm, gate } = useConfirmIdentity();
  const link = usePartnerLink();
  const profile = useProfile();
  const shares = useShares(link.data?.role === 'owner');
  const reminders = useQuery({ queryKey: ['reminderSettings'], queryFn: () => loadReminderSettings(), staleTime: Infinity });
  const [busy, setBusy] = useState<string | null>(null);

  const partnerName = link.data?.otherName ?? 'your partner';
  const shared = shares.data ? (['phase', 'fertile', 'mood', 'symptoms', 'lifeStage', 'prayers'] as const).filter((k) => shares.data?.[k]).length : 0;
  const partnerDetail = !isAdult(profile.data?.birthDate, localISODate()) ? 'For 18 and older' : !link.data ? 'Not sharing' : link.data.role === 'partner' ? 'You support someone' : shared ? `${shared} thing${shared === 1 ? '' : 's'} with ${partnerName}` : `Linked, nothing shared`;

  const run = async (key: string, reason: string, work: () => Promise<void>, done?: string) => {
    if (!(await confirm(reason))) return;
    setBusy(key);
    try {
      await work();
      if (done) Alert.alert('Done', done);
    } catch (e) {
      Alert.alert('That didn’t finish', friendlyError(e));
    } finally {
      setBusy(null);
    }
  };

  const doExport = (format: ExportFormat) => run(`export-${format}`, 'Confirm it’s you to export your data', () => exportMyData(format));

  const askDelete = (kind: DeleteKind) => {
    const o = DELETE_OPTIONS.find((x) => x.kind === kind)!;
    Alert.alert(`Delete ${o.label.toLowerCase()}?`, `${o.detail} This can’t be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          run(`delete-${kind}`, 'Confirm it’s you to delete this', async () => {
            await deleteMyData(kind);
            await qc.invalidateQueries();
          }, `${o.label} deleted.`),
      },
    ]);
  };

  const setDiscreet = async (discreet: boolean) => {
    const current = reminders.data;
    if (!current) return;
    const next = { ...current, discreet };
    qc.setQueryData(['reminderSettings'], next);
    await saveReminderSettings(next);
    await syncReminders(cycle.summary, next, cycle.life, false, premium).catch(() => undefined);
  };

  const signOutOthers = () =>
    Alert.alert('Sign out everywhere else?', 'Any other phone or tablet signed in to your account will be signed out. This phone stays signed in.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out others', onPress: () => run('others', 'Confirm it’s you', signOutOtherDevices, 'Other devices have been signed out.') },
    ]);

  return (
    <Screen edges={['top', 'bottom']}>
      {gate}
      <ScreenHeader eyebrow="Settings" title="Privacy and your data" />

      <Surface size="lg" tone="sage">
        <Icon name="shield" size={22} color="sageInk" />
        <Text variant="heading">Kept safe, held in His hands</Text>
        <Text>
          What you log is between you and God. It belongs to your account alone, is encrypted in transit and at rest, and our database only lets your account read it. We don’t sell your data, run ads, or track you.
        </Text>
        <Text variant="small" color="textMuted" style={styles.verse}>
          “He who dwells in the shelter of the Most High will abide in the shadow of the Almighty.” Psalm 91:1
        </Text>
      </Surface>
      <Button label="Abide privacy explained" icon="info" variant="secondary" onPress={() => router.push('/settings/privacy-explained')} />

      <SectionTitle>At a glance</SectionTitle>
      <RowGroup>
        <Row icon="lock" label="App lock" detail={LOCK_LABEL[mode]} onPress={() => router.push('/settings/security')} />
        <Row icon="bell" label="Notifications" detail={reminders.data?.discreet === false ? 'Show details' : 'Discreet'} onPress={() => router.push('/settings/notifications')} />
        <Row icon="users" label="Partner sharing" detail={partnerDetail} onPress={() => router.push('/partner')} />
      </RowGroup>

      <SectionTitle>Quick controls</SectionTitle>
      <ToggleRow
        label="Discreet on my lock screen"
        detail="Notifications never mention your period, cycle, symptoms or anything private."
        value={reminders.data?.discreet !== false}
        onChange={setDiscreet}
        disabled={!reminders.data}
      />
      <Button label="Sign out on other devices" icon="log-out" variant="secondary" onPress={signOutOthers} loading={busy === 'others'} />

      <SectionTitle>Get a copy</SectionTitle>
      <Text color="textMuted">Download what Abide stores about you. You choose where to save it.</Text>
      <View style={styles.pair}>
        <Button label="Everything" icon="download" variant="secondary" onPress={() => doExport('json')} loading={busy === 'export-json'} style={styles.flex} />
        <Button label="Days as a spreadsheet" icon="grid" variant="secondary" onPress={() => doExport('csv')} loading={busy === 'export-csv'} style={styles.flex} />
      </View>
      <Note icon="info">
        “Everything” is a complete file (JSON); the spreadsheet (CSV) lists your days. The file isn’t locked, so save it somewhere only you can open. Abide removes its own copy as soon as you’re done.
      </Note>

      <SectionTitle>Delete parts of your data</SectionTitle>
      <RowGroup>
        {DELETE_OPTIONS.map((o) => (
          <Row key={o.kind} icon="trash-2" label={o.label} detail={busy === `delete-${o.kind}` ? 'Deleting…' : undefined} onPress={() => askDelete(o.kind)} />
        ))}
      </RowGroup>
      <Text variant="small" color="textMuted">Or change a single day by tapping it on your calendar, and edit any prayer from the Prayer tab.</Text>

      <SectionTitle>Delete your account</SectionTitle>
      <RowGroup>
        <Row icon="user-x" label="Delete my account and all my data" danger onPress={() => router.push('/settings/delete-account')} />
      </RowGroup>

      <Surface tone="surfaceRaised">
        <Text variant="bodyMedium">Always free, always open</Text>
        <Text variant="small" color="textMuted">
          Whatever you choose here, period tracking, learning about your body, safety information and helplines stay free for everyone, and help is reachable from the lock screen.
        </Text>
        <HelpNowButton />
      </Surface>

      <Button label="Read the Privacy Policy" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })} />
    </Screen>
  );
}

const makeStyles = (_colors: Palette) => StyleSheet.create({
  verse: { fontStyle: 'italic' },
  pair: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  flex: { flexGrow: 1, flexBasis: 150 },
});
