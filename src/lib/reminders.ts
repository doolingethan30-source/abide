/**
 * Device side of reminders: stores her preferences on this phone and keeps
 * the scheduled local notifications in step with them and with her cycle.
 * Everything is local — no push server, and nothing leaves the device.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { CycleSummary } from '@/domain/cycle';
import { localISODate } from '@/domain/dates';
import type { LifeStageInfo } from '@/domain/lifeStage';
import { DailyHistory, pruneHistory } from '@/domain/dailyNotifications';
import {
  buildPartnerSchedule, buildPremiumTips, buildSchedule, DEFAULT_NOTIFICATION_SETTINGS, defaultPremiumTips, NotificationSettings, PartnerContext,
  PersonalContext, ScheduledReminder,
} from '@/domain/notifications';

const SETTINGS_KEY = 'abide.notifications.v1';
const ASKED_KEY = 'abide.notifications.asked';
/** Which daily message went out on which day, so the rotation never repeats early. */
const HISTORY_KEY = 'abide.notifications.history.v1';
const PREFIX = 'abide-';
const CHANNEL = 'reminders';
/** The check-in notification's buttons: "Log now" opens her log, "Later" just closes it. */
export const CHECKIN_ACTIONS = 'abide-checkin';
let actionsReady = false;
async function registerActions(): Promise<void> {
  if (actionsReady || Platform.OS === 'web') return;
  await Notifications.setNotificationCategoryAsync(CHECKIN_ACTIONS, [
    { identifier: 'log', buttonTitle: 'Log now', options: { opensAppToForeground: true } },
    { identifier: 'later', buttonTitle: 'Later', options: { opensAppToForeground: false } },
  ]).catch(() => undefined);
  actionsReady = true;
}

/** His reminders come in the morning: 08:00 unless he picks another time. */
export const PARTNER_REMINDER_TIME = { hour: 8, minute: 0 } as const;

/** Her settings, or his when `partner` (his default time is the morning). */
export async function loadReminderSettings(partner = false): Promise<NotificationSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    const base = { ...DEFAULT_NOTIFICATION_SETTINGS, premiumTips: defaultPremiumTips(Platform.OS), ...(partner ? PARTNER_REMINDER_TIME : {}) };
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<NotificationSettings> & { morning?: boolean };
    // His side: move the old evening default (19:30) to the morning once; a time he chose stays.
    if (partner && !parsed.morning) {
      if (parsed.hour === DEFAULT_NOTIFICATION_SETTINGS.hour && parsed.minute === DEFAULT_NOTIFICATION_SETTINGS.minute) Object.assign(parsed, PARTNER_REMINDER_TIME);
      parsed.morning = true;
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(parsed)).catch(() => undefined);
    }
    const saved = (parsed.categories ?? {}) as Record<string, boolean | undefined>;
    // Settings saved before the daily message existed: keep it on unless she had turned off every encouraging kind.
    const oldKinds = ['personal', 'checkIn', 'phase', 'encouragement'].filter((k) => k in saved);
    const daily = saved.daily ?? (oldKinds.length ? oldKinds.some((k) => saved[k]) : true);
    return {
      ...base,
      ...parsed,
      categories: {
        daily,
        period: saved.period ?? DEFAULT_NOTIFICATION_SETTINGS.categories.period,
        season: saved.season ?? DEFAULT_NOTIFICATION_SETTINGS.categories.season,
      },
    };
  } catch {
    return { ...DEFAULT_NOTIFICATION_SETTINGS, premiumTips: defaultPremiumTips(Platform.OS), ...(partner ? PARTNER_REMINDER_TIME : {}) };
  }
}

export async function saveReminderSettings(settings: NotificationSettings): Promise<void> {
  // `morning`: the one-time move of his reminders to 08:00 is done; a time chosen here stays.
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings, morning: true }));
}

/** Whether we've already invited her to turn reminders on. */
export async function hasBeenAsked(): Promise<boolean> {
  return (await AsyncStorage.getItem(ASKED_KEY).catch(() => null)) === '1';
}
export async function markAsked(): Promise<void> {
  await AsyncStorage.setItem(ASKED_KEY, '1').catch(() => undefined);
}

