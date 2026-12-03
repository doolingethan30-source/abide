import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { PHOTO_TONES } from '@/content/photoTones';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { DEFAULT_GLASS, glassPalette, GlassSettings, safeOpacity } from './glass';
import { Outdoor, outdoorPalette } from './outdoor';
import { DEFAULT_THEME_ID, Palette, paletteFor, PRESETS, Scheme, ThemeDefinition } from './palette';
import { getPartnerSide, getSharedTheme, subscribePartnerSide, subscribeSharedTheme } from './sharedTheme';
import { PARTNER_FONTS, partnerLookFor, partnerTheme, type PartnerLook } from './partnerLook';
import { DEFAULT_PREFS, loadPrefs, savePrefs, ThemePrefs } from './themeStore';

interface ThemeState {
  /** colours to draw with (translucent surfaces when glass is on) */
  colors: Palette;
  /** the same colours, always solid HEX, for colour maths */
  solid: Palette;
  scheme: Scheme;
  /** what she chose, kept even while Premium is paused */
  prefs: ThemePrefs;
  /** the theme actually showing (Abide's own when custom themes are locked) */
  active: ThemeDefinition;
  customAllowed: boolean;
  /** the glass look, when on and allowed; null means the standard solid design */
  glass: (GlassSettings & { opacity: number }) | null;
  /** the outdoor look (her photos behind every screen): the frosted sheet the page rides on */
  outdoor: { sheet: string; sheetOpacity: number } | null;
  ready: boolean;
  update: (next: (p: ThemePrefs) => ThemePrefs) => void;
  /** on his phone: the look showing (null on hers) */
  partnerLook: PartnerLook | null;
  /** heading fonts swapped for his look */
  fontMap: Record<string, string> | null;
}

const fallback: ThemeState = {
  colors: paletteFor(PRESETS[0], 'light'),
  solid: paletteFor(PRESETS[0], 'light'),
  scheme: 'light',
  prefs: DEFAULT_PREFS,
  active: PRESETS[0],
  customAllowed: false,
  glass: null,
  outdoor: null,
  ready: true,
  update: () => undefined,
  partnerLook: null,
  fontMap: null,
};

const Ctx = createContext<ThemeState>(fallback);

