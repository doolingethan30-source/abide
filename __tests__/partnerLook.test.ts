import { addDays } from '@/domain/dates';
import { buildPalette, PRESETS } from '@/theme/palette';
import { contrast as contrastRatio } from '@/theme/color';
import { isPartnerLookPref, PARTNER_LOOKS, partnerLookFor, partnerLookForWeek, partnerTheme } from '@/theme/partnerLook';

describe('his look', () => {
  it('cycles through all three looks, one per week', () => {
    const seen = new Set<string>();
    for (let w = 0; w < 3; w++) seen.add(partnerLookForWeek(addDays('2026-11-16', w * 7)));
    expect(seen.size).toBe(3);
    // The same all week (Monday to Sunday).
    expect(partnerLookForWeek('2026-11-16')).toBe(partnerLookForWeek('2026-11-22'));
  });

  it('keeps the one he chose', () => {
    expect(partnerLookFor('dark', '2026-11-19')).toBe('dark');
    expect(partnerLookFor('weekly', '2026-11-19')).toBe(partnerLookForWeek('2026-11-19'));
    expect(isPartnerLookPref('bold')).toBe(true);
    expect(isPartnerLookPref('pink')).toBe(false);
  });

  it('after dark is always dark; the others follow light or dark', () => {
    expect(partnerTheme(PRESETS[0], 'dark', 'light').scheme).toBe('dark');
    expect(partnerTheme(PRESETS[0], 'field', 'light').scheme).toBe('light');
    expect(partnerTheme(PRESETS[0], 'bold', 'dark').scheme).toBe('dark');
  });

  it('reads clearly in every look, for every built-in theme', () => {
    for (const her of PRESETS) {
      for (const l of PARTNER_LOOKS) {
        for (const scheme of ['light', 'dark'] as const) {
          const t = partnerTheme(her, l.id, scheme);
          const p = buildPalette(scheme === 'dark' || t.scheme === 'dark' ? t.theme.dark : t.theme.light).palette;
          expect(contrastRatio(p.text, p.background)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(p.onPrimary, p.primary)).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });
});
