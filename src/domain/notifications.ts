/**
 * Reminder notifications: a pure scheduler that turns her preferences and
 * cycle into a list of reminders. Her daily message comes from Abide's
 * library of 182 (src/content/dailyNotifications.ts), picked by phase.
 *
 * Principles
 *  - She chooses: notifications are off until she turns them on, and she
 *    picks the kinds, the time of day and the days of the week.
 *  - At most one Abide reminder a day (no spam).
 *  - Lock screens are public: "discreet" mode (on by default) never mentions
 *    periods, ovulation, symptoms or anything private.
 *  - Humour is kind and clean, never about her body in a way that could sting.
 */
import { addDays, compareISO, diffDays, ISODate, toDayNumber, weekday } from './dates';
import { CycleSummary, estimateOvulation, Phase, phaseForCycleDay } from './cycle';
import type { LifeStageInfo } from './lifeStage';
import { pregnancyProgress, weekGuide } from './pregnancy';
import { DAILY_NOTIFICATIONS } from '../content/dailyNotifications';
import { CYCLE_WORDS, dailyPoolOnDate, DailyHistory, DailyPool, notificationText, planDaily } from './dailyNotifications';
import { PARTNER_DATE, PARTNER_GOD, PARTNER_LIBRARY, PARTNER_NOTE, PARTNER_PHASE, PARTNER_PRAY, withName, type Message } from './notificationLibrary';
import { pickDaily } from './personal';
import { GENTLE_MOVE, NUDGES, type NudgeKind } from '../content/nudges';

export type NotificationCategory = 'daily' | 'period' | 'season';

export interface NotificationSettings {
  enabled: boolean;
  hour: number; // 0–23, her local time
  minute: number; // 0–59
  /** 0 = Sunday … 6 = Saturday */
  days: number[];
  categories: Record<NotificationCategory, boolean>;
  discreet: boolean;
  /** "Try Premium" on the 1st and 15th of the month, only while she isn't subscribed */
  premiumTips: boolean;
  /** include the jokes and playful lines in her daily message */
  playful: boolean;
  /** with Premium: a reminder before the free trial ends and before each renewal, with the exact price */
  billingNotices: boolean;
  /**
   * Helpful nudges that open a feature (check-in, workout, food, prayer, quiz,
   * weekly recap). They take some days from the daily message; still one a day.
   */
  nudges?: boolean;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: false,
  hour: 19,
  minute: 30,
  days: [0, 1, 2, 3, 4, 5, 6],
  categories: { daily: true, period: true, season: true },
  discreet: true,
  premiumTips: true,
  playful: true,
  billingNotices: true,
  nudges: true,
};

/** Apple only allows promotional notifications after an explicit opt-in, so iPhones start with this off. */
export function defaultPremiumTips(platform: string): boolean {
  return platform !== 'ios';
}

const PREMIUM_TIPS: Message[] = [
  { title: 'Make Abide yours', body: 'Custom themes, reading plans and devotionals are waiting in Abide Premium. Have a look?' },
  { title: 'A little extra', body: 'Abide Premium adds daily devotionals, prayers for what you log and journaling prompts.' },
  { title: 'A prayer for today', body: 'Abide Premium offers a prayer written for how you’re feeling, every day you log.' },
  { title: 'Six more reading plans', body: 'Worry to peace, strength in hard days and more. Try them in Abide Premium.' },
  { title: 'Your colours, your Abide', body: 'Pick any colours for the whole app and your widget with Abide Premium.' },
  { title: 'Insights that help', body: 'See patterns in your mood and soul over time with Abide Premium.' },
];

/**
 * Twice a month (the 1st and 15th), a gentle invitation to try Premium,
 * only if she has said yes and doesn't have Premium (including a trial).
 */
