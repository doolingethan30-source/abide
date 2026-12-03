import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { PHASE_FOOD } from '@/content/foodGuide';
import type { Phase } from '@/domain/cycle';
import { PHASE_LABEL } from '@/domain/cycleCopy';
import { workoutFor } from '@/domain/workout';
import { useColors } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type Tint = 'sage' | 'blush' | 'lavender';

/**
 * Three small square cards under the calendar on Today: today's workout,
 * food for this phase, and the myth-or-fact quiz. Everything else lives on
 * Explore, so Today stays calm.
 */
export function DiscoverCubes({ phase, today }: { phase: Phase | null; today: string }) {
  const c = useColors();
  const workout = workoutFor(today, phase);
  const cubes: { key: string; icon: IconName; tint: Tint; kicker: string; title: string; href: Href }[] = [
    { key: 'move', icon: 'activity', tint: 'sage', kicker: 'Move', title: workout.title, href: '/move' },
    { key: 'eat', icon: 'coffee', tint: 'blush', kicker: 'Eat', title: phase ? PHASE_FOOD[phase].title : 'Food for you', href: '/eat' },
    {
      key: 'quiz',
      icon: 'help-circle',
      tint: 'lavender',
      kicker: 'Myth or fact',
      title: phase ? PHASE_LABEL[phase] : 'Quiz your cycle',
      href: phase ? { pathname: '/phases/[id]', params: { id: phase } } : '/phases',
    },
  ];
  const ink = (t: Tint) => (t === 'sage' ? c.sageInk : t === 'blush' ? c.blushDeep : c.lavenderInk);
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text variant="eyebrow" color="textMuted">Discover today</Text>
        <PressableScale onPress={() => router.push('/explore')} accessibilityRole="button" accessibilityLabel="See everything on Explore" hitSlop={10}>
          <Text variant="smallMedium" color="sageInk">See all</Text>
        </PressableScale>
      </View>
      <View style={styles.row}>
        {cubes.map((q) => (
          <PressableScale
            key={q.key}
            scaleTo={0.95}
            haptic="select"
            onPress={() => router.push(q.href)}
            accessibilityRole="button"
            accessibilityLabel={`${q.kicker}. ${q.title}`}
            style={[styles.cube, { backgroundColor: c[q.tint] }]}
          >
            <View style={[styles.icon, { backgroundColor: c.surfaceRaised }]}>
              <Icon name={q.icon} size={18} color={q.tint === 'sage' ? 'sageInk' : q.tint === 'blush' ? 'blushDeep' : 'lavenderInk'} />
            </View>
            <View style={styles.text}>
              <Text variant="caption" style={{ color: ink(q.tint) }}>{q.kicker}</Text>
              <Text variant="smallMedium" numberOfLines={2}>{q.title}</Text>
            </View>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', gap: space.xs },
  cube: { flex: 1, aspectRatio: 1, borderRadius: radius.sm, padding: space.sm, justifyContent: 'space-between' },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  text: { gap: 1 },
});
