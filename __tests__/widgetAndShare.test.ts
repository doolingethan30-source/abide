import { CARD_THEMES, verseFontSize } from '../src/domain/shareCard';
import { verseOfTheDay } from '../src/domain/scripture/match';
import { fitForWidget, widgetVerse, widgetVerseTimeline } from '../src/domain/widgetVerse';
import { BUNDLED } from '../src/data/scripture';

jest.mock('@/lib/supabase', () => ({ supabase: () => ({}), requireUserId: async () => 'u' }));

describe('home-screen widget', () => {
  it('shows the verse of the day in her bundled translation', () => {
    const v = widgetVerse('2026-10-23', 'ASV', 10_000);
    expect(v.translation).toBe('ASV');
    expect(v.text).toBe(BUNDLED.ASV.passages[verseOfTheDay('2026-10-23')].text);
  });

  it('falls back to the BSB for licensed or missing translations', () => {
    expect(widgetVerse('2026-10-23', 'NIV').translation).toBe('BSB');
    expect(widgetVerse('2026-10-23', null).translation).toBe('BSB');
  });

  it('never shows cycle information', () => {
    expect(Object.keys(widgetVerse('2026-10-23', 'BSB')).sort()).toEqual(['reference', 'text', 'translation']);
  });

  it('trims long passages at a sentence so they fit', () => {
    const long = 'First sentence is here. Second sentence goes on and on. '.repeat(10);
    const fit = fitForWidget(long, 120);
    expect(fit.length).toBeLessThanOrEqual(122);
    expect(fit.endsWith('…')).toBe(true);
    expect(fitForWidget('Short.', 120)).toBe('Short.');
  });

  it('schedules a different verse for each of the next two weeks', () => {
    const t = widgetVerseTimeline('2026-10-23', 'BSB', 14);
    expect(t).toHaveLength(14);
    expect(t[0].date).toBe('2026-10-23');
    expect(t[13].date).toBe('2026-11-05');
    for (let i = 1; i < t.length; i++) expect(t[i].verse.reference).not.toBe(t[i - 1].verse.reference);
  });
});

describe('shareable verse cards', () => {
  it('uses smaller type for longer passages', () => {
    expect(verseFontSize('x'.repeat(80))).toBeGreaterThan(verseFontSize('x'.repeat(300)));
    expect(verseFontSize('x'.repeat(900))).toBe(14);
  });

  it('has readable colour combinations', () => {
    const lum = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string) => {
      const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
      return (x + 0.05) / (y + 0.05);
    };
    for (const t of CARD_THEMES) {
      expect(contrast(t.text, t.background)).toBeGreaterThanOrEqual(7);
      expect(contrast(t.muted, t.background)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
