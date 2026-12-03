import { addDays } from '../src/domain/dates';
import { nudgeErrorMessage, nudgeLine, timeAgo, COMPLIMENTS, COMPLIMENT_MAX } from '../src/domain/nudges';
import type { SharedView } from '../src/domain/partnerAdvice';
import { partnerCycle } from '../src/domain/partnerCycle';
import { dateIdea, herLine, partnerHeadline } from '../src/domain/partnerHome';
import { normaliseShares, ALL_SHARES, NO_SHARES } from '../src/data/partner';
import { parseSharedTheme, toSharedTheme } from '../src/theme/sharedTheme';
import { PRESETS } from '../src/theme/palette';

jest.mock('../src/lib/supabase', () => ({ supabase: jest.fn(), requireUserId: jest.fn() }));

const today = '2026-11-09';
const base: SharedView = {
  name: 'Grace', cycleStart: '2026-10-29', cycleLength: 28, periodLength: 5, fertileShared: true,
  loggedOn: null, moods: null, symptoms: null, lifeStage: 'cycle', dueDate: null, babyBirthDate: null, updatedAt: null,
};
const days = (start: string, n: number) => Array.from({ length: n }, (_, i) => addDays(start, i));

describe('his view of her cycle', () => {
  it('matches her cycle day and builds her calendar from shared period days', () => {
    const pc = partnerCycle({ ...base, periodDays: [...days('2026-10-01', 5), ...days('2026-10-29', 5)], loggedDays: ['2026-11-04'] }, today)!;
    expect(pc.summary.current!.cycleDay).toBe(12);
    expect(pc.markers!.get('2026-10-30')!.period).toBe(true);
    expect([...pc.markers!.values()].some((m) => m.predictedPeriod)).toBe(true);
    expect([...pc.markers!.values()].some((m) => m.fertile)).toBe(true);
    expect(pc.loggedDays.has('2026-11-04')).toBe(true);
  });

  it('hides fertile days on the calendar unless she shares them, and has no calendar unless shared', () => {
    const pc = partnerCycle({ ...base, fertileShared: false, periodDays: days('2026-10-29', 5) }, today)!;
    expect([...pc.markers!.values()].some((m) => m.fertile || m.ovulation)).toBe(false);
    expect(partnerCycle(base, today)!.markers).toBeNull();
    expect(partnerCycle({ ...base, cycleStart: null }, today)).toBeNull();
  });
});

describe('his home screen words', () => {
  it('uses "may" for the fertile window and her-words for the period line', () => {
    const h = partnerHeadline({ phase: 'ovulation', daysUntilPeriod: 16, stage: 'cycle', daySeed: 0 });
    expect(h.kicker).toMatch(/may/);
    expect(partnerHeadline({ phase: 'luteal', daysUntilPeriod: 2, stage: 'cycle', daySeed: 0 }).kicker).toMatch(/period may be close/);
    expect(partnerHeadline({ phase: null, daysUntilPeriod: null, stage: 'pregnancy', daySeed: 3 }).kicker).toMatch(/baby/);
    expect(herLine('Your period may start today.')).toBe('Her period may start today.');
    expect(dateIdea('menstrual', 5).length).toBeGreaterThan(5);
  });
});

describe('sharing choices', () => {
  it('turns calendar, fertile and today guide off when the cycle is off', () => {
    const s = normaliseShares({ ...ALL_SHARES, phase: false });
    expect(s.calendar || s.fertile || s.today).toBe(false);
    expect(normaliseShares(ALL_SHARES)).toEqual(ALL_SHARES);
    expect(NO_SHARES.theme && NO_SHARES.nudges).toBe(true);
    expect(NO_SHARES.calendar || NO_SHARES.phase).toBe(false);
  });
});

describe('shared theme', () => {
  it('round-trips her theme and rejects junk', () => {
    const t = toSharedTheme(PRESETS[1] ?? PRESETS[0], null);
    expect(parseSharedTheme(JSON.parse(JSON.stringify(t)))!.theme.id).toBe((PRESETS[1] ?? PRESETS[0]).id);
    const custom = parseSharedTheme({ theme: { id: 'custom-x', name: 'Mine', light: { background: 'javascript:1' }, dark: {} }, glass: { enabled: true, blur: 500 } })!;
    expect(custom.theme.light.background).toBe(PRESETS[0].light.background);
    expect(custom.glass.blur).toBeLessThanOrEqual(100);
    expect(parseSharedTheme('nope')).toBeNull();
  });
});

describe('pokes and compliments', () => {
  it('reads naturally both ways', () => {
    expect(nudgeLine({ kind: 'poke', fromMe: false }, 'Daniel Smith')).toBe('Daniel poked you');
    expect(nudgeLine({ kind: 'hug', fromMe: true }, 'Grace')).toBe('You sent Grace a hug');
    expect(timeAgo(new Date(Date.now() - 5 * 60000).toISOString())).toBe('5 min ago');
    expect(nudgeErrorMessage({ message: "that's a lot of love for one day" })).toMatch(/tomorrow/);
    expect(COMPLIMENTS.every((c) => c.length <= COMPLIMENT_MAX)).toBe(true);
  });
});

describe('names in pokes', () => {
  it('never says "Your sent you"', () => {
    expect(nudgeLine({ kind: 'compliment', fromMe: false }, 'Your partner')).toBe('Your partner sent you a compliment');
    expect(nudgeLine({ kind: 'poke', fromMe: true }, '')).toBe('You poked your partner');
  });
});
