import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import type { Phase } from '@/domain/cycle';
import { toneColors } from './InsightArt';
import { Icon, IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { FadeIn } from './FadeIn';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

const LINES: Record<Phase, { eat: string; move: string; rest: string }> = {
  menstrual: { eat: 'Warm, iron-rich meals', move: 'Soft and slow', rest: 'A slower morning' },
  follicular: { eat: 'Fresh, colourful plates', move: 'Build some strength', rest: 'A steady bedtime' },
  ovulation: { eat: 'Light, colourful plates', move: 'Strength or a dance', rest: 'A steady bedtime' },
  luteal: { eat: 'Slow carbs, steady meals', move: 'Gentle and steady', rest: 'An earlier night' },
};

const CARDS: { key: 'eat' | 'move' | 'rest'; label: string; icon: IconName; tone: 'sage' | 'blush' | 'lavender'; to: '/eat' | '/move' | '/tips'; shape: object }[] = [
  { key: 'eat', label: 'Eat', icon: 'coffee', tone: 'sage', to: '/eat', shape: { borderRadius: 22, borderBottomLeftRadius: 8 } },
  { key: 'move', label: 'Move', icon: 'activity', tone: 'blush', to: '/move', shape: { borderRadius: 22 } },
  { key: 'rest', label: 'Rest', icon: 'moon', tone: 'lavender', to: '/tips', shape: { borderRadius: 22, borderBottomRightRadius: 8 } },
];

/** Three soft cards on Today: what to eat, how to move and how to rest, for where she is in her cycle. */
export function TodayTrio({ phase }: { phase: Phase }) {
  const { solid: c } = useTheme();
  const lines = LINES[phase];
  return (
    <FadeIn>
      <View style={styles.row}>
        {CARDS.map((card) => {
          const t = toneColors(c, card.tone);
          return (
            <PressableScale key={card.key} scaleTo={0.96} haptic="select" onPress={() => router.push(card.to)} accessibilityRole="button" accessibilityLabel={`${card.label}. ${lines[card.key]}`} style={[styles.card, card.shape, { backgroundColor: t.from }]}>
              <Icon name={card.icon} size={24} color={card.tone === 'sage' ? 'sageInk' : card.tone === 'lavender' ? 'lavenderInk' : 'blushDeep'} />
              <Text variant="eyebrow" style={{ color: t.ink }}>{card.label}</Text>
              <Text variant="small" style={styles.line}>{lines[card.key]}</Text>
            </PressableScale>
          );
        })}
      </View>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  card: { flex: 1, padding: space.sm, gap: 6, minHeight: 112 },
  line: { lineHeight: 19 },
});
