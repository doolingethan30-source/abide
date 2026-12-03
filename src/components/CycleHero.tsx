import { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Line, Path, Rect, Stop } from 'react-native-svg';
import type { TodayStyle } from '@/domain/todayStyle';
import { useColors } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';
import { Surface } from './Surface';
import { Text } from './Text';

export interface HeroProps {
  style: TodayStyle;
  cycleLength: number;
  periodLength: number;
  ovulationDay: number;
  cycleDay: number;
  phaseLabel: string;
  nextLine: string;
  /** a smaller version, for choosing a look in Themes */
  mini?: boolean;
}

type DayKind = 'period' | 'fertile' | 'ovulation' | 'other';

function dayKind(d: number, p: HeroProps): DayKind {
  if (d <= p.periodLength) return 'period';
  if (d === p.ovulationDay) return 'ovulation';
  if (d >= p.ovulationDay - 5 && d < p.ovulationDay) return 'fertile';
  return 'other';
}

/** Colour of a day: stronger for days already lived, softer for days ahead. */
function dayColor(c: Palette, kind: DayKind, past: boolean): string {
  if (kind === 'period') return past ? c.period : c.blush;
  if (kind === 'fertile' || kind === 'ovulation') return past ? c.lavenderDeep : c.lavender;
  return past ? c.blushDeep : c.line;
}

/**
 * The top of Today: her cycle day, drawn four ways. Which one shows is set in
 * Themes (one to keep, with Premium) or changes each week.
 */
export function CycleHero(p: HeroProps) {
  const days = Math.max(p.cycleLength, p.cycleDay);
  const label = `Day ${p.cycleDay} of ${days}. ${p.phaseLabel}. ${p.nextLine}`;
  const body =
    p.style === 'sunrise' ? <Sunrise {...p} days={days} /> :
    p.style === 'petals' ? <Petals {...p} days={days} /> :
    p.style === 'wave' ? <Wave {...p} days={days} /> :
    <Compact {...p} days={days} />;
  return (
    <View accessible accessibilityRole="summary" accessibilityLabel={label}>
      {body}
    </View>
  );
}

type Inner = HeroProps & { days: number };

/** A: 28 dots rise in an arc like a sunrise, today glowing, the number underneath. */
function Sunrise(p: Inner) {
  const c = useColors();
  const W = 340;
  const H = p.mini ? 150 : 140;
  const R = p.mini ? 130 : 128;
  const cx = W / 2;
  const base = H - 8;
  const at = (i: number) => {
    const a = Math.PI - (i / (p.days - 1)) * Math.PI;
    return { x: cx + Math.cos(a) * R, y: base - Math.sin(a) * (R - 10) };
  };
  const todayAt = at(Math.min(p.cycleDay, p.days) - 1);
  const dots = Array.from({ length: p.days }, (_, i) => {
    const d = i + 1;
    const { x, y } = at(i);
    const kind = dayKind(d, p);
    const isToday = d === p.cycleDay;
    return { d, x, y, r: isToday ? 9 : kind === 'ovulation' ? 6 : 4.5, fill: isToday ? c.primary : dayColor(c, kind, d < p.cycleDay), isToday };
  });
  return (
    <View style={styles.center}>
      <View style={{ width: '100%', aspectRatio: W / H }}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
          <Circle cx={todayAt.x} cy={todayAt.y} r={18} fill={c.primary} opacity={0.16} />
          {dots.map((dot) => (
            <Circle key={dot.d} cx={dot.x} cy={dot.y} r={dot.r} fill={dot.fill} stroke={dot.isToday ? c.background : 'none'} strokeWidth={dot.isToday ? 3 : 0} />
          ))}
        </Svg>
        <View style={[StyleSheet.absoluteFill, styles.sunriseText]}>
          <Text variant="display" style={p.mini ? styles.bigMini : styles.big}>{String(p.cycleDay)}</Text>
          <Text variant="small" color="textMuted">{`of ${p.days} · ${p.phaseLabel}`}</Text>
        </View>
      </View>
      {!p.mini && (
        <View style={styles.horizon}>
          <View style={[styles.hair, { backgroundColor: c.line }]} />
          <Text variant="eyebrow" color="blushDeep">{p.nextLine}</Text>
          <View style={[styles.hair, { backgroundColor: c.line }]} />
        </View>
      )}
    </View>
  );
}

