import { memo, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import type { DayMarkers } from '@/domain/cycle';
import { addMonths, formatLong, ISODate, monthGrid, weekdayLabels } from '@/domain/dates';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { withAlpha } from '@/theme/glass';
import { useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { duration, ease } from '@/theme/motion';
import { HIT, radius, space } from '@/theme/tokens';
import { Icon } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';
import { PressableScale } from './PressableScale';

interface Props {
  month: ISODate; // any day in the month to show
  today: ISODate;
  markers: Map<ISODate, DayMarkers>;
  loggedDays: Set<ISODate>;
  /** the highlighted day; defaults to the day she last tapped, or today */
  selected?: ISODate | null;
  onSelectDay: (day: ISODate) => void;
  onChangeMonth: (month: ISODate) => void;
  /** a tighter month for the Today screen, so her cycle, verse and calendar fit on one screen */
  compact?: boolean;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/**
 * The cycle calendar: a soft card with the month, her period, predicted
 * period, fertile window and estimated ovulation. Tapping a past day or
 * today opens its log.
 */
export function Calendar({ month, today, markers, loggedDays, selected, onSelectDay, onChangeMonth, compact }: Props) {
  const styles = useThemed(makeStyles);
  const reduceMotion = useReduceMotion();
  const weeks = monthGrid(month);
  const [tapped, setTapped] = useState<ISODate | null>(null);
  const active = selected ?? tapped ?? today;
  const [y, m] = month.split('-').map(Number);
  const isThisMonth = month.slice(0, 7) === today.slice(0, 7);

  // A short, gentle slide when the month changes, in the direction travelled.
  const [anim] = useState(() => new Animated.Value(1));
  const [dir, setDir] = useState(1);
  const prevMonth = useRef(month);
  useEffect(() => {
    if (prevMonth.current === month) return;
    prevMonth.current = month;
    if (reduceMotion) return;
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: duration.enter, easing: ease.out, useNativeDriver: true }).start();
  }, [month, anim, reduceMotion]);

  const go = (to: ISODate) => {
    setDir(to > month ? 1 : -1);
    onChangeMonth(to);
  };

  const pick = (day: ISODate) => {
    setTapped(day);
    onSelectDay(day);
  };

  return (
    <Surface size={compact ? 'md' : 'lg'} style={compact ? { ...styles.card, ...styles.cardCompact } : styles.card}>
      <View style={styles.header}>
        <NavButton icon="chevron-left" label="Previous month" onPress={() => go(addMonths(month, -1))} />
        <View style={styles.title} accessible accessibilityRole="header" accessibilityLabel={`${MONTHS[m - 1]} ${y}`}>
          {compact ? (
            <Text variant="heading" center>{`${MONTHS[m - 1]} `}<Text variant="caption" color="textMuted">{y}</Text></Text>
          ) : (
            <>
              <Text variant="title" center>{MONTHS[m - 1]}</Text>
              <Text variant="caption" color="textMuted" center style={styles.year}>{y}</Text>
            </>
          )}
        </View>
        <NavButton icon="chevron-right" label="Next month" onPress={() => go(addMonths(month, 1))} />
      </View>
      {!isThisMonth && (
        <PressableScale onPress={() => go(today)} accessibilityRole="button" accessibilityLabel="Back to this month" style={styles.todayChip} hitSlop={8}>
          <Icon name="rotate-ccw" size={13} color="sageInk" />
          <Text variant="caption" color="sageInk">Today</Text>
        </PressableScale>
      )}

      <View style={styles.row} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {weekdayLabels(1).map((d, i) => (
          <Text key={i} variant="caption" color="textFaint" style={styles.weekday}>{d}</Text>
        ))}
      </View>

      <Animated.View
        style={[
          styles.grid,
          { opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [dir * 28, 0] }) }] },
        ]}
      >
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.row}>
            {week.map((day, di) =>
              day ? (
                <DayCell
                  key={day}
                  day={day}
                  marker={markers.get(day)}
                  logged={loggedDays.has(day)}
                  isToday={day === today}
                  isFuture={day > today}
                  isSelected={day === active}
                  bandL={bandKind(markers.get(week[di - 1] ?? '')) !== null && bandKind(markers.get(week[di - 1] ?? '')) === bandKind(markers.get(day))}
                  bandR={bandKind(markers.get(week[di + 1] ?? '')) !== null && bandKind(markers.get(week[di + 1] ?? '')) === bandKind(markers.get(day))}
                  onPress={pick}
                  compact={compact}
                />
              ) : (
                <View key={`e${di}`} style={[styles.cell, compact && styles.cellCompact]} />
              ),
            )}
          </View>
        ))}
      </Animated.View>

      <Legend compact={compact} />
    </Surface>
  );
}

