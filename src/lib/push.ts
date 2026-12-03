/**
 * Her partner's phone: register for "updates from her" push notifications.
 * Only her partner's device registers; her own reminders are created on her
 * phone and never go through a server.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { requireUserId, supabase } from './supabase';

export interface PartnerUpdatePrefs {
  enabled: boolean;
  /** quiet hours, minutes after midnight */
  quietStart: number;
  quietEnd: number;
}

export const DEFAULT_UPDATE_PREFS: PartnerUpdatePrefs = { enabled: false, quietStart: 21 * 60 + 30, quietEnd: 7 * 60 };
const KEY = 'abide.partner.updatePrefs';

export async function loadUpdatePrefs(): Promise<PartnerUpdatePrefs> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const p = raw ? (JSON.parse(raw) as Partial<PartnerUpdatePrefs>) : {};
    const mins = (v: unknown, d: number) => (typeof v === 'number' && v >= 0 && v < 1440 ? Math.round(v) : d);
    return {
      enabled: p.enabled === true,
      quietStart: mins(p.quietStart, DEFAULT_UPDATE_PREFS.quietStart),
      quietEnd: mins(p.quietEnd, DEFAULT_UPDATE_PREFS.quietEnd),
    };
  } catch {
    return DEFAULT_UPDATE_PREFS;
  }
}

/** Save his choices, and tell the server where (and when not) to send updates. */
export async function applyUpdatePrefs(p: PartnerUpdatePrefs): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(p)).catch(() => undefined);
  const userId = await requireUserId();
  if (!p.enabled) {
    await supabase().from('push_tokens').update({ updates_enabled: false }).eq('user_id', userId);
    return;
  }
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
  const { error } = await supabase().from('push_tokens').upsert({
    user_id: userId,
    token,
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
    updates_enabled: true,
    quiet_start: p.quietStart,
    quiet_end: p.quietEnd,
    // His phone's current offset from UTC, so quiet hours follow his time zone.
    utc_offset_minutes: -new Date().getTimezoneOffset(),
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

/* ------------------------------ pokes and compliments (both phones) ------------------------------ */

const NUDGE_KEY = 'abide.nudges.push';

export async function loadNudgePush(): Promise<boolean> {
  return (await AsyncStorage.getItem(NUDGE_KEY).catch(() => null)) === 'on';
}

/**
 * Pokes notify by default: the first time she or he is linked, Abide asks for
 * notification permission and registers this phone. If they've chosen
 * already (on or off), that choice stands. When on, the address is refreshed
 * on every start, because phones change it from time to time.
 */
export async function ensureNudgePush(): Promise<void> {
  const saved = await AsyncStorage.getItem(NUDGE_KEY).catch(() => null);
  if (saved === 'off') return;
  try {
    await applyNudgePush(true);
  } catch {
    // Permission declined: remember it as off, so we don't ask every time.
    if (!saved) await AsyncStorage.setItem(NUDGE_KEY, 'off').catch(() => undefined);
  }
}

/** Sends a test notification to this phone and reports what happened. */
export async function sendTestPush(): Promise<{ sent?: boolean; delivered?: boolean | null; reason?: string } | null> {
  const { data, error } = await supabase().functions.invoke('notify-partner', { body: { test: true } });
  if (error) return null;
  return data;
}

/**
 * Get a notification when your partner pokes you or sends a compliment.
 * The notification only says who sent what kind ("Daniel sent you a hug"),
 * never the words, and respects quiet hours.
 */
export async function applyNudgePush(on: boolean): Promise<void> {
  await AsyncStorage.setItem(NUDGE_KEY, on ? 'on' : 'off').catch(() => undefined);
  const userId = await requireUserId();
  const { data: existing } = await supabase().from('push_tokens').select('user_id').eq('user_id', userId).maybeSingle();
  if (!on) {
    if (existing) await supabase().from('push_tokens').update({ nudges_enabled: false }).eq('user_id', userId);
    return;
  }
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) throw new Error('Notifications are switched off for Abide in your phone settings.');
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
  const row = {
    user_id: userId,
    token,
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
    nudges_enabled: true,
    utc_offset_minutes: -new Date().getTimezoneOffset(),
    updated_at: new Date().toISOString(),
  };
  // A new row must not switch on "updates from her" by accident.
  let { error } = existing
    ? await supabase().from('push_tokens').update(row).eq('user_id', userId)
    : await supabase().from('push_tokens').insert({ ...row, updates_enabled: false });
  // Another part of Abide registered this phone a moment ago: update that row instead.
  if (error && (error as { code?: string }).code === '23505') ({ error } = await supabase().from('push_tokens').update(row).eq('user_id', userId));
  if (error) throw error;
}