/** B: a flower, one petal per day, coloured by phase; today's petal is open. */
function Petals(p: Inner) {
  const c = useColors();
  const S = p.mini ? 130 : 150;
  const mid = S / 2;
  return (
    <View style={styles.row}>
      <View style={{ width: S, height: S }}>
        <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
          {Array.from({ length: p.days }, (_, i) => {
            const d = i + 1;
            const isToday = d === p.cycleDay;
            const len = S * (isToday ? 0.15 : 0.12);
            return (
              <Ellipse
                key={d}
                cx={mid}
                cy={mid - S * 0.33}
                rx={S * (isToday ? 0.055 : 0.04)}
                ry={len}
                fill={isToday ? c.primary : dayColor(c, dayKind(d, p), d < p.cycleDay)}
                transform={`rotate(${(i / p.days) * 360} ${mid} ${mid})`}
              />
            );
          })}
          <Circle cx={mid} cy={mid} r={S * 0.25} fill={c.surfaceRaised} />
        </Svg>
        <View style={[StyleSheet.absoluteFill, styles.centerText]}>
          <Text variant="display" style={p.mini ? styles.midMini : styles.mid}>{String(p.cycleDay)}</Text>
          <Text variant="caption" color="textMuted">{`of ${p.days}`}</Text>
        </View>
      </View>
      <View style={styles.side}>
        <Text variant={p.mini ? 'bodyMedium' : 'heading'}>{p.phaseLabel}</Text>
        {!p.mini && <Text color="textMuted">{p.nextLine}</Text>}
      </View>
    </View>
  );
}

/** C: the calmest. A small ring beside the day, phase and next period. */
function Compact(p: Inner) {
  const c = useColors();
  const S = p.mini ? 88 : 96;
  const r = S / 2 - 7;
  const circ = 2 * Math.PI * r;
  const done = Math.min(1, p.cycleDay / p.days) * circ;
  return (
    <Surface size="lg" style={styles.compact}>
      <View style={{ width: S, height: S }}>
        <Svg width={S} height={S}>
          <Circle cx={S / 2} cy={S / 2} r={r} stroke={c.line} strokeWidth={9} fill="none" />
          <Circle cx={S / 2} cy={S / 2} r={r} stroke={c.primary} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={`${done} ${circ}`} transform={`rotate(-90 ${S / 2} ${S / 2})`} />
        </Svg>
        <View style={[StyleSheet.absoluteFill, styles.centerText]}>
          <Text variant="title">{String(p.cycleDay)}</Text>
          <Text variant="caption" color="textMuted">{`of ${p.days}`}</Text>
        </View>
      </View>
      <View style={styles.side}>
        <View style={[styles.chip, { backgroundColor: c.blush }]}>
          <Text variant="smallMedium" color="blushDeep">{p.phaseLabel}</Text>
        </View>
        <Text variant={p.mini ? 'bodyMedium' : 'heading'}>{p.nextLine}</Text>
      </View>
    </Surface>
  );
}

