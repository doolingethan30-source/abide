/**
 * What the home-screen widget shows: with Premium, the verse of the day in
 * her chosen translation; on the free version, Abide's own verse (John 15:4–5),
 * which doesn't change daily. It never shows cycle details, because anyone can
 * see a home screen.
 */
import type { Translation } from '@/data/profile';
import { bundledPassage, DEFAULT_TRANSLATION, isBundled } from '@/data/scripture';
import { addDays, type ISODate } from './dates';
import { verseOfTheDay } from './scripture/match';

export interface WidgetVerse {
  text: string;
  reference: string;
  translation: string;
}

/** Long passages are trimmed at a sentence or clause so they fit a widget. */
export function fitForWidget(text: string, max = 220): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (stop > max * 0.5) return `${cut.slice(0, stop + 1).trim()} …`;
  return `${cut.slice(0, cut.lastIndexOf(' ')).trim()} …`;
}

export const FREE_WIDGET_PASSAGE = 'john_15_4_5';

export function widgetVerse(date: ISODate, translation: Translation | null | undefined, max = 220, daily = true): WidgetVerse {
  const t = isBundled(translation) ? translation : DEFAULT_TRANSLATION;
  const id = daily ? verseOfTheDay(date) : FREE_WIDGET_PASSAGE;
  const p = bundledPassage(id, t) ?? bundledPassage(id, DEFAULT_TRANSLATION)!;
  return { text: fitForWidget(p.text, max), reference: p.reference, translation: p.translation };
}

/** The next `days` days of verses, for scheduling ahead (iPhone widgets). */
export function widgetVerseTimeline(from: ISODate, translation: Translation | null | undefined, days = 14, daily = true) {
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(from, i);
    return { date, verse: widgetVerse(date, translation, 220, daily) };
  });
}
