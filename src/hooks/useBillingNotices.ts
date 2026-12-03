import { useQuery } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { buildBillingNotices } from '@/domain/billingNotices';
import { localISODate } from '@/domain/dates';
import { priceLineFor, usePlanOptions } from '@/hooks/usePlanOptions';
import { storeName } from '@/domain/subscriptionCopy';
import { loadReminderSettings } from '@/lib/reminders';
import { useSubscription } from '@/providers/SubscriptionProvider';

const IDS = ['billing-renewal', 'billing-trial', 'billing-claim'];

/**
 * Keeps her subscription notices current: before her free trial ends, and
 * before each renewal, what she'll be charged. Only while she has Premium and
 * notifications allowed; she can turn them off in Notifications.
 */
export function useBillingNotices() {
  const { premium, loading, entitlement, trial } = useSubscription();
  const { options } = usePlanOptions();
  const prefs = useQuery({ queryKey: ['reminderSettings'], queryFn: () => loadReminderSettings(), staleTime: Infinity }).data;
  const priceLine = priceLineFor(options, entitlement?.plan ?? null);
  const key = `${premium}|${trial.active}|${entitlement?.willRenew}|${entitlement?.productId}|${entitlement?.expiresAt}|${priceLine}|${prefs?.billingNotices}|${prefs?.hour}:${prefs?.minute}`;
  useEffect(() => {
    if (loading || !prefs || Platform.OS === 'web') return;
    let cancelled = false;
    (async () => {
      await Promise.all(IDS.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
      const permission = await Notifications.getPermissionsAsync();
      if (!permission.granted || cancelled || !priceLine) return;
      const settings = prefs;
      const now = new Date();
      const notices = buildBillingNotices({
        enabled: settings.billingNotices !== false,
        active: premium,
        willRenew: !!entitlement?.willRenew,
        inTrial: trial.active,
        renewalDate: entitlement?.expiresAt ? localISODate(new Date(entitlement.expiresAt)) : null,
        priceLine,
        today: localISODate(now),
        nowMinutes: now.getHours() * 60 + now.getMinutes(),
        hour: settings.hour,
        minute: settings.minute,
        store: storeName(Platform.OS),
      });
      if (cancelled) return;
      for (const n of notices) {
        const [y, m, d] = n.date.split('-').map(Number);
        await Notifications.scheduleNotificationAsync({
          identifier: n.id,
          content: { title: n.title, body: n.body, data: { kind: 'abide-billing', url: '/subscription' } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(y, m - 1, d, n.hour, n.minute), channelId: 'reminders' },
        });
      }
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [key, loading, !!prefs]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Opens the right screen when she taps an Abide notification that carries one. */
export function useNotificationLinks(open: (url: string) => void) {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      // "Later" on a check-in just closes it.
      if (r.actionIdentifier === 'later') return;
      const url = r.notification.request.content.data?.url;
      if (typeof url === 'string' && url.startsWith('/')) open(url);
    });
    return () => sub.remove();
  }, [open]);
}
