import { buildBillingNotices, BillingNoticeInput } from '../src/domain/billingNotices';

const base: BillingNoticeInput = {
  enabled: true, active: true, willRenew: true, inTrial: false, renewalDate: '2026-11-20', priceLine: 'R750 a year',
  today: '2026-11-03', nowMinutes: 9 * 60, hour: 7, minute: 30, store: 'Google Play',
};

describe('subscription notices', () => {
  it('warns two days before renewal with the exact price', () => {
    const [r] = buildBillingNotices(base);
    expect(r).toMatchObject({ id: 'billing-renewal', date: '2026-11-18', hour: 7, minute: 30 });
    expect(r.body).toContain('R750 a year');
    expect(r.body).toContain('Google Play');
  });

  it('reminds her before the free trial turns into a paid plan', () => {
    const [r] = buildBillingNotices({ ...base, inTrial: true, renewalDate: '2026-11-08' });
    expect(r).toMatchObject({ id: 'billing-trial', date: '2026-11-06' });
    expect(r.body).toMatch(/free trial ends.*R750 a year/);
  });

  it('says nothing when she has cancelled, is not subscribed, or turned them off', () => {
    expect(buildBillingNotices({ ...base, willRenew: false })).toEqual([]);
    expect(buildBillingNotices({ ...base, active: false })).toEqual([]);
    expect(buildBillingNotices({ ...base, enabled: false })).toEqual([]);
  });

  it('skips a heads-up that would already be in the past', () => {
    expect(buildBillingNotices({ ...base, renewalDate: '2026-11-04' })).toEqual([]);
  });
});
