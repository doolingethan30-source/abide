/**
 * Her theme, as shared with her partner so Abide on his phone looks like hers.
 * Only colours and the glass look travel; nothing personal.
 */
import { sanitizeGlass, GlassSettings } from './glass';
import { PRESETS, sanitizeRoles, ThemeDefinition } from './palette';
import { cleanName } from './themeStore';

export type SharedMode = 'light' | 'dark' | 'system';

export interface SharedTheme {
  theme: ThemeDefinition;
  glass: GlassSettings;
  /** her light/dark choice; "system" lets each phone follow its own setting */
  mode: SharedMode;
}

/** What her app sends: the theme showing on her phone (Abide's own when locked). */
export function toSharedTheme(theme: ThemeDefinition, glass: GlassSettings | null, mode: SharedMode = 'system'): SharedTheme {
  return {
    theme: { id: theme.id, name: theme.name, light: theme.light, dark: theme.dark },
    glass: glass ? sanitizeGlass(glass) : { ...sanitizeGlass(null), enabled: false },
    mode,
  };
}

/** Read defensively: anything malformed falls back to Abide's own colours. */
export function parseSharedTheme(raw: unknown): SharedTheme | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as { theme?: Partial<ThemeDefinition>; glass?: unknown; mode?: unknown };
  const t = r.theme;
  if (!t || typeof t !== 'object') return null;
  const base = PRESETS.find((p) => p.id === t.id);
  const theme: ThemeDefinition = base ?? {
    id: typeof t.id === 'string' ? t.id.slice(0, 60) : 'shared',
    name: cleanName(t.name),
    light: sanitizeRoles(t.light as never, PRESETS[0].light),
    dark: sanitizeRoles(t.dark as never, PRESETS[0].dark),
  };
  const mode: SharedMode = r.mode === 'light' || r.mode === 'dark' ? r.mode : 'system';
  return { theme, glass: sanitizeGlass(r.glass), mode };
}

/* ---------- on his phone: the theme to follow (set by the partner screens) ---------- */

let following: SharedTheme | null = null;
const listeners = new Set<() => void>();

export function followSharedTheme(next: SharedTheme | null) {
  if (JSON.stringify(next) === JSON.stringify(following)) return;
  following = next;
  listeners.forEach((l) => l());
}

export function subscribeSharedTheme(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function getSharedTheme() {
  return following;
}

/* ---------- on his phone: the partner side is showing (his own look applies) ---------- */

let partnerSide = false;
const sideListeners = new Set<() => void>();

export function setPartnerSide(on: boolean) {
  if (on === partnerSide) return;
  partnerSide = on;
  sideListeners.forEach((l) => l());
}

export function subscribePartnerSide(l: () => void) {
  sideListeners.add(l);
  return () => {
    sideListeners.delete(l);
  };
}

export const getPartnerSide = () => partnerSide;
