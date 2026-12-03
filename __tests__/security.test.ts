import { createHmac, pbkdf2 } from 'node:crypto';
import {
  createPinRecord, createPinRecordV2, Hmac, Kdf, verifyPinV2, lockoutStatus, recordFailure, RESET_ATTEMPTS, shouldRelock, validatePinFormat, verifyPin,
} from '../src/security/pinPolicy';

const nodeKdf: Kdf = (pin, salt, iterations, keyLength) =>
  new Promise((resolve, reject) =>
    pbkdf2(pin, salt, iterations, keyLength, 'sha256', (err, key) => (err ? reject(err) : resolve(new Uint8Array(key)))),
  );

const salt = new Uint8Array(16).map((_, i) => i * 7 + 3);

describe('PIN', () => {
  it('rejects weak or malformed PINs', () => {
    expect(validatePinFormat('12a4')).not.toBeNull();
    expect(validatePinFormat('123')).not.toBeNull();
    expect(validatePinFormat('1111')).not.toBeNull();
    expect(validatePinFormat('1234')).not.toBeNull();
    expect(validatePinFormat('4826')).toBeNull();
  });

  it('stores only a salted hash, never the PIN', async () => {
    const rec = await createPinRecord('4826', salt, nodeKdf, 1000);
    expect(JSON.stringify(rec)).not.toContain('4826');
    expect(rec.hash).toHaveLength(64);
    expect(rec.length).toBe(4); // lets the lock screen check once per full entry
    expect(await verifyPin('4826', rec, nodeKdf)).toBe(true);
    expect(await verifyPin('4827', rec, nodeKdf)).toBe(false);
    expect(await verifyPin('', rec, nodeKdf)).toBe(false);
  });

  it('gives different hashes for the same PIN with different salts', async () => {
    const a = await createPinRecord('4826', salt, nodeKdf, 1000);
    const b = await createPinRecord('4826', salt.map((x) => x ^ 0xff), nodeKdf, 1000);
    expect(a.hash).not.toBe(b.hash);
  });

  it('slows down repeated wrong guesses, then requires sign-in', () => {
    let state = RESET_ATTEMPTS;
    const now = 1_000_000;
    for (let i = 0; i < 4; i++) state = recordFailure(state, now);
    expect(lockoutStatus(state, now).waitMs).toBe(0);
    state = recordFailure(state, now);
    expect(lockoutStatus(state, now).waitMs).toBe(30_000);
    expect(lockoutStatus(state, now + 30_000).waitMs).toBe(0);
    state = recordFailure(state, now);
    expect(lockoutStatus(state, now).waitMs).toBe(60_000);
    for (let i = 0; i < 4; i++) state = recordFailure(state, now);
    expect(lockoutStatus(state, now)).toEqual({ requiresSignIn: true, waitMs: 0, attemptsLeft: 0 });
  });

  it('relocks after time in the background', () => {
    expect(shouldRelock(null, 10)).toBe(false);
    expect(shouldRelock(0, 59_999)).toBe(false);
    expect(shouldRelock(0, 60_000)).toBe(true);
  });
});

describe('fast PIN records (v2)', () => {
  const hmac: Hmac = (key, msg) => new Uint8Array(createHmac('sha256', key).update(msg).digest());
  const salt = new Uint8Array(16).fill(7);
  const key = new Uint8Array(32).fill(9);

  it('matches only the right PIN, and never stores it', () => {
    const rec = createPinRecordV2('4826', salt, key, hmac);
    expect(rec.v).toBe(2);
    expect(JSON.stringify(rec)).not.toContain('4826');
    expect(verifyPinV2('4826', rec, key, hmac)).toBe(true);
    expect(verifyPinV2('4827', rec, key, hmac)).toBe(false);
    expect(verifyPinV2('', rec, key, hmac)).toBe(false);
  });

  it('is useless without this phone’s key', () => {
    const rec = createPinRecordV2('4826', salt, key, hmac);
    expect(verifyPinV2('4826', rec, new Uint8Array(32).fill(1), hmac)).toBe(false);
  });

  it('checks a PIN in well under a frame', () => {
    const rec = createPinRecordV2('482613', salt, key, hmac);
    const t = Date.now();
    for (let i = 0; i < 100; i++) verifyPinV2('482613', rec, key, hmac);
    expect(Date.now() - t).toBeLessThan(200);
  });

  it('rejects weak keys and bad PINs', () => {
    expect(() => createPinRecordV2('4826', salt, new Uint8Array(8), hmac)).toThrow();
    expect(() => createPinRecordV2('12', salt, key, hmac)).toThrow();
  });
});
