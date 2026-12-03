import { Alert } from 'react-native';
import { AgeQuestion } from '@/components/AgeQuestion';
import { ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError } from '@/components/States';
import { Text } from '@/components/Text';
import { useSetBirthDate } from '@/data/age';
import { deleteMyAccount } from '@/data/account';
import { useAuth } from '@/providers/AuthProvider';

/**
 * Accounts made before Abide asked for a date of birth answer once here.
 * Under 13: she can't continue, and can delete the account. 13–17: a parent
 * or guardian gives permission. Then Abide carries on as normal.
 */
export default function AgeCheck() {
  const save = useSetBirthDate();
  const { signOut } = useAuth();

  const leave = () =>
    Alert.alert('Delete this account?', 'Everything in this Abide account will be deleted. This can’t be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMyAccount().catch((e) => Alert.alert('Not deleted', friendlyError(e))) },
    ]);

  const message = save.error ? (/16 and older|guardian|already saved/i.test((save.error as Error).message) ? (save.error as Error).message : friendlyError(save.error)) : null;

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Welcome" title="One quick question" />
      <Text>Abide now asks everyone’s date of birth, so it can stay right for every age. You’ll only be asked once.</Text>
      <AgeQuestion
        continueLabel="Save"
        busy={save.isPending}
        error={message}
        onDone={(birthDate, guardian) => save.mutate({ birthDate, guardian })}
        onUnder13={{ label: 'Delete this account', onPress: leave }}
      />
      <Text variant="small" color="textMuted" center onPress={() => signOut()} accessibilityRole="button">Sign out</Text>
    </Screen>
  );
}
