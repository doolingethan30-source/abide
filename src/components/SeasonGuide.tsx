import { useEffect, useState } from 'react';
import { Animated, Easing, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PARTNER_SEASONS, PartnerSeason, SeasonKey } from '@/content/partnerSeasons';
import type { Phase } from '@/domain/cycle';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { withAlpha } from '@/theme/glass';
import { useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';
import { Glyph } from './Glyph';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { SeasonArt } from './SeasonArt';
import { Sheet } from './Sheet';
import { Surface } from './Surface';
import { Text } from './Text';

type Tab = 'body' | 'heart' | 'help' | 'avoid';
const TABS: { id: Tab; label: string }[] = [
  { id: 'body', label: 'Her body' },
  { id: 'heart', label: 'Her heart' },
  { id: 'help', label: 'How to help' },
  { id: 'avoid', label: 'What to avoid' },
];


function SeasonDetail({ season }: { season: PartnerSeason }) {
  const styles = useThemed(makeStyles);
  const reduce = useReduceMotion();
  const [tab, setTab] = useState<Tab>('body');
  const [v] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduce) return;
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [tab, v, reduce]);
  const items = tab === 'body' ? season.feelsBody : tab === 'heart' ? season.feelsHeart : tab === 'help' ? season.helps : season.avoid;
  const bullet = tab === 'avoid' ? 'x' : tab === 'help' ? 'check' : 'circle';
  return (
    <>
      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map((t) => (
          <PressableScale
            key={t.id}
            scaleTo={0.94}
            haptic="select"
            onPress={() => setTab(t.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t.id }}
            style={[styles.tab, tab === t.id && styles.tabOn]}
          >
            <Text variant="smallMedium" color={tab === t.id ? 'onPrimary' : 'text'}>{t.label}</Text>
          </PressableScale>
        ))}
      </View>
      <Animated.View style={{ gap: space.xs, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
        {tab === 'body' && <Text variant="small" color="textMuted">What she may feel in her body:</Text>}
        {tab === 'heart' && <Text variant="small" color="textMuted">What she may feel inside:</Text>}
        {items.map((x) => (
          <View key={x} style={styles.row}>
            <View style={styles.bullet}>
              <Icon name={bullet} size={bullet === 'circle' ? 7 : 15} color={tab === 'avoid' ? 'danger' : 'sageInk'} />
            </View>
            <Text style={styles.flex}>{x}</Text>
          </View>
        ))}
      </Animated.View>
    </>
  );
}

/**
 * "What she's going through": a picture of her season, what's happening in
 * her body, how she may feel (body and heart), how to help, what to avoid,
 * a prayer, and what's coming next.
 */
export function SeasonGuide({ season: key, dayLine }: { season: SeasonKey; dayLine?: string | null }) {
  const styles = useThemed(makeStyles);
  const season = PARTNER_SEASONS[key];
  return (
    <Surface size="lg" style={styles.card}>
      <SeasonArt season={key} height={168} rounded={radius.md} />
      <View style={styles.titleBlock}>
        <Text variant="eyebrow" color="textMuted">What she’s going through{dayLine ? ` · ${dayLine}` : ''}</Text>
        <Text variant="title">{season.name}</Text>
      </View>
      <Text variant="bodyMedium">{season.tagline}</Text>
      <Text color="textMuted">{season.body}</Text>
      <SeasonDetail season={season} />
      <View style={styles.pray}>
        <View style={styles.row}>
          <Glyph name="pray" size={18} color="lavenderInk" />
          <Text variant="eyebrow" color="lavenderInk">Pray for her</Text>
        </View>
        <Text variant="verse">{season.pray}</Text>
      </View>
      <View style={styles.next}>
        <Icon name="arrow-right-circle" size={18} color="sageInk" />
        <Text variant="small" style={styles.flex}><Text variant="smallMedium">Coming next: </Text>{season.next}</Text>
      </View>
    </Surface>
  );
}

const CYCLE_SEASONS: SeasonKey[] = ['menstrual', 'follicular', 'ovulation', 'luteal', 'premenstrual'];

