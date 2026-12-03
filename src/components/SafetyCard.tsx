import { StyleSheet, View } from 'react-native';
import { space } from '@/theme/tokens';
import { Icon } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';

/** Warning signs and when to get help. Always free, in every stage. */
export function SafetyCard({ title, items, footer }: { title: string; items: readonly string[]; footer?: string }) {
  return (
    <Surface tone="blush" size="lg">
      <Text variant="bodyMedium" color="danger" accessibilityRole="header">{title}</Text>
      {items.map((s) => (
        <View key={s} style={styles.row}>
          <Icon name="alert-triangle" size={16} color="danger" />
          <Text style={styles.flex}>{s}</Text>
        </View>
      ))}
      {!!footer && <Text variant="bodyMedium">{footer}</Text>}
    </Surface>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
