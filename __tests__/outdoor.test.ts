import fs from 'fs';
import path from 'path';
import { PHOTO_TONES } from '../src/content/photoTones';
import { contrast, mix } from '../src/theme/color';
import { behindSheet, outdoorPalette } from '../src/theme/outdoor';
import { paletteFor, PRESETS } from '../src/theme/palette';

const photos = fs.readdirSync(path.join(__dirname, '../assets/photos')).filter((f) => /^p\d+\.jpg$/.test(f));

describe('outdoor look', () => {
  it('has the colours of every background photo', () => {
    expect(PHOTO_TONES.length).toBe(photos.length);
    const src = fs.readFileSync(path.join(__dirname, '../src/content/photos.ts'), 'utf8');
    expect((src.match(/assets\/photos\/p\d+\.jpg/g) ?? []).length).toBe(photos.length);
  });

  for (const theme of PRESETS) {
    for (const scheme of ['light', 'dark'] as const) {
      const p = paletteFor(theme, scheme);
      const alpha = (c: string) => Number(/,\s*([\d.]+)\)$/.exec(c)?.[1]);
      const reads = (bg: string) => {
        expect(contrast(p.text, bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(p.textMuted, bg)).toBeGreaterThanOrEqual(4.5);
      };
      it(`keeps page text readable on the frosted sheet over every photo (${theme.id}, ${scheme})`, () => {
        const out = outdoorPalette(p, scheme, PHOTO_TONES, 45);
        expect(out.sheetOpacity).toBeLessThanOrEqual(1);
        for (const b of behindSheet(p, scheme, PHOTO_TONES)) reads(mix(b, p.background, out.sheetOpacity));
      });
      it(`keeps card and tab bar text readable (${theme.id}, ${scheme})`, () => {
        const out = outdoorPalette(p, scheme, PHOTO_TONES, 45);
        const photo = behindSheet(p, scheme, PHOTO_TONES);
        const onSheet = photo.map((c) => mix(c, p.background, out.sheetOpacity));
        for (const b of onSheet) reads(mix(b, p.surfaceRaised, alpha(out.colors.surfaceRaised)));
        for (const b of [...photo, ...onSheet]) reads(mix(b, p.nav, alpha(out.colors.nav)));
      });
    }
  }
});
