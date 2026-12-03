import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Move, MOVE_KIND_LABEL } from '@/content/exercises';
import { GEAR_LABEL, MOVE_STEPS } from '@/content/exerciseSteps';
import { PHOTOS } from '@/content/photos';
import { withAlpha } from '@/theme/glass';
import { useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { toneColors } from './InsightArt';

export type Gear = 'body' | 'weights';

/** One exercise, made easy to follow: how many, three plain steps, where you feel it, then more if she wants it. */
export function MoveCard({ move, gear, tone = 'blush' }: { move: Move; gear: Gear; tone?: 'sage' | 'blush' | 'lavender' }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  const [more, setMore] = useState(false);
  const info = MOVE_STEPS[move.id];
  const photo = PHOTOS[`move:${move.id}`];
  const useWeights = gear === 'weights' && !!move.weights;
  const panel = { backgroundColor: withAlpha(c.surfaceRaised, 0.65) };
  return (
    <View style={[styles.card, { backgroundColor: t.from }]}>
      {photo && <Image source={photo} style={styles.photo} accessibilityIgnoresInvertColors accessibilityLabel={`${move.name}`} />}
      <View style={styles.head}>
        <Text variant="eyebrow" style={{ color: t.ink }}>{MOVE_KIND_LABEL[move.kind]}</Text>
        <Text variant="title">{move.name}</Text>
        <View style={styles.pills}>
          <View style={[styles.pill, { backgroundColor: t.ink }]}>
            <Text variant="smallMedium" style={{ color: c.surfaceRaised }}>{move.reps}</Text>
          </View>
          {info && (
            <View style={[styles.pill, panel]}>
              <Text variant="smallMedium">{GEAR_LABEL[info.gear === 'weights' && gear === 'body' ? 'none' : info.gear]}</Text>
            </View>
          )}
        </View>
      </View>

      {info && (
        <View style={styles.steps}>
          {info.steps.map((step, n) => (
            <View key={step} style={styles.step}>
              <View style={[styles.num, { backgroundColor: withAlpha(c.surfaceRaised, 0.85) }]}>
                <Text variant="smallMedium" style={{ color: t.ink }}>{n + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      )}

      {info && (
        <View style={styles.feel}>
          <Text variant="caption" color="textMuted">You’ll feel it in</Text>
          {info.feel.map((f) => (
            <View key={f} style={[styles.pill, panel]}>
              <Text variant="small">{f}</Text>
            </View>
          ))}
        </View>
      )}

      <PressableScale scaleTo={0.98} onPress={() => setMore((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: more }} accessibilityLabel={more ? 'Show less' : 'Easier, harder and why it works'} style={[styles.moreBtn, panel]}>
        <Text variant="smallMedium">{more ? 'Show less' : 'Easier, harder and why it works'}</Text>
        <Icon name={more ? 'chevron-up' : 'chevron-down'} size={18} color="text" />
      </PressableScale>

      {more && (
        <View style={styles.moreBody}>
          {info && (
            <View style={styles.twoCol}>
              <View style={[styles.col, panel]}>
                <Text variant="eyebrow" style={{ color: t.ink }}>Easier</Text>
                <Text variant="small">{info.easier}</Text>
              </View>
              <View style={[styles.col, panel]}>
                <Text variant="eyebrow" style={{ color: t.ink }}>Harder</Text>
                <Text variant="small">{info.harder}</Text>
              </View>
            </View>
          )}
          <View style={[styles.block, panel]}>
            <Text variant="smallMedium">Why it works</Text>
            <Text variant="small">{move.why}</Text>
          </View>
          <View style={[styles.block, panel]}>
            <Text variant="smallMedium">{useWeights ? 'With weights' : 'Just your body'}</Text>
            <Text variant="small">{useWeights ? move.weights : move.body}</Text>
            {gear === 'weights' && !move.weights && <Text variant="small" color="textMuted">No weights needed for this one.</Text>}
          </View>
        </View>
      )}
    </View>
  );
}

const makeStyles = (_c: Palette) => StyleSheet.create({
  card: { borderRadius: radius.lg, padding: space.md, gap: space.sm, overflow: 'hidden' },
  photo: { height: 160, borderRadius: radius.md, width: '100%' },
  head: { gap: 4 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  steps: { gap: 10 },
  step: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  num: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepText: { flex: 1, paddingTop: 3 },
  feel: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  moreBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.sm, minHeight: 44, borderRadius: radius.md },
  moreBody: { gap: space.xs },
  twoCol: { flexDirection: 'row', gap: space.xs },
  col: { flex: 1, borderRadius: radius.md, padding: space.sm, gap: 2 },
  block: { borderRadius: radius.md, padding: space.sm, gap: 2 },
});
