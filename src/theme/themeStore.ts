import AsyncStorage from '@react-native-async-storage/async-storage';
import { isTodayStylePref, type TodayStylePref } from '@/domain/todayStyle';
import { isPartnerLookPref, type PartnerLookPref } from './partnerLook';
import { DEFAULT_GLASS, GlassSettings, sanitizeGlass } from './glass';
import { DEFAULT_THEME_ID, PRESETS, sanitizeRoles, ThemeDefinition } from './palette';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface ThemePrefs {
  v: 1;
  mode: ThemeMode;
  /** a preset id or one of her saved themes */
  activeId: string;
  saved: ThemeDefinition[];
  /** the glass look (Premium) */
  glass: GlassSettings;
  /** the look at the top of Today: one to keep (Premium) or a new one each week */
  todayStyle?: TodayStylePref;
  /** on his phone: his look, one to keep or a new one each week */
  partnerLook?: PartnerLookPref;
}

export const DEFAULT_PREFS: ThemePrefs = { v: 1, mode: 'system', activeId: DEFAULT_THEME_ID, saved: [], glass: DEFAULT_GLASS };
export const MAX_SAVED_THEMES = 20;
const KEY = 'abide.theme.v1';

/** Read stored prefs defensively: anything malformed falls back to Abide's look. */
export function parsePrefs(raw: string | null): ThemePrefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    const p = JSON.parse(raw) as Partial<ThemePrefs>;
    const mode: ThemeMode = p.mode === 'light' || p.mode === 'dark' ? p.mode : 'system';
    const saved = (Array.isArray(p.saved) ? p.saved : [])
      .filter((t): t is ThemeDefinition => !!t && typeof t.id === 'string' && /^custom-[a-z0-9-]{1,40}$/.test(t.id))
      .slice(0, MAX_SAVED_THEMES)
      .map((t) => ({
        id: t.id,
        name: cleanName(t.name),
        light: sanitizeRoles(t.light, PRESETS[0].light),
        dark: sanitizeRoles(t.dark, PRESETS[0].dark),
      }));
    const ids = new Set([...PRESETS.map((t) => t.id), ...saved.map((t) => t.id)]);
    const activeId = typeof p.activeId === 'string' && ids.has(p.activeId) ? p.activeId : DEFAULT_THEME_ID;
    return { v: 1, mode, activeId, saved, glass: sanitizeGlass(p.glass), todayStyle: isTodayStylePref(p.todayStyle) ? p.todayStyle : 'weekly', partnerLook: isPartnerLookPref(p.partnerLook) ? p.partnerLook : 'weekly' };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function cleanName(name: unknown): string {
  const n = typeof name === 'string' ? name.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 30) : '';
  return n || 'My theme';
}

export async function loadPrefs(): Promise<ThemePrefs> {
  try {
    return parsePrefs(await AsyncStorage.getItem(KEY));
  } catch {
    return DEFAULT_PREFS;
  }
}

export async function savePrefs(p: ThemePrefs): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage full or unavailable: the theme still applies for this session.
  }
}

export function newThemeId(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
