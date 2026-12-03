import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { InsightList, PHASE_TONE } from '@/components/CycleContent';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { SeasonArt } from '@/components/SeasonArt';
import { radius } from '@/theme/tokens';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { DidYouKnow, FactTiles, HormoneChart, MythOrFact, NormalVsDoctor, OpenSection, QuickTake, readMinutes } from '@/components/Learn';
import { PHASE_LEARN } from '@/content/phaseLearn';
import { PremiumLock } from '@/components/PremiumLock';
import { Text } from '@/components/Text';
import { useAccess } from '@/providers/SubscriptionProvider';
import { VerseCard } from '@/components/VerseCard';
import { PHASE_GUIDES } from '@/content/phaseGuide';
import { MEDICAL_DISCLAIMER } from '@/domain/cycleCopy';
import type { Phase } from '@/domain/cycle';
import { space } from '@/theme/tokens';

/** One phase in depth: hormones, body, feelings, energy, support, and what's normal. */
export default function PhaseScreen() {
  const can = useAccess();
  const { id } = useLocalSearchParams<{ id: string }>();
  const g = PHASE_GUIDES[(id as Phase) ?? 'menstrual'] ?? PHASE_GUIDES.menstrual;
  const tone = PHASE_TONE[g.phase];
  const learn = PHASE_LEARN[g.phase];
  const minutes = readMinutes(g.when, g.overview, g.body, g.emotions, g.energy, g.hormones.map((h) => h.doing), g.common);
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow={`Your cycle · ${minutes} min read`} title={g.name} />
      <SeasonArt season={g.phase} height={150} rounded={radius.lg} />
      <QuickTake points={learn.quick} />
      <FactTiles facts={learn.facts} />
      <HormoneChart phase={g.phase} />

      <SectionTitle>Want more? Tap to open</SectionTitle>
      <OpenSection title="What’s happening" tint={tone} defaultOpen>
        <Surface tone={tone}>
          <Text variant="smallMedium" color="textMuted">When</Text>
          <Text>{g.when}</Text>
        </Surface>
        <Text>{g.overview}</Text>
      </OpenSection>
      <OpenSection title="The hormones" tint="lavender">
        {g.hormones.map((h) => (
          <View key={h.name}>
            <Text variant="bodyMedium">{h.name}</Text>
            <Text color="textMuted">{h.doing}</Text>
          </View>
        ))}
      </OpenSection>
      <OpenSection title="Your body" tint="blush">
        <Text>{g.body}</Text>
      </OpenSection>
      <OpenSection title="Your feelings and energy" tint="sage">
        <Text>{g.emotions}</Text>
        <Text>{g.energy}</Text>
      </OpenSection>
      <OpenSection title="Commonly noticed" tint="lavender">
        {g.common.map((c) => (
          <View key={c} style={styles.row}>
            <Icon name="circle" size={10} color="sageInk" />
            <Text style={styles.flex}>{c}</Text>
          </View>
        ))}
        <Text variant="small" color="textMuted">Every woman is different. You may notice some, all or none of these.</Text>
      </OpenSection>
      <OpenSection title="Caring for your body" tint="sage">
        <InsightList items={g.support} icon="check" />
      </OpenSection>

      {/* Always open: what's normal and when to see a doctor. */}
      <NormalVsDoctor normal={g.normal} doctor={g.seeDoctor} />
      <DidYouKnow fact={learn.didYouKnow.fact} why={learn.didYouKnow.why} />
      {can('myth_quiz') ? <MythOrFact questions={learn.quiz} topic={g.name.toLowerCase()} /> : <PremiumLock title="Myth or fact?" body="A quick quiz for this part of your cycle." compact />}

      <VerseCard passageId={g.faith.passageId} title="For this season" tone="sage" />
      <Text>{g.faith.text}</Text>
      <Note>{MEDICAL_DISCLAIMER}</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  flex: { flex: 1 },
});
