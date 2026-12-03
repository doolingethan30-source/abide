/**
 * Calendar-date helpers.
 *
 * Abide stores every cycle-related day as a plain calendar date string
 * ("YYYY-MM-DD"), never as a timestamp. A log for "the 3rd" stays on the 3rd
 * whatever time zone the phone is in, and arithmetic is done in UTC so that
 * daylight-saving changes can never shift a day.
 */

export type ISODate = string; // "YYYY-MM-DD"

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== 'string') return false;
  const m = ISO_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return (
    date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d
  );
}

function assertISO(value: string): void {
  if (!isISODate(value)) throw new Error(`Invalid calendar date: ${value}`);
}

/** Day number since 1970-01-01 (UTC), used for safe arithmetic. */
export function toDayNumber(iso: ISODate): number {
  assertISO(iso);
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / MS_PER_DAY);
}

export function fromDayNumber(n: number): ISODate {
  const date = new Date(n * MS_PER_DAY);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso: ISODate, days: number): ISODate {
  return fromDayNumber(toDayNumber(iso) + days);
}

/** b - a in whole days. */
export function diffDays(a: ISODate, b: ISODate): number {
  return toDayNumber(b) - toDayNumber(a);
}

export function compareISO(a: ISODate, b: ISODate): number {
  return toDayNumber(a) - toDayNumber(b);
}

/**
 * The user's local calendar date for an instant. Pass an IANA time zone to
 * pin the result (used in tests and on the server); omit it to use the
 * device's own zone.
 */
export function localISODate(instant: Date = new Date(), timeZone?: string): ISODate {
  if (!timeZone) {
    const y = instant.getFullYear();
    const m = String(instant.getMonth() + 1).padStart(2, '0');
    const d = String(instant.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** 0 = Sunday … 6 = Saturday */
export function weekday(iso: ISODate): number {
  return (toDayNumber(iso) + 4) % 7; // 1970-01-01 was a Thursday
}

export function startOfMonth(iso: ISODate): ISODate {
  assertISO(iso);
  return `${iso.slice(0, 7)}-01`;
}

export function daysInMonth(year: number, month1: number): number {
  return new Date(Date.UTC(year, month1, 0)).getUTCDate();
}

export function addMonths(iso: ISODate, months: number): ISODate {
  assertISO(iso);
  const [y, m] = iso.split('-').map(Number);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${ny}-${String(nm).padStart(2, '0')}-01`;
}

/**
 * Six-week grid for a month view, weeks starting on Monday (common in South
 * Africa). Cells outside the month are null.
 */
export function monthGrid(monthISO: ISODate, weekStartsOn: 0 | 1 = 1): (ISODate | null)[][] {
  const first = startOfMonth(monthISO);
  const [y, m] = first.split('-').map(Number);
  const total = daysInMonth(y, m);
  const lead = (weekday(first) - weekStartsOn + 7) % 7;
  const cells: (ISODate | null)[] = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 0; d < total; d++) cells.push(addDays(first, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (ISODate | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const SHORT_MONTHS = MONTHS.map((m) => m.slice(0, 3));
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatMonthYear(iso: ISODate): string {
  const [y, m] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** "Wed 21 Oct" */
export function formatShort(iso: ISODate): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${WEEKDAYS[weekday(iso)].slice(0, 3)} ${d} ${SHORT_MONTHS[m - 1]}`;
}

/** "21 October 2026" */
export function formatLong(iso: ISODate): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function weekdayLabels(weekStartsOn: 0 | 1 = 1): string[] {
  const labels = WEEKDAYS.map((w) => w.slice(0, 1));
  return weekStartsOn === 1 ? [...labels.slice(1), labels[0]] : labels;
}
