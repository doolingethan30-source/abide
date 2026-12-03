import { router } from 'expo-router';
import { PremiumLock } from '@/components/PremiumLock';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { StagePicker } from '@/components/StagePicker';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { PHASE_LABEL } from '@/domain/cycleCopy';
import {
  EVERY_WOMAN_NOTE, PHASE_RELATIONAL, RelationshipTopic, SAFETY_NOTE, STAGE_GUIDES, STAGE_PHASE_TIP, stageLabel,
} from '@/domain/relationship';
import { useUpdateProfile } from '@/data/profile';
import { useCycle } from '@/hooks/useCycle';
import { space } from '@/theme/tokens';
import { PressableScale } from '@/components/PressableScale';
import { ArticleCard, InsightCard } from '@/components/CycleContent';
import { freshness, insightOfTheWindow, marriageArticleOfTheWeek } from '@/domain/contentSchedule';

export default function Relationships() {
  const cycle = useCycle();
  const update = useUpdateProfile();
  const { premium } = useSubscription();
  if (cycle.isLoading) return <Loading />;

  if (!hasAccess('relationship', premium)) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Your relationship" title="Relationships" />
        <PremiumLock
          title="Guidance for your relationship season"
          body="Whether you’re single, dating, engaged or married: Christ-centred guidance, how your cycle may affect your heart and relationships each week, and questions to reflect on with God."
        />
        <Note icon="shield">{SAFETY_NOTE}</Note>
      </Screen>
    );
  }

  const stage = cycle.profile?.relationshipStatus ?? null;
  const phase = cycle.summary.current?.phase ?? null;

  if (!stage) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Your relationship" title="Relationships" />
        <Text>Choose your season so Abide can offer guidance that fits your life right now. You can change it at any time.</Text>
        <StagePicker value={null} onChange={(v) => v && update.mutate({ relationshipStatus: v })} />
      </Screen>
    );
  }

  const guide = STAGE_GUIDES[stage];
  // A new insight every 4 days and, for engaged and married women, a new article each week.
  const insight = insightOfTheWindow(cycle.today, stage);
  const marriage = marriageArticleOfTheWeek(cycle.today, stage);
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Your relationship" title={guide.heading} />
      <Text>{guide.intro}</Text>

      <InsightCard insight={insight.item} phase={phase} fresh={freshness(insight, cycle.today)} />
      {marriage && <ArticleCard article={marriage.item} kicker="For your marriage" fresh={freshness(marriage, cycle.today)} />}

      {phase && (
        <Surface tone="lavender" size="lg">
          <Text variant="small" color="lavenderInk">This week in your cycle · {PHASE_LABEL[phase]}</Text>
          <Text>{PHASE_RELATIONAL[phase].energy}</Text>
          <Text>{PHASE_RELATIONAL[phase].emotional}</Text>
          <Text variant="bodyMedium">{STAGE_PHASE_TIP[stage][phase]}</Text>
          <Text variant="caption" color="textMuted">{EVERY_WOMAN_NOTE}</Text>
        </Surface>
      )}

      <VerseCard passageId={guide.passageId} title="For your season" tone="sage" />

      <SectionTitle>Guidance for {stageLabel(stage).toLowerCase()}</SectionTitle>
      {guide.topics.map((t, i) => (
        <Topic key={t.id} topic={t} initiallyOpen={i === 0} />
      ))}

      <Note icon="shield">{SAFETY_NOTE}</Note>
      <Button label="Change my relationship stage" variant="quiet" onPress={() => router.push('/settings/relationship')} />
    </Screen>
  );
}

function Topic({ topic, initiallyOpen }: { topic: RelationshipTopic; initiallyOpen: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <Surface size="lg">
      <PressableScale
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={topic.title}
        style={styles.head}
      >
        <Text variant="heading" style={styles.flex}>{topic.title}</Text>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} color="textMuted" />
      </PressableScale>
      {open && (
        <View style={styles.body}>
          <Text>{topic.body}</Text>
          {topic.tips.map((tip) => (
            <View key={tip} style={styles.tip}>
              <Icon name="check" size={16} color="sageInk" />
              <Text variant="small" style={styles.flex}>{tip}</Text>
            </View>
          ))}
          <Surface tone="background">
            <Text variant="smallMedium" color="textMuted">Reflect</Text>
            <Text>{topic.reflect}</Text>
          </Surface>
          <VerseCard passageId={topic.passageId} tone="sage" />
        </View>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  body: { gap: space.sm },
  tip: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
