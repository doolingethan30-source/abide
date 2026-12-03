/**
 * When content changes. Nothing here is random: the same date always gives
 * the same content, so refreshing never changes what she sees.
 *
 *  - Daily: her cycle day (src/domain/cycleDayContent.ts) — changes each day.
 *  - Every 4 days: one relationship insight for her season.
 *  - Weekly (Mondays): one longer article, and one marriage article for
 *    engaged and married women.
 *
 * Each schedule also says when the current item began and when the next one
 * arrives, so screens can show "New today" or "Next on Friday".
 */
import { RELATIONSHIP_INSIGHTS, RelationshipInsight } from '@/content/relationshipInsights';
import { LEARN_ARTICLES, MARRIAGE_ARTICLES, WeeklyArticle } from '@/content/weeklyArticles';
import { addDays, diffDays, ISODate, toDayNumber } from './dates';
import type { RelationshipStage } from './relationship';

export const INSIGHT_EVERY_DAYS = 4;

export interface Scheduled<T> {
  item: T;
  /** the date this item first appeared */
  since: ISODate;
  /** the date the next item arrives */
  next: ISODate;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** The start of the window of `size` days that contains `date` (windows line up for everyone). */
export function windowStart(date: ISODate, size: number, offset = 0): ISODate {
  const n = toDayNumber(date);
  return addDays(date, -mod(n - offset, size));
}

/** Monday of the week containing `date`. */
export function weekStart(date: ISODate): ISODate {
  const dow = new Date(`${date}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(date, -mod(dow - 1, 7));
}

function windowIndex(start: ISODate, size: number): number {
  return Math.floor(toDayNumber(start) / size);
}

/** The relationship insights written for her season (or for everyone, if she hasn't chosen one). */
export function insightsFor(stage: RelationshipStage | null): RelationshipInsight[] {
  return RELATIONSHIP_INSIGHTS.filter((i) => (stage ? i.stages.includes(stage) : i.stages.length === 4));
}

/** This window's relationship insight for her season. */
export function insightOfTheWindow(date: ISODate, stage: RelationshipStage | null): Scheduled<RelationshipInsight> {
  const pool = insightsFor(stage);
  const since = windowStart(date, INSIGHT_EVERY_DAYS);
  const item = pool[mod(windowIndex(since, INSIGHT_EVERY_DAYS), pool.length)];
  return { item, since, next: addDays(since, INSIGHT_EVERY_DAYS) };
}

/** This week's article to learn from (everyone). */
export function learnArticleOfTheWeek(date: ISODate): Scheduled<WeeklyArticle> {
  const since = weekStart(date);
  const item = LEARN_ARTICLES[mod(windowIndex(since, 7), LEARN_ARTICLES.length)];
  return { item, since, next: addDays(since, 7) };
}

/** This week's marriage article, for engaged and married women. */
export function marriageArticleOfTheWeek(date: ISODate, stage: RelationshipStage | null): Scheduled<WeeklyArticle> | null {
  if (stage !== 'engaged' && stage !== 'married') return null;
  const pool = MARRIAGE_ARTICLES.filter((a) => !a.stages || a.stages.includes(stage));
  const since = weekStart(date);
  const item = pool[mod(windowIndex(since, 7), pool.length)];
  return { item, since, next: addDays(since, 7) };
}

export function getArticle(id: string): WeeklyArticle | undefined {
  return [...LEARN_ARTICLES, ...MARRIAGE_ARTICLES].find((a) => a.id === id);
}

const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function dayName(date: ISODate, today: ISODate): string {
  const d = diffDays(today, date);
  if (d === 0) return 'today';
  if (d === 1) return 'tomorrow';
  if (d === -1) return 'yesterday';
  return WEEKDAY[new Date(`${date}T12:00:00Z`).getUTCDay()];
}

/** "New today", or "Updated Monday · next Friday". */
export function freshness(s: { since: ISODate; next: ISODate }, today: ISODate): { isNew: boolean; label: string } {
  if (s.since === today) return { isNew: true, label: `New today · next ${dayName(s.next, today)}` };
  return { isNew: false, label: `Updated ${dayName(s.since, today)} · next ${dayName(s.next, today)}` };
}
