import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { DeleteKind, ExportFormat, logsToCsv } from '@/domain/dataExport';
import { localISODate } from '@/domain/dates';
import { requireUserId, supabase } from '@/lib/supabase';
import { clearAllLockSettings } from '@/security/pinStore';
import { DEFAULT_TRANSLATION } from '@/data/scripture';
import { DEFAULT_WIDGET_THEME } from '@/domain/widgetColors';
import { syncWidgets } from '@/lib/widgetPrefs';
import { followSharedTheme } from '@/theme/sharedTheme';

const EXPORT_TABLES = [
  { table: 'profiles', ownerColumn: 'id' },
  { table: 'daily_logs', ownerColumn: 'user_id' },
  { table: 'prayer_requests', ownerColumn: 'user_id' },
  { table: 'saved_verses', ownerColumn: 'user_id' },
  { table: 'saved_songs', ownerColumn: 'user_id' },
  { table: 'subscription_state', ownerColumn: 'user_id' },
  { table: 'partner_shares', ownerColumn: 'owner_id' },
  { table: 'partner_snapshots', ownerColumn: 'owner_id' },
  { table: 'reading_plan_progress', ownerColumn: 'user_id' },
  { table: 'song_rotation_history', ownerColumn: 'user_id' },
  { table: 'premium_trials', ownerColumn: 'user_id' },
  { table: 'push_tokens', ownerColumn: 'user_id' },
  { table: 'guardian_consents', ownerColumn: 'user_id' },
  { table: 'partner_nudges', ownerColumn: 'from_id', as: 'pokes_and_compliments_sent' },
  { table: 'partner_nudges', ownerColumn: 'to_id', as: 'pokes_and_compliments_received' },
] as const;

async function fetchAll(table: string, ownerColumn: string, userId: string) {
  const rows: unknown[] = [];
  const page = 1000;
  for (let from = 0; ; from += page) {
    const { data, error } = await supabase().from(table).select('*').eq(ownerColumn, userId).range(from, from + page - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < page) break;
  }
  return rows;
}

const EXPORT_PREFIX = 'abide-export-';

/** Remove any export file left in the cache (e.g. if the app closed mid-share). */
export async function clearOldExports(): Promise<void> {
  const dir = FileSystem.cacheDirectory;
  if (!dir) return;
  const files = await FileSystem.readDirectoryAsync(dir).catch(() => [] as string[]);
  await Promise.all(files.filter((f) => f.startsWith(EXPORT_PREFIX)).map((f) => FileSystem.deleteAsync(dir + f, { idempotent: true }).catch(() => undefined)));
}

/**
 * Builds a copy of her data and opens the share sheet so she can save it
 * wherever she chooses:
 *  - 'json': everything Abide stores about her, complete;
 *  - 'csv': her days as a spreadsheet.
 * The file only ever exists in the app's private cache, and is removed as
 * soon as the share sheet closes.
 */
export async function exportMyData(format: ExportFormat = 'json'): Promise<void> {
  const userId = await requireUserId();
  await clearOldExports();
  let body: string;
  let mimeType: string;
  if (format === 'csv') {
    body = logsToCsv((await fetchAll('daily_logs', 'user_id', userId)) as Record<string, unknown>[]);
    mimeType = 'text/csv';
  } else {
    const { data: auth } = await supabase().auth.getUser();
    const out: Record<string, unknown> = {
      exportedAt: new Date().toISOString(),
      about: 'Everything Abide stores about you. Your PIN, Face ID setting, reminder choices and themes stay only on your phone and are not included.',
      account: { id: userId, email: auth.user?.email ?? null, createdAt: auth.user?.created_at ?? null },
    };
    for (const t of EXPORT_TABLES) out['as' in t ? t.as : t.table] = await fetchAll(t.table, t.ownerColumn, userId);
    body = JSON.stringify(out, null, 2);
    mimeType = 'application/json';
  }

  const path = `${FileSystem.cacheDirectory}${EXPORT_PREFIX}${localISODate()}.${format}`;
  await FileSystem.writeAsStringAsync(path, body);
  try {
    if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing isn’t available on this device.');
    await Sharing.shareAsync(path, { mimeType, dialogTitle: 'Save your Abide data', UTI: format === 'csv' ? 'public.comma-separated-values-text' : 'public.json' });
  } finally {
    // iPhone waits until the sheet closes; Android may still be handing the
    // file over, so give it a minute there.
    const remove = () => FileSystem.deleteAsync(path, { idempotent: true }).catch(() => undefined);
    if (Platform.OS === 'ios') await remove();
    else setTimeout(remove, 60_000);
  }
}

/** Clears one kind of her data from her account, leaving the rest. */
export async function deleteMyData(kind: DeleteKind): Promise<void> {
  const userId = await requireUserId();
  const db = supabase();
  const check = ({ error }: { error: unknown }) => {
    if (error) throw error;
  };
  switch (kind) {
    case 'journal':
      check(await db.from('daily_logs').update({ notes: null, prayer_journal: null }).eq('user_id', userId));
      break;
    case 'soul':
      check(await db.from('daily_logs').update({ soul_closeness: null, soul_peace: null, soul_prayer: null, soul_hunger: null, soul_chips: [] }).eq('user_id', userId));
      break;
    case 'prayers':
      check(await db.from('prayer_requests').delete().eq('user_id', userId));
      break;
    case 'saved':
      check(await db.from('saved_verses').delete().eq('user_id', userId));
      check(await db.from('saved_songs').delete().eq('user_id', userId));
      check(await db.from('reading_plan_progress').delete().eq('user_id', userId));
      break;
    case 'history':
      check(await db.from('song_rotation_history').delete().eq('user_id', userId));
      check(await db.from('daily_logs').delete().eq('user_id', userId));
      break;
  }
}

/** Signs her out on every other phone or tablet; this one stays signed in. */
export async function signOutOtherDevices(): Promise<void> {
  const { error } = await supabase().auth.signOut({ scope: 'others' });
  if (error) throw error;
}

/** Removes everything Abide keeps on this phone: lock settings, reminders, themes and caches. */
export async function wipeThisDevice(): Promise<void> {
  await clearAllLockSettings().catch(() => undefined);
  if (Platform.OS !== 'web') {
    await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
    // Anything still showing on the lock screen or in Notification Centre, and the badge.
    await Notifications.dismissAllNotificationsAsync().catch(() => undefined);
    await Notifications.setBadgeCountAsync(0).catch(() => undefined);
  }
  // The home-screen widget goes back to Abide's own colours and the free verse.
  await syncWidgets(DEFAULT_TRANSLATION, DEFAULT_WIDGET_THEME, false).catch(() => undefined);
  // A partner's phone stops wearing her theme.
  followSharedTheme(null);
  const keys = await AsyncStorage.getAllKeys().catch(() => [] as readonly string[]);
  await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith('abide.'))).catch(() => undefined);
  await clearOldExports();
}

/** Permanently deletes her account and all data (server-side, cascading). */
export async function deleteMyAccount(): Promise<void> {
  const { error } = await supabase().functions.invoke('delete-account', { body: { confirm: 'DELETE' } });
  if (error) throw error;
  await wipeThisDevice();
  await supabase().auth.signOut({ scope: 'local' });
}
