import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chips } from '@/components/Chips';
import { FadeIn } from '@/components/FadeIn';
import { HelpNowButton } from '@/components/HelpNow';
import { toneColors, TopicBadge } from '@/components/InsightArt';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { DESIRE_CLOSING_PRAYER, DESIRE_LEAD, DESIRE_PRIVACY, DESIRE_TITLE, DesirePath, DesireSection } from '@/content/desireGuide';
import { useProfile } from '@/data/profile';
import { isAdult } from '@/domain/age';
import { localISODate } from '@/domain/dates';
import { defaultDesirePath, desireSectionsFor } from '@/domain/desire';
import { TOPICS } from '@/domain/insightTopics';
import { useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';

function Section({ s, index }: { s: DesireSection; index: number }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const tone = TOPICS[s.topic].tone;
  const t = toneColors(c, tone);
  return (
    <FadeIn delay={Math.min(index, 4) * 70}>
      <View style={styles.card}>
        <View style={[styles.wash, { backgroundColor: t.from }]} />
        <View style={styles.head}>
          <TopicBadge topic={s.topic} size={56} tone={tone} />
          <View style={styles.flex}>
            <Text variant="eyebrow" style={{ color: t.ink }}>{s.eyebrow}</Text>
            <Text variant="heading" accessibilityRole="header">{s.title}</Text>
          </View>
        </View>
        {s.paragraphs.map((p) => (
          <Text key={p}>{p}</Text>
        ))}
        {s.steps && (
          <View style={styles.steps}>
            {s.steps.map((x, i) => (
              <View key={x} style={styles.step}>
                <View style={[styles.num, { backgroundColor: t.from }]}>
                  <Text variant="smallMedium" style={{ color: t.ink }}>{i + 1}</Text>
                </View>
                <Text style={styles.flex}>{x}</Text>
              </View>
            ))}
          </View>
        )}
        {!!s.prayer && (
          <View style={[styles.prayer, { backgroundColor: t.from }]}>
            <Text variant="eyebrow" style={{ color: t.ink }}>A prayer</Text>
            <Text variant="verse">{s.prayer}</Text>
          </View>
        )}
        {s.passageId && <VerseCard passageId={s.passageId} tone="lavender" />}
      </View>
    </FadeIn>
  );
}

/** A private, adults-only guide to desire, written to be gentle, honest and biblical. */
export default function Desire() {
  const styles = useThemed(makeStyles);
  const profile = useProfile();
  const stage = profile.data?.relationshipStatus ?? null;
  const adult = isAdult(profile.data?.birthDate, localISODate());
  const [chosen, setChosen] = useState<DesirePath | null>(null);
  const path = chosen ?? defaultDesirePath(stage);

  if (!profile.isLoading && !adult) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Private" title={DESIRE_TITLE} />
        <Text>This page is for adults. If you have questions about your body or growing up, a trusted parent, guardian or doctor is the best person to ask, and you can always bring anything to God in prayer.</Text>
      </Screen>
    );
  }

  const sections = desireSectionsFor(path, stage);
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Private" title={DESIRE_TITLE} subtitle={DESIRE_LEAD} />
      <Note icon="lock">{DESIRE_PRIVACY}</Note>
      <Chips
        label="Which page is for you"
        multiple={false}
        tone="blush"
        options={[{ id: 'unmarried', label: 'I’m not married' }, { id: 'married', label: 'I’m married' }]}
        selected={[path]}
        onChange={(s) => setChosen((s[0] as DesirePath) ?? path)}
      />
      {sections.map((s, i) => (
        <Section key={`${path}-${s.id}`} s={s} index={i} />
      ))}
      <View style={styles.closing}>
        <Text variant="eyebrow" color="lavenderInk">To close</Text>
        <Text variant="verse">{DESIRE_CLOSING_PRAYER}</Text>
      </View>
      <Note>This is general encouragement, not medical or counselling advice. If you are struggling, please speak to a trusted pastor, counsellor or doctor.</Note>
      <HelpNowButton label="Need help now? Urgent numbers" />
    </Screen>
  );
}

const makeStyles = (c: Palette) => StyleSheet.create({
  flex: { flex: 1 },
  card: { overflow: 'hidden', borderRadius: radius.lg, padding: space.cardLg, gap: space.sm, backgroundColor: c.surfaceRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line },
  wash: { position: 'absolute', left: 0, right: 0, top: 0, height: 86, opacity: 0.55 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: 2 },
  steps: { gap: space.sm },
  step: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  num: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  prayer: { borderRadius: radius.md, padding: space.md, gap: 4 },
  closing: { borderRadius: radius.lg, padding: space.cardLg, gap: space.xs, backgroundColor: c.lavender },
});
