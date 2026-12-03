import { CYCLE_DAYS } from '../src/content/cycleDays';
import { LEVEL_FILL, topicOf, TOPICS, trendOf, windowDays } from '../src/domain/insightTopics';

describe('insight topics', () => {
  it('gives each kind of line its own picture', () => {
    expect(topicOf('Cravings for sweet or starchy food')).toBe('cravings');
    expect(topicOf('Lighter sleep or waking at night')).toBe('sleep');
    expect(topicOf('Cramps')).toBe('pain');
    expect(topicOf('Clear, stretchy discharge')).toBe('fertility');
    expect(topicOf('Low mood or tearfulness')).toBe('mood');
    expect(topicOf('Bloating')).toBe('digestion');
    expect(topicOf('Breakouts')).toBe('skin');
    expect(topicOf('Tender or heavy breasts')).toBe('breasts');
    expect(topicOf('Heavier flow and small clots')).toBe('flow');
    expect(topicOf('Steady energy')).toBe('energy');
  });

  it('falls back to the explanation, then to a general picture', () => {
    expect(topicOf('Something unusual', 'It can disturb your sleep.')).toBe('sleep');
    expect(topicOf('Nothing in particular')).toBe('body');
  });

  it('every symptom in the library resolves to a known topic', () => {
    const days = CYCLE_DAYS;
    expect(days.length).toBeGreaterThan(20);
    for (const d of days) for (const s of d.symptoms) expect(TOPICS[topicOf(s.text, s.why)]).toBeDefined();
  });

  it('hormone gauges rise with the level and point the right way', () => {
    expect(LEVEL_FILL.low).toBeLessThan(LEVEL_FILL.rising);
    expect(LEVEL_FILL.rising).toBeLessThan(LEVEL_FILL.high);
    expect(LEVEL_FILL.high).toBeLessThan(LEVEL_FILL.peak);
    expect(trendOf('rising')).toBe('up');
    expect(trendOf('falling')).toBe('down');
    expect(trendOf('low')).toBe('steady');
  });

  it('counts the days of a window inclusively', () => {
    expect(windowDays('2026-11-10', '2026-11-16')).toBe(7);
    expect(windowDays('2026-11-16', '2026-11-10')).toBe(0);
  });
});
