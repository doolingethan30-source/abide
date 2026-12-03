import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ExploreToday } from '@/components/ExploreToday';
import { Icon, type IconName } from '@/components/Icon';
import { PageTitle, Row, RowGroup, SectionTitle } from '@/components/Misc';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { useProfile } from '@/data/profile';
import { isAdult } from '@/domain/age';
import { CONDITION_GUIDES } from '@/domain/conditions';
import { localISODate } from '@/domain/dates';
import { useColors } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';

type Tint = 'sage' | 'blush' | 'lavender' | 'surface';
interface Tile { label: string; detail?: string; icon: IconName; href: Href; tint: Tint }

const EVERY_DAY: Tile[] = [
  { label: 'Today’s movement', detail: 'A new workout each day', icon: 'activity', href: '/move', tint: 'sage' },
  { label: 'What to eat', detail: 'By phase and by how you feel', icon: 'coffee', href: '/eat', tint: 'blush' },
  { label: 'Tips for this season', detail: 'Food, movement, rest, soul', icon: 'compass', href: '/tips', tint: 'lavender' },
  { label: 'Steady my heart', detail: 'One minute with God', icon: 'wind', href: '/steady', tint: 'surface' },
];

const inkFor = (c: Palette, t: Tint) => (t === 'sage' ? c.sageInk : t === 'blush' ? c.blushDeep : t === 'lavender' ? c.lavenderInk : c.text);

/**
 * Explore: every special feature in one place, grouped, with her patterns at
 * the top. Each screen still checks Premium, age and relationship itself.
 */
export default function Explore() {
  const c = useColors();
  const profile = useProfile();
  const adult = isAdult(profile.data?.birthDate, localISODate());
  const married = profile.data?.relationshipStatus === 'married';
  return (
    <Screen>
      <PageTitle eyebrow="Everything in Abide" title="Explore" motif="sprig" />

      <PressableScale
        scaleTo={0.98}
        onPress={() => router.push('/insights')}
        accessibilityRole="button"
        accessibilityLabel="Your patterns. Cycles, moods and symptoms over time"
        style={[styles.hero, { backgroundColor: c.primary }]}
      >
        <Icon name="trending-up" size={28} color="onPrimary" />
        <View style={styles.flex}>
          <Text variant="heading" style={{ color: c.onPrimary }}>Your patterns</Text>
          <Text variant="small" style={{ color: c.onPrimary }}>Cycles, moods and symptoms over time</Text>
        </View>
        <Icon name="chevron-right" size={22} color="onPrimary" />
      </PressableScale>

      <ExploreToday />

      <SectionTitle>Every day</SectionTitle>
      <View style={styles.grid}>
        {EVERY_DAY.map((t) => (
          <PressableScale
            key={t.label}
            scaleTo={0.97}
            onPress={() => router.push(t.href)}
            accessibilityRole="button"
            accessibilityLabel={`${t.label}. ${t.detail}`}
            style={[styles.tile, { backgroundColor: c[t.tint] }]}
          >
            <Icon name={t.icon} size={24} color={t.tint === 'surface' ? 'text' : t.tint === 'sage' ? 'sageInk' : t.tint === 'blush' ? 'blushDeep' : 'lavenderInk'} />
            <Text variant="bodyMedium">{t.label}</Text>
            <Text variant="caption" style={{ color: inkFor(c, t.tint) }}>{t.detail}</Text>
          </PressableScale>
        ))}
      </View>

      <SectionTitle>Learn your body</SectionTitle>
      <RowGroup>
        <Row icon="book" label="Your cycle, explained" onPress={() => router.push('/phases')} />
        <Row icon="activity" label="Body and mood guides" onPress={() => router.push('/symptoms')} />
        {(Object.keys(CONDITION_GUIDES) as (keyof typeof CONDITION_GUIDES)[]).map((id) => (
          <Row key={id} icon="plus-circle" label={CONDITION_GUIDES[id].name} onPress={() => router.push({ pathname: '/conditions/[id]', params: { id } })} />
        ))}
        <Row icon="book-open" label="Reads on your body and rest" onPress={() => router.push('/resources')} />
      </RowGroup>

      <SectionTitle>Faith</SectionTitle>
      <RowGroup>
        <Row icon="sun" label="Bible reading plans" onPress={() => router.push('/plans')} />
        <Row icon="music" label="Worship for today" onPress={() => router.push('/songs')} />
        <Row icon="feather" label="God’s faithfulness" onPress={() => router.push('/faithfulness')} />
        <Row icon="bookmark" label="Saved verses" onPress={() => router.push('/verses')} />
      </RowGroup>

      <SectionTitle>Love and life</SectionTitle>
      <RowGroup>
        <Row icon="user-plus" label="Your partner" onPress={() => router.push('/partner')} />
        <Row icon="heart" label={married ? 'Your marriage' : 'Relationships'} onPress={() => router.push('/relationship')} />
        {adult && <Row icon="lock" label="Desire, God’s way" onPress={() => router.push('/desire')} />}
      </RowGroup>

      <Surface onPress={() => router.push('/settings/themes')} accessibilityHint="Opens themes">
        <View style={styles.row}>
          <View style={styles.swatches}>
            <View style={[styles.swatch, { backgroundColor: c.primary }]} />
            <View style={[styles.swatch, styles.overlap, { backgroundColor: c.lavenderDeep }]} />
            <View style={[styles.swatch, styles.overlap, { backgroundColor: c.sageDeep }]} />
          </View>
          <View style={styles.flex}>
            <Text variant="bodyMedium">Make it yours</Text>
            <Text variant="small" color="textMuted">Themes, colours and your widget</Text>
          </View>
          <Icon name="chevron-right" size={20} color="textMuted" />
        </View>
      </Surface>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.md, borderRadius: radius.lg, padding: space.card },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexBasis: '47%', flexGrow: 1, borderRadius: radius.md, padding: space.md, gap: 6, minHeight: 116 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  swatches: { flexDirection: 'row' },
  swatch: { width: 24, height: 24, borderRadius: 12 },
  overlap: { marginLeft: -7 },
});
