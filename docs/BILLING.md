# Abide Premium: plans, trials and store setup

## The model

Two tiers: **Free** and **Premium**. Tracking and learning are free; everything
else is Premium (the full list is in `src/domain/features.ts`, the one place
that decides access). Safety and urgent-help information is never gated.

One entitlement, **`premium`**, unlocks everything. Three auto-renewing plans,
each with a **7-day free trial**:

| Plan | Product ID | Price (ZAR) | Shown as |
|---|---|---|---|
| Monthly | `abide_premium_1m` | R90 a month | R90 a month |
| 6 months | `abide_premium_6m` | R400 every 6 months | R400 for 6 months (R66.67/month) |
| Yearly | `abide_premium_12m` | R750 a year | R750 a year · Best value (R62.50/month) |

Product IDs and fallback prices live in `src/domain/plans.ts`. The app shows
the prices the store returns at runtime, and only falls back to these amounts
if the store doesn't respond (buying waits until the store answers).

## 1. Google Play Console (Android, first)

Monetize → Products → Subscriptions → **Create subscription**, three times:

| Product ID | Name | Base plan ID | Billing period | Price (South Africa) |
|---|---|---|---|---|
| `abide_premium_1m` | Abide Premium – Monthly | `monthly` | 1 month, auto-renewing | R90.00 |
| `abide_premium_6m` | Abide Premium – 6 months | `six-months` | 6 months, auto-renewing | R400.00 |
| `abide_premium_12m` | Abide Premium – Yearly | `yearly` | 1 year, auto-renewing | R750.00 |

On **each** base plan, add an offer:
- Offer ID: `free-trial`
- Eligibility: **New customer acquisition → Never had any subscription in this app**
  (so a trial is given once, not once per plan)
- Phase: **Free trial, 7 days**
- Activate the base plan and the offer.

Leave grace period and account hold on (Play defaults) so a failed payment
doesn't cut Premium off immediately.

## 2. App Store Connect (iOS, later)

Apps → Abide → Subscriptions → create a subscription group **Abide Premium**,
then three auto-renewable subscriptions in that one group:

| Product ID | Duration | Price | Level in group |
|---|---|---|---|
| `abide_premium_12m` | 1 year | closest price point to R750 | 1 (highest) |
| `abide_premium_6m` | 6 months | closest price point to R400 | 2 |
| `abide_premium_1m` | 1 month | closest price point to R90 | 3 |

Apple only offers fixed price points; pick the nearest (for example R749.99).
The app shows whatever Apple returns. For each, add an **Introductory Offer**:
Free, duration 1 week, all territories. Apple allows it once per group.

## 3. RevenueCat

1. Entitlements → create **`premium`**.
2. Products → import the three products from Google Play (and later the App
   Store) and attach all of them to `premium`.
3. Offerings → create **`default`** and make it current. Add packages:
   - Monthly (`$rc_monthly`) → `abide_premium_1m`
   - Six month (`$rc_six_month`) → `abide_premium_6m`
   - Annual (`$rc_annual`) → `abide_premium_12m`
4. Keep the webhook from GO_LIVE (it records subscription state on the server).

## How the app behaves

- **Free**: tracking and learning; Premium screens show a short locked preview
  with "Available on Premium". A small "Try Premium free for 7 days" link on
  Today can be dismissed.
- **Trial**: the store's trial. Today shows the real days left; Abide reminds
  her two days before it ends with the price she'll pay; Settings shows the
  plan, the trial end date and what happens next.
- **Premium**: Settings shows the plan, price and renewal date, Change plan and
  Manage subscription. A heads-up comes two days before each renewal.
- **Switching plans**: on Google Play the change is applied at the next
  renewal (deferred); on the App Store, Apple handles changes within the group.
- **Expired**: back to Free; nothing logged is lost.
- **Older plans**: anyone on a product that isn't one of the three keeps
  Premium while it lasts (the entitlement still applies) and sees
  "Previous plan" in Settings; when it ends they choose a new plan.

## Retired

The loyalty price ladder and the server-timed "free week" are gone. The
migration `20261103000001_store_trials.sql` stops the app starting free weeks;
any already running still count until they end.

## Testing purchases

Add testers under Play Console → Setup → License testing. Trials and renewals
run on a fast schedule in test mode (a 7-day trial lasts minutes), so you can
watch: free → trial → paid → cancel → expired.


## Launch prices (first 2 weeks), then regular prices

| Plan | Launch price (first 14 days) | Regular price (from day 15) |
|---|---|---|
| Monthly | R90 | R100 |
| 6 months | R400 | R550 |
| Yearly | R750 | R1020 |

Rules (shown in the app under Me, "How pricing works", and in the terms):
- Launch prices apply for the first 14 days after launch.
- Anyone who subscribes in those 14 days keeps the launch price for 12 months from the day they subscribed, while they stay subscribed.
- After that, and for everyone who joins later (or cancels and comes back), the regular price applies.

What to do:
1. On launch day, set `LAUNCH_DATE` in `src/domain/plans.ts` (YYYY-MM-DD) and ship that build. The paywall then shows "Join by [day 14]...", and the Me screen shows the exact dates.
2. On day 15, change the prices in the stores to R100 / R550 / R1020:
   - App Store Connect: your app, Subscriptions, each plan, Subscription Prices, "+", pick the new price, and choose **Keep current price for existing subscribers**.
   - Google Play Console: Monetize, Subscriptions, each plan, base plan, Edit price, and choose to **keep existing subscribers on their current price (legacy price)**.
3. About 12 months after day 15, move launch subscribers to the regular price:
   - App Store Connect: raise the price for existing subscribers. Apple notifies them and, where required, asks them to agree.
   - Google Play Console: end the legacy price for the base plan. Google notifies them and, where required, asks them to agree.
   People who don't agree are cancelled at the end of what they paid for.
4. Keep the same product IDs throughout. The app, RevenueCat and the server all recognise them.

Switching plans: in the stores, a switch to another plan is charged at that plan's current price. A launch subscriber who switches after day 14 would pay the regular price for the new plan unless you give them an offer. Apple "promotional offers" and Google "developer-determined offers" can do that, and RevenueCat supports both. This isn't built yet.
