/**
 * Abide Premium plans. The one place product IDs, fallback prices and plan
 * wording live. Prices shown in the app come from the store at runtime;
 * these rand amounts are only used if the store doesn't answer.
 *
 * One entitlement ("premium") unlocks everything. Each plan is an
 * auto-renewing subscription with a 7-day free trial set up in the store.
 *
 * No imports: shared verbatim with supabase/functions/_shared
 * (scripts/sync-shared.mjs).
 */

export const ENTITLEMENT_ID = 'premium';
export const TRIAL_DAYS = 7;
export const CURRENCY = 'ZAR';

export type PlanId = 'monthly' | 'sixMonth' | 'yearly';

export interface PlanConfig {
  id: PlanId;
  /** store product ID (Google Play subscription ID / App Store product ID) */
  productId: string;
  /** RevenueCat package type in the "default" offering */
  packageType: 'MONTHLY' | 'SIX_MONTH' | 'ANNUAL';
  months: number;
  /** the launch price, used only when the store doesn't respond */
  fallbackPriceZar: number;
  /** the price for new subscribers once the launch period ends */
  standardPriceZar: number;
  /** "a month", "for 6 months", "a year" */
  per: string;
  /** "monthly", "every 6 months", "yearly" */
  renews: string;
  name: string;
  badge?: string;
}

export const PLANS: PlanConfig[] = [
  { id: 'monthly', productId: 'abide_premium_1m', packageType: 'MONTHLY', months: 1, fallbackPriceZar: 90, standardPriceZar: 100, per: 'a month', renews: 'every month', name: 'Monthly' },
  { id: 'sixMonth', productId: 'abide_premium_6m', packageType: 'SIX_MONTH', months: 6, fallbackPriceZar: 400, standardPriceZar: 550, per: 'for 6 months', renews: 'every 6 months', name: '6 months' },
  { id: 'yearly', productId: 'abide_premium_12m', packageType: 'ANNUAL', months: 12, fallbackPriceZar: 750, standardPriceZar: 1020, per: 'a year', renews: 'every year', name: 'Yearly', badge: 'Best value' },
];

export const DEFAULT_PLAN: PlanId = 'yearly';

/**
 * Launch pricing.
 *  - Launch prices apply for the first 2 weeks after launch (LAUNCH_PRICE_DAYS).
 *  - Anyone who subscribes in those 2 weeks keeps the launch price for 12 months
 *    from the day they joined (LAUNCH_LOCK_MONTHS), as long as they stay
 *    subscribed. Cancelling and coming back later starts at the standard price.
 *  - After the 2 weeks, everyone new pays the standard price.
 * Set LAUNCH_DATE (YYYY-MM-DD) on launch day. The prices people are charged are
 * set in App Store Connect and Google Play Console (see docs/BILLING.md).
 */
export const LAUNCH_DATE: string | null = '2026-12-15';
export const LAUNCH_PRICE_DAYS = 14;
export const LAUNCH_LOCK_MONTHS = 12;

function addDaysISO(date: string, days: number): string {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
function addMonthsISO(date: string, months: number): string {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + months, d)).toISOString().slice(0, 10);
}

/** The first day of standard prices, or null until the launch date is set. */
export function launchPricingEnds(launchDate: string | null = LAUNCH_DATE): string | null {
  return launchDate ? addDaysISO(launchDate, LAUNCH_PRICE_DAYS) : null;
}

/** The last day to join at the launch price, or null until the launch date is set. */
export function lastLaunchDay(launchDate: string | null = LAUNCH_DATE): string | null {
  const ends = launchPricingEnds(launchDate);
  return ends ? addDaysISO(ends, -1) : null;
}

/** True while launch prices apply (always, until the launch date is set). */
export function launchPricingActive(today: string, launchDate: string | null = LAUNCH_DATE): boolean {
  const ends = launchPricingEnds(launchDate);
  return !ends || today < ends;
}

/** The price a plan costs a new subscriber today, when the store doesn't answer. */
export function priceOn(plan: PlanConfig, today: string, launchDate: string | null = LAUNCH_DATE): number {
  return launchPricingActive(today, launchDate) ? plan.fallbackPriceZar : plan.standardPriceZar;
}

/**
 * For someone subscribed since `joined` (the start of her current, unbroken
 * subscription): the day her launch price ends, or null if she doesn't have one
 * (joined after the launch window, or her 12 months are over).
 */
export function launchPriceKeptUntil(joined: string | null, today: string, launchDate: string | null = LAUNCH_DATE): string | null {
  if (!joined) return null;
  const day = joined.slice(0, 10);
  if (!launchPricingActive(day, launchDate)) return null;
  const until = addMonthsISO(day, LAUNCH_LOCK_MONTHS);
  return today < until ? until : null;
}

/** "R100 a month, R550 for 6 months, R1020 a year" */
export function standardPricesLine(): string {
  return PLANS.map((p) => `R${p.standardPriceZar} ${p.per}`).join(', ');
}

/** "R90 a month, R400 for 6 months, R750 a year" */
export function launchPricesLine(): string {
  return PLANS.map((p) => `R${p.fallbackPriceZar} ${p.per}`).join(', ');
}

/** "19 November 2026" */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months[m - 1]} ${y}`;
}

/** The note under the plans while launch prices apply. */
export function launchPriceNote(today: string, launchDate: string | null = LAUNCH_DATE): string | null {
  if (!launchPricingActive(today, launchDate)) return null;
  const last = lastLaunchDay(launchDate);
  const when = last ? `Join by ${longDate(last)}` : `Join in the first ${LAUNCH_PRICE_DAYS / 7} weeks after launch`;
  return `Launch prices. ${when} and keep your price for a year. After that, new members pay ${standardPricesLine()}.`;
}

export function planById(id: PlanId): PlanConfig {
  return PLANS.find((p) => p.id === id) ?? PLANS[PLANS.length - 1];
}

/**
 * Which plan a store product belongs to. Google Play reports
 * "subscriptionId:basePlanId", the App Store just the product ID.
 * Returns null for anything else (for example an older plan).
 */
export function planForProduct(productId: string | null | undefined): PlanConfig | null {
  if (!productId) return null;
  const base = productId.split(':')[0];
  return PLANS.find((p) => p.productId === base) ?? null;
}

/** R90, R66.67 */
export function formatRand(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? `R${rounded}` : `R${rounded.toFixed(2)}`;
}

export function perMonth(price: number, months: number): number {
  return Math.round((price / months) * 100) / 100;
}

/** "R750 a year · Best value" */
export function planLine(plan: PlanConfig, priceString: string): string {
  return `${priceString} ${plan.per}${plan.badge ? ` · ${plan.badge}` : ''}`;
}

/** "Try free for 7 days. Then R750 a year. Cancel anytime before your trial ends." */
export function trialTerms(plan: PlanConfig, priceString: string, trial = true): string {
  if (!trial) return `${priceString} ${plan.per}, renewing ${plan.renews} until you cancel. Cancel anytime.`;
  return `Try free for ${TRIAL_DAYS} days. Then ${priceString} ${plan.per}. Cancel anytime before your trial ends.`;
}
