/**
 * Builds the public-domain translations bundled with Abide (alongside the
 * World English Bible, see build-scripture.ts):
 *
 *   src/content/scripture/bsb.json  Berean Standard Bible (public domain since 30 April 2023)
 *   src/content/scripture/asv.json  American Standard Version (1901, public domain)
 *   src/content/scripture/bbe.json  Bible in Basic English (public domain)
 *
 * Sources:
 *   BSB  https://bereanbible.com/bsb.txt   (tab-separated "Book C:V<TAB>text")
 *   ASV  https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/ASV.json
 *   BBE  https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/BBE.json
 *
 *   npx tsx scripts/build-bundled-bibles.ts <bsb.txt> <ASV.json> <BBE.json>
 *
 * Only Abide's passages are extracted. Psalm titles ("A Psalm of David.")
 * are removed, as in the WEB build; the words of Scripture are not changed
 * apart from the same light tidying (a capital at the start, a full stop
 * instead of a trailing comma, and closing a quotation that runs past the
 * excerpt).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PASSAGES, PassageRef } from '../src/domain/scripture/references';

const here = dirname(fileURLToPath(import.meta.url));
const [bsbPath, asvPath, bbePath] = process.argv.slice(2);
if (!bsbPath || !asvPath || !bbePath) {
  console.error('Usage: tsx scripts/build-bundled-bibles.ts <bsb.txt> <ASV.json> <BBE.json>');
  process.exit(1);
}

/** Book names used by the sources, by USFM code. */
const BOOKS: Record<string, { bsb: string; json: string }> = {
  GEN: { bsb: 'Genesis', json: 'Genesis' }, EXO: { bsb: 'Exodus', json: 'Exodus' },
  DEU: { bsb: 'Deuteronomy', json: 'Deuteronomy' }, '1SA': { bsb: '1 Samuel', json: 'I Samuel' },
  NEH: { bsb: 'Nehemiah', json: 'Nehemiah' }, PSA: { bsb: 'Psalm', json: 'Psalms' },
  PRO: { bsb: 'Proverbs', json: 'Proverbs' }, ECC: { bsb: 'Ecclesiastes', json: 'Ecclesiastes' },
  SNG: { bsb: 'Song of Solomon', json: 'Song of Solomon' }, ISA: { bsb: 'Isaiah', json: 'Isaiah' },
  JER: { bsb: 'Jeremiah', json: 'Jeremiah' }, LAM: { bsb: 'Lamentations', json: 'Lamentations' },
  AMO: { bsb: 'Amos', json: 'Amos' }, MRK: { bsb: 'Mark', json: 'Mark' },
  '1KI': { bsb: '1 Kings', json: 'I Kings' }, HAB: { bsb: 'Habakkuk', json: 'Habakkuk' }, ZEP: { bsb: 'Zephaniah', json: 'Zephaniah' },
  MAT: { bsb: 'Matthew', json: 'Matthew' }, LUK: { bsb: 'Luke', json: 'Luke' }, JHN: { bsb: 'John', json: 'John' },
  ROM: { bsb: 'Romans', json: 'Romans' }, '1CO': { bsb: '1 Corinthians', json: 'I Corinthians' },
  '2CO': { bsb: '2 Corinthians', json: 'II Corinthians' }, GAL: { bsb: 'Galatians', json: 'Galatians' },
  EPH: { bsb: 'Ephesians', json: 'Ephesians' }, PHP: { bsb: 'Philippians', json: 'Philippians' },
  COL: { bsb: 'Colossians', json: 'Colossians' }, '1TH': { bsb: '1 Thessalonians', json: 'I Thessalonians' },
  '2TH': { bsb: '2 Thessalonians', json: 'II Thessalonians' }, '2TI': { bsb: '2 Timothy', json: 'II Timothy' },
  HEB: { bsb: 'Hebrews', json: 'Hebrews' }, JAS: { bsb: 'James', json: 'James' },
  '1PE': { bsb: '1 Peter', json: 'I Peter' }, '1JN': { bsb: '1 John', json: 'I John' },
  REV: { bsb: 'Revelation', json: 'Revelation of John' },
};

/**
 * Psalm titles that a source prints at the start of verse 1, by psalm number.
 * Listed exactly (rather than matched by a pattern) so nothing else can be
 * removed by mistake; the build fails if a title isn't where it's expected.
 */
