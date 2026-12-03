/**
 * Abide design tokens. The whole app is built from these; see
 * docs/DESIGN_SYSTEM.md for how they fit together.
 *
 * Direction: an editorial wellness journal. Warm cream paper, cards like
 * fine stationery (raised, a hairline edge and the softest shadow), sage,
 * mauve and lavender as quiet accents, a serif for titles and a clean sans
 * for reading. Deep plum at night. Radii follow hierarchy: large surfaces are
 * softest, controls are pill-shaped. Decoration is botanical line art, used
 * sparingly; never emoji.
 */
import { ABIDE_LIGHT } from './palette';

/**
 * Abide's default light colours. Components read the live theme with
 * useColors() / useThemed() from '@/theme/ThemeProvider' instead, so custom
 * themes and dark mode apply everywhere; this is for code outside React.
 */
export const colors = ABIDE_LIGHT;

export type { ColorName, Palette } from './palette';

/**
 * Spacing. `gutter` is the page edge; `section` separates groups on a screen;
 * `card` / `cardLg` are the inside padding of cards.
 */
export const space = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 24, xl: 32, xxl: 48, gutter: 20, section: 28, card: 20, cardLg: 26 } as const;

/** Soft, generous corners: fields and small tiles `sm`, cards `md`, large cards `lg`, sheets and the tab bar `xl`. */
export const radius = { sm: 16, md: 26, lg: 32, xl: 38, pill: 999 } as const;

export const fonts = {
  // DM Serif Display for titles, feelings and verses (with pretty italics);
  // Outfit, a clean modern sans, for everything you read and tap.
  serif: 'DMSerifDisplay_400Regular',
  serifItalic: 'DMSerifDisplay_400Regular_Italic',
  serifSemibold: 'DMSerifDisplay_400Regular',
  sans: 'Outfit_400Regular',
  sansMedium: 'Outfit_500Medium',
  sansBold: 'Outfit_700Bold',
} as const;

/** Type scale (roughly a 1.2 ratio from 16pt body). */
export const type = {
  display: { fontFamily: fonts.serif, fontSize: 36, lineHeight: 42, letterSpacing: -0.4 },
  title: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 34, letterSpacing: -0.2 },
  heading: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 27, letterSpacing: 0 },
  /** a short intro paragraph under a page title */
  lead: { fontFamily: fonts.sans, fontSize: 17, lineHeight: 26 },
  /** small capitals above a title: "TODAY IN YOUR CYCLE" */
  eyebrow: { fontFamily: fonts.sansMedium, fontSize: 11.5, lineHeight: 16, letterSpacing: 1.4, textTransform: 'uppercase' as const },
  verse: { fontFamily: fonts.serifItalic, fontSize: 20, lineHeight: 29 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24 },
  bodyMedium: { fontFamily: fonts.sansMedium, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20 },
  smallMedium: { fontFamily: fonts.sansMedium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 17 },
} as const;

export type TypeVariant = keyof typeof type;


/**
 * Elevation: cards sit on the page like stationery. In light mode a hairline
 * edge and a very soft plum-tinted shadow; in dark mode shadows don't read, so
 * the edge alone (a touch lighter than the card) does the work.
 */
export const elevation = {
  card: { shadowColor: '#3B2D36', shadowOpacity: 0.06, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  float: { shadowColor: '#2A1E2E', shadowOpacity: 0.14, shadowRadius: 28, shadowOffset: { width: 0, height: 12 }, elevation: 8 },
  none: { shadowOpacity: 0, elevation: 0 },
} as const;

/** Icon sizes: inline with text, in rows and buttons, and feature icons in a circle. */
export const iconSize = { inline: 16, row: 20, feature: 22 } as const;

/** Minimum touch target (WCAG / platform guidelines). */
export const HIT = 44;
