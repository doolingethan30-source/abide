/**
 * Colour maths for custom themes: parsing HEX, mixing, and WCAG 2.1
 * contrast, so any colours she picks stay readable.
 */
export type RGB = { r: number; g: number; b: number };

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** "#abc", "abc", "#AABBCC" → "#AABBCC". Null if it isn't a colour. */
export function normalizeHex(input: string): string | null {
  const m = HEX.exec(input.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return `#${h.toUpperCase()}`;
}

export function hexToRgb(hex: string): RGB {
  const h = normalizeHex(hex) ?? '#000000';
  const n = parseInt(h.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

const clamp = (n: number, lo = 0, hi = 255) => Math.min(hi, Math.max(lo, n));

export function rgbToHex({ r, g, b }: RGB): string {
  return `#${[r, g, b].map((v) => Math.round(clamp(v)).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/** Blend a towards b: amount 0 = a, 1 = b. */
export function mix(a: string, b: string, amount: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  const t = clamp(amount, 0, 1);
  return rgbToHex({ r: x.r + (y.r - x.r) * t, g: x.g + (y.g - x.g) * t, b: x.b + (y.b - x.b) * t });
}

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export const isDark = (hex: string) => luminance(hex) < 0.18;

/** Lowest contrast of fg against every background. */
export function minContrast(fg: string, backgrounds: readonly string[]): number {
  return Math.min(...backgrounds.map((b) => contrast(fg, b)));
}

/**
 * Nudge fg lighter or darker, keeping its hue, until it reaches `ratio`
 * against every background. Moves towards whichever of black or white
 * works better. Returns fg unchanged when it already passes.
 */
export function ensureContrast(fg: string, backgrounds: readonly string[], ratio: number): string {
  const start = normalizeHex(fg) ?? '#000000';
  if (minContrast(start, backgrounds) >= ratio) return start;
  const avgLum = backgrounds.reduce((s, b) => s + luminance(b), 0) / backgrounds.length;
  const towards = [avgLum > 0.4 ? '#000000' : '#FFFFFF', avgLum > 0.4 ? '#FFFFFF' : '#000000'];
  let best = start;
  let bestScore = minContrast(start, backgrounds);
  for (const target of towards) {
    for (let i = 1; i <= 20; i++) {
      const c = mix(start, target, i / 20);
      const score = minContrast(c, backgrounds);
      if (score >= ratio) return c;
      if (score > bestScore) {
        best = c;
        bestScore = score;
      }
    }
  }
  return best;
}

/**
 * Move a fill colour towards `towards` (usually the page background) until
 * text on it reads at `ratio`. Used for soft tinted cards and calendar days.
 */
export function softenForText(fill: string, text: string, towards: string, ratio: number): string {
  for (let i = 0; i <= 20; i++) {
    const c = mix(fill, towards, i / 20);
    if (contrast(c, text) >= ratio) return c;
  }
  return towards;
}

/** Black or white text, whichever reads better on bg (or a given pair). */
export function readableOn(bg: string, light = '#FFFFFF', dark = '#1C1A18'): string {
  return contrast(light, bg) >= contrast(dark, bg) ? light : dark;
}

// HSV, for the colour picker.
export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const { r, g, b } = hexToRgb(hex);
  const R = r / 255, G = g / 255, B = b / 255;
  const max = Math.max(R, G, B);
  const d = max - Math.min(R, G, B);
  let h = 0;
  if (d) {
    if (max === R) h = ((G - B) / d) % 6;
    else if (max === G) h = (B - R) / d + 2;
    else h = (R - G) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

export function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const hh = ((h % 360) + 360) % 360 / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  const [r, g, b] = hh < 1 ? [c, x, 0] : hh < 2 ? [x, c, 0] : hh < 3 ? [0, c, x] : hh < 4 ? [0, x, c] : hh < 5 ? [x, 0, c] : [c, 0, x];
  const m = v - c;
  return rgbToHex({ r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 });
}
