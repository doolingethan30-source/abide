import { Href, router, Stack } from 'expo-router';
import { PartnerLive } from '@/components/PartnerLive';
import {
  useBillingNotices,
  useNotificationLinks,
} from '@/hooks/useBillingNotices';
import { usePartnerSnapshotSync } from '@/hooks/usePartnerSnapshotSync';
import { useReminderSync } from '@/hooks/useReminderSync';
import { useWidgetSync } from '@/hooks/useWidgetSync';
import { useColors } from '@/theme/ThemeProvider';
import { useStackMotion } from '@/hooks/useStackMotion';

const openLink = (url: string) => router.push(url as Href);

export default function AppLayout() {
  const colors = useColors();
  const motion = useStackMotion();
  useReminderSync();
  usePartnerSnapshotSync();
  useWidgetSync();
  useBillingNotices();
  useNotificationLinks(openLink);
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          ...motion.page,
        }}
      >
        <Stack.Screen name='(tabs)' />
        <Stack.Screen name='log/[date]' options={motion.sheet} />
        <Stack.Screen name='log-result' options={motion.sheet} />
        <Stack.Screen name='encouragement' options={motion.sheet} />
        <Stack.Screen name='subscription/paywall' options={motion.sheet} />
        <Stack.Screen name='share-verse' options={motion.sheet} />
      </Stack>
      <PartnerLive />
    </>
  );
}
