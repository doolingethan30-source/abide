import { parsePrefs } from '../src/theme/themeStore';
import { styleForWeek, TODAY_STYLES, todayStyleFor } from '../src/domain/todayStyle';
import { addDays } from '../src/domain/dates';

describe('the Today look', () => {
  it('changes each Monday and shows all four looks over four weeks', () => {
    // 2026-11-16 is a Monday.
    const week = ['2026-11-16', '2026-11-17', '2026-11-22'].map(styleForWeek);
    expect(new Set(week).size).toBe(1);
    expect(styleForWeek('2026-11-23')).not.toBe(styleForWeek('2026-11-22'));
    const four = [0, 7, 14, 21].map((n) => styleForWeek(addDays('2026-11-16', n)));
    expect(new Set(four)).toEqual(new Set(TODAY_STYLES.map((s) => s.id)));
  });

  it('keeps her chosen look only with Premium', () => {
    expect(todayStyleFor('petals', true, '2026-11-19')).toBe('petals');
    expect(todayStyleFor('petals', false, '2026-11-19')).toBe(styleForWeek('2026-11-19'));
    expect(todayStyleFor('weekly', true, '2026-11-19')).toBe(styleForWeek('2026-11-19'));
  });

  it('reads the saved choice safely', () => {
    expect(parsePrefs(JSON.stringify({ todayStyle: 'wave' })).todayStyle).toBe('wave');
    expect(parsePrefs(JSON.stringify({ todayStyle: 'nonsense' })).todayStyle).toBe('weekly');
  });
});
