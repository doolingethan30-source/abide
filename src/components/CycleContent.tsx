import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import type { CycleDay, Insight } from '@/content/cycleDays';
import { LEVEL_LABEL } from '@/content/cycleDays';
import type { RelationshipInsight } from '@/content/relationshipInsights';
import type { WeeklyArticle } from '@/content/weeklyArticles';
import type { Phase } from '@/domain/cycle';
import type { SlotPick } from '@/domain/cycleDayContent';
import { useColors } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import { Icon, IconName } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';

export const PHASE_TONE: Record<Phase, 'blush' | 'sage' | 'lavender'> = {
  menstrual: 'blush',
  follicular: 'sage',
  ovulation: 'sage',
  luteal: 'lavender',
};

const INK = { blush: 'periodInk', sage: 'sageInk', lavender: 'lavenderInk' } as const;

/** A small "New today" / "Updated Monday · next Friday" line. */
export function Freshness({ label, isNew }: { label: string; isNew: boolean }) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      {isNew && <View style={[styles.dot, { backgroundColor: colors.control }]} />}
      <Text variant="caption" color={isNew ? 'sageInk' : 'textMuted'}>{label}</Text>
    </View>
  );
}

/** Today screen: the start of today's page, opening the full guide. */
export function TodayInCycleCard({ pick, day, cycleDay }: { pick: SlotPick; day: CycleDay; cycleDay: number }) {
  const tone = PHASE_TONE[pick.phase];
  const first = day.body.split(/(?<=\.)\s/).slice(0, 2).join(' ');
  return (
    <Surface
      tone={tone}
      size="lg"
      onPress={() => router.push('/cycle-day')}
      accessibilityLabel={`Today in your cycle, day ${cycleDay}: ${day.title}`}
      accessibilityHint="Opens today’s guide: your body, symptoms, encouragement, Scripture and ideas for today"
    >
      <Freshness label={`Today in your cycle · Day ${cycleDay}`} isNew />
      <Text variant="heading">{day.title}</Text>
      <Text variant="small" color={INK[tone]}>{pick.where}</Text>
      <Text color="textMuted">{first}</Text>
      <View style={styles.row}>
        <Icon name="book-open" size={16} color={INK[tone]} />
        <Text variant="smallMedium" color={INK[tone]}>Read today’s guide</Text>
      </View>
    </Surface>
  );
}

export function HormoneSnapshot({ day }: { day: CycleDay }) {
  return (
    <View style={styles.snapshot} accessible accessibilityLabel={`Oestrogen ${LEVEL_LABEL[day.hormones.oestrogen]}. Progesterone ${LEVEL_LABEL[day.hormones.progesterone]}. ${day.hormones.note}`}>
      <View style={styles.chips}>
        <Chip label="Oestrogen" value={LEVEL_LABEL[day.hormones.oestrogen]} />
        <Chip label="Progesterone" value={LEVEL_LABEL[day.hormones.progesterone]} />
      </View>
      <Text variant="small" color="textMuted">{day.hormones.note}</Text>
    </View>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <Surface tone="surfaceRaised" style={styles.chip}>
      <Text variant="caption" color="textMuted">{label}</Text>
      <Text variant="smallMedium">{value}</Text>
    </Surface>
  );
}

/** A list of "what" + "why" items, used for symptoms and suggestions. */
export function InsightList({ items, icon }: { items: Insight[]; icon: IconName }) {
  return (
    <View style={styles.list}>
      {items.map((i) => (
        <View key={i.text} style={styles.item}>
          <Icon name={icon} size={18} color="sageInk" />
          <View style={styles.flex}>
            <Text variant="bodyMedium">{i.text}</Text>
            <Text variant="small" color="textMuted">{i.why}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

/** Relationship insight, for the Today screen and the relationship page. */
export function InsightCard({ insight, phase, fresh, onPress }: { insight: RelationshipInsight; phase: Phase | null; fresh: { label: string; isNew: boolean }; onPress?: () => void }) {
  const note = phase ? insight.phaseNote?.[phase] : undefined;
  return (
    <Surface tone="lavender" size="lg" onPress={onPress} accessibilityHint={onPress ? 'Opens relationship guidance for your season' : undefined}>
      <Freshness {...fresh} />
      <Text variant="small" color="lavenderInk">{insight.category}</Text>
      <Text variant="heading">{insight.title}</Text>
      <Text>{insight.body}</Text>
      {note && (
        <View style={styles.item}>
          <Icon name="moon" size={16} color="lavenderInk" />
          <Text variant="small" style={styles.flex}>{note}</Text>
        </View>
      )}
      <View style={styles.item}>
        <Icon name="check-circle" size={16} color="lavenderInk" />
        <Text variant="smallMedium" style={styles.flex}>Try this: {insight.tryThis}</Text>
      </View>
    </Surface>
  );
}

/** Weekly article teaser. */
export function ArticleCard({ article, kicker, fresh, locked }: { article: WeeklyArticle; kicker: string; fresh: { label: string; isNew: boolean }; locked?: boolean }) {
  return (
    <Surface
      tone="surfaceRaised"
      size="lg"
      onPress={() => router.push(locked ? '/subscription/paywall' : { pathname: '/article/[id]', params: { id: article.id } })}
      accessibilityLabel={`${kicker}: ${article.title}`}
      accessibilityHint={locked ? 'Premium feature, opens subscription details' : 'Opens the article'}
    >
      <Freshness {...fresh} />
      <Text variant="small" color="sageInk">{kicker} · {article.kind}</Text>
      <Text variant="heading">{article.title}</Text>
      <Text color="textMuted">{article.summary}</Text>
      <View style={styles.row}>
        <Icon name={locked ? 'lock' : 'arrow-right'} size={16} color="sageInk" />
        <Text variant="smallMedium" color="sageInk">{locked ? 'Included with Abide Premium' : 'Read this week’s article'}</Text>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  dot: { width: 7, height: 7, borderRadius: 4 },
  snapshot: { gap: space.xs },
  chips: { flexDirection: 'row', gap: space.sm },
  chip: { flex: 1, gap: 2, paddingVertical: space.sm },
  list: { gap: space.md },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  flex: { flex: 1 },
});
