jest.mock('expo-linking', () => ({ createURL: (path: string, o?: { queryParams?: Record<string, string> }) => `abide://${path.replace(/^\//, '')}?code=${o?.queryParams?.code}` }));
jest.mock('@/components/States', () => ({ friendlyError: () => 'Something went wrong.' }));
jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() }));

import { inviteLink, inviteMessage, normaliseCode, redeemErrorMessage } from '../src/lib/partnerInvite';

describe('partner invites', () => {
  it('accepts codes typed any way', () => {
    expect(normaliseCode('abcd2345')).toBe('ABCD-2345');
    expect(normaliseCode(' ABCD-2345 ')).toBe('ABCD-2345');
    expect(normaliseCode('ABC')).toBeNull();
    expect(normaliseCode(null)).toBeNull();
  });

  it('sends a link that opens the join page with the code, plus the code itself', () => {
    expect(inviteLink('ABCD-2345')).toBe('abide://partner-join?code=ABCD-2345');
    const msg = inviteMessage('ABCD-2345', 'Chanel');
    expect(msg).toContain('Chanel has invited you');
    expect(msg).toContain('abide://partner-join?code=ABCD-2345');
    expect(msg).toContain('enter the code ABCD-2345');
    expect(msg).toContain('play.google.com');
  });

  it('explains why linking failed', () => {
    expect(redeemErrorMessage(new Error('partner sharing is part of Abide Premium'))).toMatch(/Premium to be active/);
    expect(redeemErrorMessage(new Error('partner sharing is for people in a relationship'))).toMatch(/relationship stage/);
    expect(redeemErrorMessage(new Error('one of you is already linked'))).toMatch(/already linked/);
    expect(redeemErrorMessage(new Error('you cannot link to yourself'))).toMatch(/your own code/);
  });
});
