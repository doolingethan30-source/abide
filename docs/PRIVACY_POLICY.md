# Abide Privacy Policy

The Privacy Policy now lives in one place: `src/content/legal.ts`
(`privacyPolicy`). The app shows it in Me → About Abide, and the public web
page is generated from the same text, so they always match.

- Company details (registration number, address, phone, email, Supabase
  region) are in `src/content/company.ts`. A test fails while any «…» gap is
  left.
- Build the web page: `npx tsx scripts/build-legal-site.ts legal-site.html`
  and publish it (or copy it onto your own website).
- Use the page's links in the stores:
  - App Store Connect → App Privacy → Privacy Policy URL: `…#privacy`
  - Google Play → App content → Privacy policy: `…#privacy`
  - Google Play → Data safety → Delete account URL: `…#delete-account`
- When you change what Abide collects, update `legal.ts`, `LEGAL_UPDATED`,
  the App Store privacy labels and the Google Play Data safety form together.

Have it reviewed by a South African attorney before launch.
