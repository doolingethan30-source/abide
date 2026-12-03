import { router } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { space } from '@/theme/tokens';
import { Button } from './Button';
import { Icon } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';

/**
 * A short locked preview: what the feature is, "Available on Premium", and a
 * button to the paywall. Never used to hide safety information: pass any
 * urgent-help content as `safety` and it shows to everyone.
 */
export function PremiumLock({ title, body, compact = false, safety }: { title: string; body: string; compact?: boolean; safety?: ReactNode }) {
  return (
    <>
      {safety}
      <Surface tone="lavender" size={compact ? 'md' : 'lg'}>
        <View style={styles.row}>
          <Icon name="lock" size={14} color="lavenderInk" />
          <Text variant="smallMedium" color="lavenderInk">Available on Premium</Text>
        </View>
        <Text variant={compact ? 'bodyMedium' : 'heading'}>{title}</Text>
        <Text color="textMuted">{body}</Text>
        <Button label="See Premium" variant={compact ? 'secondary' : 'primary'} onPress={() => router.push('/subscription/paywall')} />
      </Surface>
    </>
  );
}

/** Wraps a Premium screen: shows the content with access, or a locked preview (plus any safety content) without. */
export function PremiumGate({ allowed, title, body, safety, children }: { allowed: boolean; title: string; body: string; safety?: ReactNode; children: ReactNode }) {
  if (allowed) return <>{children}</>;
  return <PremiumLock title={title} body={body} safety={safety} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