const TITLES: Record<string, Record<number, string>> = {
  BSB: {
    4: 'For the choirmaster. With stringed instruments. A Psalm of David. ',
    13: 'For the choirmaster. A Psalm of David. ',
    23: 'A Psalm of David. ',
    27: 'Of David. ',
    46: 'For the choirmaster. Of the sons of Korah. According to Alamoth. A song. ',
    62: 'For the choirmaster. According to Jeduthun. A Psalm of David. ',
    63: 'A Psalm of David, when he was in the Wilderness of Judah. ',
    121: 'A song of ascents. ',
    127: 'A song of ascents. Of Solomon. ',
    130: 'A song of ascents. ',
    131: 'A song of ascents. Of David. ',
  },
  ASV: {
    4: 'For the Chief Musician; on stringed instruments. A Psalm of David. ',
    13: 'For the Chief Musician. A Psalm of David. ',
    23: 'A Psalm of David. ',
    27: 'A Psalm of David. ',
    46: 'For the Chief Musician. A Psalm of the sons of Korah; set to Alamoth. A Song. ',
    62: 'For the Chief Musician; after the manner of Jeduthun. A Psalm of David. ',
    63: 'A Psalm of David, when he was in the wilderness of Judah. ',
    121: 'A Song of Ascents. ',
    127: 'A Song of Ascents; of Solomon. ',
    130: 'A Song of Ascents. ',
    131: 'A Song of Ascents; of David. ',
  },
  BBE: {},
};

/** Habakkuk 3:19 ends with a note to the musicians, which isn't part of the reading. */
export const HAB_NOTE = /\s*For the (music director|choirmaster|Chief Musician|chief music-maker)\b.*$/;

/** "Selah" is a musical note, left out as in the WEB build. */
const SELAH = /\s*[[(]?Selah\.?[\])]?\.?\s*$/;

type Lookup = (usfm: string, chapter: number, verse: number) => string | undefined;

function bsbLookup(path: string): Lookup {
  const verses = new Map<string, string>();
  for (const line of readFileSync(path, 'utf8').replace(/^﻿/, '').split(/\r?\n/)) {
    const tab = line.indexOf('\t');
    if (tab > 0) verses.set(line.slice(0, tab).trim(), line.slice(tab + 1).trim());
  }
  return (usfm, c, v) => verses.get(`${BOOKS[usfm].bsb} ${c}:${v}`);
}

function jsonLookup(path: string): Lookup {
  const data = JSON.parse(readFileSync(path, 'utf8')) as {
    books: { name: string; chapters: { chapter: number; verses: { verse: number; text: string }[] }[] }[];
  };
  const verses = new Map<string, string>();
  for (const b of data.books) for (const ch of b.chapters) for (const v of ch.verses) verses.set(`${b.name} ${ch.chapter}:${v.verse}`, v.text);
  return (usfm, c, v) => verses.get(`${BOOKS[usfm].json} ${c}:${v}`);
}

export function tidy(raw: string): string {
  let text = raw
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?’”])/g, '$1')
    .trim();
  text = text.replace(/^([“‘"']?)([a-z])/, (_m, q: string, c: string) => q + c.toUpperCase());
  text = text.replace(/[,;:]$/, '.');
  const opens = (text.match(/“/g) ?? []).length;
  const closes = (text.match(/”/g) ?? []).length;
  if (opens > closes) text += '”'.repeat(opens - closes);
  if (closes > opens) text = '“'.repeat(closes - opens) + text;
  return text;
}

function build(code: string, name: string, notice: string, lookup: Lookup) {
  const out: Record<string, { ref: string; text: string }> = {};
  for (const p of Object.values(PASSAGES) as PassageRef[]) {
    const parts: string[] = [];
    for (let v = p.from; v <= p.to; v++) {
      let t = lookup(p.usfm, p.chapter, v);
      if (t === undefined) throw new Error(`${code}: no text for ${p.display}`);
      if (p.usfm === 'HAB' && p.chapter === 3 && v === 19) t = t.replace(HAB_NOTE, '');
      parts.push(t.replace(SELAH, ''));
    }
    let joined = parts.join(' ');
    const title = p.usfm === 'PSA' && p.from === 1 ? TITLES[code][p.chapter] : undefined;
    if (title) {
      if (!joined.startsWith(title)) throw new Error(`${code}: expected the psalm title at the start of ${p.display}`);
      joined = joined.slice(title.length);
    }
    out[p.id] = { ref: p.display, text: tidy(joined) };
  }
  const file = join(here, `../src/content/scripture/${code.toLowerCase()}.json`);
  writeFileSync(file, JSON.stringify({ translation: code, name, notice, passages: out }, null, 2) + '\n');
  console.log(`Wrote ${Object.keys(out).length} passages to ${file}`);
}

build('BSB', 'Berean Standard Bible', 'The Berean Standard Bible (BSB) has been dedicated to the public domain.', bsbLookup(bsbPath));
build('ASV', 'American Standard Version', 'The American Standard Version (1901) is in the public domain.', jsonLookup(asvPath));
build('BBE', 'Bible in Basic English', 'The Bible in Basic English is in the public domain.', jsonLookup(bbePath));
