import { router, type Href } from 'expo-router';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { localISODate } from '@/domain/dates';
import type { Feature } from '@/domain/features';
import { useAccess } from '@/providers/SubscriptionProvider';
import { useColors } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type Tint = 'sage' | 'blush' | 'lavender' | 'surface';
const ACTIONS: { label: string; icon: IconName; href: Href; tint: Tint; feature?: Feature }[] = [
  { label: 'Today’s workout', icon: 'activity', href: '/move', tint: 'sage' },
  { label: 'What to eat', icon: 'coffee', href: '/eat', tint: 'blush' },
  { label: 'Breathe for a minute', icon: 'wind', href: '/steady', tint: 'lavender', feature: 'steady' },
  { label: 'Add a prayer', icon: 'feather', href: { pathname: '/prayer/[id]', params: { id: 'new' } }, tint: 'surface', feature: 'prayer_requests' },
  { label: 'Myth or fact', icon: 'help-circle', href: '/phases', tint: 'surface' },
  { label: 'Explore everything', icon: 'compass', href: '/explore', tint: 'surface' },
];

/**
 * What the + button opens from any tab: logging today first, then the
 * features she reaches for most. Tap outside, or Close, to dismiss.
 */
export function QuickActions({ open, onClose, bottom }: { open: boolean; onClose: () => void; bottom: number }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const can = useAccess();
  const go = (href: Href) => {
    onClose();
    router.push(href);
  };
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close quick actions" />
      <View style={[styles.sheet, { backgroundColor: c.background, bottom: bottom + space.sm, marginBottom: insets.bottom ? 0 : space.xs }]} accessibilityViewIsModal>
        <View style={styles.head}>
          <Text variant="heading" accessibilityRole="header" style={styles.flex}>What would you like to do?</Text>
          <PressableScale onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" style={styles.close} hitSlop={8}>
            <Icon name="x" size={22} color="textMuted" />
          </PressableScale>
        </View>
        <PressableScale
          scaleTo={0.98}
          haptic="light"
          onPress={() => go({ pathname: '/log/[date]', params: { date: localISODate() } })}
          accessibilityRole="button"
          accessibilityLabel="Log today. Period, symptoms and mood"
          style={[styles.log, { backgroundColor: c.primary }]}
        >
          <Icon name="plus" size={26} color="onPrimary" />
          <View style={styles.flex}>
            <Text variant="bodyMedium" style={{ color: c.onPrimary }}>Log today</Text>
            <Text variant="small" style={{ color: c.onPrimary }}>Period, symptoms and mood</Text>
          </View>
        </PressableScale>
        <View style={styles.grid}>
          {ACTIONS.map((a) => (
            <PressableScale
              key={a.label}
              scaleTo={0.95}
              haptic="select"
              onPress={() => go(a.href)}
              accessibilityRole="button"
              accessibilityLabel={a.feature && !can(a.feature) ? `${a.label}. Premium` : a.label}
              style={[styles.tile, { backgroundColor: c[a.tint] }]}
            >
              <Icon name={a.icon} size={24} color={a.tint === 'sage' ? 'sageInk' : a.tint === 'blush' ? 'blushDeep' : a.tint === 'lavender' ? 'lavenderInk' : 'text'} />
              <Text variant="smallMedium" center>{a.label}</Text>
              {a.feature && !can(a.feature) && (
                <View style={styles.premium}>
                  <Icon name="lock" size={11} color="textMuted" />
                  <Text variant="caption" color="textMuted">Premium</Text>
                </View>
              )}
            </PressableScale>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  premium: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  // A soft dim over the screen behind.
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(30, 20, 25, 0.42)' },
  sheet: { position: 'absolute', left: space.sm, right: space.sm, borderRadius: radius.xl, padding: space.card, gap: space.md, maxWidth: 560, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  log: { flexDirection: 'row', alignItems: 'center', gap: space.md, borderRadius: radius.md, padding: space.md, minHeight: 64 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexBasis: '30%', flexGrow: 1, borderRadius: radius.md, paddingVertical: space.md, paddingHorizontal: space.xs, alignItems: 'center', gap: 8, minHeight: 92 },
});
