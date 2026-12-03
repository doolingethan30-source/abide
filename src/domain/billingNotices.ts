/**
 * Subscription notices that keep her costs transparent:
 *  - during the free trial, a reminder two days before it ends, saying what
 *    she'll be charged if she keeps Premium;
 *  - while subscribed, a heads-up two days before each renewal with the price.
 * Pure, so it can be tested; src/hooks/useBillingNotices.ts schedules them.
 */
import { addDays, diffDays, ISODate } from './dates';

export interface BillingNoticeInput {
  enabled: boolean;
  active: boolean;
  willRenew: boolean;
  inTrial: boolean;
  /** when the trial ends or the plan renews (local date) */
  renewalDate: ISODate | null;
  /** "R750 a year" */
  priceLine: string;
  today: ISODate;
  nowMinutes: number;
  hour: number;
  minute: number;
  store: string;
}

export interface BillingNotice {
  id: 'billing-renewal' | 'billing-trial';
  date: ISODate;
  hour: number;
  minute: number;
  title: string;
  body: string;
}

export function buildBillingNotices(i: BillingNoticeInput): BillingNotice[] {
  if (!i.enabled || !i.active || !i.willRenew || !i.renewalDate) return [];
  const date = addDays(i.renewalDate, -2);
  const passed = date < i.today || (date === i.today && i.hour * 60 + i.minute <= i.nowMinutes);
  if (passed || diffDays(i.today, i.renewalDate) > 400) return [];
  const when = new Date(`${i.renewalDate}T12:00:00`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long' });
  if (i.inTrial) {
    return [{
      id: 'billing-trial', date, hour: i.hour, minute: i.minute,
      title: 'Your Premium trial ends soon',
      body: `On ${when} your free trial ends and ${i.store} charges ${i.priceLine}. To stop, cancel in ${i.store} before then.`,
    }];
  }
  return [{
    id: 'billing-renewal', date, hour: i.hour, minute: i.minute,
    title: 'Abide Premium renews soon',
    body: `On ${when} ${i.store} renews your plan at ${i.priceLine}. Manage or cancel any time in ${i.store}.`,
  }];
}
