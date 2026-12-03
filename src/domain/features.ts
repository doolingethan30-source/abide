/**
 * Free and Premium: the one place that decides who can use what.
 *
 * FREE, always: tracking (periods, predictions, the calendar, logging,
 * period reminders, PIN lock) and learning (body and mood guides, symptom
 * guides, the daily cycle guide's education, phase guides, weekly reads, and
 * general life-stage, endometriosis and PCOS information).
 *
 * SAFETY is not a feature and is never gated: warning signs, "get help now"
 * lists, helplines and emergency numbers show to everyone, everywhere,
 * including inside Premium screens.
 *
 * PREMIUM: everything else (the daily verse, encouragement and prayers,
 * prayer requests and journal, devotionals, reading plans,
 * worship songs, saved verses, Steady my heart, life-stage personalisation,
 * relationship guidance, partner sharing, insights, condition summaries,
 * themes and personal reminder messages).
 *
 * Access comes ONLY from a verified "premium" entitlement (RevenueCat, or the
 * server's record of it), including during a store free trial. To move a
 * feature between tiers, change FEATURE_TIER.
 */
export type Tier = 'free' | 'premium';

export const FEATURE_TIER = {
  // Tracking
  calendar: 'free',
  daily_log: 'free',
  predictions: 'free',
  period_reminders: 'free',
  /** one of the 182 daily messages, by cycle phase */
  daily_messages: 'premium',
  pin_lock: 'free',
  // Learning
  symptom_guides: 'free',
  cycle_education: 'free',
  learn_articles: 'free',
  resources: 'free',
  stage_info: 'free',
  condition_info: 'free',
  // Premium
  daily_verse: 'premium',
  translations: 'premium',
  encouragement: 'premium',
  tailored_prayers: 'premium',
  journal_prompts: 'premium',
  prayer_requests: 'premium',
  devotionals: 'premium',
  reading_plans: 'premium',
  /** the hub itself is open to all; its Premium parts carry their own lock */
  your_space: 'free',
  worship_songs: 'premium',
  saved_verses: 'premium',
  steady: 'premium',
  life_stages: 'premium',
  relationship: 'premium',
  partner_sharing: 'premium',
  insights: 'premium',
  condition_summaries: 'free',
  custom_themes: 'premium',
  /** food by cycle phase */
  eat_by_phase: 'free',
  /** food by how she feels */
  eat_by_feeling: 'premium',
  /** today's workout */
  move_today: 'free',
  /** every exercise, with easier and harder options */
  move_library: 'premium',
  tips: 'premium',
  weekly_articles: 'premium',
  myth_quiz: 'premium',
  /** the cubes under the Today calendar */
  discover_cubes: 'premium',
  /** the note when her period is late */
  late_period_note: 'premium',
  /** her photos behind every screen */
  outdoor_mode: 'premium',
  /** the Wednesday workout or food notification */
  move_eat_nudges: 'premium',
  /** trial-ending and renewal reminders (only exist with a subscription) */
  billing_reminders: 'premium',
  /** life-stage check-ins (pregnancy, after birth, menopause) */
  personal_reminders: 'premium',
} as const satisfies Record<string, Tier>;

export type Feature = keyof typeof FEATURE_TIER;

/** The only check screens use: can she use this feature right now? */
export function hasAccess(feature: Feature, premium: boolean): boolean {
  return FEATURE_TIER[feature] === 'free' || premium;
}

export const PREMIUM_FEATURES: ReadonlySet<Feature> = new Set(
  (Object.keys(FEATURE_TIER) as Feature[]).filter((f) => FEATURE_TIER[f] === 'premium'),
);

export const ALWAYS_FREE_LINE = 'Track your cycle and learn about your body, free always.';

export const FREE_FEATURES_SUMMARY = [
  'Period tracking, predictions and the cycle calendar',
  'Log periods, symptoms and moods',
  'Period reminders and PIN lock',
  'Food ideas for each cycle phase and today’s workout',
  'Body and mood guides, and symptom guides with when to see a doctor',
  'Your daily cycle guide and reads on hormones, sleep, rest and body image',
  'General pregnancy, after-birth, menopause, endometriosis and PCOS information, with your endometriosis and PCOS summaries',
  'Every safety and urgent-help message, always',
] as const;

export const PREMIUM_BENEFITS = [
  { icon: 'sun', title: 'Daily Bible verse and translations', body: 'Scripture for each day of your cycle with a reflection, in the translation you prefer.' },
  { icon: 'feather', title: 'Encouragement and prayer for what you log', body: 'A word and a prayer written for how you are, plus prayer requests and your prayer journal.' },
  { icon: 'book-open', title: 'Devotionals, journaling and reading plans', body: 'Cycle-phase devotionals, a daily journaling prompt and every Bible reading plan.' },
  { icon: 'compass', title: 'Worship and Steady my heart', body: 'Worship songs for how you feel, saved verses, Steady my heart and care check-ins.' },
  { icon: 'heart', title: 'Relationships and partner sharing', body: 'Guidance for your season, “this week in your cycle”, and (18 and older) sharing only what you choose with your partner.' },
  { icon: 'bar-chart-2', title: 'Insights and life-stage personalisation', body: 'Patterns across your cycles, endometriosis and PCOS summaries, and a guide personalised to pregnancy, after birth or menopause.' },
  { icon: 'smile', title: 'Daily messages and weekly reads', body: 'A daily message to encourage you or make you smile, the weekly articles, and a myth-or-fact quiz for each phase.' },
  { icon: 'activity', title: 'Food, movement and tips', body: 'Food for how you feel, the full library of moves, tips for every season and the Discover cubes on Today.' },
  { icon: 'droplet', title: 'Custom themes', body: 'Your colours for the whole app and home-screen widget, light and dark.' },
] as const;
