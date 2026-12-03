import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { space } from '@/theme/tokens';
import { Botanical, Motif } from './Botanical';
import { Button } from './Button';
import { Icon, IconName } from './Icon';
import { Text } from './Text';
import { useColors } from '@/theme/ThemeProvider';

export function Loading({ label = 'Loading' }: { label?: string }) {
  const colors = useColors();
  return (
    <View style={styles.center} accessibilityLabel={label} accessibilityRole="progressbar">
      <ActivityIndicator color={colors.sageInk} />
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center} accessibilityRole="alert">
      <Icon name="cloud-off" size={28} color="textMuted" />
      <Text center color="textMuted">{message}</Text>
      {onRetry && <Button label="Try again" variant="secondary" onPress={onRetry} />}
    </View>
  );
}

const ICON_MOTIF: Partial<Record<IconName, Motif>> = { bookmark: 'sprig', feather: 'olive', book: 'fern', heart: 'bloom', moon: 'moon', calendar: 'seed' };

/** Nothing here yet: a botanical drawing, a kind title, and what to do next. */
export function EmptyState({ icon, title, body, action, motif }: { icon: IconName; title: string; body?: string; action?: { label: string; onPress: () => void }; motif?: Motif }) {
  return (
    <View style={styles.center}>
      <Botanical motif={motif ?? ICON_MOTIF[icon] ?? 'sprig'} size={96} tone="sage" />
      <Text variant="heading" center>{title}</Text>
      {body && <Text center color="textMuted">{body}</Text>}
      {action && <Button label={action.label} onPress={action.onPress} variant="secondary" />}
    </View>
  );
}

/** Turns any thrown error into a sentence a person can act on. */
export function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  if (/network|fetch|offline|timeout/i.test(msg)) return 'Couldn’t reach Abide. Check your connection and try again.';
  if (/JWT|session|auth/i.test(msg)) return 'Your session has ended. Please sign in again.';
  return 'Something didn’t load. Try again in a moment.';
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingVertical: space.xl, paddingHorizontal: space.lg },
});
