/**
 * Premium's 7-day free trial is the store's own trial (Google Play / App
 * Store), started when she chooses a plan. The store, not the phone's clock,
 * decides when it ends; this only turns what the store reports into words.
 */
export interface TrialState {
  active: boolean;
  /** whole days left, counting today (1 on the last day) */
  daysLeft: number;
  endsAt: string | null;
  /** the trial becomes a paid plan when it ends (she hasn't cancelled) */
  willConvert: boolean;
}

export const NO_TRIAL: TrialState = { active: false, daysLeft: 0, endsAt: null, willConvert: false };

const DAY = 86_400_000;

export function trialFrom(e: { inTrial: boolean; expiresAt: string | null; willRenew: boolean } | null | undefined, nowMs: number): TrialState {
  if (!e?.inTrial || !e.expiresAt) return NO_TRIAL;
  const end = Date.parse(e.expiresAt);
  if (!Number.isFinite(end)) return NO_TRIAL;
  const left = end - nowMs;
  if (left <= 0) return NO_TRIAL;
  return { active: true, daysLeft: Math.ceil(left / DAY), endsAt: e.expiresAt, willConvert: e.willRenew };
}

export function trialLine(t: TrialState): string {
  if (!t.active) return '';
  if (t.daysLeft <= 1) return 'Last day of your Premium trial';
  return `${t.daysLeft} days left of your Premium trial`;
}
