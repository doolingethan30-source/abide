import { ReactNode, useEffect, useState } from 'react';
import { Animated, Modal, Platform, ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CycleDay, Insight } from '@/content/cycleDays';
import { LEVEL_LABEL } from '@/content/cycleDays';
import { InsightTopic, LEVEL_FILL, topicOf, TOPICS, trendOf, windowDays } from '@/domain/insightTopics';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { withAlpha } from '@/theme/glass';
import { ease } from '@/theme/motion';
import { useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';
import { FadeIn, Stagger } from './FadeIn';
import { Glyph } from './Glyph';
import { Icon, IconName } from './Icon';
import { CoverGround, Float, toneColors, TopicArt, TopicBadge } from './InsightArt';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type Tone = 'sage' | 'blush' | 'lavender';

/* ------------------------------------------------------------------------ */
/* The four daily insight cards                                              */
/* ------------------------------------------------------------------------ */

export interface InsightTile {
  id: string;
  /** "Her", "You" or "Both" */
  who: string;
  title: string;
  icon: IconName;
  /** what it is about, which decides its illustration */
  topic: InsightTopic;
  tone: Tone;
  /** a small line on the card, e.g. "Day 14 · Ovulation" */
  meta?: string | null;
  /** what opens when tapped */
  sheet: { title: string; lead?: string | null; body: ReactNode };
}

/** Each card has its own silhouette, like cut paper: petal, leaf, pebble, arch. */
const SHAPES: ViewStyle[] = [
  { borderTopLeftRadius: 40, borderTopRightRadius: 40, borderBottomLeftRadius: 40, borderBottomRightRadius: 120 },
  { borderTopLeftRadius: 120, borderTopRightRadius: 36, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  { borderTopLeftRadius: 36, borderTopRightRadius: 36, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  { borderTopLeftRadius: 36, borderTopRightRadius: 100, borderBottomLeftRadius: 52, borderBottomRightRadius: 36 },
];

const SHORT = 148;
const GAP = 12;

function InsightCard({ tile, shape, height, featured, onPress }: { tile: InsightTile; shape: ViewStyle; height: number; featured?: boolean; onPress: () => void }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, tile.tone);
  const art = featured ? 168 : height > SHORT + 20 ? 124 : 92;
  return (
    <PressableScale
      scaleTo={0.97}
      haptic="select"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${tile.who}: ${tile.title}`}
      accessibilityHint="Opens today’s insight"
      style={[styles.card, shape, { height }]}
    >
      <CoverGround tone={tile.tone} variant={featured ? 0 : tile.title.length % 3} />
      <Float style={[styles.cardArt, { right: featured ? -10 : -14, top: featured ? 6 : -6 }]} amount={featured ? 6 : 4} period={featured ? 5200 : 4400 + (tile.title.length % 5) * 300}>
        <TopicArt topic={tile.topic} size={art} tone={tile.tone} />
      </Float>
      <View style={[styles.who, { backgroundColor: withAlpha(c.surfaceRaised, 0.72) }, !featured && height > SHORT + 20 && { marginLeft: 30, marginTop: 8 }]}>
        <Icon name={tile.icon} size={13} color={tile.tone === 'sage' ? 'sageInk' : tile.tone === 'lavender' ? 'lavenderInk' : 'blushDeep'} />
        <Text variant="eyebrow" style={{ color: t.ink }}>{tile.who}</Text>
      </View>
      <View style={styles.cardFoot}>
        {!!tile.meta && featured && <Text variant="smallMedium" style={{ color: t.ink }}>{tile.meta}</Text>}
        <Text variant={featured ? 'title' : 'heading'} style={featured ? styles.featTitle : styles.cardTitle} numberOfLines={featured ? 3 : 4}>{tile.title}</Text>
        {featured && (
          <View style={styles.readRow}>
            <Text variant="smallMedium" style={{ color: t.ink }}>Read today’s page</Text>
            <View style={[styles.go, { backgroundColor: c.text }]}>
              <Icon name="arrow-right" size={14} color="background" />
            </View>
          </View>
        )}
      </View>
      {!featured && (
        <View style={[styles.goCorner, { backgroundColor: withAlpha(c.surfaceRaised, 0.72) }]}>
          <Icon name="arrow-up-right" size={14} color="text" />
        </View>
      )}
    </PressableScale>
  );
}

/**
 * Shared daily insights as a magazine spread: one large feature, then
 * smaller pieces of different shapes and heights, each with its own
 * illustration. Each opens a full-page article.
 */
export function InsightsSection({ tiles }: { tiles: InsightTile[] }) {
  const styles = useThemed(makeStyles);
  const [open, setOpen] = useState<InsightTile | null>(null);
  const [first, ...rest] = tiles;
  if (!first) return null;
  const tall = rest.length === 3;
  return (
    <>
      <View style={styles.spread}>
        <FadeIn delay={0}>
          <InsightCard tile={first} shape={SHAPES[0]} height={236} featured onPress={() => setOpen(first)} />
        </FadeIn>
        {tall ? (
          <View style={styles.cols}>
            <FadeIn delay={90} style={styles.col}>
              <InsightCard tile={rest[0]} shape={SHAPES[1]} height={SHORT * 2 + GAP} onPress={() => setOpen(rest[0])} />
            </FadeIn>
            <View style={styles.col}>
              <FadeIn delay={170}>
                <InsightCard tile={rest[1]} shape={SHAPES[2]} height={SHORT} onPress={() => setOpen(rest[1])} />
              </FadeIn>
              <FadeIn delay={250}>
                <InsightCard tile={rest[2]} shape={SHAPES[3]} height={SHORT} onPress={() => setOpen(rest[2])} />
              </FadeIn>
            </View>
          </View>
        ) : (
          rest.map((t, i) => (
            <FadeIn key={t.id} delay={90 * (i + 1)}>
              <InsightCard tile={t} shape={SHAPES[(i + 1) % SHAPES.length]} height={SHORT} onPress={() => setOpen(t)} />
            </FadeIn>
          ))
        )}
      </View>
      <InsightSheet tile={open} onClose={() => setOpen(null)} />
    </>
  );
}

/* ------------------------------------------------------------------------ */
/* The article that opens                                                    */
/* ------------------------------------------------------------------------ */

/** A full-page article: a painted cover with the title, then designed sections. */
function InsightSheet({ tile, onClose }: { tile: InsightTile | null; onClose: () => void }) {
  const styles = useThemed(makeStyles);
  const insets = useSafeAreaInsets();
  const { solid: c } = useTheme();
  // Keep the last tile while the sheet slides away, so the cover never goes blank.
  const [shown, setShown] = useState<InsightTile | null>(tile);
  if (tile && tile !== shown) setShown(tile);
  const t = shown ? toneColors(c, shown.tone) : null;
  return (
    <Modal visible={!!tile} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.sheet, Platform.OS === 'android' && { paddingTop: insets.top }]}>
        {shown && t && (
          <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + space.xxl }} showsVerticalScrollIndicator={false}>
            <View style={styles.cover}>
              <CoverGround tone={shown.tone} variant={1} />
              <Float style={styles.coverArt} amount={7} period={5600}>
                <TopicArt topic={shown.topic} size={230} tone={shown.tone} />
              </Float>
              <View style={styles.coverTop}>
                <View style={[styles.who, { backgroundColor: withAlpha(c.surfaceRaised, 0.75) }]}>
                  <Icon name={shown.icon} size={13} color={shown.tone === 'sage' ? 'sageInk' : shown.tone === 'lavender' ? 'lavenderInk' : 'blushDeep'} />
                  <Text variant="eyebrow" style={{ color: t.ink }}>{shown.who}</Text>
                </View>
                <PressableScale onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} scaleTo={0.9} style={[styles.close, { backgroundColor: withAlpha(c.surfaceRaised, 0.85) }]}>
                  <Icon name="x" size={20} />
                </PressableScale>
              </View>
              <View style={styles.coverFoot}>
                {!!shown.meta && <Text variant="smallMedium" style={{ color: t.ink }}>{shown.meta}</Text>}
                <Text variant="display" accessibilityRole="header" style={styles.coverTitle}>{shown.sheet.title}</Text>
              </View>
            </View>
            <View style={styles.article}>
              <Stagger>
                {!!shown.sheet.lead && <PullFact tone={shown.tone}>{shown.sheet.lead}</PullFact>}
                {shown.sheet.body}
              </Stagger>
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

/* ------------------------------------------------------------------------ */
/* Designed sections                                                         */
/* ------------------------------------------------------------------------ */

/** A highlighted sentence set large in the serif, with a coloured rule, like a magazine pull-quote. */
export function PullFact({ children, tone = 'lavender' }: { children: ReactNode; tone?: Tone }) {
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  return (
    <View style={styles.pull}>
      <View style={[styles.pullRule, { backgroundColor: t.accent }]} />
      <Text variant="heading" style={styles.pullText}>{children}</Text>
    </View>
  );
}

/** A small caption above a group of cards, with a hairline running out to the edge. */
export function Kicker({ children, tone = 'sage' }: { children: ReactNode; tone?: Tone }) {
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  return (
    <View style={styles.kicker}>
      <Text variant="eyebrow" style={{ color: t.ink }}>{children}</Text>
      <View style={[styles.kickerLine, { backgroundColor: c.line }]} />
    </View>
  );
}

function Meter({ name, level, color, delay }: { name: string; level: CycleDay['hormones']['oestrogen']; color: string; delay: number }) {
  const styles = useThemed(makeStyles);
  const reduce = useReduceMotion();
  const fill = LEVEL_FILL[level];
  const [v] = useState(() => new Animated.Value(reduce ? fill : 0));
  useEffect(() => {
    if (reduce) {
      v.setValue(fill);
      return;
    }
    const a = Animated.timing(v, { toValue: fill, duration: 900, delay: 250 + delay, easing: ease.out, useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [v, fill, reduce, delay]);
  const trend = trendOf(level);
  return (
    <View style={styles.meter}>
      <View style={styles.meterHead}>
        <Text variant="bodyMedium">{name}</Text>
        <View style={styles.meterLevel}>
          <Icon name={trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'minus'} size={15} color="textMuted" />
          <Text variant="smallMedium" color="textMuted">{LEVEL_LABEL[level]}</Text>
        </View>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: color, width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
        {[0.25, 0.5, 0.75].map((x) => (
          <View key={x} style={[styles.tick, { left: `${x * 100}%` }]} />
        ))}
      </View>
    </View>
  );
}

/** Oestrogen and progesterone as two soft gauges that fill in, with what is happening and why. */
export function HormoneMeters({ day }: { day: CycleDay }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, 'lavender');
  return (
    <View
      style={styles.hormones}
      accessible
      accessibilityLabel={`Oestrogen ${LEVEL_LABEL[day.hormones.oestrogen]}. Progesterone ${LEVEL_LABEL[day.hormones.progesterone]}. ${day.hormones.note}`}
    >
      <CoverGround tone="lavender" variant={2} />
      <View style={styles.hormonesHead}>
        <TopicArt topic="hormones" size={54} tone="lavender" />
        <View style={styles.flex}>
          <Text variant="eyebrow" style={{ color: t.ink }}>Hormones today</Text>
          <Text variant="heading">What’s moving in her body</Text>
        </View>
      </View>
      <Meter name="Oestrogen" level={day.hormones.oestrogen} color={c.blushDeep} delay={0} />
      <Meter name="Progesterone" level={day.hormones.progesterone} color={c.lavenderInk} delay={140} />
      <Text variant="small" color="textMuted" style={styles.italic}>{day.hormones.note}</Text>
    </View>
  );
}

/** "What she may notice": every line is its own little card with a drawing for its topic. */
export function SymptomCards({ items, heading = 'What she may notice' }: { items: Insight[]; heading?: string }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  return (
    <View style={styles.group}>
      <Kicker tone="blush">{heading}</Kicker>
      {items.map((x, i) => {
        const topic = topicOf(x.text, x.why);
        const meta = TOPICS[topic];
        const t = toneColors(c, meta.tone);
        return (
          <FadeIn key={x.text} delay={Math.min(i, 5) * 70}>
            <View style={[styles.symptom, { borderColor: c.line, backgroundColor: c.surfaceRaised }]}>
              <TopicBadge topic={topic} size={68} tone={meta.tone} />
              <View style={styles.flex}>
                <Text variant="eyebrow" style={{ color: t.ink }}>{meta.label}</Text>
                <Text variant="bodyMedium" style={styles.symptomTitle}>{x.text}</Text>
                <Text variant="small" color="textMuted">{x.why}</Text>
              </View>
            </View>
          </FadeIn>
        );
      })}
    </View>
  );
}

/** Ideas as a numbered editorial list: a serif numeral, then the line. */
export function ActionList({ items, tone = 'blush' }: { items: string[]; tone?: Tone }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  return (
    <View style={styles.group}>
      {items.map((a, i) => (
        <FadeIn key={a} delay={Math.min(i, 5) * 70}>
          <View style={[styles.action, { backgroundColor: c.surfaceRaised, borderColor: c.line }]}>
            <View style={[styles.num, { backgroundColor: t.from }]}>
              <Text variant="heading" style={{ color: t.ink }}>{i + 1}</Text>
            </View>
            <Text style={styles.flex}>{a}</Text>
          </View>
        </FadeIn>
      ))}
    </View>
  );
}

/** A date idea set large, like the line on a postcard. */
export function DateIdeaBlock({ idea, note }: { idea: string; note: string }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, 'lavender');
  return (
    <View style={styles.postcard}>
      <CoverGround tone="blush" variant={2} />
      <View style={styles.stamp}>
        <Glyph name="sparkle" size={20} color="lavenderInk" />
      </View>
      <Text variant="eyebrow" style={{ color: t.ink }}>Tonight, perhaps</Text>
      <Text variant="title" style={styles.postcardText}>{idea}</Text>
      <View style={[styles.postcardRule, { backgroundColor: c.line }]} />
      <Text color="textMuted">{note}</Text>
    </View>
  );
}

/** His daily questions as soft tick cards. Ticks live only on this screen; nothing is saved or seen. */
export function CheckInCards({ questions, note }: { questions: string[]; note: string }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const [done, setDone] = useState<Record<string, boolean>>({});
  return (
    <View style={styles.group}>
      <Text color="textMuted">{note}</Text>
      {questions.map((q, i) => {
        const on = !!done[q];
        return (
          <FadeIn key={q} delay={Math.min(i, 5) * 70}>
            <PressableScale
              scaleTo={0.98}
              haptic="select"
              onPress={() => setDone((d) => ({ ...d, [q]: !d[q] }))}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={q}
              style={[styles.action, { backgroundColor: on ? c.sage : c.surfaceRaised, borderColor: on ? c.sage : c.line }]}
            >
              <View style={[styles.tick2, { borderColor: on ? c.sageInk : c.textFaint, backgroundColor: on ? c.sageInk : 'transparent' }]}>
                {on && <Icon name="check" size={15} color="background" />}
              </View>
              <Text style={styles.flex}>{q}</Text>
            </PressableScale>
          </FadeIn>
        );
      })}
    </View>
  );
}

/* ------------------------------------------------------------------------ */
/* Page-level insight cards                                                  */
/* ------------------------------------------------------------------------ */

/** "Today in her cycle": a feature with a painted cover; it opens to the whole guide and the hormone gauges. */
export function GuideFeature({
  tone,
  fresh,
  title,
  lead,
  rest,
  day,
  open,
  onToggle,
}: {
  tone: Tone;
  fresh: string;
  title: string;
  lead: string;
  /** the full text, shown when opened */
  rest: string;
  day: CycleDay;
  open: boolean;
  onToggle: () => void;
}) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  return (
    <PressableScale scaleTo={0.985} onPress={onToggle} accessibilityRole="button" accessibilityHint={open ? 'Shows less' : 'Shows the whole page'} style={[styles.feature, SHAPES[0]]}>
      <CoverGround tone={tone} variant={0} />
      <Float style={styles.featureArt} amount={5} period={5000}>
        <TopicArt topic="hormones" size={140} tone={tone} />
      </Float>
      <View style={styles.freshRow}>
        <View style={[styles.freshDot, { backgroundColor: t.accent }]} />
        <Text variant="eyebrow" style={{ color: t.ink }}>{fresh}</Text>
      </View>
      <Text variant="title" style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureBody}>{open ? rest : lead}</Text>
      {open && (
        <FadeIn>
          <HormoneMeters day={day} />
        </FadeIn>
      )}
      <View style={[styles.pill, { backgroundColor: withAlpha(c.surfaceRaised, 0.8) }]}>
        <Icon name={open ? 'chevron-up' : 'book-open'} size={15} color={tone === 'sage' ? 'sageInk' : tone === 'lavender' ? 'lavenderInk' : 'blushDeep'} />
        <Text variant="smallMedium" style={{ color: t.ink }}>{open ? 'Show less' : 'Read her guide for today'}</Text>
      </View>
    </PressableScale>
  );
}

/** The fertile window: her dates large in the serif, with a row of days. */
export function FertileWindowCard({ start, end, startLabel, endLabel, caption }: { start: string; end: string; startLabel: string; endLabel: string; caption: string }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, 'sage');
  const n = windowDays(start, end);
  return (
    <View style={[styles.window, SHAPES[3]]}>
      <CoverGround tone="sage" variant={1} />
      <Float style={styles.windowArt} amount={4} period={5200}>
        <TopicArt topic="fertility" size={116} tone="sage" />
      </Float>
      <Text variant="eyebrow" style={{ color: t.ink }}>Estimated fertile window</Text>
      <View accessible accessibilityLabel={`${startLabel} to ${endLabel}`} style={styles.dates}>
        <Text variant="title">{startLabel}</Text>
        <Text variant="small" color="textMuted" style={styles.italic}>to</Text>
        <Text variant="title">{endLabel}</Text>
      </View>
      {n > 0 && n <= 10 && (
        <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {Array.from({ length: n }, (_, i) => {
            const peak = n === 7 && i === 5;
            return <View key={i} style={[styles.dayDot, peak ? { backgroundColor: c.blushDeep, width: 18, height: 18, borderRadius: 9 } : { backgroundColor: t.ink, opacity: 0.45 + (i / n) * 0.4 }]} />;
          })}
        </View>
      )}
      <Text variant="caption" color="textMuted">{caption}</Text>
    </View>
  );
}

/** How she is feeling: soft pills, each tinted by what it is about. */
export function FeelingsCard({ title, feelings }: { title: string; feelings: string[] }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, 'lavender');
  return (
    <View style={[styles.window, SHAPES[1]]}>
      <CoverGround tone="lavender" variant={0} />
      <Float style={styles.windowArt} amount={4} period={4600}>
        <TopicArt topic="mood" size={104} tone="lavender" />
      </Float>
      <Text variant="eyebrow" style={{ color: t.ink }}>From her check-in</Text>
      <Text variant="title" style={styles.feelTitle}>{title}</Text>
      <View style={styles.pills}>
        {feelings.map((f, i) => {
          const topic = topicOf(f);
          const tone = TOPICS[topic].tone;
          const tc = toneColors(c, tone);
          return (
            <FadeIn key={f} delay={Math.min(i, 8) * 60} rise={8}>
              <View style={[styles.feelPill, { backgroundColor: withAlpha(c.surfaceRaised, 0.8) }]}>
                <View style={[styles.feelDot, { backgroundColor: tc.accent }]} />
                <Text variant="smallMedium">{f}</Text>
              </View>
            </FadeIn>
          );
        })}
      </View>
    </View>
  );
}

/** Signs that need help: calm, clear and impossible to miss. Never hidden behind anything. */
export function WatchCard({ items }: { items: string[] }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  return (
    <View style={[styles.watch, { backgroundColor: c.blush, borderColor: c.danger }]}>
      <View style={styles.watchHead}>
        <View style={[styles.watchIcon, { backgroundColor: c.surfaceRaised }]}>
          <Icon name="alert-triangle" size={18} color="danger" />
        </View>
        <Text variant="heading" color="danger" accessibilityRole="header">Watch for these signs</Text>
      </View>
      {items.map((w) => (
        <View key={w} style={styles.watchRow}>
          <View style={[styles.watchBullet, { backgroundColor: c.danger }]} />
          <Text style={styles.flex}>{w}</Text>
        </View>
      ))}
    </View>
  );
}

/** "Pray for her": a quiet lavender page with the prayer set large. */
export function PrayerCard({ prayer, action }: { prayer: string; action?: ReactNode }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, 'lavender');
  return (
    <View style={[styles.window, SHAPES[3], styles.prayer]}>
      <CoverGround tone="lavender" variant={2} />
      <Float style={styles.windowArt} amount={3} period={6000}>
        <TopicArt topic="sleep" size={100} tone="lavender" />
      </Float>
      <View style={styles.freshRow}>
        <Glyph name="pray" size={18} color="lavenderInk" />
        <Text variant="eyebrow" style={{ color: t.ink }}>Pray for her</Text>
      </View>
      <Text variant="verse" style={styles.prayerText}>{prayer}</Text>
      {action}
    </View>
  );
}

/** "How to love her this week": a lead line, then numbered ideas. */
export function WeekLoveCard({ eyebrow, title, summary, actions }: { eyebrow: string; title: string; summary: string; actions: string[] }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, 'blush');
  return (
    <View style={[styles.love, { backgroundColor: c.surfaceRaised, borderColor: c.line }]}>
      <View style={styles.loveHead}>
        <View style={styles.flex}>
          <Text variant="eyebrow" style={{ color: t.ink }}>{eyebrow}</Text>
          <Text variant="title">{title}</Text>
        </View>
        <TopicArt topic="breasts" size={64} tone="blush" />
      </View>
      <Text color="textMuted">{summary}</Text>
      <ActionList items={actions} />
    </View>
  );
}

const makeStyles = (c: Palette) => StyleSheet.create({
  flex: { flex: 1 },
  italic: { fontStyle: 'italic' },
  group: { gap: space.sm },

  spread: { gap: GAP },
  cols: { flexDirection: 'row', gap: GAP },
  col: { flex: 1, gap: GAP },
  card: { overflow: 'hidden', padding: space.md, justifyContent: 'space-between', borderWidth: StyleSheet.hairlineWidth, borderColor: c.line },
  cardArt: { position: 'absolute' },
  who: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  cardFoot: { gap: 4 },
  cardTitle: { fontSize: 19, lineHeight: 24, maxWidth: '88%' },
  featTitle: { fontSize: 29, lineHeight: 34, maxWidth: '82%' },
  readRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: 4 },
  go: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  goCorner: { position: 'absolute', right: space.sm, bottom: space.sm, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },

  sheet: { flex: 1, backgroundColor: c.background },
  cover: { height: 330, overflow: 'hidden', borderBottomLeftRadius: 56, borderBottomRightRadius: 56, padding: space.gutter, justifyContent: 'space-between' },
  coverArt: { position: 'absolute', right: -34, top: 36 },
  coverTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: space.xs },
  close: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  coverFoot: { gap: 6, paddingBottom: space.xs },
  coverTitle: { fontSize: 36, lineHeight: 42, maxWidth: '84%' },
  article: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.md },

  meter: { gap: 8 },
  meterHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meterLevel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  track: { height: 14, borderRadius: 7, backgroundColor: withAlpha(c.surfaceRaised, 0.8), overflow: 'hidden', justifyContent: 'center' },
  fill: { height: 14, borderRadius: 7 },
  tick: { position: 'absolute', top: 4, bottom: 4, width: StyleSheet.hairlineWidth, backgroundColor: c.line },
  hormones: { overflow: 'hidden', borderRadius: radius.md, padding: space.cardLg, gap: space.md },
  hormonesHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },

  symptom: { flexDirection: 'row', gap: space.md, alignItems: 'center', borderRadius: radius.md, padding: space.sm, paddingRight: space.md, borderWidth: StyleSheet.hairlineWidth },
  symptomTitle: { fontSize: 17, lineHeight: 23, marginBottom: 2 },
  action: { flexDirection: 'row', alignItems: 'center', gap: space.md, borderRadius: radius.md, padding: space.md, borderWidth: StyleSheet.hairlineWidth },
  num: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  tick2: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },

  postcard: { overflow: 'hidden', borderRadius: radius.lg, padding: space.cardLg, gap: space.sm },
  stamp: { alignSelf: 'flex-end', width: 44, height: 52, borderRadius: 8, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.lavenderInk, alignItems: 'center', justifyContent: 'center', marginBottom: -space.xs },
  postcardText: { fontSize: 30, lineHeight: 37 },
  postcardRule: { height: StyleSheet.hairlineWidth, marginVertical: 4 },

  feature: { overflow: 'hidden', padding: space.cardLg, gap: space.sm, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line },
  featureArt: { position: 'absolute', right: -22, top: -6, opacity: 0.9 },
  featureTitle: { maxWidth: '72%' },
  featureBody: { color: c.text, lineHeight: 25 },
  freshRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  freshDot: { width: 7, height: 7, borderRadius: 4 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, marginTop: 4 },

  window: { overflow: 'hidden', padding: space.cardLg, gap: space.sm, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line },
  windowArt: { position: 'absolute', right: -14, top: -4 },
  dates: { gap: 0, maxWidth: '70%' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 4 },
  dayDot: { width: 12, height: 12, borderRadius: 6 },
  feelTitle: { maxWidth: '72%' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, marginTop: 4 },
  feelPill: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill },
  feelDot: { width: 8, height: 8, borderRadius: 4 },

  watch: { borderRadius: radius.md, borderWidth: 1, padding: space.cardLg, gap: space.sm },
  watchHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  watchIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  watchRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  watchBullet: { width: 6, height: 6, borderRadius: 3, marginTop: 10 },

  prayer: { paddingRight: space.cardLg },
  prayerText: { maxWidth: '92%' },

  love: { borderRadius: radius.lg, padding: space.cardLg, gap: space.md, borderWidth: StyleSheet.hairlineWidth },
  loveHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});

const styles = StyleSheet.create({
  pull: { flexDirection: 'row', gap: space.md },
  pullRule: { width: 3, borderRadius: 2 },
  pullText: { flex: 1, fontSize: 22, lineHeight: 31, fontStyle: 'italic' },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xs },
  kickerLine: { flex: 1, height: StyleSheet.hairlineWidth },
});
