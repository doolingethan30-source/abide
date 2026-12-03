import { pbkdf2Sync } from 'node:crypto';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';

// The app hashes PINs with @noble/hashes (pure JS, works in Hermes). Check it
// produces exactly standard PBKDF2-HMAC-SHA256 output.
describe('PIN key derivation', () => {
  it('matches the platform PBKDF2 implementation', async () => {
    const salt = new Uint8Array(16).map((_, i) => i * 13 + 1);
    const noble = await pbkdf2Async(sha256, new TextEncoder().encode('482613'), salt, { c: 2000, dkLen: 32 });
    const node = new Uint8Array(pbkdf2Sync('482613', salt, 2000, 32, 'sha256'));
    expect(Array.from(noble)).toEqual(Array.from(node));
  });
});