/** Ask the OS for permission. Returns true if notifications are allowed. */
export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Gentle reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      showBadge: false,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: false, allowSound: true } });
  return asked.granted;
}

/** Cancel Abide's daily reminders (leaves one-off reminders such as the Sabbath moment alone). */
export async function cancelReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled.filter((n) => n.identifier.startsWith(PREFIX)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

/**
 * Replace the scheduled reminders with a fresh three-week plan. Called on
 * launch, after logging (predictions may move), and when settings change.
 */
/** The latest personal context, so a settings change reschedules with the same personal touch. */
let lastContext: { personal?: PersonalContext; partner?: PartnerContext } = {};

export async function syncReminders(
  summary: CycleSummary | null,
  settings?: NotificationSettings,
  stage: LifeStageInfo | null = null,
  partner = false,
  premium = true,
  context?: { personal?: PersonalContext; partner?: PartnerContext },
): Promise<number> {
  if (context) lastContext = { ...lastContext, ...context };
  const prefs = settings ?? (await loadReminderSettings(partner));
  await cancelReminders();
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const today = localISODate(now);
  const sent = await loadSentHistory(today, minutes, prefs);
  if (!prefs.enabled && (partner || !prefs.premiumTips)) return finish(sent, 0);
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return finish(sent, 0);

  await registerActions();
  const daily: ScheduledReminder[] = partner
    ? buildPartnerSchedule(prefs, today, minutes, 21, lastContext.partner)
    : buildSchedule(prefs, summary, today, minutes, 21, stage, premium, { ...lastContext.personal, history: sent });
  // Premium tips replace that day's reminder, so it's still one a day at most.
  const tips = partner ? [] : buildPremiumTips(prefs, today, minutes, 21, premium);
  const tipDays = new Set(tips.map((t) => t.date));
  const plan = [...daily.filter((r) => !tipDays.has(r.date)), ...tips];
  for (const r of plan) {
    const [y, m, d] = r.date.split('-').map(Number);
    await Notifications.scheduleNotificationAsync({
      identifier: r.id,
      content: {
        title: r.title,
        body: r.body,
        data: { kind: 'abide-reminder', category: r.category, ...(r.ref ? { ref: r.ref } : {}), ...(r.url ? { url: r.url } : {}) },
        ...(r.actions ? { categoryIdentifier: CHECKIN_ACTIONS } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(y, m - 1, d, r.hour, r.minute),
        channelId: CHANNEL,
      },
    });
  }
  // Remember what's planned; days that pass count as sent next time.
  const planned: DailyHistory = { ...sent };
  for (const r of plan) if (r.messageKey) planned[r.date] = r.messageKey;
  return finish(planned, plan.length);
}

/** What was sent before today, for previews. */
export async function loadDailyHistory(): Promise<DailyHistory> {
  return loadSentHistory(localISODate(new Date()), -1, { hour: 0, minute: 0 } as NotificationSettings);
}

/** Daily messages already sent (days before the next reminder is due); later plans are re-made each time. */
async function loadSentHistory(today: string, nowMinutes: number, prefs: NotificationSettings): Promise<DailyHistory> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    const all: DailyHistory = raw ? JSON.parse(raw) : {};
    const timePassed = prefs.hour * 60 + prefs.minute <= nowMinutes;
    const sent: DailyHistory = {};
    for (const [date, v] of Object.entries(all)) if (date < today || (date === today && timePassed)) sent[date] = v;
    return pruneHistory(sent, today);
  } catch {
    return {};
  }
}

async function finish(history: DailyHistory, count: number): Promise<number> {
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined);
  return count;
}

export async function sendTestReminder(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Hello from Abide', body: 'This is what your reminders will look like. You are loved!' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: CHANNEL },
  });
}

/** On sign-out: stop reminders and forget this person's choices on the device. */
export async function resetReminders(): Promise<void> {
  await cancelReminders();
  await AsyncStorage.multiRemove([SETTINGS_KEY, ASKED_KEY, HISTORY_KEY]);
}
