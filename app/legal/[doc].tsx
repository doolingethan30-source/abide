import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { privacyPolicy, termsOfUse } from '@/content/legal';
import { env } from '@/lib/env';
import { space } from '@/theme/tokens';

/** Terms of Use and Privacy Policy, readable before signing up and offline. */
export default function LegalDocument() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const d = doc === 'privacy' ? privacyPolicy(env.supportEmail) : termsOfUse(env.supportEmail);
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Legal" title={d.title} />
      <Text variant="small" color="textMuted">Last updated {d.updated}</Text>
      {d.blocks.map((b, i) =>
        'h' in b ? (
          <Text key={i} variant="heading" accessibilityRole="header" style={styles.h}>{b.h}</Text>
        ) : 'p' in b ? (
          <Text key={i}>{b.p}</Text>
        ) : (
          <View key={i} style={styles.list}>
            {b.list.map((item) => (
              <View key={item} style={styles.item}>
                <Text color="textMuted">•</Text>
                <Text style={styles.flex}>{item}</Text>
              </View>
            ))}
          </View>
        ),
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h: { marginTop: space.sm },
  list: { gap: space.xs },
  item: { flexDirection: 'row', gap: space.xs },
  flex: { flex: 1 },
});
