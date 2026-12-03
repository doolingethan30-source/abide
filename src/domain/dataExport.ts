/**
 * Turning her data into files she can keep. Pure, so it's tested.
 */

export type ExportFormat = 'json' | 'csv';

export type DeleteKind = 'journal' | 'soul' | 'prayers' | 'saved' | 'history';

export const DELETE_OPTIONS: { kind: DeleteKind; label: string; detail: string }[] = [
  { kind: 'journal', label: 'Journal and notes', detail: 'Every note and prayer-journal entry on your days. Your cycle logs stay.' },
  { kind: 'soul', label: 'Soul check-ins', detail: 'How close, peaceful and prayerful you felt each day. Your cycle logs stay.' },
  { kind: 'prayers', label: 'Prayer requests', detail: 'All your prayer requests and answered prayers.' },
  { kind: 'saved', label: 'Saved verses, songs and plans', detail: 'What you saved and your reading-plan progress.' },
  { kind: 'history', label: 'All cycle and day history', detail: 'Every logged day: periods, symptoms, moods, soul check-ins and notes. Predictions start again.' },
];

const LOG_COLUMNS = [
  'log_date', 'flow', 'symptoms', 'moods', 'soul_closeness', 'soul_peace', 'soul_prayer', 'soul_hunger', 'soul_chips', 'notes', 'prayer_journal',
] as const;
const HEADERS = ['Date', 'Flow', 'Symptoms', 'Moods', 'Closeness to God', 'Peace', 'Prayer', 'Hunger for the Word', 'Soul notes', 'Notes', 'Prayer journal'];

/**
 * One cell, safely quoted. Text that a spreadsheet would treat as a formula
 * (starting with = + - @ or a tab) is prefixed with ' so opening the file
 * can never run anything.
 */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let text = Array.isArray(value) ? value.join('; ') : typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Her days as a spreadsheet, oldest first. */
export function logsToCsv(rows: Record<string, unknown>[]): string {
  const sorted = [...rows].sort((a, b) => String(a.log_date).localeCompare(String(b.log_date)));
  const lines = [HEADERS.join(','), ...sorted.map((r) => LOG_COLUMNS.map((c) => csvCell(r[c])).join(','))];
  return `﻿${lines.join('\r\n')}\r\n`;
}
