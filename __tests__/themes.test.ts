import { contrast, ensureContrast, hexToHsv, hsvToHex, normalizeHex } from '../src/theme/color';
import { ABIDE_LIGHT, buildPalette, paletteFor, PRESETS, ROLE_ORDER, sanitizeRoles, ThemeRoles } from '../src/theme/palette';

function checkReadable(p: ReturnType<typeof paletteFor>, label: string) {
  const page = [p.background, p.surface, p.surfaceRaised];
  for (const bg of page) {
    expect([label, 'text', contrast(p.text, bg) >= 4.5]).toEqual([label, 'text', true]);
    expect([label, 'muted', contrast(p.textMuted, bg) >= 4.5]).toEqual([label, 'muted', true]);
    expect([label, 'ink', contrast(p.sageInk, bg) >= 4.5]).toEqual([label, 'ink', true]);
    expect([label, 'danger', contrast(p.danger, bg) >= 4.5]).toEqual([label, 'danger', true]);
    expect([label, 'control', contrast(p.control, bg) >= 3]).toEqual([label, 'control', true]);
  }
  for (const tint of [p.sage, p.blush, p.lavender]) expect([label, 'tint', contrast(p.text, tint) >= 4.5]).toEqual([label, 'tint', true]);
  for (const day of [p.period, p.fertile, p.ovulation]) expect([label, 'day', contrast(p.text, day) >= 4.5]).toEqual([label, 'day', true]);
  expect([label, 'button', contrast(p.onPrimary, p.primary) >= 4.5]).toEqual([label, 'button', true]);
  expect([label, 'nav', contrast(p.navActive, p.nav) >= 4.5]).toEqual([label, 'nav', true]);
}

describe('colour maths', () => {
  it('reads HEX in any common form', () => {
    expect(normalizeHex('#abc')).toBe('#AABBCC');
    expect(normalizeHex('5f7559')).toBe('#5F7559');
    expect(normalizeHex(' #5F7559 ')).toBe('#5F7559');
    expect(normalizeHex('#12')).toBeNull();
    expect(normalizeHex('red')).toBeNull();
    expect(normalizeHex('#GGGGGG')).toBeNull();
  });

  it('measures contrast like WCAG', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(contrast('#777777', '#FFFFFF')).toBeCloseTo(4.48, 1);
  });

  it('fixes unreadable pairs', () => {
    const fixed = ensureContrast('#EEEEEE', ['#FFFFFF'], 4.5);
    expect(contrast(fixed, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
  });

  it('round-trips HSV for the picker', () => {
    for (const hex of ['#5F7559', '#E7C9C2', '#000000', '#FFFFFF', '#1C3F8A']) {
      const { h, s, v } = hexToHsv(hex);
      expect(hsvToHex(h, s, v)).toBe(hex);
    }
  });
});

describe('themes', () => {
  it('keeps Abide’s own light look exactly', () => {
    expect(paletteFor(PRESETS[0], 'light')).toBe(ABIDE_LIGHT);
  });

  it('keeps every ready-made palette readable in light and dark', () => {
    for (const t of PRESETS) {
      checkReadable(paletteFor(t, 'light'), `${t.id} light`);
      checkReadable(paletteFor(t, 'dark'), `${t.id} dark`);
    }
  });

  it('keeps even clashing choices readable', () => {
    const awful: ThemeRoles = {
      background: '#FFFF00', card: '#FFFF00', text: '#FFFF66', button: '#FFFF00', navigation: '#00FF00', controls: '#FFFFAA',
      accent: '#FFFF00', softAccent: '#FFEE00', period: '#FF0000', fertile: '#00FF00', progress: '#FFFF33',
    };
    const r = buildPalette(awful);
    checkReadable(r.palette, 'awful');
    expect(r.adjusted).toEqual(expect.arrayContaining(['text', 'button', 'controls']));
    const night: ThemeRoles = { ...awful, background: '#000000', card: '#050505', text: '#111111', navigation: '#000000', button: '#000000', controls: '#0A0A0A', accent: '#101010' };
    checkReadable(buildPalette(night).palette, 'night');
  });

  it('survives random colours', () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const hex = () => `#${Math.floor(rnd() * 0xffffff).toString(16).padStart(6, '0')}`;
    for (let i = 0; i < 300; i++) {
      const roles = Object.fromEntries(ROLE_ORDER.map((k) => [k, hex()])) as unknown as ThemeRoles;
      checkReadable(buildPalette(roles).palette, `random ${i} ${JSON.stringify(roles)}`);
    }
  });

  it('ignores broken stored colours', () => {
    const r = sanitizeRoles({ background: 'nope', text: '#123', card: 42 }, PRESETS[0].light);
    expect(r.background).toBe(PRESETS[0].light.background);
    expect(r.text).toBe('#112233');
    expect(r.card).toBe(PRESETS[0].light.card);
  });
});