export function buildPremiumTips(settings: NotificationSettings, today: ISODate, nowMinutes: number, horizon: number, premium: boolean): ScheduledReminder[] {
  if (premium || !settings.premiumTips) return [];
  const out: ScheduledReminder[] = [];
  const startOffset = settings.hour * 60 + settings.minute <= nowMinutes ? 1 : 0;
  for (let i = startOffset; i < horizon + startOffset; i++) {
    const date = addDays(today, i);
    const day = Number(date.slice(8, 10));
    if (day !== 1 && day !== 15) continue;
    const [y, m] = date.split('-').map(Number);
    const message = pick(PREMIUM_TIPS, (y * 12 + m) * 2 + (day === 15 ? 1 : 0));
    out.push({ id: `abide-premium-${date}`, date, hour: settings.hour, minute: settings.minute, category: 'premium', ...message });
  }
  return out;
}

export const CATEGORY_INFO: Record<NotificationCategory, { label: string; detail: string }> = {
  daily: { label: 'Daily message', detail: 'An encouraging word or a smile each day, chosen for where you are in your cycle. No repeats until you’ve seen them all.' },
  period: { label: 'Period heads-up', detail: 'A reminder two days before your period is expected, and on the day.' },
  season: { label: 'Life-stage check-ins', detail: 'A daily check-up after your baby is born, weekly pregnancy updates and encouragement through menopause.' },
};

export type { Message };

const PERIOD_SOON: Message = { title: 'Heads up', body: 'Your period may arrive in about two days. Snacks, heat pad, grace: you’re ready.' };
const PERIOD_TODAY: Message = { title: 'Today might be the day', body: 'Your period may start today. Be gentle with yourself.' };
const DISCREET_REMINDER: Message = { title: 'Abide', body: 'You have a gentle reminder waiting in Abide.' };

const POSTPARTUM_CHECK: Message[] = [
  { title: 'How are you today, mama?', body: 'Not the baby. You. Take 30 seconds to check in.' },
  { title: 'Quick check-up', body: 'How did you sleep? How’s your heart? Abide is listening.' },
  { title: 'You’re doing better than you think', body: 'Tell Abide how today is going. Hard days count too.' },
  { title: 'Daily check-in', body: 'Have you eaten, had water, and had a moment to breathe? Let’s check in.' },
  { title: 'Hello, new mum', body: 'He gently leads those who have young. Isaiah 40:11. How are you today?' },
];
const DISCREET_DAILY: Message[] = [
  { title: 'How are you today?', body: 'Abide is here when you have a moment to check in.' },
  { title: 'Checking on you', body: 'Take 30 seconds for yourself in Abide today.' },
];
const MENOPAUSE_SEASON_MSGS: Message[] = [
  { title: 'Still fruitful', body: 'They will still bear fruit in old age. Psalm 92:14. (You’re not old. Just fruitful.)' },
  { title: 'Hot flush, cool grace', body: 'Keep a fan close and God closer. Isaiah 46:4' },
  { title: 'Renewed day by day', body: 'Outwardly changing, inwardly renewed. 2 Corinthians 4:16' },
  { title: 'Steady heart', body: 'Feelings running high? Try a one-minute breath prayer in Abide.' },
];
const DISCREET_SEASON: Message[] = [
  { title: 'A word for this season', body: 'Something encouraging is waiting for you in Abide.' },
  { title: 'Steady heart', body: 'Take a one-minute breath prayer in Abide today.' },
];
const DISCREET_WEEKLY: Message = { title: 'New this week', body: 'Your weekly update is ready in Abide.' };

function pregnancyWeekly(week: number): Message {
  const g = weekGuide(week);
  const titles: Record<number, string> = { 20: 'Halfway there!', 37: 'Early term!', 40: 'Due date week!' };
  return {
    title: titles[week] ?? `Week ${week} is here`,
    body: `Your baby is about the size of ${g.size}. Open Abide for this week’s update.`,
  };
}

export interface ScheduledReminder {
  id: string; // stable identifier, e.g. "abide-2026-10-22"
  date: ISODate;
  hour: number;
  minute: number;
  category: NotificationCategory | 'premium' | 'nudge';
  title: string;
  body: string;
  /** daily messages: "pool|id", kept on the phone so the rotation carries on */
  messageKey?: string;
  /** daily messages: the Bible reference it draws on */
  ref?: string;
  /** the screen it opens when tapped */
  url?: string;
  /** buttons on the notification ("Log now" / "Later") */
  actions?: 'checkin';
}

