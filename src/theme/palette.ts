/**
 * Themes. She picks a handful of colours (roles); Abide derives every colour
 * the app uses from them and checks each pairing for readable contrast
 * (WCAG 2.1: 4.5:1 for text, 3:1 for controls and large shapes).
 */
import { contrast, ensureContrast, isDark, minContrast, mix, normalizeHex, readableOn, softenForText } from './color';

/** Every colour the interface uses. */
export interface Palette {
  background: string;
  surface: string;
  surfaceRaised: string;
  blush: string;
  blushDeep: string;
  sage: string;
  sageDeep: string;
  sageInk: string;
  lavender: string;
  lavenderDeep: string;
  lavenderInk: string;
  text: string;
  textMuted: string;
  textFaint: string;
  line: string;
  danger: string;
  white: string;
  /** primary buttons and the + button */
  primary: string;
  onPrimary: string;
  /** tab bar */
  nav: string;
  navActive: string;
  navInactive: string;
  /** checkboxes, toggles, selected chips and sliders */
  control: string;
  onControl: string;
  /** calendar */
  period: string;
  periodInk: string;
  fertile: string;
  ovulation: string;
  /** progress bars and rings */
  progress: string;
  progressTrack: string;
}

export type ColorName = keyof Palette;
export type Scheme = 'light' | 'dark';

/** The colours she chooses. */
export interface ThemeRoles {
  background: string;
  card: string;
  text: string;
  button: string;
  navigation: string;
  controls: string;
  accent: string;
  softAccent: string;
  period: string;
  fertile: string;
  progress: string;
}

export const ROLE_ORDER: (keyof ThemeRoles)[] = [
  'background', 'card', 'text', 'button', 'navigation', 'controls', 'accent', 'softAccent', 'period', 'fertile', 'progress',
];

export const ROLE_LABELS: Record<keyof ThemeRoles, { label: string; hint: string }> = {
  background: { label: 'Background', hint: 'Behind every screen' },
  card: { label: 'Cards', hint: 'Cards, panels and fields' },
  text: { label: 'Text', hint: 'Headings and reading text' },
  button: { label: 'Buttons', hint: 'Main buttons and the + button' },
  navigation: { label: 'Navigation bar', hint: 'The tab bar at the bottom' },
  controls: { label: 'Checkboxes and toggles', hint: 'Ticks, tasks, switches and selected chips' },
  accent: { label: 'Highlight', hint: 'Links, icons and soft highlight cards' },
  softAccent: { label: 'Second highlight', hint: 'Prayer and reflection cards' },
  period: { label: 'Period days', hint: 'Calendar and cycle ring' },
  fertile: { label: 'Fertile days', hint: 'Calendar and cycle ring' },
  progress: { label: 'Progress', hint: 'Reading plans and progress bars' },
};

export interface ThemeDefinition {
  id: string;
  name: string;
  light: ThemeRoles;
  dark: ThemeRoles;
  /** built-in palettes can't be edited or deleted */
  builtIn?: boolean;
  /**
   * A soft sky gradient across the top of every screen (top colour, then the
   * glow below it), taken from one of Chanel's photos. Dark mode deepens it.
   */
  sky?: [string, string];
}

/**
 * Abide's own look, light: warm cream paper, muted sage, soft mauve and
 * lavender, with a deep plum ink for text and buttons (warmer than black).
 * Inks are deepened automatically below wherever they'd miss 4.5:1.
 */
