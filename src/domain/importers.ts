/**
 * Reading period history exported from other apps, so women can bring their
 * history to Abide.
 *
 *  - Clue "Download my data": a folder whose measurements.json is a list of
 *    { type, date: "YYYY-MM-DD", value } entries (period, pain, feelings…).
 *  - Clue backups (older .cluedata files): { data: [{ day, period, pain: [...] }] }.
 *  - Flo: Flo sends a JSON file on request through its support team, and the
 *    layout isn't published. We look for period start/end dates and dated
 *    symptom or mood entries wherever they appear in the file.
 *
 * Only cycle information is read (periods, symptoms, moods and notes). Sex,
 * contraception, medication and similar entries are deliberately skipped.
 */
import type { Flow } from './cycle';
import { addDays, compareISO, diffDays, isISODate, type ISODate } from './dates';

export type ImportSource = 'clue' | 'flo' | 'manual';

export interface ImportedDay {
  date: ISODate;
  flow: Flow | null;
  symptoms: string[];
  moods: string[];
  notes: string | null;
}

export interface ImportResult {
  source: ImportSource | null;
  days: ImportedDay[];
  /** number of separate periods found */
  periods: number;
  from: ISODate | null;
  to: ISODate | null;
}

const EMPTY: ImportResult = { source: null, days: [], periods: 0, from: null, to: null };

/* ------------------------------------------------------------------ mapping */

const FLOW_WORDS: Record<string, Flow> = {
  spotting: 'spotting', spot: 'spotting',
  light: 'light', low: 'light',
  medium: 'medium', moderate: 'medium', normal: 'medium',
  heavy: 'heavy', high: 'heavy', very_heavy: 'heavy', super_heavy: 'heavy',
};

/** Words used by other apps → Abide symptom ids. */
const SYMPTOM_WORDS: [RegExp, string][] = [
  [/period[_ ]?cramps|^cramps?$|menstrual[_ ]?cramps|abdominal[_ ]?cramps/, 'cramps'],
  [/migraine|headache/, 'headache'],
  [/lower[_ ]?back|backache|back[_ ]?pain/, 'backache'],
  [/breast|tender[_ ]?breasts|sore[_ ]?breasts|swollen[_ ]?breasts|dense[_ ]?or[_ ]?heavy/, 'tender_breasts'],
  [/bloat|gassy/, 'bloating'],
  [/nause/, 'nausea'],
  [/acne|pimple|breakout/, 'acne'],
  [/crav/, 'cravings'],
  [/insomnia|trouble[_ ]?falling[_ ]?asleep|cant[_ ]?sleep/, 'insomnia'],
  [/dizz/, 'dizziness'],
  [/pelvic|ovulation[_ ]?pain|^ovulation$/, 'pelvic_pain'],
  [/hot[_ ]?fl(a|u)sh/, 'hot_flushes'],
  [/night[_ ]?sweat/, 'night_sweats'],
  [/brain[_ ]?fog/, 'brain_fog'],
  [/joint/, 'joint_aches'],
  [/painful[_ ]?intercourse|pain[_ ]?during[_ ]?sex/, 'pain_intimacy'],
  [/fatigue|exhausted|^tired$/, 'fatigue'],
];

const MOOD_WORDS: [RegExp, string][] = [
  [/happy|joyful|good[_ ]?mood/, 'happy'],
  [/calm|relaxed|peaceful|focused/, 'calm'],
  [/energetic|energized|energised|full[_ ]?of[_ ]?energy|high[_ ]?energy/, 'energetic'],
  [/grateful|thankful/, 'grateful'],
  [/irritab|angry|mood[_ ]?swings/, 'irritable'],
  [/^sad$|sadness|depress|low[_ ]?mood|down/, 'sad'],
  [/tearful|crying|sensitive|emotional/, 'tearful'],
  [/anxi|worried|panic/, 'anxious'],
  [/low[_ ]?energy|exhausted|tired|apathetic/, 'low_energy'],
  [/self[_ ]?critical|guilt/, 'self_critical'],
  [/insecure/, 'insecure'],
  [/overwhelm|stress|not[_ ]?in[_ ]?control/, 'overwhelmed'],
];

/** Entry types we never import, even if they contain recognisable words. */
const SKIP_TYPES = /sex|contracept|pill|medication|birth[_ ]?control|test|weight|temperature|bbt|appointment|tags?$|collection|discharge|stool|urine|ailment/i;