/**
 * The weekly rhythm of nudges. Monday: a check-in. Wednesday: a workout or
 * food ideas (taking turns week to week). Friday: prayer or a quiz (taking
 * turns). Sunday: the week, wrapped. Tuesday is time in the Word and Saturday is
 * worship music. Thursday keeps the daily message.
 */
export function nudgeKindOn(date: ISODate): NudgeKind | null {
  const week = Math.floor(toDayNumber(date) / 7);
  switch (weekday(date)) {
    case 1: return 'checkin';
    case 2: return 'word';
    case 3: return week % 2 === 0 ? 'move' : 'eat';
    case 5: return week % 2 === 0 ? 'prayer' : 'quiz';
    case 6: return 'worship';
    case 0: return 'recap';
    default: return null;
  }
}

const NUDGE_URL: Record<Exclude<NudgeKind, 'checkin' | 'quiz'>, string> = { word: '/verses', move: '/move', eat: '/eat', prayer: '/prayer', worship: '/songs', recap: '/insights' };

/** A nudge for a day, with the screen it opens. Quizzes open the guide for her phase. */
export function nudgeFor(kind: NudgeKind, date: ISODate, seed: number, pool: DailyPool, name?: string | null): { message: Message; url: string } {
  const slow = pool === 'menstrual' || pool === 'luteal_late';
  const list = kind === 'move' && slow ? GENTLE_MOVE : NUDGES[kind];
  const n = Math.floor(toDayNumber(date) / 7) + seed;
  const message = withName(pick(list, n), name);
  const phase = pool === 'luteal_early' || pool === 'luteal_late' ? 'luteal' : pool;
  const url =
    kind === 'checkin' ? `/log/${date}` : kind === 'quiz' ? (phase === 'any' ? '/phases' : `/phases/${phase}`) : NUDGE_URL[kind];
  return { message, url };
}

/** Estimated phase on a future date from the cycle summary (null if unknown). */
export function phaseOnDate(summary: CycleSummary, date: ISODate): Phase | null {
  const starts = [
    ...summary.periods.map((p) => p.start),
    ...summary.predictedPeriods.map((p) => p.start),
  ].sort(compareISO);
  const start = [...starts].reverse().find((s) => compareISO(s, date) <= 0);
  if (!start) return null;
  const cycleDay = diffDays(start, date) + 1;
  if (cycleDay > summary.typicalCycleLength + 7) return null;
  const ovulationDay = diffDays(start, estimateOvulation(start, summary.typicalCycleLength, summary.typicalPeriodLength)) + 1;
  return phaseForCycleDay(cycleDay, summary.typicalPeriodLength, ovulationDay);
}

function pick<T>(list: T[], n: number): T {
  return list[((n % list.length) + list.length) % list.length];
}

/** What the daily message needs to know about her. */
export interface PersonalContext {
  /** her per-person number, so two women don't get the same order */
  seed?: number;
  name?: string | null;
  /** what was sent on earlier days (date → "pool|id"), so messages don't repeat */
  history?: DailyHistory;
}

/**
 * Build the next `horizon` days of reminders (one per chosen day at most).
 * `nowMinutes` is minutes past midnight today, so a time already passed today
 * starts tomorrow.
 */
