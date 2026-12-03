/**
 * Device storage for the PIN hash, lockout counter and biometric preference.
 * Everything lives in the OS keychain / keystore via expo-secure-store and is
 * bound to this device only (never synced to iCloud Keychain or backups).
 */
import { hmac } from '@noble/hashes/hmac.js';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import {
  AttemptState, createPinRecordV2, fromHex, Hmac, Kdf, PinRecord, RELOCK_AFTER_MS, RESET_ATTEMPTS, toHex, verifyPin, verifyPinV2,
} from './pinPolicy';

const OPTS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const PIN_KEY = 'abide.pin.v1';
const ATTEMPTS_KEY = 'abide.pin.attempts';
const BIOMETRIC_KEY = 'abide.pin.biometric';
const DEVICE_KEY = 'abide.pin.devicekey';
const DEVICE_LOCK_KEY = 'abide.lock.device';
const LOCK_AFTER_KEY = 'abide.lock.after';

export const nobleKdf: Kdf = (pin, salt, iterations, keyLength) =>
  pbkdf2Async(sha256, new TextEncoder().encode(pin), salt, { c: iterations, dkLen: keyLength });

export const nobleHmac: Hmac = (key, message) => hmac(sha256, key, message);

/** 32 random bytes kept in this phone's keychain, used to key the PIN hash. */
async function deviceKey(): Promise<Uint8Array> {
  const existing = await SecureStore.getItemAsync(DEVICE_KEY, OPTS);
  if (existing) return fromHex(existing);
  const key = Crypto.getRandomBytes(32);
  await SecureStore.setItemAsync(DEVICE_KEY, toHex(key), OPTS);
  return key;
}

export async function hasPin(): Promise<boolean> {
  return !!(await SecureStore.getItemAsync(PIN_KEY, OPTS));
}

export async function setPin(pin: string): Promise<void> {
  const record = createPinRecordV2(pin, Crypto.getRandomBytes(16), await deviceKey(), nobleHmac);
  await SecureStore.setItemAsync(PIN_KEY, JSON.stringify(record), OPTS);
  await saveAttempts(RESET_ATTEMPTS);
}

/** True when the saved PIN is in the old, slow format (checked once, then upgraded). */
export async function pinNeedsUpgrade(): Promise<boolean> {
  const raw = await SecureStore.getItemAsync(PIN_KEY, OPTS);
  return !!raw && (JSON.parse(raw) as PinRecord).v === 1;
}

export async function checkPin(pin: string): Promise<boolean> {
  const raw = await SecureStore.getItemAsync(PIN_KEY, OPTS);
  if (!raw) return false;
  const record = JSON.parse(raw) as PinRecord;
  if (record.v === 2) return verifyPinV2(pin, record, await deviceKey(), nobleHmac);
  // Old format: slow to check, so upgrade it as soon as it matches.
  const ok = await verifyPin(pin, record, nobleKdf);
  if (ok) await setPin(pin);
  return ok;
}

export async function storedPinLength(): Promise<number | null> {
  const raw = await SecureStore.getItemAsync(PIN_KEY, OPTS);
  return raw ? ((JSON.parse(raw) as PinRecord).length ?? null) : null;
}

export async function clearPin(): Promise<void> {
  await Promise.all([PIN_KEY, ATTEMPTS_KEY, BIOMETRIC_KEY, DEVICE_KEY].map((k) => SecureStore.deleteItemAsync(k, OPTS)));
}

export async function loadAttempts(): Promise<AttemptState> {
  const raw = await SecureStore.getItemAsync(ATTEMPTS_KEY, OPTS);
  return raw ? (JSON.parse(raw) as AttemptState) : RESET_ATTEMPTS;
}

export async function saveAttempts(state: AttemptState): Promise<void> {
  await SecureStore.setItemAsync(ATTEMPTS_KEY, JSON.stringify(state), OPTS);
}

export async function biometricEnabled(): Promise<boolean> {
  return (await SecureStore.getItemAsync(BIOMETRIC_KEY, OPTS)) === '1';
}

export async function setBiometricEnabled(on: boolean): Promise<void> {
  if (on) await SecureStore.setItemAsync(BIOMETRIC_KEY, '1', OPTS);
  else await SecureStore.deleteItemAsync(BIOMETRIC_KEY, OPTS);
}

export async function biometricAvailable(): Promise<{ available: boolean; label: string }> {
  const [hardware, enrolled, types] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
    LocalAuthentication.supportedAuthenticationTypesAsync(),
  ]);
  const face = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION);
  return { available: hardware && enrolled, label: face ? 'Face ID' : 'fingerprint' };
}

/** The OS shows its own prompt; Abide only learns success or failure. */
export async function authenticateWithBiometrics(reason = 'Unlock Abide'): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: reason,
    disableDeviceFallback: true,
    cancelLabel: 'Use PIN',
  });
  return result.success;
}

/* ----------------------------- lock without a PIN ----------------------------- */

/**
 * "Face ID only": Abide locks and opens with her face or fingerprint, and her
 * phone's own passcode as the backup. No PIN is stored at all.
 */
export async function deviceLockEnabled(): Promise<boolean> {
  return (await SecureStore.getItemAsync(DEVICE_LOCK_KEY, OPTS)) === '1';
}

export async function setDeviceLockEnabled(on: boolean): Promise<void> {
  if (on) await SecureStore.setItemAsync(DEVICE_LOCK_KEY, '1', OPTS);
  else await SecureStore.deleteItemAsync(DEVICE_LOCK_KEY, OPTS);
}

/** How long Abide may sit in the background before it locks again. */
export async function loadLockAfterMs(): Promise<number> {
  const raw = await SecureStore.getItemAsync(LOCK_AFTER_KEY, OPTS);
  const n = raw === null ? NaN : Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : RELOCK_AFTER_MS;
}

export async function saveLockAfterMs(ms: number): Promise<void> {
  await SecureStore.setItemAsync(LOCK_AFTER_KEY, String(Math.max(0, Math.round(ms))), OPTS);
}

/** What this phone can use to confirm it's her: biometrics, its passcode, or nothing set up. */
export async function deviceAuthLevel(): Promise<'biometric' | 'passcode' | 'none'> {
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level >= LocalAuthentication.SecurityLevel.BIOMETRIC_WEAK) return 'biometric';
    if (level === LocalAuthentication.SecurityLevel.SECRET) return 'passcode';
    return 'none';
  } catch {
    return 'none';
  }
}

/** Face ID / fingerprint, falling back to the phone's passcode. The OS shows its own prompt. */
export async function confirmWithDevice(reason: string): Promise<boolean> {
  try {
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: reason, disableDeviceFallback: false });
    return result.success;
  } catch {
    return false;
  }
}

/** Forget every lock setting on this phone (sign out, account deletion). */
export async function clearAllLockSettings(): Promise<void> {
  await clearPin();
  await Promise.all([DEVICE_LOCK_KEY, LOCK_AFTER_KEY].map((k) => SecureStore.deleteItemAsync(k, OPTS)));
}
