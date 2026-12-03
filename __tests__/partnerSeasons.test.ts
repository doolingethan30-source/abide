import { PARTNER_SEASONS, pregnancyWeek, seasonKey } from '../src/content/partnerSeasons';
import { pushNote, testPushMessage } from '../src/domain/nudges';
import { parseSharedTheme, toSharedTheme } from '../src/theme/sharedTheme';
import { PRESETS } from '../src/theme/palette';

describe('her season, explained for him', () => {
  it('picks the right season from her stage and cycle', () => {
    expect(seasonKey({ stage: 'cycle', phase: 'menstrual', daysUntilPeriod: 24, pregnancyWeek: null })).toBe('menstrual');
    expect(seasonKey({ stage: 'cycle', phase: 'luteal', daysUntilPeriod: 3, pregnancyWeek: null })).toBe('premenstrual');
    expect(seasonKey({ stage: 'cycle', phase: 'luteal', daysUntilPeriod: 9, pregnancyWeek: null })).toBe('luteal');
    expect(seasonKey({ stage: 'pregnancy', phase: null, daysUntilPeriod: null, pregnancyWeek: 30 })).toBe('pregnancy3');
    expect(seasonKey({ stage: 'postpartum', phase: null, daysUntilPeriod: null, pregnancyWeek: null })).toBe('postpartum');
    expect(seasonKey({ stage: 'cycle', phase: null, daysUntilPeriod: null, pregnancyWeek: null })).toBeNull();
  });

  it('works out the pregnancy week from the due date', () => {
    expect(pregnancyWeek('2027-02-15', '2026-11-09')).toBe(26);
    expect(pregnancyWeek(null, '2026-11-09')).toBeNull();
  });

  it('every season is complete, gentle and never certain', () => {
    for (const s of Object.values(PARTNER_SEASONS)) {
      expect(s.feelsBody.length && s.feelsHeart.length && s.helps.length && s.avoid.length).toBeTruthy();
      expect(s.pray.length).toBeGreaterThan(10);
      expect(`${s.body} ${s.tagline}`).not.toMatch(/\bwill (feel|be)\b/i);
    }
  });
});

describe('notification messages', () => {
  it('tells the sender what happened to the notification', () => {
    expect(pushNote({ sent: true, reason: null }, 'Grace')).toBe('');
    expect(pushNote({ sent: false, reason: 'notifications off' }, 'Grace')).toMatch(/Grace will see it/);
    expect(pushNote({ sent: false, reason: 'quiet hours' }, 'Grace')).toMatch(/quiet hours/);
    expect(pushNote({ sent: false, reason: 'function unavailable' }, 'Grace')).toMatch(/server/);
  });
  it('explains test results, including the missing Apple push key', () => {
    expect(testPushMessage({ sent: true, delivered: true }).ok).toBe(true);
    expect(testPushMessage({ sent: false, reason: 'InvalidCredentials' }).text).toMatch(/Apple’s push key/);
    expect(testPushMessage({ sent: false, reason: 'no device' }).text).toMatch(/isn’t registered/);
    expect(testPushMessage(null).ok).toBe(false);
  });
});

describe('her light or dark choice travels with her theme', () => {
  it('keeps light/dark and defaults to system', () => {
    expect(parseSharedTheme(toSharedTheme(PRESETS[0], null, 'dark'))!.mode).toBe('dark');
    expect(parseSharedTheme({ theme: { id: PRESETS[0].id }, mode: 'purple' })!.mode).toBe('system');
  });
});
