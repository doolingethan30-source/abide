/**
 * His side of Abide: three looks that feel less girly while still following
 * her theme. Her colour becomes his accent; the rest is calmer and sturdier.
 * By default the look changes each week; he can keep one he likes.
 */
import { localISODate, toDayNumber, type ISODate } from '@/domain/dates';
import { mix } from './color';
import type { Scheme, ThemeDefinition, ThemeRoles } from './palette';
import { fonts } from './tokens';

export type PartnerLook = 'field' | 'dark' | 'bold';
export type PartnerLookPref = PartnerLook | 'weekly';

export const PARTNER_LOOKS: { id: PartnerLook; name: string; detail: string }[] = [
  { id: 'field', name: 'Field notes', detail: 'Stone and charcoal, her colour as the accent' },
  { id: 'dark', name: 'After dark', detail: 'Dark screens, her colour glowing' },
  { id: 'bold', name: 'Her colours, sturdier', detail: 'Her theme, deeper and bolder' },
];

export const isPartnerLookPref = (v: unknown): v is PartnerLookPref => v === 'weekly' || PARTNER_LOOKS.some((l) => l.id === v);

/** The look for a given week (Monday to Sunday), cycling through all three. */
export function partnerLookForWeek(date: ISODate): PartnerLook {
  const week = Math.floor((toDayNumber(date) + 3) / 7);
  return PARTNER_LOOKS[((week % 3) + 3) % 3].id;
}

export function partnerLookFor(pref: PartnerLookPref | undefined, date: ISODate = localISODate()): PartnerLook {
  return pref && pref !== 'weekly' ? pref : partnerLookForWeek(date);
}

/** His heading fonts: a modern grotesk, or a condensed face for the bold look. */
export const PARTNER_FONTS: Record<PartnerLook, Record<string, string>> = {
  field: { [fonts.serif]: 'SpaceGrotesk_700Bold', [fonts.serifItalic]: 'SpaceGrotesk_600SemiBold' },
  dark: { [fonts.serif]: 'SpaceGrotesk_700Bold', [fonts.serifItalic]: 'SpaceGrotesk_600SemiBold' },
  bold: { [fonts.serif]: 'BarlowCondensed_700Bold', [fonts.serifItalic]: 'BarlowCondensed_600SemiBold' },
};

const CHARCOAL = '#1F2328';
const STONE = '#F2EFEA';

function fieldRoles(her: ThemeRoles): ThemeRoles {
  const accent = mix(her.button, CHARCOAL, 0.2);
  return {
    background: STONE,
    card: '#FFFFFF',
    text: CHARCOAL,
    button: accent,
    navigation: '#FFFFFF',
    controls: accent,
    accent: '#3F4A56',
    softAccent: '#56606B',
    period: her.period,
    fertile: '#C9D3DC',
    progress: accent,
  };
}

function darkRoles(her: ThemeRoles): ThemeRoles {
  const glow = mix(her.button, '#FFFFFF', 0.35);
  return {
    background: '#131518',
    card: '#1C1F23',
    text: '#F3F4F6',
    button: glow,
    navigation: '#1C1F23',
    controls: glow,
    accent: '#B8C0CA',
    softAccent: '#A7AFB9',
    period: mix(her.period, '#131518', 0.15),
    fertile: '#34404A',
    progress: glow,
  };
}

function boldRoles(her: ThemeRoles, scheme: Scheme): ThemeRoles {
  if (scheme === 'dark') return darkRoles(her);
  const deep = mix(her.button, '#000000', 0.3);
  return {
    background: mix(her.background, '#ECE8E6', 0.55),
    card: '#FFFFFF',
    text: '#2B2024',
    button: deep,
    navigation: '#FFFFFF',
    controls: deep,
    accent: mix(her.accent, '#000000', 0.25),
    softAccent: mix(her.softAccent, '#5A5A5A', 0.5),
    period: her.period,
    fertile: mix(her.fertile, '#C9D3DC', 0.5),
    progress: deep,
  };
}

/** Her theme, reshaped into his look. Dark is always dark; the others follow light or dark. */
export function partnerTheme(her: ThemeDefinition, look: PartnerLook, scheme: Scheme): { theme: ThemeDefinition; scheme: Scheme } {
  const herRoles = scheme === 'dark' ? her.dark : her.light;
  if (look === 'dark') {
    const roles = darkRoles(her.light);
    return { theme: { id: `him-dark-${her.id}`, name: her.name, light: roles, dark: roles }, scheme: 'dark' };
  }
  const roles = look === 'field' ? (scheme === 'dark' ? darkRoles(her.light) : fieldRoles(herRoles)) : boldRoles(herRoles, scheme);
  return { theme: { id: `him-${look}-${her.id}-${scheme}`, name: her.name, light: roles, dark: roles }, scheme };
}