function norm(s: unknown): string {
  return String(s ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');
}

export function mapSymptom(word: unknown): string | null {
  const w = norm(word);
  if (!w) return null;
  for (const [re, id] of SYMPTOM_WORDS) if (re.test(w)) return id;
  return null;
}

export function mapMood(word: unknown): string | null {
  const w = norm(word);
  if (!w) return null;
  for (const [re, id] of MOOD_WORDS) if (re.test(w)) return id;
  return null;
}

export function mapFlow(word: unknown): Flow | null {
  return FLOW_WORDS[norm(word)] ?? null;
}

/** "2024-03-05", "2024-03-05T00:00:00Z", epoch seconds or milliseconds → ISO date. */
export function toISODate(v: unknown): ISODate | null {
  if (typeof v === 'number' && Number.isFinite(v)) {
    const ms = v > 1e12 ? v : v * 1000;
    if (ms < Date.UTC(1990, 0, 1) || ms > Date.UTC(2100, 0, 1)) return null;
    return new Date(ms).toISOString().slice(0, 10);
  }
  if (typeof v !== 'string') return null;
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(v.trim());
  return m && isISODate(m[1]) ? m[1] : null;
}

/* ----------------------------------------------------------------- builder */

class DayBuilder {
  private map = new Map<ISODate, ImportedDay>();
  constructor(private today: ISODate) {}

  private day(date: ISODate): ImportedDay | null {
    // Ignore future dates and anything older than ten years.
    if (compareISO(date, this.today) > 0 || diffDays(date, this.today) > 3660) return null;
    let d = this.map.get(date);
    if (!d) {
      d = { date, flow: null, symptoms: [], moods: [], notes: null };
      this.map.set(date, d);
    }
    return d;
  }

  flow(date: ISODate, f: Flow | null) {
    const d = f && this.day(date);
    if (!d || !f) return;
    const rank: Record<Flow, number> = { none: 0, spotting: 1, light: 2, medium: 3, heavy: 4 };
    if (!d.flow || rank[f] > rank[d.flow]) d.flow = f;
  }

  symptom(date: ISODate, id: string | null) {
    const d = id && this.day(date);
    if (d && id && !d.symptoms.includes(id)) d.symptoms.push(id);
  }

  mood(date: ISODate, id: string | null) {
    const d = id && this.day(date);
    if (d && id && !d.moods.includes(id)) d.moods.push(id);
  }

  note(date: ISODate, text: unknown) {
    const t = typeof text === 'string' ? text.trim().slice(0, 4000) : '';
    const d = t && this.day(date);
    if (d && t) d.notes = d.notes ? `${d.notes}\n${t}`.slice(0, 4000) : t;
  }

  /** Period from start to end inclusive (at most 12 days), as medium flow unless already set. */
  period(start: ISODate, end: ISODate | null) {
    const last = end && compareISO(end, start) >= 0 ? end : addDays(start, 4);
    const len = Math.min(12, diffDays(start, last) + 1);
    for (let i = 0; i < len; i++) {
      const date = addDays(start, i);
      const d = this.day(date);
      if (d && !d.flow) d.flow = 'medium';
    }
  }

  result(source: ImportSource): ImportResult {
    const days = [...this.map.values()]
      .filter((d) => d.flow || d.symptoms.length || d.moods.length || d.notes)
      .sort((a, b) => compareISO(a.date, b.date));
    if (!days.length) return { ...EMPTY, source };
    return { source, days, periods: countPeriods(days), from: days[0].date, to: days[days.length - 1].date };
  }
}

/** A new period starts after at least 10 days without bleeding. */
export function countPeriods(days: readonly ImportedDay[]): number {
  let count = 0;
  let last: ISODate | null = null;
  for (const d of days) {
    if (!d.flow || d.flow === 'none' || d.flow === 'spotting') continue;
    if (!last || diffDays(last, d.date) > 10) count += 1;
    last = d.date;
  }
  return count;
}

/* ------------------------------------------------------------------- Clue */

type ClueEntry = { type?: unknown; date?: unknown; value?: unknown };

function isClueMeasurements(data: unknown): data is ClueEntry[] {
  return Array.isArray(data) && data.length > 0 && data.slice(0, 20).every((m) => m && typeof m === 'object' && 'type' in m && 'date' in m);
}

function optionsOf(value: unknown): string[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list.map((o) => (o && typeof o === 'object' ? (o as { option?: unknown }).option : o)).filter((o): o is string => typeof o === 'string');
}

function readClue(data: ClueEntry[], b: DayBuilder) {
  for (const m of data) {
    const date = toISODate(m.date);
    const type = norm(m.type);
    if (!date || !type || SKIP_TYPES.test(type)) continue;
    const opts = optionsOf(m.value);
    switch (type) {
      case 'period':
        b.flow(date, mapFlow(opts[0]));
        break;
      case 'spotting':
        b.flow(date, 'spotting');
        break;
      case 'notes':
        b.note(date, (m.value as { text?: unknown } | null)?.text);
        break;
      case 'hot_flashes':
        b.symptom(date, 'hot_flushes');
        break;
      case 'feelings':
      case 'mind':
      case 'energy':
      case 'social_life':
        for (const o of opts) {
          const s = type === 'mind' && /brain_fog/.test(norm(o)) ? 'brain_fog' : null;
          if (s) b.symptom(date, s);
          else b.mood(date, mapMood(o));
        }
        break;
      case 'craving':
        if (opts.length) b.symptom(date, 'cravings');
        break;
      default:
        for (const o of opts) b.symptom(date, mapSymptom(o));
    }
  }
}

/** Older Clue backups: { data: [{ day: "2019-01-01T…", period: "medium", pain: ["cramps"], … }] } */
function isClueBackup(data: unknown): data is { data: Record<string, unknown>[] } {
  const d = (data as { data?: unknown })?.data;
  return Array.isArray(d) && d.length > 0 && d.slice(0, 20).every((r) => r && typeof r === 'object' && 'day' in r);
}

function readClueBackup(rows: Record<string, unknown>[], b: DayBuilder) {
  for (const r of rows) {
    const date = toISODate(r.day);
    if (!date) continue;
    for (const [key, raw] of Object.entries(r)) {
      const k = norm(key);
      if (k === 'day' || SKIP_TYPES.test(k)) continue;
      const values = (Array.isArray(raw) ? raw : [raw]).filter((v) => typeof v === 'string') as string[];
      if (k === 'period') {
        for (const v of values) b.flow(date, mapFlow(v));
      } else if (k === 'spotting') {
        b.flow(date, 'spotting');
      } else if (k === 'notes' || k === 'note') {
        b.note(date, raw);
      } else if (['emotion', 'emotions', 'feelings', 'mental', 'mind', 'energy'].includes(k)) {
        for (const v of values) b.mood(date, mapMood(v));
      } else {
        for (const v of values) b.symptom(date, mapSymptom(v) ?? (k === 'craving' || k === 'cravings' ? 'cravings' : null));
      }
    }
  }
}

/* -------------------------------------------------------------------- Flo */

const DATE_KEYS = /^(date|day|timestamp|time|created|recorded|event_date|log_date|occurred)/i;
const START_KEYS = /(period_?start|start_?date|^start$|begin)/i;
const END_KEYS = /(period_?end|end_?date|^end$|finish)/i;
const LABEL_KEYS = /^(category|subcategory|sub_category|type|name|value|symptom|mood|label|event|option|kind)$/i;

function readFlo(node: unknown, b: DayBuilder, path: string[] = [], depth = 0): void {
  if (depth > 12 || node === null || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) readFlo(item, b, path, depth + 1);
    return;
  }
  const obj = node as Record<string, unknown>;
  const keys = Object.keys(obj);
  const context = path.join('.').toLowerCase();
  const skip = SKIP_TYPES.test(context);

  // A period/cycle record with start and end dates.
  const startKey = keys.find((k) => START_KEYS.test(k));
  if (startKey && !skip && (/period|cycle|menstru/.test(context) || /period/i.test(startKey))) {
    const start = toISODate(obj[startKey]);
    const endKey = keys.find((k) => END_KEYS.test(k));
    if (start) b.period(start, endKey ? toISODate(obj[endKey]) : null);
  }

  // A dated event: a date field plus label fields.
  const dateKey = keys.find((k) => DATE_KEYS.test(k));
  const date = dateKey ? toISODate(obj[dateKey]) : null;
  if (date && !skip) {
    const labels = keys.filter((k) => LABEL_KEYS.test(k)).map((k) => obj[k]).filter((v) => typeof v === 'string') as string[];
    const all = labels.join(' ').toLowerCase();
    if (!SKIP_TYPES.test(all)) {
      const isFlow = /flow|menstrua|period|bleed/.test(all) || /flow|period/.test(context);
      for (const l of labels) {
        const f = isFlow ? mapFlow(l) : null;
        if (f) b.flow(date, f);
        else if (/spotting/.test(norm(l))) b.flow(date, 'spotting');
        else {
          const mood = /mood|emotion|feeling/.test(all + context) ? mapMood(l) : null;
          if (mood) b.mood(date, mood);
          else b.symptom(date, mapSymptom(l));
        }
      }
      const note = keys.find((k) => /^(note|notes|text)$/i.test(k));
      if (note && /note/.test(context + note.toLowerCase())) b.note(date, obj[note]);
    }
  }

  for (const k of keys) {
    const v = obj[k];
    if (v && typeof v === 'object') readFlo(v, b, [...path, k], depth + 1);
  }
}

