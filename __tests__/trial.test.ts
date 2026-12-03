import { NO_TRIAL, trialFrom, trialLine } from '../src/domain/trial';

const now = Date.parse('2026-11-03T08:00:00Z');
const ends = (days: number) => new Date(now + days * 86_400_000).toISOString();

describe('Premium trial (from the store)', () => {
  it('counts down the real days left', () => {
    expect(trialFrom({ inTrial: true, expiresAt: ends(7), willRenew: true }, now)).toMatchObject({ active: true, daysLeft: 7, willConvert: true });
    expect(trialFrom({ inTrial: true, expiresAt: ends(0.4), willRenew: false }, now)).toMatchObject({ active: true, daysLeft: 1, willConvert: false });
  });

  it('is never a trial for free users, paying users or once it has ended', () => {
    expect(trialFrom(null, now)).toEqual(NO_TRIAL);
    expect(trialFrom({ inTrial: false, expiresAt: ends(300), willRenew: true }, now)).toEqual(NO_TRIAL);
    expect(trialFrom({ inTrial: true, expiresAt: ends(-1), willRenew: true }, now)).toEqual(NO_TRIAL);
    expect(trialFrom({ inTrial: true, expiresAt: 'nonsense', willRenew: true }, now)).toEqual(NO_TRIAL);
  });

  it('says how long is left', () => {
    expect(trialLine(trialFrom({ inTrial: true, expiresAt: ends(6.5), willRenew: true }, now))).toBe('7 days left of your Premium trial');
    expect(trialLine(trialFrom({ inTrial: true, expiresAt: ends(0.5), willRenew: true }, now))).toBe('Last day of your Premium trial');
    expect(trialLine(NO_TRIAL)).toBe('');
  });
});
