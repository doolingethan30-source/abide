import { useState } from 'react';
import { Alert } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError, Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { PREDICTION_DISCLAIMER } from '@/domain/cycleCopy';
import { useProfile, useUpdateProfile } from '@/data/profile';

const CYCLE = Array.from({ length: 25 }, (_, i) => String(21 + i)).map((n) => ({ id: n, label: n }));
const PERIOD = Array.from({ length: 9 }, (_, i) => String(2 + i)).map((n) => ({ id: n, label: n }));

export default function CycleSettings() {
  const profile = useProfile();
  if (profile.isLoading) return <Loading />;
  return <CycleForm initialCycle={profile.data?.defaultCycleLength ?? 28} initialPeriod={profile.data?.defaultPeriodLength ?? 5} />;
}

function CycleForm({ initialCycle, initialPeriod }: { initialCycle: number; initialPeriod: number }) {
  const update = useUpdateProfile();
  const [cycle, setCycle] = useState(String(initialCycle));
  const [period, setPeriod] = useState(String(initialPeriod));

  const save = async () => {
    try {
      await update.mutateAsync({ defaultCycleLength: Number(cycle), defaultPeriodLength: Number(period) });
      Alert.alert('Saved', 'Your starting values are updated.');
    } catch (e) {
      Alert.alert('Not saved', friendlyError(e));
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Cycle settings" />
      <Text color="textMuted">
        These are only used until you’ve logged a couple of cycles. After that, Abide learns from your logs.
      </Text>
      <Text variant="smallMedium">Usual cycle length (days)</Text>
      <Chips label="Cycle length" multiple={false} options={CYCLE} selected={[cycle]} onChange={(s) => s[0] && setCycle(s[0])} />
      <Text variant="smallMedium">Usual period length (days)</Text>
      <Chips label="Period length" multiple={false} tone="blush" options={PERIOD} selected={[period]} onChange={(s) => s[0] && setPeriod(s[0])} />
      <Button label="Save" onPress={save} loading={update.isPending} />
      <Note>{PREDICTION_DISCLAIMER}</Note>
    </Screen>
  );
}
