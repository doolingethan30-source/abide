import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { CONDITION_GUIDES } from '@/domain/conditions';
import { resourcesForToday } from '@/domain/resources';
import { songMoodLabel } from '@/domain/songs/moods';
import { STEADY_FEELINGS } from '@/domain/steady';
import { stageLabel } from '@/domain/relationship';
import { useProfile } from '@/data/profile';
import { usePersonal } from '@/hooks/usePersonal';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { HIT, radius, space } from '@/theme/tokens';
import { Button } from './Button';
import { GlassLayer, useGlassFrame } from './GlassLayer';
import { Icon, type IconName } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';
import { PressableScale } from './PressableScale';

export interface SpaceItem {
  key: string;
  icon: IconName;
  label: string;
  detail?: string;
  href: Href;
}

/** Everything in Your Space, in one list, so the hub, Today and Me never drift apart. */
export function useSpaceItems(): SpaceItem[] {
  const profile = useProfile();
  const { needs } = usePersonal();
  const feeling = STEADY_FEELINGS.find((f) => f.id === needs.steady[0])?.label;
  const items: SpaceItem[] = [
    { key: 'steady', icon: 'wind', label: 'Steady my heart', detail: feeling ? `Today: ${feeling.toLowerCase()}` : 'One minute with God', href: '/steady' },
    { key: 'guide', icon: 'activity', label: 'Body and mood guide', detail: 'Tips for what you logged', href: '/symptoms' },
    { key: 'songs', icon: 'music', label: 'Worship songs', detail: `For feeling ${songMoodLabel(needs.songMoods[0]).toLowerCase()}`, href: '/songs' },
    { key: 'resources', icon: 'book', label: 'Wellness resources', detail: 'A read chosen for today', href: '/resources' },
    { key: 'plans', icon: 'book-open', label: 'Bible reading plans', detail: 'Short plans for your season', href: '/plans' },
    { key: 'verses', icon: 'bookmark', label: 'Saved verses', detail: 'Words you’ve kept', href: '/verses' },
    { key: 'faithfulness', icon: 'feather', label: 'God’s faithfulness', detail: 'Answered prayers', href: '/faithfulness' },
    { key: 'relationship', icon: 'heart', label: 'Relationships', detail: stageLabel(profile.data?.relationshipStatus ?? null), href: '/relationship' },
  ];
  for (const c of profile.data?.conditions ?? []) {
    items.push({ key: `condition-${c}`, icon: 'plus-circle', label: CONDITION_GUIDES[c].name, detail: 'Support and your record', href: { pathname: '/conditions/[id]', params: { id: c } } });
  }
  // Always shown so it's easy to find; the screen explains what's needed if she isn't in a relationship.
  items.push({ key: 'partner', icon: 'user-plus', label: 'Share with my partner', detail: 'You choose what they see', href: '/partner' });
  return items;
}

/** A two-column grid of soft tiles. */
export function SpaceGrid({ items }: { items: SpaceItem[] }) {
  const styles = useThemed(makeStyles);
  const frame = useGlassFrame();
  return (
    <View style={styles.grid}>
      {items.map((it) => (
        <PressableScale
          key={it.key}
          onPress={() => router.push(it.href)}
          accessibilityRole="button"
          accessibilityLabel={`${it.label}${it.detail ? `. ${it.detail}` : ''}`}
          style={({ pressed }) => [styles.tile, frame, pressed && styles.pressed]}
        >
          <GlassLayer radius={radius.md} />
          <View style={styles.iconWrap}>
            <Icon name={it.icon} size={20} color="sageInk" />
          </View>
          <Text variant="bodyMedium" numberOfLines={2}>{it.label}</Text>
          {!!it.detail && <Text variant="caption" color="textMuted" numberOfLines={2}>{it.detail}</Text>}
        </PressableScale>
      ))}
    </View>
  );
}

/** The Your Space card on Today: what's waiting for her, and the way in. */
export function YourSpaceCard() {
  const styles = useThemed(makeStyles);
  const { needs, seed, today } = usePersonal();
  const items = useSpaceItems();
  const read = resourcesForToday(needs, today, seed).recommended;
  const quick = items.filter((i) => ['steady', 'songs', 'guide'].includes(i.key));
  return (
    <Surface tone="lavender" size="lg">
      <View style={styles.cardHead}>
        <Icon name="compass" size={18} color="lavenderInk" />
        <Text variant="smallMedium" color="lavenderInk">Your Space</Text>
      </View>
      <Text variant="heading">Made for you today</Text>
      <Text color="textMuted">{needs.reason ? `${needs.reason}. ` : ''}Today’s read: {read.title}.</Text>
      <View style={styles.quickRow}>
        {quick.map((q) => (
          <PressableScale
            key={q.key}
            onPress={() => router.push(q.href)}
            accessibilityRole="button"
            accessibilityLabel={q.label}
            style={({ pressed }) => [styles.quick, pressed && styles.pressed]}
          >
            <Icon name={q.icon} size={18} color="lavenderInk" />
            <Text variant="caption" center numberOfLines={2}>{q.label}</Text>
          </PressableScale>
        ))}
      </View>
      <Button label="Explore Your Space" icon="arrow-right" onPress={() => router.push('/your-space')} />
    </Surface>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tile: {
    flexBasis: '47%', flexGrow: 1, minHeight: 128, padding: space.md, gap: 6, borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  iconWrap: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.sage, marginBottom: space.xxs },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  quickRow: { flexDirection: 'row', gap: space.xs },
  quick: {
    flex: 1, minHeight: HIT + 30, alignItems: 'center', justifyContent: 'center', gap: 6, padding: space.xs,
    borderRadius: radius.sm, backgroundColor: colors.surfaceRaised,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
