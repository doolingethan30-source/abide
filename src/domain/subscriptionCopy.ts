/**
 * Subscription wording, kept in one place so the paywall, the subscription
 * screen and the store listing say exactly the same thing.
 */
import { PlanConfig, TRIAL_DAYS } from './plans';

export function storeName(os: string): string {
  return os === 'ios' ? 'Apple' : 'Google Play';
}

/** The small print under the plans, for the selected plan. */
export function renewalTerms(os: string, plan: PlanConfig, priceString: string, trial: boolean): string {
  const store = storeName(os);
  const start = trial
    ? `Your ${TRIAL_DAYS}-day free trial starts today. If you don’t cancel at least 24 hours before it ends, your ${store} account is charged ${priceString} and the subscription renews ${plan.renews}.`
    : `${priceString} is charged to your ${store} account when you confirm, and the subscription renews ${plan.renews}.`;
  return `${start} Cancel anytime in your ${store} subscription settings; cancel at least 24 hours before renewal to avoid the next charge. You keep Premium until the end of the period you’ve paid for.`;
}

/** Prices can change; what that means for her, in plain words. Matches the Terms (section 8). */
export function priceChangeNote(os: string): { title: string; body: string } {
  const store = storeName(os);
  return {
    title: 'Prices may change in the future',
    body: `We may change Abide Premium prices from time to time. If the price of your plan goes up, ${store} tells you before your next renewal, and you can cancel before the new price applies. A new price never affects a period you’ve already paid for, and while you stay subscribed, you’re never charged more without notice.`,
  };
}