function NavButton({ icon, label, onPress }: { icon: 'chevron-left' | 'chevron-right'; label: string; onPress: () => void }) {
  const styles = useThemed(makeStyles);
  return (
    <PressableScale scaleTo={0.88} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={({ pressed }) => [styles.nav, pressed && styles.navPressed]}>
      <Icon name={icon} size={20} color="sageInk" />
    </PressableScale>
  );
}

interface CellProps {
  day: ISODate;
  marker?: DayMarkers;
  logged: boolean;
  isToday: boolean;
  isFuture: boolean;
  isSelected: boolean;
  bandL: boolean;
  bandR: boolean;
  onPress: (day: ISODate) => void;
  compact?: boolean;
}

/** Which soft band, if any, a day sits in: days of the same kind side by side join up. */
function bandKind(m?: DayMarkers): 'period' | 'fertile' | null {
  if (!m) return null;
  if (m.period) return 'period';
  if (m.ovulation || m.fertile) return 'fertile';
  return null;
}

const DayCell = memo(function DayCell({ day, marker, logged, isToday, isFuture, isSelected, bandL, bandR, onPress, compact }: CellProps) {
  const D = compact ? DATE_COMPACT : DATE;
  const styles = useThemed(makeStyles);
  const { glass, scheme, solid: colors } = useTheme();
  // With the glass look, each date is a small glass tile with a luminous edge; colours stay solid for crisp numbers.
  const dayNum = Number(day.slice(8, 10));
  const states: string[] = [];
  let fill: object | null = null;
  if (marker?.period) {
    fill = styles.period;
    states.push('period day');
  } else if (marker?.predictedPeriod) {
    fill = styles.predicted;
    states.push('predicted period');
  } else if (marker?.ovulation) {
    fill = styles.ovulation;
    states.push('estimated ovulation');
  } else if (marker?.fertile) {
    fill = styles.fertile;
    states.push('estimated fertile window');
  }
  const glassCell = glass && !marker?.predictedPeriod
    ? { borderStyle: 'solid' as const, borderColor: withAlpha('#FFFFFF', scheme === 'dark' ? 0.14 : 0.7), ...(fill ? null : { backgroundColor: withAlpha('#FFFFFF', scheme === 'dark' ? 0.05 : 0.28) }) }
    : null;
  if (marker?.spotting) states.push('spotting');
  if (logged) states.push('has a log');
  if (isToday) states.push('today');

  const kind = bandKind(marker);
  const bandColor = kind === 'period' ? colors.period : colors.fertile;
  return (
    <PressableScale
      scaleTo={0.9}
      haptic="select"
      onPress={() => onPress(day)}
      disabled={isFuture}
      style={[styles.cell, compact && styles.cellCompact]}
      accessibilityRole="button"
      accessibilityLabel={`${formatLong(day)}${states.length ? `, ${states.join(', ')}` : ''}`}
      accessibilityHint={isFuture ? undefined : 'Opens the log for this day'}
      accessibilityState={{ selected: isSelected, disabled: isFuture }}
    >
      {({ pressed }) => (
        <>
          {kind && (
            <View
              pointerEvents="none"
              style={[
                styles.band,
                compact && styles.bandCompact,
                { backgroundColor: withAlpha(bandColor, 0.55) },
                bandL ? { left: 0 } : { left: '50%', marginLeft: -(D / 2), borderTopLeftRadius: D / 2, borderBottomLeftRadius: D / 2 },
                bandR ? { right: 0 } : { right: '50%', marginRight: -(D / 2), borderTopRightRadius: D / 2, borderBottomRightRadius: D / 2 },
              ]}
            />
          )}
          <View style={[styles.ring, pressed && styles.pressed]}>
            <SelectionRing on={isSelected} />
            <View style={[styles.date, compact && styles.dateCompact, fill, glassCell]}>
              <Text
                variant={isToday || isSelected ? 'smallMedium' : 'small'}
                color={isFuture && !fill ? 'textFaint' : 'text'}
              >
                {dayNum}
              </Text>
              {marker?.ovulation && <View style={styles.ovulationMark} />}
            </View>
          </View>
          <View style={[styles.dots, compact && styles.dotsCompact]}>
            {isToday && <View style={[styles.dot, styles.dotToday]} />}
            {logged && <View style={[styles.dot, marker?.spotting ? styles.dotSpotting : styles.dotLogged]} />}
          </View>
        </>
      )}
    </PressableScale>
  );
});

