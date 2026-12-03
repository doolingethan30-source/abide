/**
 * Partner invites: the link she sends, the code he enters, and plain-language
 * reasons when linking doesn't work.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import { friendlyError } from '@/components/States';

const PENDING_KEY = 'abide.pendingPartnerCode';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.eloraconsulting.abide';

/** "ABCD2345" or "abcd-2345" → "ABCD-2345"; null if it isn't 8 letters/numbers. */
export function normaliseCode(input: string | null | undefined): string | null {
  const raw = (input ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return raw.length === 8 ? `${raw.slice(0, 4)}-${raw.slice(4)}` : null;
}

/** The link that opens Abide's join page with the code filled in. */
export function inviteLink(code: string): string {
  return Linking.createURL('/partner-join', { queryParams: { code } });
}

export function inviteMessage(code: string, name?: string | null): string {
  const who = name ? `${name} has` : 'I’ve';
  return [
    `${who} invited you to Abide, so you can support me well through every season.`,
    '',
    `1. Install Abide: ${PLAY_STORE_URL} (or search “Abide” in the App Store).`,
    `2. Open this link on your phone: ${inviteLink(code)}`,
    `   Or in Abide choose “I’m here to support my partner” and enter the code ${code}`,
    '',
    'The code works once, within 24 hours.',
  ].join('\n');
}

/** Why linking failed, in words he can act on. */
export function redeemErrorMessage(e: unknown): string {
  const msg = (e as { message?: string })?.message ?? '';
  if (/adults|18 and older/i.test(msg)) return 'Sharing with a partner is for people aged 18 and older, so these accounts can’t be linked.';
  if (/premium/i.test(msg)) return 'Sharing needs her Abide Premium to be active. Ask her to check Me → Subscription, then create a new code.';
  if (/relationship|married/i.test(msg)) return 'Sharing is for couples. Ask her to set her relationship stage in Abide, then create a new code.';
  if (/attempts/i.test(msg)) return 'Too many tries. Please wait an hour and try again.';
  if (/already/i.test(msg)) return 'One of you is already linked to someone. Unlink first, then try again.';
  if (/yourself/i.test(msg)) return 'That’s your own code. Your partner needs to enter it on their phone.';
  return friendlyError(e);
}

export const INVALID_CODE = 'That code isn’t valid or has expired. Ask her to create a new one.';

/** Remember a code from a link opened before signing up, for after onboarding. */
export async function savePendingCode(code: string): Promise<void> {
  await AsyncStorage.setItem(PENDING_KEY, code).catch(() => undefined);
}
export async function takePendingCode(): Promise<string | null> {
  const code = await AsyncStorage.getItem(PENDING_KEY).catch(() => null);
  if (code) await AsyncStorage.removeItem(PENDING_KEY).catch(() => undefined);
  return code;
}
export async function peekPendingCode(): Promise<string | null> {
  return AsyncStorage.getItem(PENDING_KEY).catch(() => null);
}
