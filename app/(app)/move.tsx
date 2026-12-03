import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chips } from '@/components/Chips';
import { FadeIn } from '@/components/FadeIn';
import { Gear, MoveCard } from '@/components/MoveCard';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { PremiumLock } from '@/components/PremiumLock';
import { Text } from '@/components/Text';
import { useAccess } from '@/providers/SubscriptionProvider';
import { Kicker } from '@/components/DailyInsights';
import { MOVES, MOVE_KIND_LABEL, MoveKind } from '@/content/exercises';
import { MEDICAL_DISCLAIMER, PHASE_LABEL } from '@/domain/cycleCopy';
import { localISODate } from '@/domain/dates';
import { workoutFor } from '@/domain/workout';
import { useCycle } from '@/hooks/useCycle';
import { space } from '@/theme/tokens';

const KINDS: MoveKind[] = ['strength', 'cardio', 'mobility'];

/** A fresh workout every day, plus every exercise in one place. */
export default function Move() {
  const { summary } = useCycle();
  const can = useAccess();
  const phase = summary.current?.phase ?? null;
  const today = localISODate();
  const workout = workoutFor(today, phase);
  const [gear, setGear] = useState<Gear>('body');
  return (
    <Screen>
      <ScreenHeader eyebrow="Move" title="Today’s movement" subtitle={phase ? `${workout.title}. ${workout.blurb}` : workout.blurb} />
      {phase && <Text variant="small" color="textMuted">Shaped for {PHASE_LABEL[phase].toLowerCase()}. It changes every day.</Text>}
      <Chips
        label="What you have"
        multiple={false}
        tone="sage"
        options={[{ id: 'body', label: 'Just my body' }, { id: 'weights', label: 'I have weights' }]}
        selected={[gear]}
        onChange={(s) => setGear((s[0] as Gear) ?? 'body')}
      />
      {gear === 'weights' && (
        <Text variant="small" color="textMuted">No dumbbells? Full water bottles, tins of beans, a bag of rice or a loaded backpack work well. Start light and add weight slowly.</Text>
      )}
      {workout.moves.map((m, i) => (
        <FadeIn key={m.id} delay={i * 60}>
          <MoveCard move={m} gear={gear} />
        </FadeIn>
      ))}
      <Text variant="small" color="textMuted">Warm up first, rest between rounds, and stop if anything hurts. You can swap anything for a walk.</Text>

      {!can('move_library') && <PremiumLock title="Every move, in one place" body="Browse the full library of strength, cardio and mobility moves, each with an easier and a harder option." compact />}
      {can('move_library') && KINDS.map((k) => (
        <View key={k} style={styles.group}>
          <Kicker tone="sage">{`All ${MOVE_KIND_LABEL[k].toLowerCase()} moves`}</Kicker>
          {MOVES.filter((m) => m.kind === k).map((m) => (
            <MoveCard key={m.id} move={m} gear={gear} tone="lavender" />
          ))}
        </View>
      ))}
      <Note>{MEDICAL_DISCLAIMER}</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({ group: { gap: space.sm } });