/** The sage ring around the chosen date: it grows softly into place and fades away from the old one. */
function SelectionRing({ on }: { on: boolean }) {
  const styles = useThemed(makeStyles);
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => {
    if (reduce) {
      v.setValue(on ? 1 : 0);
      return;
    }
    const a = Animated.timing(v, { toValue: on ? 1 : 0, duration: on ? duration.base : duration.quick, easing: ease.out, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [on, v, reduce]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.ringOn, { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }]}
    />
  );
}

function Legend({ compact }: { compact?: boolean }) {
  const styles = useThemed(makeStyles);
  const items = [
    { style: styles.period, label: 'Period' },
    { style: styles.predicted, label: 'Predicted' },
    { style: styles.fertile, label: 'Fertile' },
    { style: styles.ovulation, label: 'Ovulation' },
  ];
  return (
    <View style={[styles.legend, compact && styles.legendCompact]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {items.map((i) => (
        <View key={i.label} style={styles.legendItem}>
          <View style={[styles.legendSwatch, i.style]} />
          <Text variant="caption" color="textMuted">{i.label}</Text>
        </View>
      ))}
      <View style={styles.legendItem}>
        <View style={[styles.dot, styles.dotLogged]} />
        <Text variant="caption" color="textMuted">Logged</Text>
      </View>
    </View>
  );
}

const DATE = 38;
const DATE_COMPACT = 32;
const makeStyles = (colors: Palette) => StyleSheet.create({
  card: { gap: space.sm },
  cardCompact: { gap: space.xxs, paddingVertical: space.sm },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, alignItems: 'center' },
  year: { letterSpacing: 1.5, marginTop: -2 },
  nav: {
    width: HIT - 4, height: HIT - 4, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surfaceRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  navPressed: { transform: [{ scale: 0.92 }], opacity: 0.85 },
  todayChip: {
    alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space.sm, paddingVertical: 4,
    borderRadius: radius.pill, backgroundColor: colors.sage, marginTop: -space.xxs,
  },
  grid: { gap: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  weekday: { flex: 1, textAlign: 'center', letterSpacing: 1, paddingBottom: space.xxs },
  cell: { flex: 1, alignItems: 'center', minHeight: HIT + 8, paddingTop: 2 },
  // Compact rows stay at the 44pt touch height: the date is smaller, the tap target is not.
  cellCompact: { minHeight: HIT, paddingTop: 1 },
  // The selection ring sits just outside the date, with a soft sage glow.
  ring: { padding: 2, borderRadius: 19, borderWidth: 2, borderColor: 'transparent' },
  ringOn: {
    position: 'absolute', top: -2, left: -2, right: -2, bottom: -2, borderRadius: 19, borderWidth: 2,
    borderColor: colors.control,
    shadowColor: colors.control, shadowOpacity: 0.45, shadowRadius: 8, shadowOffset: { width: 0, height: 0 }, elevation: 3,
    backgroundColor: colors.surfaceRaised,
  },
  pressed: { transform: [{ scale: 0.9 }] },
  band: { position: 'absolute', top: 6, height: DATE },
  bandCompact: { top: 5, height: DATE_COMPACT },
  date: {
    width: DATE, height: DATE, borderRadius: DATE / 2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'transparent',
  },
  dateCompact: { width: DATE_COMPACT, height: DATE_COMPACT, borderRadius: DATE_COMPACT / 2 },
  period: { backgroundColor: colors.period, borderColor: colors.period },
  predicted: { borderColor: colors.periodInk, borderStyle: 'dashed', backgroundColor: withAlpha(colors.period, 0.25) },
  fertile: { backgroundColor: colors.fertile, borderColor: colors.fertile },
  ovulation: { backgroundColor: colors.ovulation, borderColor: colors.ovulation },
  ovulationMark: { position: 'absolute', top: 4, right: 4, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.sageInk },
  dots: { flexDirection: 'row', gap: 3, height: 6, marginTop: 3 },
  dotsCompact: { height: 5, marginTop: 1 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  dotToday: { backgroundColor: colors.control },
  dotLogged: { backgroundColor: colors.textMuted },
  dotSpotting: { backgroundColor: colors.periodInk },
  legend: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.md, rowGap: space.xs,
    paddingTop: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line,
  },
  legendCompact: { paddingTop: space.xs, columnGap: space.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSwatch: { width: 12, height: 12, borderRadius: 4, borderWidth: 1.5, borderColor: 'transparent' },
});
