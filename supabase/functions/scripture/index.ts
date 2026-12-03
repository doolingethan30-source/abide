// Licensed Bible translations, served through the server so licence keys
// never ship inside the app.
//
// Abide bundles four public-domain translations (BSB, WEB, ASV, BBE), which
// the app reads offline and never requests from here. NIV, NLT, ESV,
// The Message and The Passion Translation are copyrighted; each needs a
// licence from its publisher (directly, or through a licensed API such as
// API.Bible or the ESV API) before it may be shown. Until a translation is
// configured here, the app lists it as "not yet available".
//
// Configure with secrets, e.g.
//   SCRIPTURE_TRANSLATIONS='{"NIV":{"provider":"apibible","bibleId":"<id>"},"ESV":{"provider":"esv"}}'
//   API_BIBLE_KEY=...   ESV_API_KEY=...
//
// A licensed translation can also be offered to free users with
//   SCRIPTURE_FREE_TRANSLATION=MSG
// It must also be configured in SCRIPTURE_TRANSLATIONS, and its publisher's
// licence must cover free users. A "copyright" field overrides the credit
// line, e.g. for The Message (wording required by Tyndale/NavPress):
//   "MSG":{"provider":"apibible","bibleId":"<id>","copyright":"Scripture quotations are taken from The Message, copyright © 1993, 2002, 2018 by Eugene H. Peterson. Used by permission of NavPress. All rights reserved. Represented by Tyndale House Publishers."}
//
// GET  ?list=1                         → { translations: ["NIV", ...], free: "MSG" | null }
// POST { translation, usfm, chapter, from, to } → { text, copyright, translation }
//
// Deploy: supabase functions deploy scripture
import { createClient } from 'npm:@supabase/supabase-js@2';
import { bearerToken, corsHeaders, json, requireEnv } from '../_shared/http.ts';

type ProviderConfig = ({ provider: 'apibible'; bibleId: string } | { provider: 'esv' }) & { copyright?: string };

const LICENSABLE = ['NIV', 'NLT', 'ESV', 'MSG', 'TPT'] as const;

function config(): Record<string, ProviderConfig> {
  try {
    const parsed = JSON.parse(Deno.env.get('SCRIPTURE_TRANSLATIONS') ?? '{}');
    return Object.fromEntries(Object.entries(parsed).filter(([k]) => (LICENSABLE as readonly string[]).includes(k))) as Record<string, ProviderConfig>;
  } catch {
    return {};
  }
}

/** The licensed translation free users get, if one is configured. */
function freeTranslation(cfg: Record<string, ProviderConfig>): string | null {
  const t = (Deno.env.get('SCRIPTURE_FREE_TRANSLATION') ?? '').trim().toUpperCase();
  return t && cfg[t] ? t : null;
}

const BOOK_NAMES: Record<string, string> = {
  GEN: 'Genesis', '1SA': '1 Samuel', AMO: 'Amos', EXO: 'Exodus', DEU: 'Deuteronomy', NEH: 'Nehemiah', PSA: 'Psalm', PRO: 'Proverbs',
  ECC: 'Ecclesiastes', SNG: 'Song of Songs', ISA: 'Isaiah', JER: 'Jeremiah', LAM: 'Lamentations',
  ZEP: 'Zephaniah', HAB: 'Habakkuk', '1KI': '1 Kings', MRK: 'Mark', MAT: 'Matthew', LUK: 'Luke', REV: 'Revelation', JHN: 'John', ROM: 'Romans', '1CO': '1 Corinthians',
  '2CO': '2 Corinthians', GAL: 'Galatians', EPH: 'Ephesians', PHP: 'Philippians', COL: 'Colossians',
  '1TH': '1 Thessalonians', '2TH': '2 Thessalonians', '2TI': '2 Timothy', HEB: 'Hebrews', JAS: 'James', '1PE': '1 Peter', '1JN': '1 John',
};

