import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { InsightTopic } from '@/domain/insightTopics';
import { useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';
import { FadeIn } from './FadeIn';
import { toneColors, TopicBadge } from './InsightArt';
import { Text } from './Text';

type Tone = 'sage' | 'blush' | 'lavender';

/**
 * One section of the daily log: a little drawing for what it is about, a
 * serif title, an optional line of reassurance, then the choices. Each
 * section has its own colour so the long form reads like pages, not a list.
 */
export function LogGroup({ topic, tone, eyebrow, title, hint, children }: { topic: InsightTopic; tone: Tone; eyebrow: string; title: string; hint?: string; children: ReactNode }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, tone);
  return (
    <FadeIn>
      <View style={styles.group} accessibilityRole="summary">
        <View style={[styles.wash, { backgroundColor: t.from }]} />
        <View style={styles.head}>
          <TopicBadge topic={topic} size={56} tone={tone} />
          <View style={styles.flex}>
            <Text variant="eyebrow" style={{ color: t.ink }}>{eyebrow}</Text>
            <Text variant="heading" accessibilityRole="header">{title}</Text>
          </View>
        </View>
        {!!hint && <Text variant="small" color="textMuted">{hint}</Text>}
        {children}
      </View>
    </FadeIn>
  );
}

const makeStyles = (c: Palette) => StyleSheet.create({
  flex: { flex: 1 },
  group: { overflow: 'hidden', borderRadius: radius.lg, padding: space.cardLg, gap: space.sm, backgroundColor: c.surfaceRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line },
  wash: { position: 'absolute', left: 0, right: 0, top: 0, height: 86, opacity: 0.55 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: 2 },
});
