import { router } from 'expo-router';
import { Alert } from 'react-native';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { StagePicker } from '@/components/StagePicker';
import { friendlyError, Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { useProfile, useUpdateProfile } from '@/data/profile';

export default function RelationshipSettings() {
  const profile = useProfile();
  const update = useUpdateProfile();
  if (profile.isLoading) return <Loading />;

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Relationship stage" />
      <Text color="textMuted">
        Abide tailors relationship guidance, devotional questions and tips to your season. Change it whenever life changes.
      </Text>
      <Note icon="star">Guidance for your relationship season, and sharing with your partner, are part of Abide Premium.</Note>
      <StagePicker
        value={profile.data?.relationshipStatus ?? null}
        onChange={async (stage) => {
          try {
            await update.mutateAsync({ relationshipStatus: stage });
            router.back();
          } catch (e) {
            Alert.alert('Not saved', friendlyError(e));
          }
        }}
      />
      <Note icon="lock">Private to your account. It’s never shared with anyone.</Note>
    </Screen>
  );
}
