# Scripture and song content

## Bible translations

| Translation | Status in Abide | What's needed |
|---|---|---|
| **Berean Standard Bible (BSB)** | Bundled, works offline, **default** | Nothing — public domain since 30 April 2023 |
| **World English Bible (WEB)** | Bundled, works offline | Nothing — public domain |
| **American Standard Version (ASV)** | Bundled, works offline | Nothing — public domain (1901) |
| **Bible in Basic English (BBE)** | Bundled, works offline | Nothing in South Africa or the US; see the UK note below |
| NIV | Supported, switched off until licensed | Licence from Biblica (or via a licensed API such as API.Bible, if your use is covered) |
| NLT | Supported, switched off until licensed | Licence from Tyndale House |
| ESV | Supported, switched off until licensed | Licence from Crossway. The free ESV API is for non-commercial use; a paid app needs Crossway's permission |
| The Message (MSG) | Supported, switched off until licensed | Licence from NavPress |
| The Passion Translation (TPT) | Supported, switched off until licensed | Licence from BroadStreet Publishing |

How it works:

- The app never contains copyrighted Bible text. Licensed translations are
  fetched through the `scripture` server function, which holds the API keys.
- A translation appears as selectable only when the server lists it in
  `SCRIPTURE_TRANSLATIONS`. Until then it shows "Not yet available".
- The four bundled translations are free for everyone. Licensed ones are
  Premium (checked on the server), unless one is set as free.
- Show the copyright line each provider returns — the app already displays it
  under the verse.
- **API.Bible** requires Fair Use Management System (FUMS) reporting. The
  function returns the `fumsToken`; before going live with API.Bible, add the
  FUMS call required by their terms (their docs describe the exact request).
- Publishers often limit how many verses may be shown, require attribution
  wording, and may charge for commercial use. Read each licence before
  enabling a translation.

Note: the WEB uses the name "Yahweh" where many English translations write
"the LORD". This is faithful to the WEB; licensed translations will read as
users expect once enabled.

### Translations bundled in the app (free, offline)

| Translation | Status | Source | Notes |
|---|---|---|---|
| Berean Standard Bible (BSB) — **default** | Public domain since 30 April 2023 (berean.bible/terms.htm) | bereanbible.com/bsb.txt | Keep the text verbatim if you use the Berean name; credit welcome but not required |
| World English Bible (WEB) | Public domain | github.com/TehShrike/world-english-bible (from ebible.org) | Uses "Yahweh" |
| American Standard Version (ASV, 1901) | Public domain | scrollmapper/bible_databases (formats/json/ASV.json) | Uses "Jehovah" |
| Bible in Basic English (BBE) | Public domain in the United States; see note | scrollmapper/bible_databases (formats/json/BBE.json) | Simple vocabulary |

Rebuild with `npx tsx scripts/build-scripture.ts <world-english-bible>` and
`npx tsx scripts/build-bundled-bibles.ts <bsb.txt> <ASV.json> <BBE.json>`.
Only Abide's passages are extracted. Psalm titles and "Selah" are left out,
an excerpt that starts mid-sentence gets a capital letter, and a quotation
that runs past the excerpt is closed. The words themselves are unchanged.

**Note on the BBE:** it is widely distributed as public domain because it was
published in the US without a copyright notice. Cambridge University Press
first published it in the UK, where its copyright position is less clear. If
you release Abide in the UK App Store or Play Store, consider leaving the BBE
out of that release or asking a lawyer.

### Adding a licensed translation later

Copyrighted translations (NIV, NLT, ESV, The Message, The Passion
Translation) are served by the `scripture` server function once licensed.
Until then they are hidden for everyone (Apple rejects "coming soon"
items) and are not part of Premium. Once live, they appear under
"More translations". When the first licence is signed, set `LICENSED_TRANSLATIONS_LIVE`
to `true` in `src/data/scripture.ts` and add `translations` back to the
Premium list in `src/domain/features.ts` if it should be Premium; then
rebuild the app.
Once live, they are Premium by default. To offer one to free users as well, set
`SCRIPTURE_FREE_TRANSLATION` to it. Free users can then choose it in
settings alongside the four bundled ones.

### The Message

The Message is © Eugene H. Peterson, published by NavPress and represented by
Tyndale House Publishers. Tyndale's free-quotation ("fair use") rules cover
print and e-books only; **apps and online use need written permission**
(navpress.com/permissions → Permissions Questionnaire, or
permission@tyndale.com). A fee may apply. Before switching:

1. Get written permission from Tyndale that covers an app, free and paid
   users, the number of verses Abide shows, and how the text is delivered
   (from a licensed API such as API.Bible, or a text file they supply).
2. Configure the source in `SCRIPTURE_TRANSLATIONS` with the exact credit
   line Tyndale requires, e.g.
   `"MSG":{"provider":"apibible","bibleId":"<id>","copyright":"Scripture quotations are taken from The Message, copyright © 1993, 2002, 2018 by Eugene H. Peterson. Used by permission of NavPress. All rights reserved. Represented by Tyndale House Publishers."}`
3. To include it for free users, `supabase secrets set SCRIPTURE_FREE_TRANSLATION=MSG`.
   No app update is needed; it appears in settings within a few hours.

Tyndale also requires quotations to be exact (punctuation, capitals and
italics), so don't edit the text it supplies.

## Worship songs

- Abide shows **song titles and credited artists only** — no lyrics, no
  artwork, no audio, no streaming links. Titles and artist names are factual
  references, so no licence is needed to list them.
- Lyrics must never be added to the app without a licence (for example from
  CCLI or the publisher).

## Devotionals, encouragement and copy

All devotionals, encouragement messages, affirmations and prayer prompts
were written for Abide. Short Bible references are cited, and verse text
comes from the WEB.
