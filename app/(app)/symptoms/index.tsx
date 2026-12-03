import { router } from 'expo-router';
import { Note, Row, RowGroup, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { lifeStageFrom } from '@/domain/lifeStage';
import { GuideStage, GUIDANCE_DISCLAIMER, SYMPTOM_GUIDES } from '@/domain/symptomGuide';
import { useProfile } from '@/data/profile';
import { Icon } from '@/components/Icon';
import { Surface } from '@/components/Surface';
import { getSymptomGuide } from '@/domain/symptomGuide';
import { guidesForToday, pickDaily } from '@/domain/personal';
import { usePersonal } from '@/hooks/usePersonal';
import { StyleSheet, View } from 'react-native';
import { space } from '@/theme/tokens';
import { PressableScale } from '@/components/PressableScale';

const STAGE_TITLES: Record<GuideStage, string> = {
  pregnancy: 'Pregnancy',
  postpartum: 'After birth',
  menopause: 'Perimenopause and menopause',
};

export default function SymptomLibrary() {
  const profile = useProfile();
  const current = lifeStageFrom(profile.data?.trackingMode, profile.data?.dueDate ?? null, profile.data?.babyBirthDate ?? null).stage;
  const open = (id: string) => router.push({ pathname: '/symptoms/[id]', params: { id } });

  // Her current stage comes first; the others stay available further down.
  const stages = (Object.keys(STAGE_TITLES) as GuideStage[]).sort((a, b) => Number(b === current) - Number(a === current));
  const cycleFirst = current === 'cycle';

  const cycleBody = (
    <>
      <SectionTitle>Body</SectionTitle>
      <RowGroup>{SYMPTOM_GUIDES.filter((g) => !g.stage && g.kind === 'body').map((g) => (
        <Row key={g.id} label={g.label} onPress={() => open(g.id)} />
      ))}</RowGroup>
    </>
  );
  const stageSections = stages.map((st) => (
    <StageSection key={st} title={STAGE_TITLES[st]} stage={st} onOpen={open} />
  ));

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Learn" title="Body and mood guide" />
      <Text color="textMuted">What may be happening, what may help, and when to see a doctor.</Text>
      <ForYouToday onOpen={open} />
      {cycleFirst ? cycleBody : stageSections[0]}
      <SectionTitle>Emotions</SectionTitle>
      <RowGroup>{SYMPTOM_GUIDES.filter((g) => !g.stage && g.kind === 'mood').map((g) => (
        <Row key={g.id} label={g.label} onPress={() => open(g.id)} />
      ))}</RowGroup>
      {cycleFirst ? stageSections : (
        <>
          {cycleBody}
          {stageSections.slice(1)}
        </>
      )}
      <Note>{GUIDANCE_DISCLAIMER}</Note>
    </Screen>
  );
}

function StageSection({ title, stage, onOpen }: { title: string; stage: GuideStage; onOpen: (id: string) => void }) {
  const guides = SYMPTOM_GUIDES.filter((g) => g.stage === stage);
  if (guides.length === 0) return null;
  return (
    <>
      <SectionTitle>{title}</SectionTitle>
      <RowGroup>{guides.map((g) => (
        <Row key={g.id} label={g.label} onPress={() => onOpen(g.id)} />
      ))}</RowGroup>
    </>
  );
}

/** Guides for what she has logged (or her phase), each with today's tip. */
function ForYouToday({ onOpen }: { onOpen: (id: string) => void }) {
  const { needs, seed, today } = usePersonal();
  const ids = guidesForToday(needs, (id) => !!getSymptomGuide(id), today, seed);
  if (!ids.length) return null;
  return (
    <Surface tone="sage" size="lg">
      <Text variant="smallMedium" color="sageInk">For you today</Text>
      <Text variant="caption" color="textMuted">
        {needs.fromLogs ? `${needs.reason ?? 'Based on what you’ve logged'}. New tips every day.` : `${needs.reason ?? 'Chosen for you'}. Log how you feel and these will follow you.`}
      </Text>
      {ids.map((id) => {
        const g = getSymptomGuide(id)!;
        return (
          <PressableScale key={id} onPress={() => onOpen(id)} accessibilityRole="button" accessibilityHint="Opens the guide" style={styles.item}>
            <View style={styles.flex}>
              <Text variant="bodyMedium">{g.label}</Text>
              <Text variant="small" color="textMuted">Today: {pickDaily(g.selfCare, today, seed, `tip:${id}`)}</Text>
            </View>
            <Icon name="chevron-right" color="sageInk" />
          </PressableScale>
        );
      })}
    </Surface>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.xs },
  flex: { flex: 1, gap: 2 },
});