export function buildSchedule(
  settings: NotificationSettings,
  summary: CycleSummary | null,
  today: ISODate,
  nowMinutes: number,
  horizon = 21,
  stage: LifeStageInfo | null = null,
  premium = true,
  personal: PersonalContext = {},
): ScheduledReminder[] {
  if (!settings.enabled || settings.days.length === 0) return [];
  const life = stage?.stage ?? 'cycle';
  // Life-stage messages are part of Premium's life-stage personalisation.
  const seasonAllowed = premium;
  // The period heads-up only makes sense while tracking a cycle.
  const cycleOnly: NotificationCategory[] = life === 'cycle' ? [] : ['period'];
  const enabled = (Object.keys(DEFAULT_NOTIFICATION_SETTINGS.categories) as NotificationCategory[]).filter(
    (c) => settings.categories[c] && !cycleOnly.includes(c) && (c !== 'season' || (life !== 'cycle' && seasonAllowed)) && (premium || FREE_CATEGORIES.includes(c)),
  );
  if (enabled.length === 0) return [];

  const nextPeriod = life === 'cycle' && summary?.current && summary.current.daysLate === 0 ? summary.current.nextPeriodStart : null;
  const seasonOn = enabled.includes('season');
  const dailyOn = enabled.includes('daily');
  const out: ScheduledReminder[] = [];
  const startOffset = settings.hour * 60 + settings.minute <= nowMinutes ? 1 : 0;
  const dailyDays: { date: ISODate; pool: DailyPool }[] = [];

  for (let i = startOffset; i < horizon + startOffset; i++) {
    const date = addDays(today, i);
    if (!settings.days.includes(weekday(date))) continue;
    const n = toDayNumber(date);

    let category: NotificationCategory | null = null;
    let message: Message | null = null;

    if (settings.categories.period && nextPeriod && enabled.includes('period')) {
      const until = diffDays(date, nextPeriod);
      if (until === 2) message = settings.discreet ? DISCREET_REMINDER : PERIOD_SOON;
      if (until === 0) message = settings.discreet ? DISCREET_REMINDER : PERIOD_TODAY;
      if (message) category = 'period';
    }

    // Life-stage messages take priority on the days they apply.
    if (!message && seasonOn) {
      if (life === 'postpartum') {
        message = pick(settings.discreet ? DISCREET_DAILY : POSTPARTUM_CHECK, n);
      } else if (life === 'pregnancy' && stage?.dueDate) {
        const p = pregnancyProgress(stage.dueDate, date);
        if (p.day === 0 && p.week >= 4 && p.week <= 42) message = settings.discreet ? DISCREET_WEEKLY : pregnancyWeekly(p.week);
      } else if (life === 'menopause' && (!dailyOn || n % 3 === 0)) {
        message = pick(settings.discreet ? DISCREET_SEASON : MENOPAUSE_SEASON_MSGS, Math.floor(n / 3));
      }
      if (message) category = 'season';
    }

    let kind = settings.nudges !== false ? nudgeKindOn(date) : null;
    // The Wednesday workout and food nudges are Premium.
    if (!premium && (kind === 'move' || kind === 'eat')) kind = null;
    if (message && category) {
      out.push({ id: `abide-${date}`, date, hour: settings.hour, minute: settings.minute, category, ...withName(message, personal.name) });
    } else if (kind) {
      // A helpful nudge that opens one of Abide's features.
      const pool = life === 'cycle' ? dailyPoolOnDate(summary, date) : 'any';
      const nudge = nudgeFor(kind, date, personal.seed ?? 0, pool, personal.name);
      out.push({
        id: `abide-${date}`, date, hour: settings.hour, minute: settings.minute, category: 'nudge',
        ...nudge.message, url: nudge.url, ...(kind === 'checkin' ? { actions: 'checkin' as const } : {}),
      });
    } else if (dailyOn) {
      // Her phase from Abide's predictions; "any" while she isn't tracking a cycle.
      dailyDays.push({ date, pool: life === 'cycle' ? dailyPoolOnDate(summary, date) : 'any' });
    }
  }

  const daily = planDaily(dailyDays, personal.history ?? {}, DAILY_NOTIFICATIONS, {
    seed: personal.seed ?? 0,
    discreet: settings.discreet,
    playful: settings.playful !== false,
  });
  for (const d of daily) {
    out.push({
      id: `abide-${d.date}`, date: d.date, hour: settings.hour, minute: settings.minute, category: 'daily',
      ...notificationText(d.message), messageKey: d.key, ref: d.message.ref,
    });
  }
  return out.sort((x, y) => compareISO(x.date, y.date));
}

/** The period heads-up is free; the daily message and life-stage check-ins are Premium. */
export const FREE_CATEGORIES: NotificationCategory[] = ['period'];