async function fetchApiBible(bibleId: string, usfm: string, chapter: number, from: number, to: number) {
  const passage = `${usfm}.${chapter}.${from}-${usfm}.${chapter}.${to}`;
  const url = `https://rest.api.bible/v1/bibles/${encodeURIComponent(bibleId)}/passages/${encodeURIComponent(passage)}` +
    '?content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=false';
  const res = await fetch(url, { headers: { 'api-key': requireEnv('API_BIBLE_KEY') } });
  if (!res.ok) throw new Error(`API.Bible ${res.status}`);
  const body = await res.json();
  // API.Bible's licence terms require Fair Use Management (FUMS) reporting
  // with the returned token — see docs/CONTENT_LICENSING.md.
  return { text: String(body?.data?.content ?? '').trim(), copyright: String(body?.data?.copyright ?? ''), fumsToken: body?.meta?.fumsToken ?? null };
}

async function fetchEsv(usfm: string, chapter: number, from: number, to: number) {
  const q = `${BOOK_NAMES[usfm] ?? usfm} ${chapter}:${from}${to !== from ? `-${to}` : ''}`;
  const url = `https://api.esv.org/v3/passage/text/?q=${encodeURIComponent(q)}` +
    '&include-passage-references=false&include-verse-numbers=false&include-footnotes=false&include-headings=false&include-short-copyright=true';
  const res = await fetch(url, { headers: { Authorization: `Token ${requireEnv('ESV_API_KEY')}` } });
  if (!res.ok) throw new Error(`ESV API ${res.status}`);
  const body = await res.json();
  return { text: String(body?.passages?.[0] ?? '').trim(), copyright: 'Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway.', fumsToken: null };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const token = bearerToken(req);
  if (!token) return json({ error: 'not signed in' }, 401);
  const admin = createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
  const { data: auth } = await admin.auth.getUser(token);
  if (!auth?.user) return json({ error: 'not signed in' }, 401);

  const cfg = config();
  const url = new URL(req.url);
  if (req.method === 'GET' && url.searchParams.get('list')) {
    return json({ translations: Object.keys(cfg), free: freeTranslation(cfg) });
  }
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);

  if (Number(req.headers.get('content-length') ?? 0) > 2048) return json({ error: 'request too large' }, 413);
  const body = await req.json().catch(() => null);
  const translation = String(body?.translation ?? '');

  // Choosing a translation is Premium; the free translation is for everyone.
  if (translation !== freeTranslation(cfg)) {
    // Premium = an active, unexpired subscription or the free week (server time).
    const now = new Date().toISOString();
    const [{ data: sub }, { data: trial }] = await Promise.all([
      admin.from('subscription_state').select('active, expires_at').eq('user_id', auth.user.id).maybeSingle(),
      admin.from('premium_trials').select('ends_at').eq('user_id', auth.user.id).maybeSingle(),
    ]);
    const subscribed = !!sub?.active && (sub.expires_at === null || sub.expires_at > now);
    const onTrial = !!trial && trial.ends_at > now;
    if (!subscribed && !onTrial) return json({ error: 'premium required' }, 402);
  }
  const usfm = String(body?.usfm ?? '');
  const chapter = Number(body?.chapter);
  const from = Number(body?.from);
  const to = Number(body?.to ?? from);
  const provider = cfg[translation];
  if (!provider) return json({ error: 'translation not available' }, 404);
  if (!/^[1-3A-Z]{3}$/.test(usfm) || ![chapter, from, to].every((n) => Number.isInteger(n) && n > 0 && n < 200) || to < from || to - from > 10) {
    return json({ error: 'invalid reference' }, 400);
  }

  try {
    const result = provider.provider === 'esv'
      ? await fetchEsv(usfm, chapter, from, to)
      : await fetchApiBible(provider.bibleId, usfm, chapter, from, to);
    if (!result.text) return json({ error: 'not found' }, 404);
    if (provider.copyright) result.copyright = provider.copyright;
    return json({ translation, ...result }, 200, { 'Cache-Control': 'private, max-age=86400' });
  } catch (err) {
    console.error(err);
    return json({ error: 'provider unavailable' }, 502);
  }
});
