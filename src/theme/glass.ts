/**
 * The glass look (Premium): cards become frosted and see-through over a soft
 * glow of the theme's colours. Three settings, each 0–100:
 *  - intensity: how strong the coloured glow behind the glass is
 *  - transparency: how see-through the cards are
 *  - blur: how frosted the glass is
 * Text must stay readable, so transparency is limited automatically: cards
 * are never so clear that text drops below 4.5:1 contrast over the glow.
 */
import { contrast, mix } from './color';
import type { Palette } from './palette';

export interface GlassSettings {
  enabled: boolean;
  intensity: number;
  transparency: number;
  blur: number;
}

export const DEFAULT_GLASS: GlassSettings = { enabled: false, intensity: 55, transparency: 45, blur: 60 };

const clamp100 = (n: unknown, fallback: number) =>
  typeof n === 'number' && Number.isFinite(n) ? Math.round(Math.min(100, Math.max(0, n))) : fallback;

export function sanitizeGlass(input: unknown): GlassSettings {
  const o = (input ?? {}) as Partial<GlassSettings>;
  return {
    enabled: o.enabled === true,
    intensity: clamp100(o.intensity, DEFAULT_GLASS.intensity),
    transparency: clamp100(o.transparency, DEFAULT_GLASS.transparency),
    blur: clamp100(o.blur, DEFAULT_GLASS.blur),
  };
}

/** The glow colours behind the glass, and how strongly each shows. */
export function glowColors(p: Palette): string[] {
  return [p.sageDeep, p.lavenderDeep, p.period];
}
export function glowAlpha(intensity: number): number {
  // Even the lowest setting gives the glass something visible to diffuse.
  return 0.22 + (intensity / 100) * 0.55;
}

/**
 * Blur strength for the native blur (1–100). The slider still runs 0–100;
 * the scale starts higher so even low settings look properly frosted.
 */
export function blurIntensity(blur: number, strong = false): number {
  return Math.round(Math.min(100, 35 + blur * 0.65 + (strong ? 10 : 0)));
}

/** Opacity of a card's fill for a transparency setting (0 = solid, 100 = clearest allowed). */
export function requestedOpacity(transparency: number): number {
  return 1 - (transparency / 100) * 0.8;
}

/**
 * The card opacity to actually use: the requested one, raised just enough
 * that body and muted text read at 4.5:1 over the strongest part of the glow.
 */
export function safeOpacity(p: Palette, g: GlassSettings, fill: string = p.surface): number {
  const a = glowAlpha(g.intensity);
  // Everything that can sit behind a card: the cream, the sage wash, and each glow over either.
  const wash = mix(p.background, p.sageDeep, a * 0.9);
  const behind = [p.background, wash, ...glowColors(p).flatMap((c) => [mix(p.background, c, a), mix(wash, c, a)])];
  let o = requestedOpacity(g.transparency);
  for (let i = 0; i < 40; i++) {
    const ok = behind.every((b) => {
      const seen = mix(b, fill, o);
      return contrast(p.text, seen) >= 4.5 && contrast(p.textMuted, seen) >= 4.5 && contrast(p.sageInk, seen) >= 4.5;
    });
    if (ok) break;
    o = Math.min(1, o + 0.025);
  }
  return o;
}

export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.round(alpha * 1000) / 1000})`;
}

/** The surfaces that turn to glass. Text, icons, buttons and calendar fills stay solid. */
export const GLASS_SURFACES = ['surface', 'surfaceRaised', 'sage', 'blush', 'lavender', 'nav'] as const;

/**
 * The whole palette in its glass form: card, panel, field, chip and tab-bar
 * colours become translucent (each only as clear as text on it allows), so
 * every screen turns to glass at once without changing any component.
 */
export function glassPalette(p: Palette, g: GlassSettings): Palette {
  const out: Palette = { ...p };
  for (const k of GLASS_SURFACES) out[k] = withAlpha(p[k], safeOpacity(p, g, p[k]));
  // Lines become a soft highlight rather than a hard rule.
  out.line = withAlpha(p.line, 0.7);
  return out;
}
