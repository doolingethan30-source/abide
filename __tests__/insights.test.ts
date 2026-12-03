import { addDays } from '../src/domain/dates';
import { detectPeriods } from '../src/domain/cycle';
import { DayLog } from '../src/domain/logOptions';
import { answeredSince, buildInsights, faithfulnessTimeline, INSIGHTS_NOTE, withCycleDays } from '../src/domain/insights';

function cycleLogs(start: string): DayLog[] {
  const logs: DayLog[] = [];
  for (let i = 0; i < 28; i++) {
    const date = addDays(start, i);
    logs.push({
      date,
      flow: i < 5 ? 'medium' : 'none',
      symptoms: i < 3 ? ['cramps'] : [],
      moods: i >= 8 && i <= 12 ? ['energetic'] : i >= 24 ? ['irritable'] : [],
      soul: { closeness: i >= 5 && i <= 13 ? 5 : i >= 23 ? 2 : 3 },
      soulChips: [],
    });
  }
  return logs;
}

describe('insights', () => {
  const logs = [...cycleLogs('2026-07-01'), ...cycleLogs('2026-07-29'), ...cycleLogs('2026-08-26')];
  const periods = detectPeriods(logs);

  it('needs at least two completed cycles', () => {
    expect(buildInsights(cycleLogs('2026-07-01'), detectPeriods(cycleLogs('2026-07-01')), 28)).toEqual([]);
  });

  it('assigns cycle days from period starts', () => {
    const withDays = withCycleDays(logs, periods);
    expect(withDays.find((l) => l.date === '2026-07-29')?.cycleDay).toBe(1);
    expect(withDays.find((l) => l.date === '2026-08-04')?.cycleDay).toBe(7);
  });

  it('finds pain, soul, mood and energy patterns as personal observations', () => {
    const insights = buildInsights(logs, periods, 28);
    const byId = Object.fromEntries(insights.map((i) => [i.id, i]));
    expect(byId.pain.body).toContain('days 1–3');
    expect(byId.soul.body).toContain('Hormones can colour how faith feels, but they don’t change His nearness.');
    expect(byId.energy.body).toContain('days 9–13');
    expect(byId.mood).toBeTruthy();
    expect(INSIGHTS_NOTE).toContain('not medical conclusions');
  });
});

describe('God’s faithfulness', () => {
  const prayers = [
    { id: '1', title: 'Job', createdOn: '2025-11-01', answeredOn: '2026-02-10' },
    { id: '2', title: 'Healing', createdOn: '2026-01-05', answeredOn: '2026-03-01' },
    { id: '3', title: 'Peace', createdOn: '2026-03-01', answeredOn: null },
    { id: '4', title: 'Old', createdOn: '2025-01-01', answeredOn: '2025-12-24' },
  ];
  it('counts prayers answered since a date', () => {
    expect(answeredSince(prayers, '2026-01-01')).toBe(2);
  });
  it('groups answered prayers by month, newest first', () => {
    expect(faithfulnessTimeline(prayers).map((g) => g.month)).toEqual(['2026-03', '2026-02', '2025-12']);
  });
});
