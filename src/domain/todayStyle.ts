import { toDayNumber, type ISODate } from './dates';

/** The four looks for the top of Today. */
export type TodayStyle = 'sunrise' | 'petals' | 'compact' | 'wave';
/** Her choice: one look to keep (Premium), or a new one each week. */
export type TodayStylePref = TodayStyle | 'weekly';

export const TODAY_STYLES: { id: TodayStyle; name: string; detail: string }[] = [
  { id: 'sunrise', name: 'Sunrise arc', detail: 'Your cycle rises like a rainbow, today glowing' },
  { id: 'petals', name: 'Petal ring', detail: 'A flower: each day a petal, today’s petal open' },
  { id: 'compact', name: 'Side by side', detail: 'A small ring beside your day and phase' },
  { id: 'wave', name: 'Gentle wave', detail: 'One flowing line that rises and falls with you' },
];

export const isTodayStylePref = (v: unknown): v is TodayStylePref =>
  v === 'weekly' || TODAY_STYLES.some((s) => s.id === v);

/** A new look each week (Monday to Sunday), in turn. */
export function styleForWeek(date: ISODate): TodayStyle {
  // Day 0 of the day count is a Thursday, so +3 makes weeks start on Monday.
  const week = Math.floor((toDayNumber(date) + 3) / 7);
  return TODAY_STYLES[((week % 4) + 4) % 4].id;
}

/** The look to show today. Keeping one look is a Premium choice, like themes. */
export function todayStyleFor(pref: TodayStylePref | undefined, allowed: boolean, date: ISODate): TodayStyle {
  if (allowed && pref && pref !== 'weekly') return pref;
  return styleForWeek(date);
}