/** Everything a notification can say, for tests and content review. */
export const ALL_MESSAGES: Message[] = [
  ...PREMIUM_TIPS,
  PERIOD_SOON,
  PERIOD_TODAY,
  DISCREET_REMINDER,
  ...POSTPARTUM_CHECK,
  ...DISCREET_DAILY,
  ...MENOPAUSE_SEASON_MSGS,
  ...DISCREET_SEASON,
  DISCREET_WEEKLY,
  ...[4, 20, 37, 40, 42].map(pregnancyWeekly),
];

/* ------------------------------ partner reminders ------------------------------ */

/** What his device knows from what she shares (only the cycle fields matter here). */
export interface PartnerContext {
  seed?: number;
  /** her first name */
  name?: string | null;
  cycleStart?: ISODate | null;
  cycleLength?: number | null;
  periodLength?: number | null;
  /** his side is covered by her Premium; his reminders pause while it isn't active */
  ownerPremium?: boolean;
}

/** Her phase on a date, only if she shares her cycle. */
function sharedPhase(c: PartnerContext, date: ISODate): Phase | null {
  if (!c.cycleStart || !c.cycleLength || !c.periodLength) return null;
  const since = diffDays(c.cycleStart, date);
  if (since < 0) return null;
  const cycleDay = (since % c.cycleLength) + 1;
  const ovulationDay = diffDays(c.cycleStart, estimateOvulation(c.cycleStart, c.cycleLength, c.periodLength)) + 1;
  return phaseForCycleDay(cycleDay, c.periodLength, ovulationDay);
}

/**
 * Reminders for her partner's phone: ways to love her well, Scripture and
 * the odd smile. When she shares her cycle, every other day speaks to her
 * likely week, in words that reveal nothing on a lock screen.
 */
export function buildPartnerSchedule(settings: NotificationSettings, today: ISODate, nowMinutes: number, horizon = 21, ctx: PartnerContext = {}): ScheduledReminder[] {
  if (!settings.enabled || settings.days.length === 0 || ctx.ownerPremium === false) return [];
  const seed = ctx.seed ?? 0;
  const out: ScheduledReminder[] = [];
  const startOffset = settings.hour * 60 + settings.minute <= nowMinutes ? 1 : 0;
  for (let i = startOffset; i < horizon + startOffset; i++) {
    const date = addDays(today, i);
    if (!settings.days.includes(weekday(date))) continue;
    const phase = sharedPhase(ctx, date);
    const usePhase = phase && (toDayNumber(date) + seed) % 2 === 0;
    // A weekly rhythm: time with God (Tue, Sun), praying for her (Thu), a date (Fri),
    // a quick word to her (Sat). Monday and Wednesday speak to her likely week.
    const day = weekday(date);
    const themed: { pool: Message[]; key: string; url: string | null } | null =
      day === 2 || day === 0 ? { pool: PARTNER_GOD, key: 'partner:god', url: '/(partner)/pray' }
      : day === 4 ? { pool: PARTNER_PRAY, key: 'partner:pray', url: '/(partner)/pray' }
      : day === 5 ? { pool: PARTNER_DATE, key: 'partner:date', url: '/(partner)/date' }
      : day === 6 && !usePhase ? { pool: PARTNER_NOTE, key: 'partner:note', url: null }
      : null;
    const msg = themed
      ? pickDaily(themed.pool, date, seed, themed.key)
      : usePhase ? pickDaily(PARTNER_PHASE[phase], date, seed, `partner:${phase}`) : pickDaily(PARTNER_LIBRARY, date, seed, 'partner');
    out.push({ id: `abide-${date}`, date, hour: settings.hour, minute: settings.minute, category: 'daily', ...withName(msg, ctx.name), ...(themed?.url ? { url: themed.url } : {}) });
  }
  return out;
}
export const ALL_PARTNER_MESSAGES = [...PARTNER_LIBRARY, ...PARTNER_GOD, ...PARTNER_PRAY, ...PARTNER_DATE, ...PARTNER_NOTE, ...Object.values(PARTNER_PHASE).flat()];

/** Wording that must never appear in discreet mode. */
export const PRIVATE_WORDS = CYCLE_WORDS;

export function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
