# Deleting an account

## In the app (Me → Privacy and your data → Delete my account)
1. She confirms it's her (Face ID / passcode / PIN).
2. The `delete-account` server function:
   - deletes her RevenueCat customer,
   - purges her Supabase sign-in history,
   - deletes her login, which removes every row of her data in all 21 linked tables (logs, prayers, saved items, partner link, shared snapshot, pokes both ways, push address, guardian record, subscription and trial records),
   - purges the final history entry.
3. Her phone is wiped: PIN and lock, reminders and scheduled notifications, notifications already showing, the badge, the widget (back to Abide's colours), themes, saved exports, and every Abide setting; then she's signed out.
4. Her Apple or Google subscription is hers to cancel in the store (the screen tells her first).

`supabase/tests/delete_account_test.sql` fails if a new table is ever added without being deleted with the account.

## By email (privacy@ / support requests)
Reply within 7 days. Confirm the request came from the account's email address.
1. Supabase → SQL Editor → run:
   `select public.admin_delete_account('their@email.com');`
2. It returns the account id. In RevenueCat → Customers, search that id and delete the customer.
3. Delete the email thread itself once you've confirmed to them it's done.

## What stays (and for how long)
- Supabase backups roll off on their own within 30 days.
- Payment records kept by Apple, Google and RevenueCat's own legal records are theirs.
- Feedback she emailed you lives in your inbox until you delete it.
