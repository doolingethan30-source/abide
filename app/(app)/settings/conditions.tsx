import { router } from 'expo-router';
import { Alert } from 'react-native';
import { Note, Row, RowGroup, ScreenHeader, SectionTitle, ToggleRow } from '@/components/Misc';
import { PremiumLock } from '@/components/PremiumLock';
import { Screen } from '@/components/Screen';
import { friendlyError, Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { CONDITION_DISCLAIMER, CONDITION_OPTIONS, ConditionId } from '@/domain/conditions';
import { hasAccess } from '@/domain/features';
import { useProfile, useUpdateProfile } from '@/data/profile';
import { useSubscription } from '@/providers/SubscriptionProvider';

export default function ConditionSettings() {
  const profile = useProfile();
  const update = useUpdateProfile();
  const { premium } = useSubscription();
  if (profile.isLoading) return <Loading />;

  const chosen = profile.data?.conditions ?? [];
  const toggle = (id: ConditionId, on: boolean) => {
    const next = on ? [...new Set([...chosen, id])] : chosen.filter((c) => c !== id);
    update.mutate({ conditions: next }, { onError: (e) => Alert.alert('Not saved', friendlyError(e)) });
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Endometriosis and PCOS" />
      <Text color="textMuted">
        If you live with endometriosis or PCOS, or you and your doctor think you might, Abide can add the symptoms that matter to your daily log, keep a record to show your doctor, and walk with you in faith.
      </Text>
      {!hasAccess('condition_info', premium) ? (
        <PremiumLock
          title="Support for endometriosis and PCOS"
          body="Condition guides, extra symptoms to track, a pain or cycle record to take to your doctor, and encouragement for the long road."
        />
      ) : (
        <>
          <SectionTitle>Support me with</SectionTitle>
          {CONDITION_OPTIONS.map((o) => (
            <ToggleRow key={o.id} label={o.label} detail={o.detail} value={chosen.includes(o.id)} onChange={(v) => toggle(o.id, v)} />
          ))}
          <SectionTitle>Read about</SectionTitle>
          <RowGroup>{CONDITION_OPTIONS.map((o) => (
            <Row key={o.id} icon="book-open" label={o.label} onPress={() => router.push({ pathname: '/conditions/[id]', params: { id: o.id } })} />
          ))}</RowGroup>
        </>
      )}
      <Note>{CONDITION_DISCLAIMER}</Note>
    </Screen>
  );
}
