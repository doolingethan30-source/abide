import { contrast, mix } from '../src/theme/color';
import { paletteFor, PRESETS } from '../src/theme/palette';
import { skyWash } from '../src/theme/sky';

describe('photo theme skies', () => {
  const photoThemes = PRESETS.filter((t) => t.sky);
  it('has the six photo themes', () => {
    expect(photoThemes.map((t) => t.id)).toEqual(['sunrise', 'tablemountain', 'mist', 'protea', 'pinksky', 'oceansunset']);
  });
  for (const t of photoThemes) {
    for (const scheme of ['light', 'dark'] as const) {
      it(`keeps text readable on the ${t.name} sky (${scheme}) and still shows it`, () => {
        const p = paletteFor(t, scheme);
        const w = skyWash(p, scheme, t.sky!);
        expect(w.alpha).toBeGreaterThan(0.2);
        for (const c of [w.top, w.glow]) {
          const seen = mix(p.background, c, w.alpha);
          expect(contrast(p.text, seen)).toBeGreaterThanOrEqual(4.5);
          expect(contrast(p.textMuted, seen)).toBeGreaterThanOrEqual(4.5);
        }
      });
    }
  }
});
