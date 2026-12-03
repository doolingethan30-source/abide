/**
 * PIN rules, hashing and lockout — pure logic, no device APIs.
 *
 *  - The PIN itself is never stored. We store HMAC-SHA256(device key, salt + PIN)
 *    in the device keychain/keystore (expo-secure-store). The device key is 32
 *    random bytes created on this phone and kept in the keychain too, so the
 *    stored hash is useless without the phone's protected keychain.
 *  - Why not a slow hash? A 4–6 digit PIN has at most a million combinations,
 *    so no hash speed makes offline guessing hard. Protection comes from the
 *    keychain and the lockout below; a slow hash only made unlocking take up
 *    to 30 seconds on phones (version 1 records, still accepted and upgraded).
 *  - Biometrics are handled entirely by the OS (expo-local-authentication);
 *    Abide never sees or stores biometric data.
 *  - Wrong guesses trigger growing delays. After too many, the PIN can only
 *    be reset by signing in again with her account password. Because her data
 *    lives in her account (not only on the phone), nothing is lost.
 */

export const PIN_MIN_LENGTH = 4;
export const PIN_MAX_LENGTH = 6;
export const PIN_ITERATIONS = 60_000;
export const PIN_KEY_LENGTH = 32;

export type Kdf = (pin: string, salt: Uint8Array, iterations: number, keyLength: number) => Promise<Uint8Array>;

/** Version 1 (PBKDF2, slow on phones). Still verified, then upgraded. */
export interface PinRecordV1 {
  v: 1;
  salt: string; // hex
  iterations: number;
  hash: string; // hex
  /** number of digits — lets the lock screen check exactly once per full entry */
  length: number;
}

/** Version 2: keyed HMAC-SHA256 — instant. */
export interface PinRecordV2 {
  v: 2;
  salt: string; // hex
  hash: string; // hex
  length: number;
}

export type PinRecord = PinRecordV1 | PinRecordV2;

/** HMAC-SHA256(key, message), synchronous. */
export type Hmac = (key: Uint8Array, message: Uint8Array) => Uint8Array;

function pinMessage(salt: Uint8Array, pin: string): Uint8Array {
  const digits = new TextEncoder().encode(pin);
  const out = new Uint8Array(salt.length + digits.length);
  out.set(salt, 0);
  out.set(digits, salt.length);
  return out;
}

export function createPinRecordV2(pin: string, salt: Uint8Array, deviceKey: Uint8Array, hmac: Hmac): PinRecordV2 {
  const problem = validatePinFormat(pin);
  if (problem) throw new Error(problem);
  if (salt.length < 16) throw new Error('Salt must be at least 16 bytes');
  if (deviceKey.length < 32) throw new Error('Device key must be at least 32 bytes');
  return { v: 2, salt: toHex(salt), hash: toHex(hmac(deviceKey, pinMessage(salt, pin))), length: pin.length };
}

export function verifyPinV2(pin: string, record: PinRecordV2, deviceKey: Uint8Array, hmac: Hmac): boolean {
  if (!/^\d+$/.test(pin)) return false;
  return timingSafeEqual(hmac(deviceKey, pinMessage(fromHex(record.salt), pin)), fromHex(record.hash));
}

export function validatePinFormat(pin: string): string | null {
  if (!/^\d+$/.test(pin)) return 'Use numbers only.';
  if (pin.length < PIN_MIN_LENGTH || pin.length > PIN_MAX_LENGTH) {
    return `Use ${PIN_MIN_LENGTH} to ${PIN_MAX_LENGTH} digits.`;
  }
  if (/^(\d)\1+$/.test(pin)) return 'Avoid repeating the same digit.';
  if ('0123456789'.includes(pin) || '9876543210'.includes(pin)) return 'Avoid simple sequences like 1234.';
  return null;
}

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function fromHex(hex: string): Uint8Array {
  if (hex.length % 2 !== 0 || /[^0-9a-f]/i.test(hex)) throw new Error('Invalid hex');
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

/** Constant-time comparison so timing can't reveal how close a guess was. */
export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function createPinRecord(pin: string, salt: Uint8Array, kdf: Kdf, iterations = PIN_ITERATIONS): Promise<PinRecordV1> {
  const problem = validatePinFormat(pin);
  if (problem) throw new Error(problem);
  if (salt.length < 16) throw new Error('Salt must be at least 16 bytes');
  const hash = await kdf(pin, salt, iterations, PIN_KEY_LENGTH);
  return { v: 1, salt: toHex(salt), iterations, hash: toHex(hash), length: pin.length };
}

export async function verifyPin(pin: string, record: PinRecordV1, kdf: Kdf): Promise<boolean> {
  if (!/^\d+$/.test(pin)) return false;
  const hash = await kdf(pin, fromHex(record.salt), record.iterations, PIN_KEY_LENGTH);
  return timingSafeEqual(hash, fromHex(record.hash));
}

/* ------------------------------ lockout ------------------------------ */

export interface AttemptState {
  failures: number;
  lastFailureAt: number | null; // ms
}

export const FREE_ATTEMPTS = 5;
export const MAX_ATTEMPTS = 10;
const BASE_DELAY_MS = 30_000;
const MAX_DELAY_MS = 15 * 60_000;

export interface LockoutStatus {
  /** must sign in with account password to reset the PIN */
  requiresSignIn: boolean;
  /** ms to wait before the next attempt (0 = can try now) */
  waitMs: number;
  attemptsLeft: number;
}

export function lockoutStatus(state: AttemptState, now: number): LockoutStatus {
  if (state.failures >= MAX_ATTEMPTS) {
    return { requiresSignIn: true, waitMs: 0, attemptsLeft: 0 };
  }
  const attemptsLeft = MAX_ATTEMPTS - state.failures;
  if (state.failures < FREE_ATTEMPTS || state.lastFailureAt === null) {
    return { requiresSignIn: false, waitMs: 0, attemptsLeft };
  }
  const delay = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** (state.failures - FREE_ATTEMPTS));
  const waitMs = Math.max(0, state.lastFailureAt + delay - now);
  return { requiresSignIn: false, waitMs, attemptsLeft };
}

export function recordFailure(state: AttemptState, now: number): AttemptState {
  return { failures: state.failures + 1, lastFailureAt: now };
}

export const RESET_ATTEMPTS: AttemptState = { failures: 0, lastFailureAt: null };

/** How long the app may sit in the background before asking for the PIN again. */
export const RELOCK_AFTER_MS = 60_000;

/** The choices she has for how quickly Abide locks again in the background. */
export const LOCK_AFTER_OPTIONS = [
  { ms: 0, label: 'Straight away' },
  { ms: 60_000, label: 'After 1 minute' },
  { ms: 5 * 60_000, label: 'After 5 minutes' },
  { ms: 15 * 60_000, label: 'After 15 minutes' },
] as const;

export type LockMode = 'off' | 'pin' | 'device';

/** A PIN wins if both exist; Face ID alone needs a phone passcode or biometrics behind it. */
export function lockModeFrom(hasPin: boolean, deviceLock: boolean): LockMode {
  return hasPin ? 'pin' : deviceLock ? 'device' : 'off';
}

export function shouldRelock(backgroundedAt: number | null, now: number, relockAfterMs = RELOCK_AFTER_MS): boolean {
  return backgroundedAt !== null && now - backgroundedAt >= relockAfterMs;
}
