import { DAILY_NOTIFICATIONS } from '../src/content/dailyNotifications';
import { dailyPoolOnDate, eligible, mentionsCycle, planDaily, type DailyHistory, type DailyPool } from '../src/domain/dailyNotifications';
import { ALL_PARTNER_LIBRARY, PARTNER_PHASE, withName } from '../src/domain/notificationLibrary';
import {
  buildPartnerSchedule, buildSchedule, DEFAULT_NOTIFICATION_SETTINGS, FREE_CATEGORIES, NotificationSettings, PRIVATE_WORDS,
} from '../src/domain/notifications';
import { addDays } from '../src/domain/dates';
import type { CycleSummary } from '../src/domain/cycle';
const source = require('../src/content/notifications/abide-notifications.json');

const EVERY = [0, 1, 2, 3, 4, 5, 6];
const on: NotificationSettings = { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: true, days: EVERY, discreet: false, nudges: false };
const opts = { seed: 4, discreet: false, playful: true };

/** A regular 28-day cycle starting 2 Nov 2026, with 5-day periods. */
const summary = {
  periods: [{ start: '2026-11-02', end: '2026-11-06' }],
  predictedPeriods: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => ({ start: addDays('2026-11-30', i * 28), end: addDays('2026-12-04', i * 28) })),
  typicalCycleLength: 28,
  typicalPeriodLength: 5,
  current: null,
} as unknown as CycleSummary;

describe('the 182 daily messages', () => {
  it('match the uploaded file exactly', () => {
    expect(DAILY_NOTIFICATIONS).toHaveLength(182);
    expect(DAILY_NOTIFICATIONS).toHaveLength(source.notifications.length);
    source.notifications.forEach((x: { id: string; title: string; body: string; bible_ref: string | null; phase: string }, i: number) => {
      const m = DAILY_NOTIFICATIONS[i];
      expect([m.id, m.title, m.body, m.ref ?? null, m.phase]).toEqual([x.id, x.title, x.body, x.bible_ref, x.phase]);
    });
    expect(new Set(DAILY_NOTIFICATIONS.map((m) => m.id)).size).toBe(182);
  });

  it('fit on a lock screen', () => {
    for (const m of DAILY_NOTIFICATIONS) {
      expect(m.title.length).toBeLessThanOrEqual(40);
      expect(`${m.body} ${m.ref ?? ''}`.length).toBeLessThanOrEqual(160);
    }
  });
});

describe('choosing by phase', () => {
  it('follows her predicted phases, including the days just before her period', () => {
    const at = (d: string) => dailyPoolOnDate(summary, d);
    expect(at('2026-11-02')).toBe('menstrual');
    expect(at('2026-11-06')).toBe('menstrual');
    expect(at('2026-11-08')).toBe('follicular');
    expect(at('2026-11-16')).toBe('ovulation');
    expect(at('2026-11-20')).toBe('luteal_early');
    expect(at('2026-11-26')).toBe('luteal_late');
    expect(at('2026-11-29')).toBe('luteal_late');
    expect(at('2026-11-30')).toBe('menstrual');
    expect(dailyPoolOnDate(null, '2026-11-30')).toBe('any');
  });

  it('sends messages written for the day’s phase', () => {
    const s = buildSchedule(on, summary, '2026-11-02', 0, 28, null, true, { seed: 1 });
    expect(s).toHaveLength(28);
    for (const r of s) {
      const m = DAILY_NOTIFICATIONS.find((x) => r.messageKey?.endsWith(`|${x.id}`))!;
      expect(m.phase).toBe(dailyPoolOnDate(summary, r.date));
      expect(r.title).toBe(m.title);
      expect(r.body).toBe(m.ref ? `${m.body} ${m.ref}` : m.body);
    }
  });

  it('the daily message is Premium; the period heads-up stays free', () => {
    expect(FREE_CATEGORIES).not.toContain('daily');
    expect(FREE_CATEGORIES).toContain('period');
    const free = buildSchedule(on, summary, '2026-11-01', 0, 14, null, false, { seed: 1 });
    expect(free.filter((r) => r.category === 'daily')).toHaveLength(0);
    const paid = buildSchedule(on, summary, '2026-11-01', 0, 14, null, true, { seed: 1 });
    expect(paid.filter((r) => r.category === 'daily').length).toBeGreaterThan(0);
  });
});

