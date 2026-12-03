/**
 * Builds src/content/scripture/web.json — public-domain World English Bible
 * text for every passage in src/domain/scripture/references.ts.
 *
 * Source data: https://github.com/TehShrike/world-english-bible (JSON built
 * from ebible.org's WEB, which is in the public domain).
 *
 *   git clone --depth 1 https://github.com/TehShrike/world-english-bible ../world-english-bible
 *   npm run scripture:build -- ../world-english-bible
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PASSAGES, PassageRef } from '../src/domain/scripture/references';

const here = dirname(fileURLToPath(import.meta.url));
const sourceDir = resolve(process.argv[2] ?? join(here, '../../world-english-bible'));
const outFile = join(here, '../src/content/scripture/web.json');

interface Chunk {
  type: string;
  chapterNumber?: number;
  verseNumber?: number;
  value?: string;
}

const cache = new Map<string, Chunk[]>();
function loadBook(book: string): Chunk[] {
  if (!cache.has(book)) {
    cache.set(book, JSON.parse(readFileSync(join(sourceDir, 'json', `${book}.json`), 'utf8')));
  }
  return cache.get(book)!;
}

function passageText(p: PassageRef): string {
  const chunks = loadBook(p.book).filter(
    (c) =>
      (c.type === 'paragraph text' || c.type === 'line text') &&
      c.chapterNumber === p.chapter &&
      c.verseNumber !== undefined &&
      c.verseNumber >= p.from &&
      c.verseNumber <= p.to,
  );
  if (chunks.length === 0) throw new Error(`No text found for ${p.display}`);
  let text = chunks
    .map((c) => c.value ?? '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?’”])/g, '$1')
    .trim();
  // Habakkuk 3:19 ends with a note to the musicians, which isn't part of the reading.
  if (p.usfm === 'HAB' && p.chapter === 3 && p.to === 19) text = text.replace(/\s*For the music director[^.]*\.\s*$/, '');
  // Excerpts that begin mid-sentence ("but those who wait…") start with a capital.
  text = text.replace(/^([“‘]?)([a-z])/, (_m, q: string, c: string) => q + c.toUpperCase());
  // An excerpt that stops mid-sentence ends with a full stop rather than ";" "," or ":".
  text = text.replace(/[,;:]$/, '.');
  // A quotation that carries on past the excerpt is closed so it reads cleanly.
  const opens = (text.match(/“/g) ?? []).length;
  const closes = (text.match(/”/g) ?? []).length;
  if (opens > closes) text += '”'.repeat(opens - closes);
  if (closes > opens) text = '“'.repeat(closes - opens) + text;
  return text;
}

const out: Record<string, { ref: string; text: string }> = {};
for (const p of Object.values(PASSAGES) as PassageRef[]) {
  out[p.id] = { ref: p.display, text: passageText(p) };
}

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(
  outFile,
  JSON.stringify(
    {
      translation: 'WEB',
      name: 'World English Bible',
      notice: 'The World English Bible is in the public domain.',
      passages: out,
    },
    null,
    2,
  ) + '\n',
);
console.log(`Wrote ${Object.keys(out).length} passages to ${outFile}`);
