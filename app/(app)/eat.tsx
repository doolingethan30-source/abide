import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'react-native';
import { Chips } from '@/components/Chips';
import { FoodArt } from '@/components/FoodArt';
import { foodKind } from '@/domain/foodKind';
import { PHOTOS } from '@/content/photos';
import { Kicker } from '@/components/DailyInsights';
import { toneColors } from '@/components/InsightArt';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { PremiumLock } from '@/components/PremiumLock';
import { Text } from '@/components/Text';
import { useAccess } from '@/providers/SubscriptionProvider';
import { FEELING_FOOD, FOOD_NOTE, FoodIdea, PHASE_FOOD } from '@/content/foodGuide';
import type { Phase } from '@/domain/cycle';
import { useCycle } from '@/hooks/useCycle';
import { withAlpha } from '@/theme/glass';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

const PHASES: { id: Phase; label: string }[] = [
  { id: 'menstrual', label: 'Period' },
  { id: 'follicular', label: 'After period' },
  { id: 'ovulation', label: 'Ovulation' },
  { id: 'luteal', label: 'Before period' },
];

function FoodList({ foods, tone }: { foods: FoodIdea[]; tone: 'sage' | 'blush' | 'lavender' }) {
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  return (
    <View style={styles.list}>
      {foods.map((f) => (
        <View key={f.food} style={[styles.food, { backgroundColor: t.from }]}>
          {PHOTOS[`food:${foodKind(f.food)}`] ? (
            <Image source={PHOTOS[`food:${foodKind(f.food)}`]} style={styles.photo} accessibilityLabel={f.food} />
          ) : (
            <View style={[styles.art, { backgroundColor: withAlpha(c.surfaceRaised, 0.8) }]}>
              <FoodArt kind={foodKind(f.food)} size={46} />
            </View>
          )}
          <View style={styles.foodText}>
            <Text variant="heading" style={styles.foodName}>{f.food}</Text>
            <Text variant="small" color="textMuted">{f.why}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

/** What to eat for each part of her cycle, and for how she feels right now. */
export default function Eat() {
  const { summary } = useCycle();
  const can = useAccess();
  const now = summary.current?.phase ?? null;
  const [phase, setPhase] = useState<Phase>(now ?? 'follicular');
  const [feeling, setFeeling] = useState(FEELING_FOOD[0].id);
  const p = PHASE_FOOD[phase];
  const f = FEELING_FOOD.find((x) => x.id === feeling) ?? FEELING_FOOD[0];
  const { solid: c } = useTheme();
  const t = toneColors(c, 'lavender');
  return (
    <Screen>
      <ScreenHeader eyebrow="Eat" title="What to eat, and when" subtitle="Healthy ideas for each part of your cycle, and for how you feel today." />

      <Chips
        label="Where you are in your cycle"
        multiple={false}
        tone="sage"
        options={PHASES.map((x) => ({ id: x.id, label: x.id === now ? `${x.label} · now` : x.label }))}
        selected={[phase]}
        onChange={(s) => setPhase((s[0] as Phase) ?? 'follicular')}
      />
      <Text variant="heading">{p.title}</Text>
      <Text color="textMuted">{p.lead}</Text>
      <FoodList foods={p.foods} tone="sage" />
      <Kicker tone="sage">Easy things to put on a plate</Kicker>
      <View style={[styles.meals, { backgroundColor: t.from }]}>
        {p.meals.map((m) => (
          <Text key={m} variant="small">• {m}</Text>
        ))}
      </View>

      {!can('eat_by_feeling') ? (
        <PremiumLock title="Food for how you feel" body="Ideas for when you’re snacky, tired or low, with a small tip for each." compact />
      ) : (
      <>
      <Kicker tone="blush">When you’re feeling…</Kicker>
      <Chips
        label="How you feel"
        multiple={false}
        tone="blush"
        options={FEELING_FOOD.map((x) => ({ id: x.id, label: x.label }))}
        selected={[feeling]}
        onChange={(s) => setFeeling(s[0] ?? FEELING_FOOD[0].id)}
      />
      <Text color="textMuted">{f.lead}</Text>
      <FoodList foods={f.foods} tone="blush" />
      <View style={[styles.meals, { backgroundColor: t.from }]}>
        <Text variant="smallMedium">A small tip</Text>
        <Text variant="small">{f.tip}</Text>
      </View>
      </>
      )}
      <Note>{FOOD_NOTE}</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.xs },
  food: { borderRadius: radius.lg, padding: space.sm, flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  art: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  photo: { width: 72, height: 72, borderRadius: 20 },
  foodText: { flex: 1, gap: 2 },
  foodName: { fontSize: 17, lineHeight: 24 },
  meals: { borderRadius: radius.md, padding: space.md, gap: 6 },
});