/* -------------------------------------------------------------------- API */

/** Read an export file's text. Returns what was found (possibly nothing). */
export function parseImport(text: string, today: ISODate): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(text.replace(/^﻿/, ''));
  } catch {
    return EMPTY;
  }
  if (isClueMeasurements(data)) {
    const b = new DayBuilder(today);
    readClue(data, b);
    return b.result('clue');
  }
  if (isClueBackup(data)) {
    const b = new DayBuilder(today);
    readClueBackup(data.data, b);
    return b.result('clue');
  }
  const b = new DayBuilder(today);
  readFlo(data, b);
  return b.result('flo');
}

/** Past periods typed in by hand: start dates and how many days each lasted. */
export function manualPeriods(entries: { start: ISODate; days: number }[], today: ISODate): ImportResult {
  const b = new DayBuilder(today);
  for (const e of entries) {
    const n = Math.max(1, Math.min(12, Math.round(e.days)));
    for (let i = 0; i < n; i++) b.flow(addDays(e.start, i), i < 2 ? 'medium' : 'light');
  }
  return b.result('manual');
}

/** Split into days to add and days she already logged (which we never overwrite). */
export function planImport(result: ImportResult, existingDates: ReadonlySet<ISODate>): { add: ImportedDay[]; skipped: number } {
  const add = result.days.filter((d) => !existingDates.has(d.date));
  return { add, skipped: result.days.length - add.length };
}
