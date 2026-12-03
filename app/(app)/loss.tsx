import { router } from 'expo-router';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError } from '@/components/States';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { SUPPORT_CONTACTS_ZA } from '@/domain/encouragement';
import { LOSS_SUPPORT } from '@/domain/pregnancy';
import { useProfile, useUpdateProfile } from '@/data/profile';
import { space } from '@/theme/tokens';

export default function Loss() {
  const profile = useProfile();
  const update = useUpdateProfile();
  const pregnant = profile.data?.trackingMode === 'pregnancy';

  const returnToCycle = async () => {
    try {
      await update.mutateAsync({ lifeStage: 'cycle', dueDate: null });
      router.replace('/');
    } catch (e) {
      Alert.alert('Not saved', friendlyError(e));
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Your season" title="We’re so sorry" />
      <Text variant="verse">{LOSS_SUPPORT.body}</Text>
      <View style={styles.list}>
        {LOSS_SUPPORT.steps.map((s) => (
          <View key={s} style={styles.row}>
            <Icon name="heart" size={16} color="blushDeep" />
            <Text style={styles.flex}>{s}</Text>
          </View>
        ))}
      </View>
      {SUPPORT_CONTACTS_ZA.map((c) => (
        <Button key={c.phone} label={`Call ${c.name}`} icon="phone" variant="secondary" onPress={() => Linking.openURL(`tel:${c.phone}`)} />
      ))}
      {LOSS_SUPPORT.passages.map((p) => (
        <VerseCard key={p} passageId={p} tone="lavender" />
      ))}
      {pregnant && (
        <>
          <Text color="textMuted">Whenever you’re ready, and only then, Abide can go back to tracking your cycle. There’s no rush.</Text>
          <Button label="Go back to cycle tracking" variant="quiet" onPress={returnToCycle} loading={update.isPending} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
