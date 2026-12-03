# Instant updates and crash reporting

## Instant updates (EAS Update)

Abide checks for an update each time it opens. Changes to text, content,
prices shown in the app and other JavaScript can go out without a new App
Store build. Anything native (new packages, permissions, icons, the widget)
still needs a new build and review.

Builds are tied to a channel in `eas.json`: `production`, `preview`,
`development`. To send a fix to everyone on the App Store version:

```
npx eas-cli@latest update --channel production --message "Fix typo on Today"
```

Updates only reach builds with the same app version (runtimeVersion follows
`version` in app.config.ts). When you change `version`, make a new build.

Apple allows updates that fix bugs or change content, not ones that change
what the app is for. Don't use updates to add big new features without review.

## Crash reporting (Sentry)

Off until you add a DSN.

1. Create a free account at sentry.io (use Elora's email) and a project of
   type React Native called `abide`.
2. Copy the DSN (Project settings → Client Keys).
3. In expo.dev → project → Environment variables → production, add
   `EXPO_PUBLIC_SENTRY_DSN` with that value (visibility: plain text is fine,
   the DSN is public by design).
4. Optional, for readable stack traces: create an auth token in Sentry and add
   `SENTRY_AUTH_TOKEN` (secret) plus `SENTRY_ORG` and `SENTRY_PROJECT`, then
   remove `SENTRY_DISABLE_AUTO_UPLOAD` from eas.json.

What is sent: only the error, stack trace and device model / OS / app version.
No user ID, email, IP, breadcrumbs, screenshots or anything she logs
(see src/lib/monitoring.ts). App Store Connect → App Privacy should list
"Crash data — not linked to the user — App functionality".
