import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { useCycle } from '@/hooks/useCycle';
import { EncouragementView } from '@/screens/EncouragementView';

export default function Encouragement() {
  const { care } = useLocalSearchParams<{ care?: string }>();
  const cycle = useCycle();
  if (cycle.isLoading) return <Loading />;
  const log = cycle.todayLog ?? { moods: [], symptoms: [], soul: {}, soulChips: [] };
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title="" />
      <EncouragementView log={log} showCare={care === '1'} />
      <Button label="Close" variant="quiet" onPress={() => router.back()} />
    </Screen>
  );
}