const ABIDE_BASE: Palette = {
  background: '#FAF6F1',
  surface: '#F2EBE2',
  surfaceRaised: '#FFFCF8',
  blush: '#F1DCDA',
  blushDeep: '#B07F88',
  sage: '#E2EADC',
  sageDeep: '#AFC1A7',
  sageInk: '#56704F',
  lavender: '#EEE8F4',
  lavenderDeep: '#D8CEE6',
  lavenderInk: '#6A5C83',
  text: '#2E2729',
  textMuted: '#6B6064',
  textFaint: '#9D9296',
  line: '#E9E0D7',
  danger: '#A4524A',
  white: '#FFFFFF',
  primary: '#3B2D36',
  onPrimary: '#FAF6F1',
  nav: '#FFFCF8',
  navActive: '#3B2D36',
  navInactive: '#9D9296',
  control: '#6E8A66',
  onControl: '#FFFFFF',
  period: '#EECBCC',
  periodInk: '#B07F88',
  fertile: '#E2EADC',
  ovulation: '#BACBB2',
  progress: '#6E8A66',
  progressTrack: '#E9E0D7',
};

const abideBgs = [ABIDE_BASE.background, ABIDE_BASE.surface, ABIDE_BASE.surfaceRaised, ABIDE_BASE.sage, ABIDE_BASE.blush, ABIDE_BASE.lavender];
export const ABIDE_LIGHT: Palette = {
  ...ABIDE_BASE,
  sageInk: ensureContrast(ABIDE_BASE.sageInk, abideBgs, 4.5),
  lavenderInk: ensureContrast(ABIDE_BASE.lavenderInk, abideBgs, 4.5),
  textMuted: ensureContrast(ABIDE_BASE.textMuted, abideBgs, 4.5),
  danger: ensureContrast(ABIDE_BASE.danger, abideBgs, 4.5),
  blushDeep: ensureContrast(ABIDE_BASE.blushDeep, abideBgs.slice(0, 3), 3),
  periodInk: ensureContrast(ABIDE_BASE.periodInk, abideBgs.slice(0, 3), 3),
};

const abideLightRoles: ThemeRoles = {
  background: '#FAF6F1', card: '#F2EBE2', text: '#2E2729', button: '#3B2D36', navigation: '#FFFCF8',
  controls: '#6E8A66', accent: '#56704F', softAccent: '#6A5C83', period: '#EECBCC', fertile: '#E2EADC', progress: '#6E8A66',
};

const role = (r: Partial<ThemeRoles> & Pick<ThemeRoles, 'background' | 'card' | 'text' | 'accent'>): ThemeRoles => ({
  button: r.text,
  navigation: r.background,
  controls: r.accent,
  softAccent: r.accent,
  period: '#E7A9A0',
  fertile: r.accent,
  progress: r.accent,
  ...r,
});

