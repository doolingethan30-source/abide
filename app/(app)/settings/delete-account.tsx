import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { openManageSubscription } from '@/billing/revenuecat';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Field, Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { deleteMyAccount, exportMyData } from '@/data/account';
import { useConfirmIdentity } from '@/hooks/useConfirmIdentity';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';

const GONE = [
  'Every logged day: periods, symptoms, moods and notes',
  'Soul check-ins, prayer journal and prayer requests',
  'Saved verses, songs and reading-plan progress',
  'Your partner link, anything you shared with them, and your pokes and compliments both ways',
  'Your subscription and trial records with us',
  'Your date of birth, and any parent or guardian permission record',
  'Your sign-in history with us and your notification address',
  'Your PIN, lock, reminders, notifications, widget colours and themes on this phone',
];

/**
 * Deleting her account, one calm step at a time: what goes, a chance to keep
 * a copy, her subscription, then a typed and confirmed "DELETE".
 */
export default function DeleteAccount() {
  const { subscribed } = useSubscription();
  const { confirm, gate } = useConfirmIdentity();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState<'export' | 'delete' | null>(null);

  const keepCopy = async () => {
    if (!(await confirm('Confirm it’s you to export your data'))) return;
    setBusy('export');
    try {
      await exportMyData('json');
    } catch (e) {
      Alert.alert('Export didn’t finish', friendlyError(e));
    } finally {
      setBusy(null);
    }
  };

  const remove = () =>
    Alert.alert('Delete your account for good?', 'Everything listed will be permanently deleted. This can’t be undone.', [
      { text: 'Keep my account', style: 'cancel' },
      {
        text: 'Delete everything',
        style: 'destructive',
        onPress: async () => {
          if (!(await confirm('Confirm it’s you to delete your account'))) return;
          setBusy('delete');
          try {
            await deleteMyAccount();
          } catch (e) {
            Alert.alert('Not deleted', friendlyError(e));
            setBusy(null);
          }
        },
      },
    ]);

  return (
    <Screen edges={['top', 'bottom']}>
      {gate}
      <ScreenHeader eyebrow="Settings" title="Delete your account" />
      <Text color="textMuted">
        We’re sorry to see you go. Whatever season you’re walking into, may you know the Lord is with you.
      </Text>

      <Surface>
        <Text variant="bodyMedium">What will be deleted</Text>
        {GONE.map((g) => (
          <View key={g} style={styles.item}>
            <Icon name="minus-circle" size={16} color="textMuted" />
            <Text variant="small" style={styles.flex}>{g}</Text>
          </View>
        ))}
        <Text variant="small" color="textMuted">
          It’s removed from our live database straight away and from backups within 30 days.
        </Text>
      </Surface>

      <SectionTitle>1. Keep a copy (optional)</SectionTitle>
      <Button label="Export my data first" icon="download" variant="secondary" onPress={keepCopy} loading={busy === 'export'} />

      <SectionTitle>2. Your subscription</SectionTitle>
      {subscribed ? (
        <>
          <Note icon="alert-circle">
            Deleting your account doesn’t cancel Abide Premium. Apple or Google manage that, so please cancel it there first.
          </Note>
          <Button label="Manage subscription" variant="secondary" onPress={() => openManageSubscription()} />
        </>
      ) : (
        <Text variant="small" color="textMuted">You don’t have a paid subscription, so there’s nothing to cancel.</Text>
      )}

      <SectionTitle>3. Confirm</SectionTitle>
      <Field label="Type DELETE to confirm" value={typed} onChangeText={setTyped} autoCapitalize="characters" autoCorrect={false} />
      <Button label="Delete my account" variant="danger" onPress={remove} disabled={typed.trim() !== 'DELETE'} loading={busy === 'delete'} />
      <Button label="Keep my account" variant="quiet" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  flex: { flex: 1 },
});
