# Abide security

No app can honestly promise it "cannot be hacked". What Abide does is make
her data hard to reach, keep the damage small if anything does go wrong, and
give no single mistake access to everyone's data.

## What's built in

**Her data on the server**
- Every table has row-level security: an account can only read and write its
  own rows. A database test fails the build if any table is missing it
  (`supabase/tests/security_baseline_test.sql`).
- Premium and partner sharing are decided by the server
  (`has_premium()`), not by the app, so editing the app can't unlock them.
- Premium's free trial is the store's own trial, verified by RevenueCat; the
  app can't start or extend it.
- Security-definer functions pin `search_path` and can't be called while
  signed out (also checked by the test).
- Only the public "anon" key is in the app. The service-role key and
  RevenueCat secret key live only in Supabase secrets.
- Edge functions check the signed-in user on every call; the RevenueCat
  webhook checks its password with a constant-time comparison; request
  sizes and inputs are validated.

**On her phone**
- Sign-in uses PKCE; the session is stored encrypted in the keychain /
  keystore.
- The PIN is never stored. A keyed hash (HMAC-SHA256 with a random 32-byte key
  that never leaves the phone's keychain) is kept, readable only on that
  device while it is unlocked. Wrong attempts are limited (5 free, then
  waits, then sign-in again after 10).
- The app hides its contents in the app switcher and locks after a minute in
  the background.
- Android backups are off (`allowBackup: false`), unneeded permissions are
  blocked, and only HTTPS is used.
- The widget and notifications never show cycle or health details (discreet
  mode is on by default).
- Stored preferences (themes, widget colours) are validated when read, so a
  tampered value can't break the app.

## Your checklist in Supabase (Dashboard)

1. **Authentication → Providers → Email**: keep "Confirm email" on. Set the
   minimum password length to 10.
2. **Authentication → URL Configuration**: Site URL and Redirect URLs list only
   `abide://auth-callback` and `abide://reset-password`.
3. **Authentication → Rate Limits**: keep the defaults or lower (they slow down
   password guessing and spam sign-ups).
4. **Authentication → Attack Protection**: turn on CAPTCHA (Cloudflare
   Turnstile) if you see spam sign-ups, and leaked-password protection if your
   plan includes it.
5. **Advisors → Security Advisor**: run it after each database update; it
   should show no errors.
6. **Project Settings → API keys**: never share the `service_role` / secret key.
   If it is ever exposed, rotate it there straight away.
7. **Database → Backups**: confirm daily backups are on.
8. Turn on two-factor sign-in for your own Supabase, Expo, Google Play, Apple
   and RevenueCat accounts. Most real-world breaches start with a stolen
   developer password.

## Known, accepted risks

- A rooted or jailbroken phone can read anything on that phone; the PIN
  protects against someone picking up the phone, not against malware.
- Build-tool packages (Expo CLI) have published advisories. They run only on
  your computer and EAS while building and are not part of the app.
- `decode-uri-component` (inside Expo Router) has a denial-of-service advisory
  for malformed links. The worst case is the app closing; it is fixed when
  Expo Router updates.

## Reporting

If someone reports a security problem, fix it, rotate any exposed keys, and
if personal information was affected, notify the users and the Information
Regulator as POPIA section 22 requires.
