import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { localISODate } from '@/domain/dates';
import {
  BREATH_IN_SECONDS, BREATH_OUT_SECONDS, BREATH_ROUNDS, getSteadyBank, STEADY_FEELINGS, STEADY_NOTE, SteadyFeeling, steadyForToday,
} from '@/domain/steady';
import { usePersonal } from '@/hooks/usePersonal';
import { HIT, radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';
import { withPremium } from '@/components/withPremium';
import { HelpNowButton } from '@/components/HelpNow';

/** "Steady my heart": name it, breathe a prayer, hear His word, see the truth, take one step. */
function Steady() {
  const styles = useThemed(makeStyles);
  const params = useLocalSearchParams<{ feeling?: string }>();
  const { needs, seed, today } = usePersonal();
  const [feelingId, setFeelingId] = useState<string | null>(getSteadyBank(params.feeling ?? '') ? params.feeling! : null);
  const feeling = feelingId ? steadyForToday(feelingId, today, seed) : undefined;

  if (!feeling) {
    // Her most likely feelings first, from what she has logged; the rest follow.
    const suggested = needs.steady.slice(0, 2);
    const rest = STEADY_FEELINGS.filter((f) => !suggested.includes(f.id));
    const label = (id: string) => STEADY_FEELINGS.find((f) => f.id === id)!.label;
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="For hard moments" title="Steady my heart" />
        <Text color="textMuted">Strong feelings are part of being human, and you can bring every one of them to God. What are you feeling right now?</Text>
        <Surface tone="sage" size="lg">
          <Text variant="smallMedium" color="sageInk">For you today</Text>
          {!!needs.reason && <Text variant="caption" color="textMuted">{needs.reason}</Text>}
          {suggested.map((id) => (
            <PressableScale key={id} onPress={() => setFeelingId(id)} accessibilityRole="button" style={[styles.feeling, styles.suggested]}>
              <Text variant="bodyMedium" style={styles.flex}>{label(id)}</Text>
              <Icon name="chevron-right" color="sageInk" />
            </PressableScale>
          ))}
        </Surface>
        <Text variant="smallMedium" color="textMuted">Or choose another feeling</Text>
        <View style={styles.list}>
          {rest.map((f) => (
            <PressableScale key={f.id} onPress={() => setFeelingId(f.id)} accessibilityRole="button" style={styles.feeling}>
              <Text variant="bodyMedium" style={styles.flex}>{f.label}</Text>
              <Icon name="chevron-right" color="textFaint" />
            </PressableScale>
          ))}
        </View>
        <Note>Each feeling has a new breath prayer, verse and step every day.</Note>
        <Note>{STEADY_NOTE}</Note>
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title={feeling.label} onBack={() => setFeelingId(null)} />
      <Surface tone="lavender" size="lg">
        <Text variant="smallMedium" color="lavenderInk">Name it</Text>
        <Text>{feeling.validate}</Text>
      </Surface>

      <Breathe key={`${feeling.id}-${today}`} feeling={feeling} />

      <VerseCard passageId={feeling.passageId} title="Hear His word" tone="sage" />

      <Surface size="lg">
        <Text variant="smallMedium" color="textMuted">See the truth</Text>
        <Text variant="verse">{feeling.truth}</Text>
      </Surface>

      <Surface size="lg" tone="blush">
        <Text variant="smallMedium" color="textMuted">One small step for today</Text>
        <Text>{feeling.step}</Text>
      </Surface>

      <Surface>
        <Text variant="smallMedium" color="textMuted">If you’d like to journal</Text>
        <Text>{feeling.journal}</Text>
      </Surface>
      <Button
        label="Write in my prayer journal"
        variant="secondary"
        icon="edit-3"
        onPress={() => router.push({ pathname: '/log/[date]', params: { date: localISODate() } })}
      />
      <Note>{STEADY_NOTE}</Note>
    </Screen>
  );
}

function Breathe({ feeling }: { feeling: SteadyFeeling }) {
  const styles = useThemed(makeStyles);
  const [scale] = useState(() => new Animated.Value(0.6));
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<'in' | 'out'>('in');
  const [round, setRound] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!running) return;
    let cancelled = false;
    let r = 0;
    const step = () => {
      if (cancelled) return;
      if (r >= BREATH_ROUNDS) {
        setRunning(false);
        return;
      }
      setRound(r + 1);
      setPhase('in');
      AccessibilityInfo.announceForAccessibility(`Breathe in. ${feeling.breatheIn}`);
      Animated.timing(scale, { toValue: 1, duration: BREATH_IN_SECONDS * 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => {
        if (cancelled) return;
        setPhase('out');
        AccessibilityInfo.announceForAccessibility(`Breathe out. ${feeling.breatheOut}`);
        Animated.timing(scale, { toValue: 0.6, duration: BREATH_OUT_SECONDS * 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => {
          r += 1;
          step();
        });
      });
    };
    step();
    return () => {
      cancelled = true;
      scale.stopAnimation();
    };
  }, [running, feeling, scale]);

  return (
    <Surface size="lg" style={styles.breathe}>
      <Text variant="smallMedium" color="textMuted">Breathe a prayer · about one minute</Text>
      <View style={styles.circleWrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Animated.View style={[styles.circle, { transform: [{ scale: reduceMotion ? 0.8 : scale }] }]} />
      </View>
      <Text variant="heading" center>
        {running ? (phase === 'in' ? `Breathe in… ${feeling.breatheIn}` : `Breathe out… ${feeling.breatheOut}`) : `In: “${feeling.breatheIn}”  Out: “${feeling.breatheOut}”`}
      </Text>
      {running && <Text variant="caption" color="textMuted" center>Breath {round} of {BREATH_ROUNDS}</Text>}
      <Button
        label={running ? 'Stop' : round > 0 ? 'Breathe again' : 'Start'}
        variant={running ? 'quiet' : 'primary'}
        onPress={() => {
          setRound(0);
          setRunning((r) => !r);
        }}
      />
    </Surface>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  list: { gap: space.xs },
  feeling: {
    minHeight: HIT + 12, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md,
    borderRadius: radius.md, backgroundColor: colors.surfaceRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  suggested: { backgroundColor: colors.surfaceRaised },
  flex: { flex: 1 },
  breathe: { alignItems: 'stretch' },
  circleWrap: { height: 180, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 160, height: 160, borderRadius: 80, backgroundColor: colors.sage, borderWidth: 2, borderColor: colors.sageDeep },
});

export default withPremium(Steady, 'steady', { title: 'Steady my heart', body: 'One minute with God for how you feel: a breath prayer, a truth and a verse for anxious, sad or heavy moments.', safety: <HelpNowButton label="Need help now? Urgent numbers" /> });
