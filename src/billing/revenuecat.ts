/**
 * Store billing through RevenueCat (wrapping Google Play Billing and StoreKit).
 *
 * One entitlement, "premium", unlocks everything. Three auto-renewing plans
 * (src/domain/plans.ts), each with a 7-day free trial configured in the store.
 * Plans are packages in RevenueCat's current offering; their prices are read
 * from the store at runtime. Access is granted ONLY from RevenueCat's
 * verified entitlement, which is active during a store trial too.
 */
import { Platform } from 'react-native';
import Purchases, {
  CustomerInfo,
  INTRO_ELIGIBILITY_STATUS,
  LOG_LEVEL,
  PRORATION_MODE,
  PurchasesPackage,
} from 'react-native-purchases';
import { priceOn, ENTITLEMENT_ID, formatRand, perMonth, PlanConfig, planForProduct, PLANS, TRIAL_DAYS } from '@/domain/plans';
import { env } from '@/lib/env';

let configured = false;

export function billingAvailable(): boolean {
  return Platform.OS === 'ios' ? !!env.revenueCatIosKey : Platform.OS === 'android' ? !!env.revenueCatAndroidKey : false;
}

export function configureBilling(): void {
  if (configured || !billingAvailable()) return;
  if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.WARN);
  Purchases.configure({ apiKey: Platform.OS === 'ios' ? env.revenueCatIosKey : env.revenueCatAndroidKey });
  configured = true;
}

/** Link purchases to her Abide account so they follow her across devices. */
export async function identifyBillingUser(userId: string): Promise<CustomerInfo | null> {
  if (!configured) return null;
  const { customerInfo } = await Purchases.logIn(userId);
  return customerInfo;
}

export async function resetBillingUser(): Promise<void> {
  if (!configured) return;
  if (!(await Purchases.isAnonymous())) await Purchases.logOut();
}

export function hasPremium(info: CustomerInfo | null | undefined): boolean {
  return !!info?.entitlements.active[ENTITLEMENT_ID];
}

/** What her Premium entitlement looks like right now, from the store. */
export interface EntitlementInfo {
  active: boolean;
  inTrial: boolean;
  /** the plan she's on, or null for an older plan */
  plan: PlanConfig | null;
  productId: string | null;
  expiresAt: string | null;
  willRenew: boolean;
  billingIssue: boolean;
}

export function entitlementInfo(info: CustomerInfo | null | undefined): EntitlementInfo | null {
  const e = info?.entitlements.active[ENTITLEMENT_ID];
  if (!e) return null;
  return {
    active: e.isActive,
    inTrial: e.periodType === 'TRIAL',
    plan: planForProduct(e.productIdentifier),
    productId: e.productIdentifier,
    expiresAt: e.expirationDate,
    willRenew: e.willRenew,
    billingIssue: !!e.billingIssueDetectedAt,
  };
}

export async function getCustomerInfo(): Promise<CustomerInfo | null> {
  if (!configured) return null;
  return Purchases.getCustomerInfo();
}

export function onCustomerInfoChange(fn: (info: CustomerInfo) => void): () => void {
  if (!configured) return () => undefined;
  Purchases.addCustomerInfoUpdateListener(fn);
  return () => Purchases.removeCustomerInfoUpdateListener(fn);
}

/** One plan as the paywall shows it. */
export interface PlanOption {
  plan: PlanConfig;
  /** null when the store didn't return this plan (fallback price shown, can't buy) */
  pkg: PurchasesPackage | null;
  price: number;
  priceString: string;
  /** e.g. "R62.50/month", for plans longer than a month */
  perMonthString: string | null;
  /** a free trial is available to her on this plan */
  trial: boolean;
}

/** Fallback options, used when the store can't be reached. */
export function fallbackPlanOptions(): PlanOption[] {
  return PLANS.map(fallbackOption);
}

function fallbackOption(plan: PlanConfig): PlanOption {
  const amount = priceOn(plan, new Date().toISOString().slice(0, 10));
  const perMonthString = plan.months > 1 ? `${formatRand(perMonth(amount, plan.months))}/month` : null;
  return { plan, pkg: null, price: amount, priceString: formatRand(amount), perMonthString, trial: true };
}

function hasFreeTrial(pkg: PurchasesPackage): boolean {
  const p = pkg.product;
  if (Platform.OS === 'android') return !!p.defaultOption?.freePhase;
  return !!p.introPrice && p.introPrice.price === 0;
}

/**
 * The three plans with live store prices. On Android, Google Play only
 * includes the free-trial offer when she is eligible for it; on iOS we ask
 * the store whether she can still use an introductory offer.
 */
export async function getPlanOptions(): Promise<PlanOption[]> {
  if (!configured) return fallbackPlanOptions();
  const offerings = await Purchases.getOfferings();
  const packages = offerings.current?.availablePackages ?? [];
  const find = (plan: PlanConfig) =>
    packages.find((p) => p.packageType === plan.packageType) ??
    packages.find((p) => p.product.identifier.split(':')[0] === plan.productId) ?? null;

  let eligible: Record<string, boolean> = {};
  if (Platform.OS === 'ios') {
    const ids = packages.map((p) => p.product.identifier);
    const res = ids.length ? await Purchases.checkTrialOrIntroductoryPriceEligibility(ids).catch(() => ({})) : {};
    eligible = Object.fromEntries(
      Object.entries(res).map(([id, e]) => [id, (e as { status: INTRO_ELIGIBILITY_STATUS }).status !== INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_INELIGIBLE]),
    );
  }

  return PLANS.map((plan) => {
    const pkg = find(plan);
    if (!pkg) return fallbackOption(plan);
    const trial = hasFreeTrial(pkg) && (Platform.OS !== 'ios' || eligible[pkg.product.identifier] !== false);
    const perMonthString = plan.months > 1 && pkg.product.pricePerMonthString ? `${pkg.product.pricePerMonthString}/month` : null;
    return { plan, pkg, price: pkg.product.price, priceString: pkg.product.priceString, perMonthString, trial };
  });
}

/**
 * Buy a plan (with its free trial, if she's eligible). If she's already on
 * another plan, the store switches her: on Google Play the change applies
 * from her next renewal; on the App Store, Apple handles the switch within
 * the subscription group.
 */
export async function purchasePlan(option: PlanOption, currentProductId?: string | null): Promise<CustomerInfo> {
  if (!option.pkg) throw new Error('billing: plan unavailable');
  const change = Platform.OS === 'android' && currentProductId && currentProductId !== option.pkg.product.identifier
    ? { oldProductIdentifier: currentProductId.split(':')[0], prorationMode: PRORATION_MODE.DEFERRED }
    : null;
  const { customerInfo } = await Purchases.purchasePackage(option.pkg, null, change);
  return customerInfo;
}

export async function restorePurchases(): Promise<CustomerInfo | null> {
  if (!configured) return null;
  return Purchases.restorePurchases();
}

/** Opens the store's own subscription management (cancel, change payment). */
export async function openManageSubscription(): Promise<void> {
  if (!configured) return;
  await Purchases.showManageSubscriptions();
}

/** True when the error was the user closing the store sheet. */
export function isUserCancelled(err: unknown): boolean {
  return !!(err as { userCancelled?: boolean })?.userCancelled;
}

export const TRIAL_LENGTH_DAYS = TRIAL_DAYS;
