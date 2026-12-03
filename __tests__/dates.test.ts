import {
  addDays, addMonths, diffDays, isISODate, localISODate, monthGrid, weekday, daysInMonth,
} from '../src/domain/dates';

describe('dates', () => {
  it('validates calendar dates strictly', () => {
    expect(isISODate('2026-10-21')).toBe(true);
    expect(isISODate('2026-02-29')).toBe(false); // 2026 is not a leap year
    expect(isISODate('2028-02-29')).toBe(true);
    expect(isISODate('2026-13-01')).toBe(false);
    expect(isISODate('21/10/2026')).toBe(false);
  });

  it('adds days across month, year and leap boundaries', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('is unaffected by daylight-saving transitions', () => {
    // Europe and the US change clocks in late March / early November.
    expect(diffDays('2026-03-28', '2026-03-30')).toBe(2);
    expect(diffDays('2026-10-31', '2026-11-02')).toBe(2);
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09');
  });

  it('computes the local calendar date in a given time zone', () => {
    const instant = new Date('2026-10-21T22:30:00Z');
    expect(localISODate(instant, 'Africa/Johannesburg')).toBe('2026-10-22'); // 00:30 SAST
    expect(localISODate(instant, 'America/New_York')).toBe('2026-10-21');
    expect(localISODate(instant, 'Pacific/Auckland')).toBe('2026-10-22');
  });

  it('knows weekdays and month lengths', () => {
    expect(weekday('2026-10-21')).toBe(3); // Wednesday
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-01');
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-01');
  });

  it('builds a Monday-first month grid', () => {
    const grid = monthGrid('2026-10-01');
    // 1 October 2026 is a Thursday → three leading blanks
    expect(grid[0].slice(0, 4)).toEqual([null, null, null, '2026-10-01']);
    const days = grid.flat().filter(Boolean);
    expect(days).toHaveLength(31);
    expect(grid.every((w) => w.length === 7)).toBe(true);
  });
});
