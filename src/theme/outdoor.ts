/**
 * The outdoor look: Abide sits on her own photos, like stepping outside.
 *
 * The photo fills the screen. The top of each screen is a clear window onto
 * it; everything she reads rides on one large frosted-glass sheet that scrolls
 * up over the scene, with frosted cards on it. Words never sit straight on the
 * photo, so the photo can stay vivid. The sheet and cards are only as solid as
 * text needs: body text, muted text and sage links read at 4.5:1 (WCAG AA)
 * over every photo, measured against typical dark and light patches of each
 * band of each photo.
 */
import { contrast, mix } from './color';
import { GLASS_SURFACES, requestedOpacity, withAlpha } from './glass';
import type { Palette, Scheme } from './palette';

export type Band = 'top' | 'mid' | 'bottom';
/** A typical dark and a typical light patch of a band of the photo. */
export type Patches = [string, string];
export interface PhotoTone {
  /** the photo's overall colour, which gently tints the wash */
  tint: string;
  /** where the scene starts (0 = top of the photo, 1 = bottom): a skyline, canopy or horizon */
  focus: number;
  top: Patches;
  mid: Patches;
  bottom: Patches;
}

export const BANDS: Band[] = ['top', 'mid', 'bottom'];

/** Height of the clear window onto the photo at the top of each screen. */
export const outdoorWindow = (screenHeight: number) => Math.round(Math.min(270, screenHeight * 0.28));

/**
 * Where to place a photo (shown full width, 9:16) so its scene sits in the
 * window: the skyline about 60% of the way down the window, while the photo
 * still covers the top of the screen and reaches well under the sheet.
 */
export function photoOffset(width: number, screenHeight: number, focus: number): number {
  const h = (width * 16) / 9;
  const win = outdoorWindow(screenHeight);
  const want = win * 0.6 - focus * h;
  const lowest = Math.min(0, win + 120 - h); // keep the photo past the sheet's top edge
  return Math.round(Math.min(0, Math.max(lowest, want)));
}

/** A light veil over the photo, just for calm: clear at the top, softer lower down. */
const VEIL: Record<Scheme, Record<Band, number>> = {
  light: { top: 0, mid: 0.1, bottom: 0.26 },
  dark: { top: 0.12, mid: 0.24, bottom: 0.4 },
};

export interface Wash {
  color: string;
  band: Record<Band, number>;
  /** gradient stops (offset, opacity) */
  stops: [number, number][];
}

/** How this photo is softened on this palette. */
export function washFor(p: Palette, scheme: Scheme, tone: PhotoTone): Wash {
  const color = mix(p.background, tone.tint, scheme === 'light' ? 0.12 : 0.1);
  const band = VEIL[scheme];
  const stops: [number, number][] = [
    [0, band.top],
    [0.25, Math.max(band.top, band.mid)],
    [0.6, Math.max(band.mid, band.bottom)],
    [1, band.bottom],
  ];
  return { color, band, stops };
}

/** Every colour of the (veiled) photos, across all of them. */
export function behindSheet(p: Palette, scheme: Scheme, tones: readonly PhotoTone[]): string[] {
  return tones.flatMap((t) => {
    const w = washFor(p, scheme, t);
    return BANDS.flatMap((b) => t[b].map((patch) => mix(patch, w.color, w.band[b])));
  });
}

const reads = (p: Palette, bg: string) =>
  contrast(p.text, bg) >= 4.5 && contrast(p.textMuted, bg) >= 4.5 && contrast(p.sageInk, bg) >= 4.5;

/**
 * The opacity for a frosted surface: starting from the requested
 * see-through-ness, raised only until text on it reads at 4.5:1 over
 * everything behind. Android draws no blur, so it starts a little more solid.
 */
export function outdoorOpacity(p: Palette, behind: readonly string[], fill: string, start: number): number {
  let o = start;
  for (let i = 0; i < 60 && !behind.every((b) => reads(p, mix(b, fill, o))); i++) o = Math.min(1, o + 0.02);
  return Math.ceil(o * 1000) / 1000;
}

export interface Outdoor {
  /** the palette with cards, chips and the tab bar turned to frosted glass */
  colors: Palette;
  /** card opacity */
  opacity: number;
  /** the frosted sheet the page rides on */
  sheet: string;
  sheetOpacity: number;
}

export function outdoorPalette(p: Palette, scheme: Scheme, tones: readonly PhotoTone[], transparency: number, android = false): Outdoor {
  const photo = behindSheet(p, scheme, tones);
  const floor = android ? 0.72 : 0.5;
  const sheetOpacity = outdoorOpacity(p, photo, p.background, Math.max(requestedOpacity(transparency), floor));
  const onSheet = photo.map((c) => mix(c, p.background, sheetOpacity));
  const out: Palette = { ...p };
  let opacity = 0;
  for (const k of GLASS_SURFACES) {
    // The tab bar floats over the bare photo too; everything else sits on the sheet.
    const behind = k === 'nav' ? [...photo, ...onSheet] : onSheet;
    const o = outdoorOpacity(p, behind, p[k], Math.max(requestedOpacity(transparency), floor));
    out[k] = withAlpha(p[k], o);
    if (k === 'surfaceRaised') opacity = o;
  }
  out.line = withAlpha(p.line, 0.6);
  return { colors: out, opacity, sheet: withAlpha(p.background, sheetOpacity), sheetOpacity };
}
