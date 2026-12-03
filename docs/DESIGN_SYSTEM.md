# Abide design system

An editorial wellness journal: warm cream paper, cards like fine stationery,
sage, mauve and lavender as quiet accents, a serif for titles and a clean sans
for reading. Deep plum at night. Decoration is botanical line art, used
sparingly. Never emoji in the interface.

## Tokens (`src/theme/tokens.ts`, `src/theme/palette.ts`)

| Token | Use |
|---|---|
| `palette` (light) | cream `background`, raised `surfaceRaised` cards, `sage`/`blush` (mauve)/`lavender` tints with their `…Ink` text colours, plum-ink `primary` |
| `palette` (dark) | deep plum `background`, muted purple `surface`, dusty pink accents, a little sage for fertile days |
| `type` | `display` (tab titles), `title` (screen titles), `heading` (sections), `lead`, `body`, `small`, `caption`, `eyebrow` (small capitals), `verse` |
| `space` | `gutter` 20 page edge; `card` / `cardLg` padding; 4-pt steps |
| `radius` | `sm` fields, `md` cards, `lg` large cards and groups, `xl` sheets, `pill` controls |
| `elevation` | `card`: hairline edge + softest shadow (light only); `float` for banners |
| `iconSize` | 16 inline, 20 rows, 22 feature |

Custom themes still build every colour from the roles she picks, with contrast checks.

## Components

- **Screens:** `Screen`, `PageTitle` (main tabs), `ScreenHeader` (pushed screens: round back button, eyebrow, large title, lead), `SectionTitle`, `Eyebrow`
- **Cards:** `Surface` (plain = stationery; `sage`/`blush`/`lavender` = something special, flat), `RowGroup` + `Row` (with `IconBadge`), `ToggleRow`
- **Input:** `Field` (focus ring), `Chips`, `Checkbox`, `DateField`, `Slider`, `Button` (`primary`, `secondary`, `quiet`, `danger`)
- **Overlays:** `Sheet` (the one bottom sheet), `HelpNowButton` (urgent dialog)
- **States:** `Loading`, `ErrorState`, `EmptyState` (with a botanical drawing)
- **Daily insights (partner home):** `InsightsSection` (magazine spread of cut-paper cards), full-page articles, `HormoneMeters`, `SymptomCards`, `GuideFeature`, `FertileWindowCard`, `FeelingsCard`, `WatchCard`, `PrayerCard`; each topic (hormones, cravings, mood, sleep, aches, energy, fertility…) has its own drawing via `TopicArt`, chosen by `topicOf()` in `src/domain/insightTopics.ts`
- **Illustration:** `Botanical` (sprig, olive, lily, bloom, moon, seed, fern, nest, sun, branch), `SeasonArt` (editorial panel), `Glyph` (poke, hug, pray, sparkle, filled star; matches Feather icons)
- **Icons:** Feather everywhere, 2px stroke; `Glyph` fills the gaps.

## Motion (`src/theme/motion.ts`)

Gentle and short: pages settle in (`FadeIn`), presses spring back softly,
botanical art drifts very slowly, love bursts for pokes. Everything respects
Reduce Motion.

## Rules

1. Colours, sizes and radii come from tokens, never hard-coded in screens.
2. Plain cards are `Surface` with no tone; use a tint only to mark something special.
3. Every pushed screen starts with `ScreenHeader` (with an eyebrow); every main tab with `PageTitle`.
4. One sheet: `Sheet`. One empty state: `EmptyState`.
5. No emoji in the interface. Use `Botanical`, `Glyph` or Feather icons.