/** Ready-made palettes, each with a light and a dark version. */
export const PRESETS: ThemeDefinition[] = [
  {
    id: 'abide', name: 'Abide', builtIn: true,
    light: abideLightRoles,
    // Dark: deep plum, muted purple surfaces, dusty pink accents, a little sage for fertile days.
    dark: role({ background: '#1D1420', card: '#2A1E2E', text: '#F4EAF0', button: '#E6B9C7', accent: '#DBA4B6', softAccent: '#B9A5DA', period: '#C27A8E', fertile: '#6F9473', controls: '#D69CAF', progress: '#DBA4B6', navigation: '#221725' }),
  },
  {
    id: 'forest', name: 'Forest dusk', builtIn: true,
    // Parchment paper, pine and moss, with apricot and dusk-blue glows. Calm and grounded.
    light: role({ background: '#F4EEE3', card: '#EAE1D0', text: '#25332B', button: '#2F4A3A', navigation: '#F9F4EA', controls: '#6F8460', accent: '#4F6B4A', softAccent: '#7E8AA3', period: '#E6A08A', fertile: '#D5DEC6', progress: '#6F8460' }),
    dark: role({ background: '#14201A', card: '#1E2D25', text: '#EDEBDD', button: '#C9D5B0', navigation: '#18261F', controls: '#A9BE92', accent: '#A9BE92', softAccent: '#9FB0C8', period: '#C9826E', fertile: '#4F6B4A', progress: '#A9BE92' }),
  },
  // Themes from Chanel's own photos: their colours and the gradient of their sky.
  {
    id: 'sunrise', name: 'Sunrise', builtIn: true, sky: ['#BCC6C4', '#F2C996'],
    // Sunrise over the Three Sisters: blue-grey dawn, amber light, dark stone.
    light: role({ background: '#FBF6EF', card: '#F6E7D6', text: '#2B2A32', button: '#A55A22', accent: '#5F7176', softAccent: '#9DA7A6', period: '#E38A6A', fertile: '#DCE3DF', progress: '#E09447' }),
    dark: role({ background: '#1C1B22', card: '#2A2830', text: '#F3EBDF', button: '#E9A451', accent: '#E9A451', softAccent: '#9DA7A6', period: '#C9715A', fertile: '#4A5558', progress: '#E9A451' }),
  },
  {
    id: 'tablemountain', name: 'Table Mountain', builtIn: true, sky: ['#8FC2E8', '#F3D2BC'],
    // Morning over Table Mountain: clear coastal blue with a peach horizon.
    light: role({ background: '#F5F8FB', card: '#E4EEF7', text: '#213345', button: '#2F5F8A', accent: '#3E73A8', softAccent: '#D99A78', period: '#E39A8A', fertile: '#D5E6D8', progress: '#4F8FCF' }),
    dark: role({ background: '#121C26', card: '#1E2C3A', text: '#EAF1F8', button: '#A2D0EC', accent: '#78B3EA', softAccent: '#E8B89A', period: '#C9786A', fertile: '#3E5A4A', progress: '#78B3EA' }),
  },
  {
    id: 'mist', name: 'Misty forest', builtIn: true, sky: ['#DCE0EA', '#C9CEBE'],
    // A pine forest in the fog: soft sage, moss and cool grey.
    light: role({ background: '#F3F4F1', card: '#E3E6DD', text: '#2C3027', button: '#4F5A3E', accent: '#5B6249', softAccent: '#8E94A8', period: '#C98B86', fertile: '#D6DDCB', progress: '#6E725E' }),
    dark: role({ background: '#171A15', card: '#23271F', text: '#E9ECE3', button: '#C6CDB5', accent: '#AEB89C', softAccent: '#AEB2C2', period: '#B5807A', fertile: '#4E5A40', progress: '#AEB89C' }),
  },
  {
    id: 'protea', name: 'Protea', builtIn: true, sky: ['#ABC0D4', '#F1D6BC'],
    // Pincushion proteas at sunset: coral flowers, leaf green and blue blooms.
    light: role({ background: '#FBF6F2', card: '#F3E3DC', text: '#2E2A22', button: '#8E3B3B', accent: '#4E5A3A', softAccent: '#8E9CC8', period: '#E06C5E', fertile: '#D9E2C8', progress: '#C2564C' }),
    dark: role({ background: '#1B1A15', card: '#29271F', text: '#F5ECE2', button: '#F09A8C', accent: '#C9D2A8', softAccent: '#AAB6DA', period: '#C9645A', fertile: '#4E5A3A', progress: '#F09A8C' }),
  },
  {
    id: 'pinksky', name: 'Pink sky', builtIn: true, sky: ['#C4AECB', '#F2D1D6'],
    // A pink evening sky over a field: dusky rose, lilac and soft olive.
    light: role({ background: '#FBF5F7', card: '#F2E2E8', text: '#3A2A30', button: '#86596B', accent: '#7D5E64', softAccent: '#A595C0', period: '#D58F9C', fertile: '#E1E6D2', progress: '#B98993' }),
    dark: role({ background: '#211A1E', card: '#31262C', text: '#F7EAF0', button: '#DABAC6', accent: '#DABAC6', softAccent: '#B9A8DA', period: '#BE7F8C', fertile: '#5E6448', progress: '#DABAC6' }),
  },
  {
    id: 'oceansunset', name: 'Ocean sunset', builtIn: true, sky: ['#B5C2CB', '#F4C29A'],
    // A ship on the horizon at sunset: slate violet clouds and a burnt-orange glow.
    light: role({ background: '#F8F5F3', card: '#ECE6EA', text: '#2D2B3A', button: '#5E4F72', accent: '#A9512C', softAccent: '#8A8AA8', period: '#E07B5A', fertile: '#DCE3E0', progress: '#E5862E' }),
    dark: role({ background: '#1B1A24', card: '#282636', text: '#F2EDF0', button: '#F2A65E', accent: '#F2A65E', softAccent: '#A9A9C8', period: '#CA6A4A', fertile: '#4A5560', progress: '#F2A65E' }),
  },
  {
    id: 'garden', name: 'Blush garden', builtIn: true,
    // Soft blush and cream, dusty rose, sage leaves and a touch of lilac. Light, romantic, gentle.
    light: role({ background: '#FCF4F1', card: '#F7E6E2', text: '#3D2C32', button: '#A25D6C', navigation: '#FFF9F6', controls: '#9AAE8E', accent: '#7F5A6E', softAccent: '#A99BC8', period: '#EDA9AE', fertile: '#DCE6D2', progress: '#B97A89' }),
    dark: role({ background: '#231820', card: '#32222B', text: '#F8E9EC', button: '#E8B1BE', navigation: '#2A1C24', controls: '#E8B1BE', accent: '#E2A9BA', softAccent: '#B9A8DA', period: '#C97C8D', fertile: '#6E8A6C', progress: '#E2A9BA' }),
  },
  {
    id: 'rose', name: 'Rose', builtIn: true,
    light: role({ background: '#FBF4F3', card: '#F4E4E1', text: '#3F2E2E', button: '#8E4F57', accent: '#B5707A', softAccent: '#C49BB5', period: '#E8A9A9', fertile: '#E9D4C4', progress: '#B5707A' }),
    dark: role({ background: '#1F1718', card: '#2D2223', text: '#F5E6E6', button: '#E5B3B9', accent: '#D99AA3', softAccent: '#C6A3BF', period: '#B56C73', fertile: '#6E5A4A', progress: '#D99AA3' }),
  },
  {
    id: 'lavender', name: 'Lavender', builtIn: true,
    light: role({ background: '#F7F5FA', card: '#ECE7F3', text: '#342F40', button: '#5B4E78', accent: '#7D6C9E', softAccent: '#9F8FBF', period: '#E3B5C4', fertile: '#D8E3D5', progress: '#7D6C9E' }),
    dark: role({ background: '#18161D', card: '#24212C', text: '#ECE8F4', button: '#CFC3EA', accent: '#AE9CD6', softAccent: '#C2A9D0', period: '#A8708A', fertile: '#566B55', progress: '#AE9CD6' }),
  },
  {
    id: 'ocean', name: 'Still waters', builtIn: true,
    light: role({ background: '#F3F6F7', card: '#E3ECEE', text: '#24353A', button: '#2F5C68', accent: '#4F8796', softAccent: '#8FA6C9', period: '#E5ADA8', fertile: '#CFE3DD', progress: '#4F8796' }),
    dark: role({ background: '#121A1C', card: '#1C272A', text: '#E2EDF0', button: '#A9D2DC', accent: '#7FB7C5', softAccent: '#9BB0D4', period: '#A86D69', fertile: '#3F6158', progress: '#7FB7C5' }),
  },
  {
    id: 'olive', name: 'Olive grove', builtIn: true,
    light: role({ background: '#F6F5EE', card: '#EAE8DA', text: '#33352A', button: '#4F5A32', accent: '#76824C', softAccent: '#A99B7A', period: '#E2AE9C', fertile: '#DCE3C6', progress: '#76824C' }),
    dark: role({ background: '#171812', card: '#23251C', text: '#ECEBDF', button: '#CBD5A6', accent: '#A7B57A', softAccent: '#C2B38E', period: '#A8735F', fertile: '#55603A', progress: '#A7B57A' }),
  },
  {
    id: 'golden', name: 'Golden hour', builtIn: true,
    light: role({ background: '#FBF6EE', card: '#F3E8D6', text: '#3B3024', button: '#8A5A2B', accent: '#B07D43', softAccent: '#C69C8A', period: '#E5A796', fertile: '#E6E1C3', progress: '#B07D43' }),
    dark: role({ background: '#1D1812', card: '#2A231A', text: '#F3E9DB', button: '#E8C08E', accent: '#D7A66A', softAccent: '#CFA595', period: '#B36F5F', fertile: '#6B6438', progress: '#D7A66A' }),
  },
  {
    id: 'stone', name: 'Stone', builtIn: true,
    light: role({ background: '#F5F5F4', card: '#E9E8E6', text: '#2C2C2B', button: '#2C2C2B', accent: '#6E6E6A', softAccent: '#8E8A99', period: '#D9AFAB', fertile: '#D5DCD3', progress: '#6E6E6A' }),
    dark: role({ background: '#141414', card: '#202020', text: '#EDEDEC', button: '#EDEDEC', accent: '#B5B5B0', softAccent: '#A9A5B5', period: '#9E6F6B', fertile: '#4D5A4A', progress: '#B5B5B0' }),
  },
];