describe('rotation without repeats', () => {
  const runDays = (pool: DailyPool, n: number, history: DailyHistory = {}) =>
    planDaily(Array.from({ length: n }, (_, i) => ({ date: addDays('2027-01-01', i), pool })), history, DAILY_NOTIFICATIONS, opts);

  it('uses every message in a phase before any repeats', () => {
    const size = eligible(DAILY_NOTIFICATIONS, 'ovulation', opts).length;
    expect(size).toBe(26);
    const ids = runDays('ovulation', size).map((d) => d.message.id);
    expect(new Set(ids).size).toBe(size);
    const twice = runDays('ovulation', size * 2).map((d) => d.message.id);
    expect(new Set(twice.slice(size)).size).toBe(size);
  });

  it('carries on from what was already sent', () => {
    const first = runDays('menstrual', 10);
    const history: DailyHistory = Object.fromEntries(first.map((d) => [d.date, d.key]));
    const next = planDaily([{ date: '2027-02-01', pool: 'menstrual' }, { date: '2027-02-02', pool: 'menstrual' }], history, DAILY_NOTIFICATIONS, opts);
    const sent = new Set(first.map((d) => d.message.id));
    for (const d of next) expect(sent.has(d.message.id)).toBe(false);
  });

  it('never repeats across a year of real cycles, phase by phase', () => {
    let history: DailyHistory = {};
    const counts: Record<string, string[]> = {};
    for (let week = 0; week < 52; week++) {
      const from = addDays('2026-11-02', week * 7);
      const plan = buildSchedule(on, summary, from, 0, 7, null, true, { seed: 9, history });
      for (const r of plan) {
        history = { ...history, [r.date]: r.messageKey! };
        const [pool, id] = r.messageKey!.split('|');
        (counts[pool] ??= []).push(id);
      }
    }
    for (const [pool, ids] of Object.entries(counts)) {
      const size = eligible(DAILY_NOTIFICATIONS, pool as DailyPool, { ...opts, seed: 9 }).length;
      // Within each full round of a pool, every message appears once.
      for (let i = 0; i + size <= ids.length; i += size) expect(new Set(ids.slice(i, i + size)).size).toBe(size);
    }
  });

  it('differs between two women', () => {
    const a = planDaily([{ date: '2027-01-01', pool: 'follicular' }], {}, DAILY_NOTIFICATIONS, { ...opts, seed: 1 });
    const b = planDaily([{ date: '2027-01-01', pool: 'follicular' }], {}, DAILY_NOTIFICATIONS, { ...opts, seed: 777 });
    const c = planDaily([{ date: '2027-01-01', pool: 'follicular' }], {}, DAILY_NOTIFICATIONS, { ...opts, seed: 778 });
    expect(new Set([a[0].message.id, b[0].message.id, c[0].message.id]).size).toBeGreaterThan(1);
  });
});

describe('choices and privacy', () => {
  it('leaves out jokes when she turns them off', () => {
    const s = buildSchedule({ ...on, playful: false }, summary, '2026-11-01', 0, 60, null, true, { seed: 2 });
    for (const r of s.filter((x) => x.category === 'daily')) {
      const id = r.messageKey!.split('|')[1];
      expect(DAILY_NOTIFICATIONS.find((m) => m.id === id)!.kind).toBe('encouragement');
    }
  });

  it('keeps discreet lock screens free of anything about her cycle or body', () => {
    expect(DAILY_NOTIFICATIONS.filter(mentionsCycle).length).toBeGreaterThan(0);
    const s = buildSchedule({ ...on, discreet: true }, summary, '2026-11-01', 0, 120, null, true, { seed: 3 });
    for (const r of s) expect(PRIVATE_WORDS.test(`${r.title} ${r.body}`)).toBe(false);
  });

  it('uses general messages while she isn’t tracking a cycle', () => {
    const s = buildSchedule({ ...on, categories: { daily: true, period: true, season: false } }, null, '2026-11-01', 0, 14, { stage: 'menopause', dueDate: null, birthDate: null }, true, { seed: 3 });
    expect(s.length).toBe(14);
    for (const r of s) {
      expect(r.messageKey?.startsWith('any|')).toBe(true);
      expect(PRIVATE_WORDS.test(`${r.title} ${r.body}`)).toBe(false);
    }
  });
});

describe('partner notifications (unchanged)', () => {
  const settings: NotificationSettings = { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: true, days: EVERY };

  it('are safe for any lock screen and never leave a {name} gap', () => {
    for (const m of ALL_PARTNER_LIBRARY) {
      expect(PRIVATE_WORDS.test(`${m.title} ${m.body}`)).toBe(false);
      const out = withName(m, undefined);
      expect(`${out.title} ${out.body}`).not.toMatch(/[{}]/);
    }
  });

  it('fills in her name, or leaves no gap without one', () => {
    const m = { title: 'Breathe, {name}', body: '{name}, He is near.' };
    expect(withName(m, 'Chanel')).toEqual({ title: 'Breathe, Chanel', body: 'Chanel, He is near.' });
    const none = withName(m, null);
    expect(`${none.title} ${none.body}`).not.toMatch(/\{name\}|,\s*$|^,|\s,/);
  });

  it('speak to her likely week only when she shares her cycle, discreetly', () => {
    const phaseBodies = new Set(Object.values(PARTNER_PHASE).flat().map((m) => withName(m, 'Ruth').body));
    const shared = buildPartnerSchedule(settings, '2026-11-02', 0, 14, { seed: 2, name: 'Ruth', cycleStart: '2026-10-28', cycleLength: 28, periodLength: 5 });
    expect(shared.some((r) => phaseBodies.has(r.body))).toBe(true);
    for (const r of shared) expect(PRIVATE_WORDS.test(`${r.title} ${r.body}`)).toBe(false);
    const notShared = buildPartnerSchedule(settings, '2026-11-02', 0, 14, { seed: 2, name: 'Ruth' });
    expect(notShared.some((r) => phaseBodies.has(r.body))).toBe(false);
  });
});

describe('his reminders follow her Premium', () => {
  const settings: NotificationSettings = { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: true, days: EVERY };
  it('pause while her Premium is not active, and run while it is', () => {
    expect(buildPartnerSchedule(settings, '2026-11-02', 0, 14, { seed: 1, ownerPremium: false })).toEqual([]);
    expect(buildPartnerSchedule(settings, '2026-11-02', 0, 14, { seed: 1, ownerPremium: true })).toHaveLength(14);
    expect(buildPartnerSchedule(settings, '2026-11-02', 0, 14, { seed: 1 })).toHaveLength(14);
  });
});
