/**
 * Builds Abide's public website (Privacy, Terms, Delete your account, Support)
 * from the same text the app shows: src/content/legal.ts and
 * src/content/privacyExplained.ts. It borrows the app's look (cream paper,
 * stationery cards, sage / mauve / lavender tints, DM Serif Display + Outfit,
 * botanical line art) but is laid out as a website.
 *
 * Usage: npx tsx scripts/build-legal-site.ts legal-site.html assets/legal-mark-128.png
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { COMPANY, hasPlaceholders, PUBLISHER_SHORT, contactEmail } from '../src/content/company';
import { LegalBlock, LegalDoc, privacyPolicy, termsOfUse, LEGAL_UPDATED } from '../src/content/legal';
import { HERO, CARDS, questions, VERSE, type ExplainBlock } from '../src/content/privacyExplained';

const out = process.argv[2] ?? 'legal-site.html';
const mark = readFileSync(process.argv[3] ?? 'assets/legal-mark-128.png').toString('base64');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rich = (s: string) => esc(s).replace(/«([^»]*)»/g, '<mark class="todo">$1</mark>');
const email = contactEmail();

/* Feather-style icons (2px stroke), matching the app. */
const ICON: Record<string, string> = {
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  key: '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
  'edit-3': '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
  mail: '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M22 6l-10 7L2 6"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
};
const icon = (n: string, size = 20) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] ?? ''}</svg>`;

/* The app's sprig, drawn as fine line art. */
function sprig(cls = 'sprig'): string {
  const leaf = (x: number, y: number, len: number, a: number) => {
    const w = len * 0.42;
    return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0 C ${w} ${-len * 0.35} ${w * 0.7} ${-len * 0.85} 0 ${-len} C ${-w * 0.7} ${-len * 0.85} ${-w} ${-len * 0.35} 0 0 Z" class="lf"/><path d="M0 0 L0 ${-len * 0.92}" class="rib"/></g>`;
  };
  const leaves = [[60, 96, 24, -42], [60, 84, 26, 40], [60, 70, 24, -40], [60, 58, 24, 42], [61, 44, 20, -38], [60, 33, 18, 36]]
    .map(([x, y, l, a]) => leaf(x, y, l, a)).join('');
  return `<svg class="${cls}" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 112 C 58 86 62 62 60 14" class="stem"/>${leaves}${leaf(60, 18, 14, 0)}</svg>`;
}

function blocksHtml(doc: string, blocks: LegalBlock[]): string {
  return blocks.map((b) => {
    if ('h' in b) return `<h2 id="${doc}-${b.id ?? ''}">${rich(b.h)}</h2>`;
    if ('p' in b) return `<p>${rich(b.p)}</p>`;
    return `<ul>${b.list.map((i) => `<li>${rich(i)}</li>`).join('')}</ul>`;
  }).join('\n');
}
const explainHtml = (bs: ExplainBlock[]) =>
  bs.map((b) => ('p' in b ? `<p>${rich(b.p)}</p>` : `<ul>${b.list.map((i) => `<li>${rich(i)}</li>`).join('')}</ul>`)).join('');

function toc(doc: string, blocks: LegalBlock[]): string {
  const hs = blocks.filter((b): b is { h: string; id?: string } => 'h' in b);
  const items = hs.map((h) => `<li><a href="#${doc}-${h.id}">${rich(h.h.replace(/^\d+\.\s*/, ''))}</a></li>`).join('');
  return `<details class="toc" open><summary>${icon('list', 16)}<span>Contents</span></summary><ol>${items}</ol></details>`;
}
function fullDoc(doc: string, d: LegalDoc): string {
  return `<div class="doc-grid">${toc(doc, d.blocks)}<article class="paper prose">${blocksHtml(doc, d.blocks)}</article></div>`;
}
function head(eyebrow: string, title: string, lead: string, meta?: string): string {
  return `<header class="page-head">
    <a class="back" href="#home">${icon('back', 16)}<span>All pages</span></a>
    <p class="eyebrow">${esc(eyebrow)}</p><h1>${title}</h1>${meta ? `<p class="meta">${meta}</p>` : ''}<p class="lead">${lead}</p></header>`;
}

const privacy = privacyPolicy('');
const terms = termsOfUse('');
const delIdx = privacy.blocks.findIndex((b) => 'h' in b && b.id === 'delete-account');
const delBlocks = privacy.blocks.slice(delIdx + 1, delIdx + 4);
const draft = hasPlaceholders(JSON.stringify([privacy, terms]));
const tones = ['sage', 'lavender', 'blush'];
const faq = questions(email);

