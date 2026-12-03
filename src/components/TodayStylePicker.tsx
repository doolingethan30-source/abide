import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { localISODate } from '@/domain/dates';
import { styleForWeek, TODAY_STYLES, type TodayStylePref } from '@/domain/todayStyle';
import { useColors, useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { CycleHero } from './CycleHero';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

/** A sample day for the previews: day 22 of 28. */
const SAMPLE = { cycleLength: 28, periodLength: 5, ovulationDay: 14, cycleDay: 22, phaseLabel: 'Before your period', nextLine: 'Period in about 7 days' };

/**
 * Choose the look at the top of Today: a new one each week (everyone), or one
 * to keep (Premium, like themes).
 */
export function TodayStylePicker() {
  const c = useColors();
  const { prefs, customAllowed, update } = useTheme();
  const chosen: TodayStylePref = customAllowed ? prefs.todayStyle ?? 'weekly' : 'weekly';
  const thisWeek = styleForWeek(localISODate());
  const pick = (v: TodayStylePref) => {
    if (v !== 'weekly' && !customAllowed) return router.push('/subscription/paywall');
    update((p) => ({ ...p, todayStyle: v }));
  };
  const weeklyOn = chosen === 'weekly';
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      <PressableScale
        onPress={() => pick('weekly')}
        accessibilityRole="radio"
        accessibilityState={{ selected: weeklyOn }}
        style={[styles.weekly, { backgroundColor: weeklyOn ? c.primary : c.surfaceRaised, borderColor: weeklyOn ? c.primary : c.line }]}
      >
        <Icon name="refresh-cw" size={20} color={weeklyOn ? 'onPrimary' : 'primary'} />
        <View style={styles.flex}>
          <Text variant="bodyMedium" style={{ color: weeklyOn ? c.onPrimary : c.text }}>A new look each week</Text>
          <Text variant="small" style={{ color: weeklyOn ? c.onPrimary : c.textMuted }}>{`This week: ${TODAY_STYLES.find((s) => s.id === thisWeek)?.name}`}</Text>
        </View>
        {weeklyOn ? <Icon name="check" size={20} color="onPrimary" /> : null}
      </PressableScale>
      <Text variant="small" color="textMuted">{customAllowed ? 'Or keep the one you love:' : 'Keeping one look is part of Abide Premium.'}</Text>
      <View style={styles.grid}>
        {TODAY_STYLES.map((s) => {
          const on = chosen === s.id;
          return (
            <PressableScale
              key={s.id}
              scaleTo={0.98}
              onPress={() => pick(s.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${s.name}. ${s.detail}${customAllowed ? '' : '. Premium'}`}
              style={[styles.card, { backgroundColor: c.surfaceRaised, borderColor: on ? c.control : c.line }]}
            >
              <View style={styles.preview} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                <View style={styles.scale}>
                  <CycleHero style={s.id} mini {...SAMPLE} />
                </View>
              </View>
              <View style={styles.label}>
                <Text variant="bodyMedium" style={styles.flex}>{s.name}</Text>
                {on ? <Icon name="check" size={18} color="primary" /> : !customAllowed ? <Icon name="lock" size={16} color="textMuted" /> : null}
              </View>
              <Text variant="caption" color="textMuted">{s.detail}</Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  flex: { flex: 1 },
  weekly: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1.5, minHeight: 64 },
  grid: { gap: space.sm },
  card: { borderWidth: 2, gap: space.xs, borderRadius: radius.md, padding: space.md },
  preview: { height: 150, overflow: 'hidden', justifyContent: 'center' },
  scale: { transform: [{ scale: 0.82 }] },
  label: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
