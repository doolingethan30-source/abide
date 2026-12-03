import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { PHASE_LABEL } from '@/domain/cycleCopy';
import { GUIDANCE_DISCLAIMER, getSymptomGuide, phaseExplanation } from '@/domain/symptomGuide';
import { concernNotes, symptomPattern } from '@/domain/symptomPatterns';
import { useCycle } from '@/hooks/useCycle';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { dailyEncouragement, ENTRIES, THEMES } from '@/domain/dailyEncouragement';
import { pickDaily, rotateDaily } from '@/domain/personal';
import { usePersonal } from '@/hooks/usePersonal';
import { space } from '@/theme/tokens';

export default function SymptomDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cycle = useCycle();
  const { premium } = useSubscription();
  const { seed, needs } = usePersonal();
  const guide = getSymptomGuide(id ?? '');
  if (cycle.isLoading) return <Loading />;
  if (!guide) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Body and mood" title="Symptom guide" />
        <Text color="textMuted">We don’t have a guide for this yet.</Text>
      </Screen>
    );
  }

  const phase = cycle.summary.current?.phase ?? null;
  const pattern = symptomPattern(cycle.logs, cycle.summary.periods, guide.id, guide.label);
  const concerns = concernNotes(cycle.logs, cycle.today, guide.id, guide.label);
  // A fresh word, verse and tip for this guide every day, different for each person.
  const theme = ENTRIES[guide.id]?.theme ?? 'general';
  const bank = THEMES[theme];
  const todayTruth = pickDaily(bank.truths, cycle.today, seed, `guide-truth:${guide.id}`);
  const todayTip = pickDaily(guide.selfCare, cycle.today, seed, `tip:${guide.id}`);
  const todayVerse = pickDaily([guide.passageId, ...bank.verses.filter((v) => v !== guide.passageId)], cycle.today, seed, `guide-verse:${guide.id}`);
  const tips = rotateDaily(guide.selfCare, cycle.today, seed, `tips:${guide.id}`).filter((t) => t !== todayTip);
  const youLogged = needs.focusIds.includes(guide.id);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Body and mood" title={guide.label} />
      <Text variant="verse">{guide.encouragement}</Text>

      <Surface tone="sage" size="lg">
        <Text variant="smallMedium" color="sageInk">{youLogged ? 'For you today, because you logged this' : 'For you today'}</Text>
        <Text>{todayTruth}</Text>
        <View style={styles.row}>
          <Icon name="sun" size={18} color="sageInk" />
          <Text style={styles.flex}>{todayTip}</Text>
        </View>
      </Surface>

      {concerns.map((c) => (
        <Surface key={c} tone="blush">
          <Text>{c}</Text>
        </Surface>
      ))}

      <SectionTitle>{phase ? `Why it may happen now (${PHASE_LABEL[phase].toLowerCase()})` : 'Why it may happen'}</SectionTitle>
      <Text>{phaseExplanation(guide, phase)}</Text>
      {phase && guide.phase[phase] && guide.general !== guide.phase[phase] && <Text color="textMuted">{guide.general}</Text>}

      {pattern && (
        <Surface tone="sage">
          <Text variant="smallMedium" color="sageInk">Your pattern</Text>
          <Text>{pattern.text}</Text>
          <Text variant="caption" color="textMuted">An observation from your logs, not a diagnosis.</Text>
        </Surface>
      )}

      <SectionTitle>It isn’t always your cycle</SectionTitle>
      <Text>{guide.otherCauses}</Text>

      <SectionTitle>What may help</SectionTitle>
      {tips.map((tip) => (
        <View key={tip} style={styles.row}>
          <Icon name="check" size={18} color="sageInk" />
          <Text style={styles.flex}>{tip}</Text>
        </View>
      ))}

      <VerseCard passageId={todayVerse} title="A word for you today" tone="lavender" />
      {hasAccess('tailored_prayers', premium) ? (
        <Surface>
          <Text variant="smallMedium" color="textMuted">Pray</Text>
          <Text variant="verse">{dailyEncouragement({ symptoms: [guide.id], moods: [] }, cycle.today, seed).prayer}</Text>
        </Surface>
      ) : (
        <Text variant="small" color="textMuted">A prayer for this, new each day, comes with Abide Premium.</Text>
      )}

      <SectionTitle>See a doctor or nurse if</SectionTitle>
      {guide.seeDoctor.map((s) => (
        <View key={s} style={styles.row}>
          <Icon name="user-check" size={18} color="text" />
          <Text style={styles.flex}>{s}</Text>
        </View>
      ))}

      {guide.urgent.length > 0 && (
        <Surface tone="blush">
          <Text variant="bodyMedium" color="danger">Get help straight away if</Text>
          {guide.urgent.map((u) => (
            <View key={u} style={styles.row}>
              <Icon name="alert-triangle" size={18} color="danger" />
              <Text style={styles.flex}>{u}</Text>
            </View>
          ))}
          <Text variant="small">In an emergency, call 112 from a mobile phone or go to your nearest emergency unit.</Text>
        </Surface>
      )}

      <Note>{GUIDANCE_DISCLAIMER}</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