export function findTheme(prefs: ThemePrefs, id: string): ThemeDefinition {
  return PRESETS.find((t) => t.id === id) ?? prefs.saved.find((t) => t.id === id) ?? PRESETS[0];
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const { premium } = useSubscription();
  const [prefs, setPrefs] = useState<ThemePrefs>(DEFAULT_PREFS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadPrefs().then((p) => {
      setPrefs(p);
      setReady(true);
    });
  }, []);

  const update = useCallback((fn: (p: ThemePrefs) => ThemePrefs) => {
    setPrefs((p) => {
      const next = fn(p);
      savePrefs(next);
      return next;
    });
  }, []);

  const customAllowed = hasAccess('custom_themes', premium);
  const outdoorAllowed = hasAccess('outdoor_mode', premium);
  // On her partner's phone, Abide follows the theme she shares (her Premium covers it).
  const shared = useSyncExternalStore(subscribeSharedTheme, getSharedTheme, getSharedTheme);
  const partnerSide = useSyncExternalStore(subscribePartnerSide, getPartnerSide, getPartnerSide);
  const value = useMemo<ThemeState>(() => {
    // On his phone, her light or dark choice wins (unless she follows her phone's setting).
    const mode = shared && shared.mode !== 'system' ? shared.mode : prefs.mode;
    let scheme: Scheme = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
    // When Premium ends, Abide's own colours come back; her themes are kept for later.
    const active = shared ? shared.theme : customAllowed ? findTheme(prefs, prefs.activeId) : findTheme(prefs, DEFAULT_THEME_ID);
    // His side: her colours reshaped into his look (field notes, after dark or sturdier).
    const partnerLook = partnerSide ? partnerLookFor(prefs.partnerLook) : null;
    let drawn = active;
    if (partnerLook) {
      const him = partnerTheme(active, partnerLook, scheme);
      drawn = him.theme;
      scheme = him.scheme;
    }
    const fontMap = partnerLook ? PARTNER_FONTS[partnerLook] : null;
    const solid = paletteFor(drawn, scheme);
    // Glass is Premium; free users keep the standard design.
    const glassPrefs = shared ? shared.glass : customAllowed ? prefs.glass : null;
    // With her photos behind every screen, cards are frosted glass for everyone,
    // so the scene shows through. Premium glass settings tune how clear and frosted.
    if (PHOTO_TONES.length > 0 && (outdoorAllowed || shared)) {
      const g = glassPrefs?.enabled ? glassPrefs : { ...DEFAULT_GLASS, enabled: true, blur: 70 };
      const out = outdoorCached(solid, scheme, g.transparency);
      return {
        colors: out.colors, solid, scheme, prefs, active, customAllowed,
        glass: { ...g, enabled: true, opacity: out.opacity },
        outdoor: { sheet: out.sheet, sheetOpacity: out.sheetOpacity },
        ready, update, partnerLook, fontMap,
      };
    }
    // His looks are solid: no glass.
    const glass = glassPrefs?.enabled && !partnerLook ? { ...glassPrefs, opacity: safeOpacity(solid, glassPrefs) } : null;
    const colors = glass && glassPrefs ? glassPaletteCached(solid, glassPrefs) : solid;
    return { colors, solid, scheme, prefs, active, customAllowed, glass, outdoor: null, ready, update, partnerLook, fontMap };
  }, [prefs, system, customAllowed, outdoorAllowed, ready, update, shared, partnerSide]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const outdoorCache = new WeakMap<Palette, Map<string, Outdoor>>();
function outdoorCached(p: Palette, scheme: Scheme, transparency: number) {
  const key = `${scheme}|${transparency}`;
  let m = outdoorCache.get(p);
  if (!m) outdoorCache.set(p, (m = new Map()));
  let out = m.get(key);
  if (!out) m.set(key, (out = outdoorPalette(p, scheme, PHOTO_TONES, transparency, Platform.OS === 'android')));
  return out;
}

const glassCache = new WeakMap<Palette, Map<string, Palette>>();
function glassPaletteCached(p: Palette, g: GlassSettings): Palette {
  const key = `${g.intensity}|${g.transparency}`;
  let m = glassCache.get(p);
  if (!m) glassCache.set(p, (m = new Map()));
  let out = m.get(key);
  if (!out) m.set(key, (out = glassPalette(p, g)));
  return out;
}

export const useTheme = () => useContext(Ctx);
export const useColors = () => useContext(Ctx).colors;

const cache = new WeakMap<(c: Palette) => unknown, WeakMap<Palette, unknown>>();

/**
 * Styles that follow the theme. The factory runs once per palette and the
 * result is shared by every component using it, so this stays fast.
 */
export function useThemed<T>(factory: (c: Palette) => T): T {
  const colors = useColors();
  return useMemo(() => {
    let byPalette = cache.get(factory) as WeakMap<Palette, T> | undefined;
    if (!byPalette) {
      byPalette = new WeakMap();
      cache.set(factory, byPalette);
    }
    let styles = byPalette.get(colors);
    if (!styles) {
      styles = factory(colors);
      byPalette.set(colors, styles);
    }
    return styles;
  }, [factory, colors]);
}

const valueCache = new WeakMap<(c: Palette) => unknown, WeakMap<Palette, unknown>>();

/** Like useThemed, for plain values (colour maps) rather than styles. */
export function useThemedValue<T>(factory: (c: Palette) => T): T {
  const colors = useColors();
  return useMemo(() => {
    let byPalette = valueCache.get(factory) as WeakMap<Palette, T> | undefined;
    if (!byPalette) {
      byPalette = new WeakMap();
      valueCache.set(factory, byPalette);
    }
    if (!byPalette.has(colors)) byPalette.set(colors, factory(colors));
    return byPalette.get(colors) as T;
  }, [factory, colors]);
}