const navCards = [
  { href: '#privacy', tone: 'sage', ic: 'shield', title: 'Privacy', body: 'What Abide keeps, why, and how you stay in control. The short version first.' },
  { href: '#terms', tone: 'lavender', ic: 'file', title: 'Terms of Use', body: 'The agreement for using Abide, including Abide Premium.' },
  { href: '#delete-account', tone: 'blush', ic: 'trash', title: 'Delete your account', body: 'Remove your account and everything in it, with or without the app.' },
  { href: '#support', tone: 'plain', ic: 'help', title: 'Support', body: 'Questions, help with Premium, and how to reach us.' },
];

const html = `<title>Abide Privacy and Terms</title>
<meta name="description" content="Abide's Privacy Policy, Terms of Use, account deletion and support.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="icon" href="data:image/png;base64,${mark}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Outfit:wght@400;500;600&display=swap">
<style>
/* Abide's own tokens (src/theme/palette.ts): cream paper and plum ink by day, deep plum by night. */
:root {
  --bg: #FAF6F1; --surface: #F2EBE2; --raised: #FFFCF8; --line: #E9E0D7;
  --text: #2E2729; --muted: #6B6064; --faint: #9D9296;
  --primary: #3B2D36; --on-primary: #FAF6F1;
  --sage: #E2EADC; --sage-ink: #56704F; --sage-deep: #AFC1A7;
  --blush: #F1DCDA; --blush-ink: #8E5D66; --blush-deep: #B07F88;
  --lavender: #EEE8F4; --lavender-ink: #6A5C83; --lavender-deep: #D8CEE6;
  --danger: #A4524A; --todo: #F3DFA2; --todo-ink: #5A4410;
  --shadow: 0 1px 2px rgba(59,45,54,.05), 0 8px 24px rgba(59,45,54,.06);
  --serif: "DM Serif Display", Georgia, "Times New Roman", serif;
  --sans: "Outfit", system-ui, -apple-system, "Segoe UI", sans-serif;
  --r-md: 26px; --r-lg: 32px; --r-sm: 16px;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: #1D1420; --surface: #2A1E2E; --raised: #241927; --line: #3A2C3E;
  --text: #F4EAF0; --muted: #C6B5C0; --faint: #9A8894;
  --primary: #E6B9C7; --on-primary: #1D1420;
  --sage: #24302A; --sage-ink: #A9C4A4; --sage-deep: #6F9473;
  --blush: #3A2330; --blush-ink: #E8B4C4; --blush-deep: #C27A8E;
  --lavender: #2C2440; --lavender-ink: #C9B9E6; --lavender-deep: #5B4D78;
  --danger: #E8968C; --todo: #5B4A1C; --todo-ink: #F6E3AE; --shadow: none; color-scheme: dark } }
:root[data-theme="dark"] {
  --bg: #1D1420; --surface: #2A1E2E; --raised: #241927; --line: #3A2C3E;
  --text: #F4EAF0; --muted: #C6B5C0; --faint: #9A8894;
  --primary: #E6B9C7; --on-primary: #1D1420;
  --sage: #24302A; --sage-ink: #A9C4A4; --sage-deep: #6F9473;
  --blush: #3A2330; --blush-ink: #E8B4C4; --blush-deep: #C27A8E;
  --lavender: #2C2440; --lavender-ink: #C9B9E6; --lavender-deep: #5B4D78;
  --danger: #E8968C; --todo: #5B4A1C; --todo-ink: #F6E3AE; --shadow: none; color-scheme: dark }

* { box-sizing: border-box; }
body { background: var(--bg); color: var(--text); font: 400 17px/1.6 var(--sans); -webkit-font-smoothing: antialiased; }
.wrap { max-width: 1120px; margin: 0 auto; padding-left: max(20px, env(safe-area-inset-left, 0px)); padding-right: max(20px, env(safe-area-inset-right, 0px)); }
a { color: var(--sage-ink); text-underline-offset: 3px; }
a:focus-visible, summary:focus-visible { outline: 2px solid var(--sage-ink); outline-offset: 3px; border-radius: 8px; }
.ic { flex: none; }

/* Top bar: like the app's navigation, a floating cream pill. */
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--bg); }
.top { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.top .wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; padding-block: 12px; }
.brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--text); }
.brand img { width: 34px; height: 34px; border-radius: 10px; }
.brand span { font: 400 1.55rem/1 var(--serif); }
.tabs { display: flex; flex-wrap: wrap; gap: 4px; margin-left: auto; padding: 4px; background: var(--raised); border: 1px solid var(--line); border-radius: 999px; box-shadow: var(--shadow); }
.tabs a { color: var(--muted); text-decoration: none; font-weight: 500; font-size: .95rem; padding: 7px 14px; border-radius: 999px; white-space: nowrap; }
.tabs a:hover { color: var(--text); }
.tabs a[aria-current="page"] { background: var(--primary); color: var(--on-primary); }

.eyebrow { margin: 0; font: 500 .74rem/1.4 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
h1 { font: 400 clamp(2.3rem, 6vw, 3.4rem)/1.08 var(--serif); letter-spacing: -.01em; margin: 10px 0 8px; text-wrap: balance; }
h1 em { font-style: italic; color: var(--sage-ink); }
.meta { margin: 0; color: var(--faint); font-size: .92rem; }
.lead { font-size: 1.15rem; line-height: 1.55; margin: 14px 0 0; color: var(--muted); max-width: 56ch; }
.draft { margin-top: 20px; padding: 12px 16px; border-radius: var(--r-sm); background: var(--todo); color: var(--todo-ink); }
mark.todo { background: var(--todo); color: var(--todo-ink); padding: 0 .3em; border-radius: 4px; font-weight: 600; }
.view { padding-bottom: 72px; }

/* Home */
.hero { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 24px; align-items: center; padding-block: 56px 32px; }
.hero .sprig { width: 100%; max-width: 260px; justify-self: end; }
.sprig .stem { fill: none; stroke: var(--sage-ink); stroke-width: 1.6; stroke-linecap: round; }
.sprig .lf { fill: var(--sage); stroke: var(--sage-ink); stroke-width: 1.4; }
.sprig .rib { stroke: var(--sage-ink); stroke-width: 1; opacity: .6; }
.promises { display: flex; flex-wrap: wrap; gap: 8px; margin: 22px 0 0; padding: 0; list-style: none; }
.promises li { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 999px; background: var(--raised); border: 1px solid var(--line); font-weight: 500; font-size: .95rem; box-shadow: var(--shadow); }
.promises .ic { color: var(--sage-ink); }
.cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 12px; }
.navcard { display: flex; flex-direction: column; gap: 10px; padding: 26px; border-radius: var(--r-lg); text-decoration: none; color: var(--text); background: var(--raised); border: 1px solid var(--line); box-shadow: var(--shadow); transition: transform .2s ease; min-height: 180px; }
.navcard:hover { transform: translateY(-2px); }
.navcard h2 { font: 400 1.6rem/1.15 var(--serif); margin: 4px 0 0; }
.navcard p { margin: 0; color: var(--muted); }
.navcard .go { margin-top: auto; display: inline-flex; align-items: center; gap: 6px; font-weight: 500; color: var(--text); }
.badge { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; background: var(--surface); color: var(--text); }
.t-sage { background: var(--sage); border-color: transparent; box-shadow: none; } .t-sage .badge { background: var(--raised); color: var(--sage-ink); }
.t-lavender { background: var(--lavender); border-color: transparent; box-shadow: none; } .t-lavender .badge { background: var(--raised); color: var(--lavender-ink); }
.t-blush { background: var(--blush); border-color: transparent; box-shadow: none; } .t-blush .badge { background: var(--raised); color: var(--blush-ink); }
.verse { margin: 40px auto 0; max-width: 620px; text-align: center; }
.verse p { font: italic 400 1.45rem/1.45 var(--serif); margin: 0; text-wrap: balance; }
.verse span { display: block; margin-top: 8px; color: var(--faint); font-size: .9rem; letter-spacing: .08em; text-transform: uppercase; }

/* Pages */
.page-head { padding-block: 32px 28px; }
.back { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; color: var(--muted); font-weight: 500; font-size: .92rem; padding: 7px 14px 7px 10px; border-radius: 999px; background: var(--raised); border: 1px solid var(--line); margin-bottom: 22px; }
.section-title { font: 400 1.75rem/1.2 var(--serif); margin: 44px 0 16px; }
.explain { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.explain .card { padding: 24px; border-radius: var(--r-md); display: flex; flex-direction: column; gap: 6px; }
.explain h3 { font: 400 1.35rem/1.2 var(--serif); margin: 8px 0 2px; }
.explain p { margin: 0 0 6px; font-size: .98rem; }
.youcan { margin-top: auto !important; padding-top: 10px; border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent); font-size: .92rem !important; color: var(--muted); }
.youcan b { color: var(--text); font-weight: 600; }
.faq { display: grid; gap: 10px; }
.faq details { background: var(--raised); border: 1px solid var(--line); border-radius: var(--r-sm); box-shadow: var(--shadow); }
.faq summary { list-style: none; cursor: pointer; padding: 16px 20px; font-weight: 500; display: flex; justify-content: space-between; gap: 16px; align-items: center; }
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: "+"; font: 400 1.5rem/1 var(--sans); color: var(--muted); transition: transform .2s; }
.faq details[open] summary::after { transform: rotate(45deg); }
.faq .ans { padding: 0 20px 16px; color: var(--muted); }
.faq .ans p { margin: 0 0 8px; } .faq .ans ul { margin: 0 0 8px; padding-left: 1.2em; }
.doc-grid { display: grid; grid-template-columns: 250px minmax(0, 1fr); gap: 32px; align-items: start; }
.toc { position: sticky; top: calc(env(safe-area-inset-top, 0px) + 84px); max-height: calc(100vh - 110px); overflow: auto; background: var(--surface); border-radius: var(--r-md); padding: 18px 20px; }
.toc summary { list-style: none; display: flex; align-items: center; gap: 8px; font: 500 .74rem/1.4 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); cursor: pointer; }
.toc summary::-webkit-details-marker { display: none; }
.toc ol { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 1px; font-size: .92rem; counter-reset: s; }
.toc a { display: block; color: var(--muted); text-decoration: none; padding: 5px 0; line-height: 1.35; }
.toc a:hover { color: var(--text); }
.paper { background: var(--raised); border: 1px solid var(--line); border-radius: var(--r-lg); padding: clamp(22px, 4vw, 44px); box-shadow: var(--shadow); min-width: 0; }
.prose { max-width: 72ch; }
.prose h2 { font: 400 1.45rem/1.25 var(--serif); margin: 2em 0 .5em; scroll-margin-top: 96px; text-wrap: balance; }
.prose h2:first-child { margin-top: 0; }
.prose p, .prose li { overflow-wrap: anywhere; }
.prose ul { padding-left: 1.2em; display: grid; gap: .45em; }
.prose li::marker { color: var(--sage-ink); }
.tinted { padding: 26px; border-radius: var(--r-md); }
.steps { display: grid; gap: 12px; counter-reset: st; margin: 0; padding: 0; list-style: none; }
.steps li { counter-increment: st; display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 14px; align-items: start; background: var(--raised); border: 1px solid var(--line); border-radius: var(--r-sm); padding: 18px; box-shadow: var(--shadow); }
.steps li::before { content: counter(st); width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--blush); color: var(--blush-ink); font: 400 1.2rem/1 var(--serif); }
.steps h3 { font: 400 1.2rem/1.3 var(--serif); margin: 6px 0 4px; } .steps p { margin: 0; color: var(--muted); }
.contact { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.contact div { background: var(--raised); border: 1px solid var(--line); border-radius: var(--r-sm); padding: 18px; display: flex; gap: 12px; align-items: flex-start; box-shadow: var(--shadow); min-width: 0; }
.contact .badge { width: 38px; height: 38px; border-radius: 12px; background: var(--sage); color: var(--sage-ink); }
.contact b { display: block; font-weight: 500; } .contact span { color: var(--muted); font-size: .95rem; overflow-wrap: anywhere; }
.urgent { margin-top: 28px; background: var(--blush); border-radius: var(--r-md); padding: 22px 24px; display: flex; gap: 14px; }
.urgent .ic { color: var(--blush-ink); margin-top: 3px; } .urgent h3 { font: 400 1.25rem/1.3 var(--serif); margin: 0 0 4px; } .urgent p { margin: 0; }

footer { border-top: 1px solid var(--line); color: var(--muted); font-size: .9rem; }
footer .wrap { padding-block: 28px 40px; display: grid; gap: 14px; }
footer .row { display: flex; flex-wrap: wrap; gap: 6px 22px; }
footer .fb { display: flex; align-items: center; gap: 10px; color: var(--text); }
footer .fb .sprig { width: 26px; height: 26px; }

@media (max-width: 860px) {
  .hero { grid-template-columns: minmax(0, 1fr); padding-block: 36px 20px; }
  .hero .sprig { position: absolute; right: -6px; top: 18px; width: 120px; opacity: .55; }
  .explain, .contact { grid-template-columns: minmax(0, 1fr); }
  .doc-grid { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .toc { position: static; max-height: none; }
}
@media (max-width: 620px) {
  .cards { grid-template-columns: minmax(0, 1fr); }
  .tabs { margin-left: 0; width: 100%; justify-content: space-between; overflow-x: auto; }
  .tabs a { padding: 7px 11px; font-size: .88rem; }
  .navcard { min-height: 0; }
  body { font-size: 16px; }
}
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } .view:not([hidden]) { animation: settle .35s ease both; } }
@keyframes settle { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
</style>

<div class="top"><div class="wrap">
  <a class="brand" href="#home"><img src="data:image/png;base64,${mark}" alt=""><span>Abide</span></a>
  <nav class="tabs" aria-label="Pages">
    <a href="#privacy" data-tab="privacy">Privacy</a>
    <a href="#terms" data-tab="terms">Terms</a>
    <a href="#delete-account" data-tab="delete-account">Delete account</a>
    <a href="#support" data-tab="support">Support</a>
  </nav>
</div></div>

<main class="wrap">
${draft ? '<p class="draft" role="note"><strong>Draft.</strong> The highlighted details still need to be filled in before Abide is released.</p>' : ''}

<section class="view" data-view="home" aria-labelledby="home-title">
  <div class="hero">
    <div>
      <p class="eyebrow">Abide by ${esc(COMPANY.name)}</p>
      <h1 id="home-title">Your privacy, <em>in plain words</em></h1>
      <p class="lead">${esc(HERO.lead.replace(/:$/, '.'))}</p>
      <ul class="promises">${HERO.promises.map((p) => `<li>${icon('check', 16)}${esc(p.replace(/\.$/, ''))}</li>`).join('')}</ul>
    </div>
    ${sprig()}
  </div>
  <div class="cards">
    ${navCards.map((c) => `<a class="navcard t-${c.tone}" href="${c.href}"><span class="badge">${icon(c.ic, 22)}</span><h2>${c.title}</h2><p>${c.body}</p><span class="go">Open ${icon('arrow', 16)}</span></a>`).join('\n    ')}
  </div>
  <figure class="verse"><p>${esc(VERSE.text)}</p><span>${esc(VERSE.ref)}</span></figure>
</section>

<section class="view" data-view="privacy" aria-labelledby="privacy-title" hidden>
  ${head('Privacy', '<span id="privacy-title">Privacy, explained</span>', 'What you log is between you and God. Here is the short version, then the full Privacy Policy.', `Last updated ${privacy.updated}`)}
  <div class="explain">
    ${CARDS.map((c, i) => `<div class="card t-${tones[i % 3]}"><span class="badge">${icon(c.icon, 22)}</span><h3>${esc(c.title)}</h3>${explainHtml(c.blocks)}<p class="youcan"><b>What you can do:</b> ${esc(c.youCan)}</p></div>`).join('\n    ')}
  </div>
  <h2 class="section-title">Common questions</h2>
  <div class="faq">
    ${faq.filter((q) => !/full privacy policy/i.test(q.q)).map((q) => `<details><summary>${esc(q.q)}</summary><div class="ans">${explainHtml(q.blocks)}</div></details>`).join('\n    ')}
  </div>
  <h2 class="section-title" id="privacy-full">The full Privacy Policy</h2>
  ${fullDoc('privacy', privacy)}
</section>

<section class="view" data-view="terms" aria-labelledby="terms-title" hidden>
  ${head('Terms', '<span id="terms-title">Terms of Use</span>', 'The agreement for using Abide, including Abide Premium subscriptions.', `Last updated ${terms.updated}`)}
  ${fullDoc('terms', terms)}
</section>

<section class="view" data-view="delete-account" aria-labelledby="delete-title" hidden>
  ${head('Your data', '<span id="delete-title">Delete your account</span>', 'You can delete your Abide account and everything in it at any time, with or without the app.', `Last updated ${LEGAL_UPDATED}`)}
  <ol class="steps">
    <li><div><h3>In the app</h3><p>Open the Me tab, then Privacy, then Delete my account and all my data. It is deleted straight away, and from our backups within 30 days.</p></div></li>
    <li><div><h3>By email</h3><p>Email ${esc(email)} from the email address on your account and ask us to delete it. We do it within 7 days.</p></div></li>
    <li><div><h3>Cancel Premium first</h3><p>If you have Abide Premium, cancel it in your App Store or Google Play settings, so you aren’t charged again. Deleting your account doesn’t cancel a store subscription.</p></div></li>
  </ol>
  <div class="paper prose" style="margin-top:20px">${blocksHtml('delete', delBlocks)}<p>Full details are in the <a href="#privacy-retention">Privacy Policy, section 10</a>.</p></div>
</section>

<section class="view" data-view="support" aria-labelledby="support-title" hidden>
  ${head('Support', '<span id="support-title">How can we help?</span>', 'Questions, problems or feedback? We’re a small team and we read every message. We aim to reply within two working days. We don’t have an office open to visitors, so please contact us by email or phone.')}
  <div class="contact">
    <div><span class="badge">${icon('mail', 18)}</span><p style="margin:0"><b>Email</b><span>${esc(email)}</span></p></div>
    <div><span class="badge">${icon('phone', 18)}</span><p style="margin:0"><b>Phone</b><span>${esc(COMPANY.phone)}</span></p></div>
  </div>
  <h2 class="section-title">Common questions</h2>
  <div class="faq">
    <details><summary>How do I cancel Abide Premium?</summary><div class="ans"><p>Subscriptions are managed by Apple. On your iPhone open Settings, tap your name, then Subscriptions, then Abide, and choose Cancel Subscription. You keep Premium until the end of the period you’ve paid for.</p></div></details>
    <details><summary>I paid, but Premium isn’t showing</summary><div class="ans"><p>In Abide, open the Me tab, tap your plan at the top, and tap Restore purchases. Use the same Apple ID you paid with.</p></div></details>
    <details><summary>How does launch pricing work?</summary><div class="ans"><p>In Abide, open the Me tab and tap How pricing works. If you join during the launch weeks, you keep the launch price for 12 months.</p></div></details>
    <details><summary>How do I get a copy of my data?</summary><div class="ans"><p>Open the Me tab, then Privacy, and choose Everything or Days as a spreadsheet.</p></div></details>
    <details><summary>How do I delete my account?</summary><div class="ans"><p>See <a href="#delete-account">Delete your account</a>.</p></div></details>
    <details><summary>I forgot my PIN</summary><div class="ans"><p>Tap Forgot PIN? on the lock screen and sign in again with your email and password to set a new one.</p></div></details>
    <details><summary>How does partner sharing work?</summary><div class="ans"><p>Your partner sees nothing unless you invite them, and then only what you choose, item by item. You can change or stop sharing at any time in the app. Partner sharing is for people aged 18 and older.</p></div></details>
  </div>
  <div class="urgent" role="note">${icon('heart', 22)}<div><h3>Need urgent help?</h3><p>Abide is not an emergency service. If you are in danger or need urgent medical help, call 112 from a mobile. For emotional crisis support, call the SADAG Suicide Crisis Helpline on 0800 567 567 (free, 24 hours).</p></div></div>
</section>
</main>

<footer><div class="wrap">
  <div class="fb">${sprig()}<span>${esc(PUBLISHER_SHORT)}</span></div>
  <div class="row"><span>${rich(COMPANY.name)}</span><span>Registration ${rich(COMPANY.registrationNumber)}</span><span>${esc(email)}</span></div>
  <div class="row"><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#delete-account">Delete your account</a><a href="#support">Support</a></div>
</div></footer>

<script>
(function () {
  var views = document.querySelectorAll('.view');
  var tabs = document.querySelectorAll('.tabs a');
  var names = ['home', 'privacy', 'terms', 'delete-account', 'support'];
  function route() {
    var h = (location.hash || '').slice(1);
    var name = names.indexOf(h) >= 0 ? h : h.indexOf('terms-') === 0 ? 'terms' : h.indexOf('privacy-') === 0 ? 'privacy' : h.indexOf('delete-') === 0 ? 'delete-account' : 'home';
    views.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== name; });
    tabs.forEach(function (t) { if (t.getAttribute('data-tab') === name) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
    var target = h && h !== name ? document.getElementById(h) : null;
    if (target) { var d = target.closest('details'); if (d) d.open = true; target.scrollIntoView(); } else window.scrollTo(0, 0);
  }
  if (window.matchMedia('(max-width: 860px)').matches) document.querySelectorAll('.toc').forEach(function (t) { t.open = false; });
  window.addEventListener('hashchange', route);
  route();
})();
</script>
`;

writeFileSync(out, html);
console.log('ok', html.length, 'draft:', draft);
