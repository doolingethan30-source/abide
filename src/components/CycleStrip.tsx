import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { DayMarkers, Phase } from '@/domain/cycle';
import { PHASE_LABEL } from '@/domain/cycleCopy';
import { addDays, diffDays, formatLong, type ISODate, weekday } from '@/domain/dates';
import { withAlpha } from '@/theme/glass';
import { useColors } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Icon } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';

const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const CELL = 46;
const BEFORE = 10;
const AFTER = 18;

/**
 * A short, swipeable strip of days at the top of his home: today in the
 * middle with her cycle day, her period, fertile days and ovulation in their
 * colours. The full month sits further down.
 */
export function CycleStrip({
  today,
  cycleDay,
  cycleLength,
  phase,
  nextLine,
  markers,
  onOpen,
}: {
  today: ISODate;
  cycleDay: number;
  cycleLength: number;
  phase: Phase;
  nextLine: string;
  markers: Map<ISODate, DayMarkers> | null;
  /** opens the full calendar */
  onOpen?: () => void;
}) {
  const c = useColors();
  const scroller = useRef<ScrollView>(null);
  const width = useRef(0);
  const days = Array.from({ length: BEFORE + AFTER + 1 }, (_, i) => addDays(today, i - BEFORE));
  const dayOf = (d: ISODate) => ((((cycleDay - 1 + diffDays(today, d)) % cycleLength) + cycleLength) % cycleLength) + 1;

  // Start with today near the middle.
  const centre = () => scroller.current?.scrollTo({ x: Math.max(0, BEFORE * (CELL + 6) - width.current / 2 + CELL / 2), animated: false });
  useEffect(centre, [today]);

  return (
    <Surface size="lg" style={styles.card} onPress={onOpen} accessibilityLabel={onOpen ? 'Open her full calendar' : undefined}>
      <View style={styles.head} accessible accessibilityLabel={`Day ${cycleDay} of ${cycleLength}, ${PHASE_LABEL[phase]}. ${nextLine}`}>
        <Text variant="title">{`Day ${cycleDay}`}</Text>
        <Text variant="small" color="textMuted">{`of ${cycleLength}`}</Text>
        <View style={[styles.phase, { backgroundColor: c.lavender }]}>
          <Text variant="caption" color="lavenderInk">{PHASE_LABEL[phase]}</Text>
        </View>
        {onOpen && <Icon name="maximize-2" size={16} color="textMuted" />}
      </View>
      <Text variant="small" color="textMuted">{nextLine}</Text>
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        onLayout={(e) => {
          width.current = e.nativeEvent.layout.width;
          centre();
        }}
      >
        {days.map((d) => {
          const m = markers?.get(d);
          const isToday = d === today;
          const bg = m?.period ? c.period : m?.ovulation ? c.ovulation : m?.fertile ? c.fertile : m?.predictedPeriod ? withAlpha(c.period, 0.3) : 'transparent';
          const state = m?.period ? 'period' : m?.predictedPeriod ? 'predicted period' : m?.ovulation ? 'estimated ovulation' : m?.fertile ? 'fertile window' : null;
          return (
            <View
              key={d}
              style={[styles.cell, isToday && { backgroundColor: c.surface, borderColor: c.primary, borderWidth: 1.5 }]}
              accessible
              accessibilityLabel={`${formatLong(d)}, cycle day ${dayOf(d)}${state ? `, ${state}` : ''}${isToday ? ', today' : ''}`}
            >
              <Text variant="caption" color={isToday ? 'text' : 'textFaint'}>{LETTERS[weekday(d)]}</Text>
              <View style={[styles.dot, { backgroundColor: bg }, m?.predictedPeriod && !m.period && { borderColor: c.periodInk, borderStyle: 'dashed', borderWidth: 1.5 }]}>
                <Text variant={isToday ? 'smallMedium' : 'small'}>{Number(d.slice(8, 10))}</Text>
              </View>
              <Text variant="caption" color={isToday ? 'primary' : 'textFaint'} style={styles.cd}>{`D${dayOf(d)}`}</Text>
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.legend} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[
          { label: 'Period', color: c.period },
          { label: 'Fertile', color: c.fertile },
          { label: 'Ovulation', color: c.ovulation },
        ].map((l) => (
          <View key={l.label} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: l.color }]} />
            <Text variant="caption" color="textMuted">{l.label}</Text>
          </View>
        ))}
        <Text variant="caption" color="textFaint">{onOpen ? 'Tap for the full calendar' : 'Swipe for more days'}</Text>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs },
  head: { flexDirection: 'row', alignItems: 'baseline', gap: space.xs, flexWrap: 'wrap' },
  phase: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'center', marginLeft: 'auto' },
  row: { gap: 6, paddingVertical: space.xxs },
  cell: { width: CELL, alignItems: 'center', gap: 4, paddingVertical: 6, borderRadius: radius.sm, borderWidth: 1.5, borderColor: 'transparent' },
  dot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  cd: { fontSize: 11 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swatch: { width: 10, height: 10, borderRadius: 5 },
});