export const DEFAULT_THEME_ID = 'abide';

/** Clean up roles from storage: any missing or broken colour falls back. */
export function sanitizeRoles(input: Partial<Record<keyof ThemeRoles, unknown>> | null | undefined, fallback: ThemeRoles): ThemeRoles {
  const out = { ...fallback };
  for (const k of ROLE_ORDER) {
    const v = input?.[k];
    const hex = typeof v === 'string' ? normalizeHex(v) : null;
    if (hex) out[k] = hex;
  }
  return out;
}

export interface PaletteReport {
  palette: Palette;
  /** roles whose colour was adjusted to keep text readable */
  adjusted: (keyof ThemeRoles)[];
}

function softenCard(cardIn: string, bg: string): string {
  let card = normalizeHex(cardIn) ?? bg;
  if (contrast(card, bg) < 1.04) card = mix(bg, isDark(bg) ? '#FFFFFF' : '#000000', isDark(bg) ? 0.06 : 0.04);
  for (let i = 0; i < 12 && contrast(card, bg) > 1.35; i++) card = mix(card, bg, 0.25);
  return card;
}

/** Build every interface colour from her chosen roles, keeping contrast. */
export function buildPalette(roles: ThemeRoles): PaletteReport {
  const adjusted = new Set<keyof ThemeRoles>();
  let bg = normalizeHex(roles.background) ?? '#F7F3EF';
  const dark = isDark(bg);
  // Cards sit close to the background in lightness, so one text colour reads on both.
  let card = softenCard(roles.card, bg);
  if (card !== normalizeHex(roles.card)) adjusted.add('card');
  let surfaceRaised = '';
  let pageBgs: string[] = [];
  let text = '';
  for (let attempt = 0; attempt < 8; attempt++) {
    surfaceRaised = dark ? mix(card, '#FFFFFF', 0.05) : mix(card, '#FFFFFF', 0.55);
    pageBgs = [bg, card, surfaceRaised];
    text = ensureContrast(roles.text, pageBgs, 7);
    if (minContrast(text, pageBgs) >= 4.5) break;
    // Mid-tone colours leave no readable text colour: move them apart.
    card = mix(card, bg, 0.5);
    if (attempt >= 2) {
      bg = mix(bg, dark ? '#000000' : '#FFFFFF', 0.2);
      card = mix(card, dark ? '#000000' : '#FFFFFF', 0.2);
      adjusted.add('background');
    }
    adjusted.add('card');
  }
  if (text !== normalizeHex(roles.text)) adjusted.add('text');
  const textMuted = ensureContrast(mix(text, bg, 0.3), pageBgs, 4.5);
  const textFaint = ensureContrast(mix(text, bg, 0.5), pageBgs, 3);
  const line = mix(card, text, dark ? 0.16 : 0.1);

  // Soft tinted cards: text and muted text must stay readable on them.
  const tint = (c: string, amount: number) => softenForText(softenForText(mix(c, bg, amount), text, bg, 7), textMuted, bg, 4.5);
  const sage = tint(roles.accent, dark ? 0.72 : 0.62);
  const sageDeep = mix(roles.accent, bg, dark ? 0.35 : 0.25);
  const sageInk = ensureContrast(roles.accent, [...pageBgs, sage], 4.5);
  if (sageInk !== normalizeHex(roles.accent)) adjusted.add('accent');
  const lavender = tint(roles.softAccent, dark ? 0.75 : 0.72);
  const lavenderDeep = mix(roles.softAccent, bg, dark ? 0.5 : 0.55);
  const lavenderInk = ensureContrast(roles.softAccent, [...pageBgs, lavender], 4.5);
  if (lavenderInk !== normalizeHex(roles.softAccent)) adjusted.add('softAccent');

  // Calendar fills carry day numbers, so text must read on them.
  const period = softenForText(roles.period, text, bg, 4.5);
  const fertile = softenForText(roles.fertile, text, bg, 4.5);
  if (period !== normalizeHex(roles.period)) adjusted.add('period');
  if (fertile !== normalizeHex(roles.fertile)) adjusted.add('fertile');
  const periodInk = ensureContrast(mix(roles.period, text, 0.25), pageBgs, 3);
  const ovulation = softenForText(mix(roles.fertile, text, 0.18), text, bg, 4.5);

  const primary = ensureContrast(roles.button, [bg, card], 3);
  if (primary !== normalizeHex(roles.button)) adjusted.add('button');
  const onPrimary = contrast(bg, primary) >= 4.5 ? bg : readableOn(primary, '#FFFFFF', '#000000');

  const nav = roles.navigation;
  const navActive = ensureContrast(text, [nav], 4.5);
  const navInactive = ensureContrast(textFaint, [nav], 3);

  const control = ensureContrast(roles.controls, pageBgs, 3);
  if (control !== normalizeHex(roles.controls)) adjusted.add('controls');
  const onControl = readableOn(control, '#FFFFFF', '#000000');

  const progress = ensureContrast(roles.progress, [...pageBgs, line], 3);
  if (progress !== normalizeHex(roles.progress)) adjusted.add('progress');

  const danger = ensureContrast(dark ? '#E48A80' : '#A4524A', pageBgs, 4.5);

  return {
    palette: {
      background: bg, surface: card, surfaceRaised, blush: tint(roles.period, dark ? 0.55 : 0.35), blushDeep: ensureContrast(mix(roles.period, text, 0.3), pageBgs, 4.5),
      sage, sageDeep, sageInk, lavender, lavenderDeep, lavenderInk,
      text, textMuted, textFaint, line, danger, white: '#FFFFFF',
      primary, onPrimary, nav, navActive, navInactive, control, onControl,
      period, periodInk, fertile, ovulation, progress, progressTrack: line,
    },
    adjusted: ROLE_ORDER.filter((r) => adjusted.has(r)),
  };
}

/** The palette for a theme in light or dark. Abide's light look is exact. */
const built = new WeakMap<ThemeRoles, Palette>();

export function paletteFor(theme: ThemeDefinition, scheme: Scheme): Palette {
  if (theme.id === 'abide' && scheme === 'light') return ABIDE_LIGHT;
  const roles = scheme === 'dark' ? theme.dark : theme.light;
  let p = built.get(roles);
  if (!p) {
    p = buildPalette(roles).palette;
    built.set(roles, p);
  }
  return p;
}