/** D: one flowing line across the screen that rises and falls with her hormones, today riding it. */
function Wave(p: Inner) {
  const c = useColors();
  const [w, setW] = useState(340);
  const H = p.mini ? 110 : 118;
  const top = 18;
  const bottom = H - 22;
  const x = (d: number) => 10 + ((d - 1) / (p.days - 1)) * (w - 20);
  // A gentle teaching shape: low on the period, rising to ovulation, a softer hill after, falling at the end.
  const lift = (d: number) => {
    const o = p.ovulationDay;
    const peak = Math.exp(-((d - o) ** 2) / 18);
    const hill = 0.6 * Math.exp(-((d - (o + 7)) ** 2) / 22);
    return Math.min(1, 0.08 + peak * 0.9 + hill);
  };
  const y = (d: number) => bottom - lift(d) * (bottom - top);
  const pts = Array.from({ length: p.days }, (_, i) => ({ x: x(i + 1), y: y(i + 1) }));
  const path = (list: { x: number; y: number }[]) =>
    list.reduce((acc, pt, i) => {
      if (i === 0) return `M${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = list[i - 1];
      const mx = (prev.x + pt.x) / 2;
      return `${acc} C${mx.toFixed(1)} ${prev.y.toFixed(1)}, ${mx.toFixed(1)} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }, '');
  const all = path(pts);
  const lived = path(pts.slice(0, Math.min(p.cycleDay, p.days)));
  const t = pts[Math.min(p.cycleDay, p.days) - 1];
  const onLayout = (e: LayoutChangeEvent) => setW(Math.max(200, Math.round(e.nativeEvent.layout.width)));
  return (
    <View style={styles.waveWrap}>
      <View style={styles.waveHead}>
        <Text variant="display" style={p.mini ? styles.midMini : styles.mid}>{String(p.cycleDay)}</Text>
        <View style={styles.side}>
          <Text variant="small" color="textMuted">{`of ${p.days}`}</Text>
          <Text variant={p.mini ? 'bodyMedium' : 'heading'}>{p.phaseLabel}</Text>
        </View>
      </View>
      <View onLayout={onLayout} style={{ height: H }}>
        <Svg width={w} height={H}>
          <Defs>
            <LinearGradient id="waveFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={c.primary} stopOpacity={0.22} />
              <Stop offset="1" stopColor={c.primary} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x={x(p.ovulationDay - 5) - 4} y={top - 8} width={x(p.ovulationDay) - x(p.ovulationDay - 5) + 8} height={bottom - top + 16} rx={radius.sm} fill={c.lavender} opacity={0.6} />
          <Path d={`${all} L${x(p.days).toFixed(1)} ${H} L${x(1).toFixed(1)} ${H} Z`} fill="url(#waveFill)" />
          <Path d={all} stroke={c.line} strokeWidth={3} fill="none" strokeDasharray="2 6" strokeLinecap="round" />
          <Path d={lived} stroke={c.primary} strokeWidth={4} fill="none" strokeLinecap="round" />
          {Array.from({ length: p.periodLength }, (_, i) => (
            <Circle key={i} cx={x(i + 1)} cy={H - 8} r={4} fill={c.period} />
          ))}
          <Line x1={t.x} y1={t.y} x2={t.x} y2={H - 4} stroke={c.primary} strokeWidth={1.5} strokeDasharray="3 4" />
          <Circle cx={t.x} cy={t.y} r={16} fill={c.primary} opacity={0.16} />
          <Circle cx={t.x} cy={t.y} r={8} fill={c.primary} stroke={c.background} strokeWidth={3} />
        </Svg>
      </View>
      {!p.mini && <Text variant="eyebrow" color="blushDeep" center>{p.nextLine}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: space.xs },
  sunriseText: { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 4 },
  big: { fontSize: 50, lineHeight: 54 },
  bigMini: { fontSize: 44, lineHeight: 48 },
  mid: { fontSize: 46, lineHeight: 50 },
  midMini: { fontSize: 36, lineHeight: 40 },
  horizon: { flexDirection: 'row', alignItems: 'center', gap: space.sm, alignSelf: 'stretch', marginTop: space.xs },
  hair: { flex: 1, height: StyleSheet.hairlineWidth * 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  side: { flex: 1, gap: 4 },
  centerText: { alignItems: 'center', justifyContent: 'center' },
  compact: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  chip: { alignSelf: 'flex-start', paddingHorizontal: space.sm, paddingVertical: 4, borderRadius: 999 },
  waveWrap: { gap: space.xs },
  waveHead: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
});
