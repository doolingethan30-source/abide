import { ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import type { Phase } from '@/domain/cycle';
import type { QuizQuestion } from '@/domain/learn';
import { useColors } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Surface } from './Surface';
import { Text } from './Text';

/**
 * The building blocks that make Abide's guides quick and fun to read:
 * the 30-second version first, key numbers as tiles, sections she opens only
 * if she wants more, a "did you know?" card and a short Myth or Fact quiz.
 * Safety information is never tucked away: screens keep it always open.
 */

type Tint = 'blush' | 'lavender' | 'sage' | 'surface';
const TINTS: Tint[] = ['blush', 'lavender', 'sage', 'surface'];

const tintBg = (c: Palette, t: Tint) => (t === 'surface' ? c.surface : c[t]);
const tintInk = (c: Palette, t: Tint) => (t === 'blush' ? c.blushDeep : t === 'lavender' ? c.lavenderInk : t === 'sage' ? c.sageInk : c.textMuted);

/** "3 min read", from the words on the page (about 200 words a minute). */
export function readMinutes(...texts: (string | readonly string[])[]): number {
  const words = texts.flat().join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** The 30-second version: three numbered lines in one card. */
export function QuickTake({ points, title = 'In 30 seconds' }: { points: readonly string[]; title?: string }) {
  const c = useColors();
  return (
    <Surface size="lg">
      <Text variant="heading">{title}</Text>
      {points.map((p, i) => {
        const t = TINTS[i % 3];
        return (
          <View key={p} style={styles.row}>
            <View style={[styles.num, { backgroundColor: tintBg(c, t) }]}>
              <Text variant="smallMedium" style={{ color: tintInk(c, t) }}>{i + 1}</Text>
            </View>
            <Text style={styles.flex}>{p}</Text>
          </View>
        );
      })}
    </Surface>
  );
}

/** Key numbers as soft coloured tiles, two to a row. */
export function FactTiles({ facts }: { facts: readonly { value: string; label: string }[] }) {
  const c = useColors();
  return (
    <View style={styles.tiles}>
      {facts.map((f, i) => {
        const t = TINTS[i % 4];
        return (
          <View key={f.label} style={[styles.tile, { backgroundColor: tintBg(c, t) }]} accessible accessibilityLabel={`${f.value}: ${f.label}`}>
            <Text variant="title" style={styles.tileValue}>{f.value}</Text>
            <Text variant="small" style={{ color: tintInk(c, t) }}>{f.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

/** A section she taps to open. Open ones show a minus, closed ones a plus. */
export function OpenSection({ title, children, defaultOpen = false, tint = 'blush' }: { title: string; children: ReactNode; defaultOpen?: boolean; tint?: Tint }) {
  const c = useColors();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Surface style={styles.section}>
      <PressableScale
        scaleTo={0.99}
        haptic="select"
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={title}
        accessibilityHint={open ? 'Closes this section' : 'Opens this section'}
        style={styles.sectionHead}
      >
        <View style={[styles.dot, { backgroundColor: tintBg(c, tint) }]} />
        <Text variant="bodyMedium" style={styles.flex}>{title}</Text>
        <Icon name={open ? 'minus' : 'plus'} size={20} color="primary" />
      </PressableScale>
      {open ? <View style={styles.sectionBody}>{children}</View> : null}
    </Surface>
  );
}

/** "Usually normal" beside "See a doctor if", both always open. */
export function NormalVsDoctor({ normal, doctor }: { normal: readonly string[]; doctor: readonly string[] }) {
  const c = useColors();
  return (
    <View style={styles.pair}>
      <View style={[styles.half, { backgroundColor: c.sage }]}>
        <View style={styles.row}><Icon name="check" size={16} color="sageInk" /><Text variant="smallMedium" color="sageInk">Usually normal</Text></View>
        {normal.map((n) => <Text key={n} variant="small">{n}</Text>)}
      </View>
      <View style={[styles.half, { backgroundColor: c.blush }]}>
        <View style={styles.row}><Icon name="alert-circle" size={16} color="danger" /><Text variant="smallMedium" color="blushDeep">See a doctor if</Text></View>
        {doctor.map((n) => <Text key={n} variant="small">{n}</Text>)}
      </View>
    </View>
  );
}

/** A card she taps to turn over: a surprising fact, then the reason. */
export function DidYouKnow({ fact, why }: { fact: string; why: string }) {
  const c = useColors();
  const [turned, setTurned] = useState(false);
  return (
    <PressableScale
      scaleTo={0.98}
      haptic="light"
      onPress={() => setTurned((t) => !t)}
      accessibilityRole="button"
      accessibilityLabel={turned ? `Here’s why. ${why}` : `Did you know? ${fact}`}
      accessibilityHint={turned ? 'Shows the fact again' : 'Shows why'}
      style={[styles.know, { backgroundColor: c.primary }]}
    >
      <Text variant="eyebrow" style={{ color: c.onPrimary, opacity: 0.85 }}>{turned ? 'Here’s why' : 'Did you know? Tap to find out'}</Text>
      <Text variant="heading" style={{ color: c.onPrimary }}>{turned ? why : fact}</Text>
    </PressableScale>
  );
}

/** Myth or Fact: tap an answer, see why, then the next question, then a score. */
export function MythOrFact({ questions, topic }: { questions: readonly QuizQuestion[]; topic: string }) {
  const c = useColors();
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  if (questions.length === 0) return null;
  const done = i >= questions.length;
  const q = questions[Math.min(i, questions.length - 1)];
  const answered = pick !== null;
  const right = answered && pick === q.fact;

  const choose = (v: boolean) => {
    if (answered) return;
    setPick(v);
    if (v === q.fact) setScore((s) => s + 1);
  };
  const option = (v: boolean) => {
    const isAnswer = answered && q.fact === v;
    const chosen = answered && pick === v;
    // The right answer fills in green; a wrong pick turns soft blush. Text stays readable in every theme.
    const bg = isAnswer ? c.sageInk : chosen ? c.blush : 'transparent';
    const ink = isAnswer ? c.background : chosen ? c.text : c.primary;
    const edge = isAnswer ? c.sageInk : chosen ? c.blushDeep : c.primary;
    return (
      <PressableScale
        key={String(v)}
        scaleTo={0.96}
        haptic="select"
        onPress={() => choose(v)}
        disabled={answered}
        accessibilityRole="button"
        accessibilityLabel={v ? 'Fact' : 'Myth'}
        accessibilityState={{ selected: chosen, disabled: answered }}
        style={[styles.answer, { backgroundColor: bg, borderColor: edge }]}
      >
        <Text variant="bodyMedium" style={{ color: ink }}>{v ? 'Fact' : 'Myth'}</Text>
      </PressableScale>
    );
  };

  return (
    <Surface tone="lavender" size="lg">
      <Text variant="eyebrow" color="lavenderInk">{done ? 'Myth or fact · done' : `Myth or fact · ${i + 1} of ${questions.length}`}</Text>
      {done ? (
        <>
          <Text variant="display" color="primary">{`${score}/${questions.length}`}</Text>
          <Text variant="heading">{score === questions.length ? 'Brilliant. You really know this!' : 'You know your body a little better today'}</Text>
          <Text variant="small" color="textMuted">Everything in the quiz is in this {topic} guide if you want to read it again.</Text>
          <PressableScale haptic="light" onPress={() => { setI(0); setPick(null); setScore(0); }} accessibilityRole="button" style={[styles.next, { borderColor: c.primary, borderWidth: 1.5 }]}>
            <Text variant="bodyMedium" color="primary">Try again</Text>
          </PressableScale>
        </>
      ) : (
        <>
          <Text variant="heading">“{q.text}”</Text>
          <View style={styles.answers}>{[false, true].map(option)}</View>
          {answered ? (
            <>
              <View style={[styles.verdict, { backgroundColor: right ? c.sage : c.blush }]}>
                <Text variant="bodyMedium">{right ? 'You got it!' : `Not quite. It’s a ${q.fact ? 'fact' : 'myth'}.`}</Text>
                <Text variant="small">{q.why}</Text>
              </View>
              <PressableScale haptic="light" onPress={() => { setI(i + 1); setPick(null); }} accessibilityRole="button" style={[styles.next, { backgroundColor: c.primary }]}>
                <Text variant="bodyMedium" style={{ color: c.onPrimary }}>{i === questions.length - 1 ? 'See my score' : 'Next question'}</Text>
              </PressableScale>
            </>
          ) : null}
        </>
      )}
    </Surface>
  );
}

/** Where each phase sits in an example 28-day cycle (days, inclusive). */
const PHASE_DAYS: Record<Phase, [number, number]> = { menstrual: [1, 5], follicular: [6, 12], ovulation: [13, 16], luteal: [17, 28] };

/**
 * The three main hormones across an example 28-day cycle, with this phase
 * highlighted. A teaching picture, not her own levels.
 */
export function HormoneChart({ phase }: { phase: Phase }) {
  const c = useColors();
  const W = 300;
  const H = 130;
  const x = (day: number) => ((day - 1) / 27) * W;
  const [a, b] = PHASE_DAYS[phase];
  const oestrogen = `M0 112 C ${x(6)} 110, ${x(10)} 70, ${x(12.5)} 26 C ${x(13.5)} 14, ${x(14.5)} 70, ${x(16)} 86 C ${x(18)} 92, ${x(20)} 62, ${x(22)} 64 C ${x(25)} 70, ${x(27)} 104, ${W} 112`;
  const lh = `M0 120 C ${x(10)} 120, ${x(12)} 118, ${x(13)} 104 C ${x(13.6)} 30, ${x(14)} 10, ${x(14.4)} 10 C ${x(14.8)} 10, ${x(15.2)} 60, ${x(15.8)} 112 C ${x(18)} 122, ${x(25)} 121, ${W} 121`;
  const progesterone = `M0 124 C ${x(12)} 124, ${x(14)} 123, ${x(16)} 108 C ${x(18)} 70, ${x(20)} 36, ${x(21.5)} 34 C ${x(23)} 34, ${x(25)} 70, ${x(27)} 112 L ${W} 122`;
  return (
    <Surface size="lg">
      <Text variant="heading">Your hormones</Text>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} accessibilityLabel={`Oestrogen, LH and progesterone across an example 28-day cycle, with days ${a} to ${b} highlighted`} preserveAspectRatio="none">
        <Rect x={x(a)} y={0} width={Math.max(4, x(b + 1) - x(a))} height={H} fill={c.blush} opacity={0.55} rx={8} />
        <Path d={oestrogen} stroke={c.period} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Path d={lh} stroke={c.lavenderInk} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Path d={progesterone} stroke={c.sageInk} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray="7 6" />
      </Svg>
      <View style={styles.legend}>
        <Legend color={c.period} label="Oestrogen" />
        <Legend color={c.lavenderInk} label="LH" />
        <Legend color={c.sageInk} label="Progesterone" dashed />
      </View>
      <Text variant="caption" color="textMuted">An example 28-day cycle. The shaded part is this phase. Your own timing will differ.</Text>
    </Surface>
  );
}

function Legend({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <View style={styles.legendItem}>
      {dashed ? (
        <View style={styles.dashes}>
          <View style={[styles.dash, { backgroundColor: color }]} />
          <View style={[styles.dash, { backgroundColor: color }]} />
        </View>
      ) : (
        <View style={[styles.swatch, { backgroundColor: color }]} />
      )}
      <Text variant="small">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  num: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexBasis: '47%', flexGrow: 1, borderRadius: radius.md - 4, padding: space.md, gap: 4 },
  tileValue: { fontSize: 26, lineHeight: 30 },
  section: { padding: 0, gap: 0 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 56, paddingHorizontal: space.card, paddingVertical: space.sm },
  sectionBody: { paddingHorizontal: space.card, paddingBottom: space.card, gap: space.sm },
  dot: { width: 28, height: 28, borderRadius: 14 },
  pair: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  half: { flex: 1, borderRadius: radius.md - 4, padding: space.md, gap: 8 },
  know: { borderRadius: radius.md, padding: space.card, gap: space.xs, minHeight: 120 },
  answers: { flexDirection: 'row', gap: space.sm },
  answer: { flex: 1, minHeight: 52, borderRadius: 26, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  verdict: { borderRadius: radius.sm, padding: space.md, gap: 4 },
  next: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 14, height: 4, borderRadius: 2 },
  dashes: { flexDirection: 'row', gap: 3 },
  dash: { width: 6, height: 4, borderRadius: 2 },
});
