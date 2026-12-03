/**
 * The sky gradient of a photo theme: the top of the screen takes the colour
 * of the photo's sky and fades down into the page. It is only as strong as
 * the words on it allow: body and muted text keep 4.5:1 (WCAG AA) everywhere.
 */
import { contrast, mix } from './color';
import type { Palette, Scheme } from './palette';

export interface SkyWash {
  top: string;
  glow: string;
  /** opacity of the top colour and of the glow below it */
  alpha: number;
}

export function skyWash(p: Palette, scheme: Scheme, sky: [string, string]): SkyWash {
  // In the dark the sky deepens into the page, like dusk.
  const top = scheme === 'dark' ? mix(p.background, sky[0], 0.4) : sky[0];
  const glow = scheme === 'dark' ? mix(p.background, sky[1], 0.3) : sky[1];
  let alpha = scheme === 'dark' ? 0.9 : 0.75;
  const reads = (a: number) =>
    [top, glow].every((c) => {
      const seen = mix(p.background, c, a);
      return contrast(p.text, seen) >= 4.5 && contrast(p.textMuted, seen) >= 4.5;
    });
  while (alpha > 0 && !reads(alpha)) alpha = Math.round((alpha - 0.05) * 100) / 100;
  return { top, glow, alpha: Math.max(0, alpha) };
}
