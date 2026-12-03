/** Colours for the home-screen widget, taken from her theme. */
import { normalizeHex } from '@/theme/color';
import type { Palette } from '@/theme/palette';

export interface WidgetColors {
  bg: string;
  label: string;
  text: string;
  muted: string;
}

export interface WidgetTheme {
  light: WidgetColors;
  dark: WidgetColors;
}

export const DEFAULT_WIDGET_THEME: WidgetTheme = {
  light: { bg: '#F7F3EF', label: '#5F7559', text: '#3D3833', muted: '#6F665F' },
  dark: { bg: '#1C1A18', label: '#9DB596', text: '#EFE8E1', muted: '#B9AFA6' },
};

export function widgetColorsFrom(p: Palette): WidgetColors {
  return { bg: p.background, label: p.sageInk, text: p.text, muted: p.textMuted };
}

function cleanColors(input: unknown, fallback: WidgetColors): WidgetColors {
  const o = (input ?? {}) as Record<string, unknown>;
  const pick = (k: keyof WidgetColors) => (typeof o[k] === 'string' && normalizeHex(o[k] as string)) || fallback[k];
  return { bg: pick('bg'), label: pick('label'), text: pick('text'), muted: pick('muted') };
}

export function parseWidgetTheme(raw: string | null): WidgetTheme {
  if (!raw) return DEFAULT_WIDGET_THEME;
  try {
    const o = JSON.parse(raw) as Partial<WidgetTheme>;
    return { light: cleanColors(o.light, DEFAULT_WIDGET_THEME.light), dark: cleanColors(o.dark, DEFAULT_WIDGET_THEME.dark) };
  } catch {
    return DEFAULT_WIDGET_THEME;
  }
}