describe('saved themes and widget colours', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { parsePrefs, cleanName, DEFAULT_PREFS } = require('../src/theme/themeStore');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { parseWidgetTheme, DEFAULT_WIDGET_THEME, widgetColorsFrom } = require('../src/domain/widgetColors');

  it('restores saved themes and drops anything malformed', () => {
    const good = { id: 'custom-abc', name: 'Mine', light: { ...PRESETS[1].light }, dark: { ...PRESETS[1].dark } };
    const p = parsePrefs(JSON.stringify({ v: 1, mode: 'dark', activeId: 'custom-abc', saved: [good, { id: '../evil', name: 'x' }, null] }));
    expect(p.mode).toBe('dark');
    expect(p.saved).toHaveLength(1);
    expect(p.activeId).toBe('custom-abc');
    expect(parsePrefs('{not json')).toEqual(DEFAULT_PREFS);
    expect(parsePrefs(JSON.stringify({ activeId: 'custom-gone' })).activeId).toBe('abide');
  });

  it('keeps theme names short and clean', () => {
    expect(cleanName('  ')).toBe('My theme');
    expect(cleanName('a'.repeat(50))).toHaveLength(30);
  });

  it('gives the widget readable theme colours', () => {
    const w = widgetColorsFrom(paletteFor(PRESETS[2], 'dark'));
    expect(contrast(w.text, w.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(w.label, w.bg)).toBeGreaterThanOrEqual(4.5);
    expect(parseWidgetTheme('nonsense')).toEqual(DEFAULT_WIDGET_THEME);
    expect(parseWidgetTheme(JSON.stringify({ light: { bg: 'javascript:1' } })).light.bg).toBe(DEFAULT_WIDGET_THEME.light.bg);
  });
});

describe('glass look', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const g = require('../src/theme/glass');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { mix } = require('../src/theme/color');

  it('keeps text readable however clear she makes it', () => {
    for (const t of PRESETS) for (const scheme of ['light', 'dark'] as const) {
      const p = paletteFor(t, scheme);
      for (const intensity of [0, 50, 100]) for (const transparency of [0, 50, 100]) {
        const settings = { enabled: true, intensity, transparency, blur: 50 };
        for (const fill of [p.surface, p.sage, p.lavender, p.blush]) {
          const o = g.safeOpacity(p, settings, fill);
          const a = g.glowAlpha(intensity);
          const wash = mix(p.background, p.sageDeep, a * 0.9);
          for (const glow of [p.background, wash, ...g.glowColors(p).flatMap((c: string) => [mix(p.background, c, a), mix(wash, c, a)])]) {
            expect(contrast(p.text, mix(glow, fill, o))).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });

  it('turns every surface translucent, and nothing else', () => {
    const p = paletteFor(PRESETS[0], 'light');
    const gp = g.glassPalette(p, { enabled: true, intensity: 60, transparency: 80, blur: 50 });
    for (const k of g.GLASS_SURFACES) expect(gp[k]).toMatch(/^rgba\(/);
    expect(gp.text).toBe(p.text);
    expect(gp.primary).toBe(p.primary);
    expect(gp.period).toBe(p.period);
  });

  it('cleans stored settings', () => {
    expect(g.sanitizeGlass({ enabled: 'yes', intensity: 400, transparency: -3, blur: 'x' })).toEqual({ enabled: false, intensity: 100, transparency: 0, blur: 60 });
    expect(g.withAlpha('#FFFFFF', 0.5)).toBe('rgba(255, 255, 255, 0.5)');
  });
});