/** "Her cycle, explained": every season, with a picture, to learn at his pace. */
export function LearnHerCycle({ current }: { current?: SeasonKey | null }) {
  const styles = useThemed(makeStyles);
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<SeasonKey | null>(null);
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.learnRow}>
        {CYCLE_SEASONS.map((k) => {
          const s = PARTNER_SEASONS[k];
          return (
            <PressableScale key={k} scaleTo={0.96} haptic="select" onPress={() => setOpen(k)} accessibilityRole="button" accessibilityLabel={`${s.name}. ${s.tagline}`} style={styles.learnCard}>
              <SeasonArt season={k} height={110} rounded={radius.md} />
              <View style={styles.learnText}>
                {current === k && (
                  <View style={styles.here}>
                    <Text variant="caption" color="background">She’s here</Text>
                  </View>
                )}
                <Text variant="bodyMedium">{s.name}</Text>
                <Text variant="small" color="textMuted" numberOfLines={3}>{s.tagline}</Text>
              </View>
            </PressableScale>
          );
        })}
      </ScrollView>
      <Sheet visible={!!open} onClose={() => setOpen(null)}>
        {open && <SeasonGuide season={open} />}
        <Text variant="caption" color="textMuted" center>General guidance only. Every woman is different, so ask her what she needs.</Text>
      </Sheet>
    </>
  );
}

/**
 * Her cycle as a coloured line: period, building, fertile, winding down,
 * with a marker where she is today and the days until her next period.
 */
export function CycleTimeline({ cycleLength, periodLength, ovulationDay, cycleDay, phase }: { cycleLength: number; periodLength: number; ovulationDay: number; cycleDay: number; phase: Phase }) {
  const { scheme } = useTheme();
  const dark = scheme === 'dark';
  const styles = useThemed(makeStyles);
  const reduce = useReduceMotion();
  const [w, setW] = useState(0);
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!w) return;
    Animated.timing(v, { toValue: 1, duration: reduce ? 0 : 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [w, v, reduce]);
  const L = Math.max(cycleLength, cycleDay);
  const fertileStart = Math.max(periodLength + 1, ovulationDay - 5);
  const segs = [
    // Their own colours, so the line reads clearly in any theme.
    { label: 'Period', from: 1, to: periodLength, color: dark ? '#C9676C' : '#E58A8E' },
    { label: 'Building', from: periodLength + 1, to: fertileStart - 1, color: dark ? '#6E9C68' : '#9CCB8E' },
    { label: 'Fertile', from: fertileStart, to: ovulationDay + 1, color: dark ? '#5B8DBB' : '#86BCE8' },
    { label: 'Winding down', from: ovulationDay + 2, to: L, color: dark ? '#8C7AB5' : '#BBA6E0' },
  ].filter((s) => s.to >= s.from);
  const pos = ((cycleDay - 0.5) / L) * w;
  return (
    <View style={styles.timeline} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityLabel={`Cycle day ${cycleDay} of about ${cycleLength}, ${phase} phase`}>
      <View style={styles.bar}>
        {segs.map((s) => (
          <View key={s.label} style={{ flex: s.to - s.from + 1, backgroundColor: s.color }} />
        ))}
      </View>
      {!!w && (
        <Animated.View style={[styles.marker, { left: v.interpolate({ inputRange: [0, 1], outputRange: [0, pos - 9] }) }]} />
      )}
      <View style={styles.legend}>
        {segs.map((s) => (
          <View key={s.label} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text variant="caption" color="textMuted">{s.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const makeStyles = (c: Palette) => StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: space.md },
  titleBlock: { gap: 4 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  tab: { paddingHorizontal: space.sm + 2, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: withAlpha(c.surfaceRaised, 0.8) },
  tabOn: { backgroundColor: c.primary },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  bullet: { width: 18, height: 24, alignItems: 'center', justifyContent: 'center' },
  pray: { gap: 6, padding: space.md, borderRadius: radius.md, backgroundColor: c.lavender },
  next: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start' },
  scroll: { marginHorizontal: -space.gutter, flexGrow: 0 },
  learnRow: { gap: space.sm, paddingHorizontal: space.gutter, paddingVertical: space.xxs },
  learnCard: { width: 200, borderRadius: radius.lg, backgroundColor: c.surfaceRaised, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: c.line },
  learnText: { padding: space.sm, gap: 4 },
  here: { alignSelf: 'flex-start', paddingHorizontal: space.xs, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: c.sageInk },
  sheet: { flex: 1, backgroundColor: c.background },
  sheetBar: { paddingHorizontal: space.md, paddingTop: space.md, alignItems: 'flex-start' },
  sheetBody: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.md },
  timeline: { gap: space.xs, alignSelf: 'stretch', paddingTop: 4 },
  bar: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 },
  marker: { position: 'absolute', top: 0, width: 20, height: 20, borderRadius: 10, borderWidth: 3, borderColor: c.text, backgroundColor: c.background },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xs },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
