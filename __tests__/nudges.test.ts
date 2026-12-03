import { GENTLE_MOVE, NUDGES } from '../src/content/nudges';
import { mentionsCycle } from '../src/domain/dailyNotifications';
import { buildSchedule, DEFAULT_NOTIFICATION_SETTINGS, nudgeKindOn } from '../src/domain/notifications';

const on = { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: true, days: [0, 1, 2, 3, 4, 5, 6] };

describe('helpful nudges', () => {
  it('follow a weekly rhythm and leave the other days for daily messages', () => {
    // 2026-11-16 is a Monday.
    expect(nudgeKindOn('2026-11-16')).toBe('checkin');
    expect(nudgeKindOn('2026-11-17')).toBe('word');
    expect(nudgeKindOn('2026-11-19')).toBeNull();
    expect(nudgeKindOn('2026-11-21')).toBe('worship');
    expect(['move', 'eat']).toContain(nudgeKindOn('2026-11-18'));
    expect(['prayer', 'quiz']).toContain(nudgeKindOn('2026-11-20'));
    expect(nudgeKindOn('2026-11-22')).toBe('recap');
  });

  it('are still one a day, and each opens a screen', () => {
    const s = buildSchedule(on, null, '2026-11-16', 0, 14, null, true, { seed: 2, name: 'Chanel' });
    expect(s).toHaveLength(14);
    expect(new Set(s.map((r) => r.date)).size).toBe(14);
    const nudges = s.filter((r) => r.category === 'nudge');
    expect(nudges).toHaveLength(12);
    for (const r of nudges) expect(r.url).toMatch(/^\//);
    expect(s.filter((r) => r.category === 'daily')).toHaveLength(2);
    const checkin = s.find((r) => r.date === '2026-11-16')!;
    expect(NUDGES.checkin.map((n) => n.title.replace('{name}', 'Chanel'))).toContain(checkin.title);
    expect(checkin.url).toBe('/log/2026-11-16');
    expect(checkin.actions).toBe('checkin');
  });

  it('can be turned off, giving every day back to the daily message', () => {
    const s = buildSchedule({ ...on, nudges: false }, null, '2026-11-16', 0, 14, null, true, { seed: 2 });
    expect(s.every((r) => r.category === 'daily')).toBe(true);
  });

  it('never mention her cycle on a lock screen, and fit on one', () => {
    for (const n of [...Object.values(NUDGES).flat(), ...GENTLE_MOVE]) {
      expect(mentionsCycle(n)).toBe(false);
      expect(n.title.length).toBeLessThanOrEqual(40);
      expect(n.body.length).toBeLessThanOrEqual(160);
    }
  });
});

describe('time with God', () => {
  it('has Bible, prayer and worship reminders for her and for him', () => {
    expect(NUDGES.word.length).toBeGreaterThanOrEqual(8);
    expect(NUDGES.worship.length).toBeGreaterThanOrEqual(8);
    expect(NUDGES.prayer.length).toBeGreaterThanOrEqual(8);
  });
});

describe('free accounts', () => {
  it('get the check-in, Bible, prayer, quiz, worship and recap nudges but not the daily message or Wednesday workout and food', () => {
    const s = buildSchedule(on, null, '2026-11-16', 0, 14, null, false, { seed: 2 });
    expect(s.some((r) => r.category === 'daily')).toBe(false);
    expect(s.some((r) => r.url === '/move' || r.url === '/eat')).toBe(false);
    expect(s.some((r) => r.url === '/verses')).toBe(true);
    expect(s.some((r) => r.url === '/songs')).toBe(true);
  });
});
