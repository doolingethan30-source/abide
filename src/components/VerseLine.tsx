import { StyleSheet, View } from 'react-native';
import { translationFor, usePassage, useScriptureConfig } from '@/data/scripture';
import { useProfile } from '@/data/profile';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useColors } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { verseOpening } from '@/domain/verse';

/**
 * Today's verse, set quietly between her cycle and the calendar: fine lines,
 * a small sprig, the words in italics. Tapping it opens the day's Scripture.
 * Without Premium (the daily verse is a Premium feature) the same spot holds a
 * gentle line about her phase instead.
 */
export function VerseLine({ passageId, fallback, onPress, rule: showRule = true }: { passageId: string | null; fallback: string; onPress?: () => void; rule?: boolean }) {
  const c = useColors();
  const { premium } = useSubscription();
  const profile = useProfile();
  const scripture = useScriptureConfig();
  const translation = translationFor(premium, profile.data?.translation, scripture.data);
  const passage = usePassage(passageId ?? '', translation);
  const p = passageId ? passage.data : null;
  const rule = showRule && (
    <View style={styles.rule} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.hair, { backgroundColor: c.line }]} />
      <Icon name="feather" size={14} color="blushDeep" />
      <View style={[styles.hair, { backgroundColor: c.line }]} />
    </View>
  );
  if (!p) {
    return (
      <View style={styles.wrap}>
        {rule}
        <Text variant="verse" center numberOfLines={3} style={styles.verse}>{fallback}</Text>
      </View>
    );
  }
  return (
    <PressableScale
      scaleTo={0.98}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`${p.text} ${p.reference}`}
      accessibilityHint={onPress ? 'Opens today’s devotional' : undefined}
      style={styles.wrap}
    >
      {rule}
      <Text variant="verse" center numberOfLines={3} style={styles.verse}>{`“${verseOpening(p.text)}”`}</Text>
      <Text variant="eyebrow" color="textMuted" center>{`${p.reference} · ${p.translation}`}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space.xs, paddingHorizontal: space.md },
  rule: { flexDirection: 'row', alignItems: 'center', gap: space.sm, alignSelf: 'stretch', marginBottom: 2 },
  hair: { flex: 1, height: StyleSheet.hairlineWidth * 2 },
  verse: { fontSize: 18, lineHeight: 25 },
});
