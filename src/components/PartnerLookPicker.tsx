import { StyleSheet, View } from 'react-native';
import { localISODate } from '@/domain/dates';
import { PARTNER_LOOKS, partnerLookForWeek, type PartnerLook, type PartnerLookPref } from '@/theme/partnerLook';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

/** A tiny sketch of each look: its ground, a dark header bar and a strip of days. */
const SWATCH: Record<PartnerLook, { bg: string; bar: string; day: string; edge: string }> = {
  field: { bg: '#F2EFEA', bar: '#1F2328', day: '#C9D3DC', edge: '#DDD8CF' },
  dark: { bg: '#131518', bar: '#1C1F23', day: '#34404A', edge: '#2A2E34' },
  bold: { bg: '#F5EEEC', bar: '#7A3F4D', day: '#EBD6DA', edge: '#E6DADA' },
};

/** His look: a new one each week, or one he keeps. Her colours always come through. */
export function PartnerLookPicker() {
  const { prefs, update, colors: c, partnerLook } = useTheme();
  const pref: PartnerLookPref = prefs.partnerLook ?? 'weekly';
  const thisWeek = PARTNER_LOOKS.find((l) => l.id === partnerLookForWeek(localISODate()))?.name ?? '';
  const pick = (p: PartnerLookPref) => update((x) => ({ ...x, partnerLook: p }));
  return (
    <View style={styles.wrap}>
      <PressableScale
        onPress={() => pick('weekly')}
        accessibilityRole="radio"
        accessibilityState={{ selected: pref === 'weekly' }}
        accessibilityLabel={`A new look each week. This week: ${thisWeek}`}
        style={[styles.weekly, { backgroundColor: c.surfaceRaised, borderColor: pref === 'weekly' ? c.primary : c.line }]}
      >
        <Icon name="refresh-cw" size={18} color="primary" />
        <View style={styles.flex}>
          <Text variant="bodyMedium">A new look each week</Text>
          <Text variant="caption" color="textMuted">{`This week: ${thisWeek}`}</Text>
        </View>
        {pref === 'weekly' && <Icon name="check" size={18} color="primary" />}
      </PressableScale>
      <View style={styles.row}>
        {PARTNER_LOOKS.map((l) => {
          const on = pref === l.id;
          const s = SWATCH[l.id];
          return (
            <PressableScale
              key={l.id}
              scaleTo={0.96}
              onPress={() => pick(l.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${l.name}. ${l.detail}${partnerLook === l.id ? '. Showing now' : ''}`}
              style={[styles.card, { borderColor: on ? c.primary : c.line, backgroundColor: c.surfaceRaised }]}
            >
              <View style={[styles.sketch, { backgroundColor: s.bg, borderColor: s.edge }]}>
                <View style={[styles.bar, { backgroundColor: s.bar }]}>
                  <View style={[styles.accent, { backgroundColor: c.primary }]} />
                </View>
                <View style={styles.days}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <View key={i} style={[styles.day, { backgroundColor: i === 2 ? c.primary : s.day }]} />
                  ))}
                </View>
              </View>
              <Text variant="smallMedium" numberOfLines={2}>{l.name}</Text>
              {on && <Icon name="check-circle" size={16} color="primary" />}
            </PressableScale>
          );
        })}
      </View>
      <Text variant="caption" color="textMuted">Her theme colours always come through. If she changes her theme, your look changes with it.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  flex: { flex: 1 },
  weekly: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, borderRadius: radius.sm, borderWidth: 1.5, minHeight: 56 },
  row: { flexDirection: 'row', gap: space.xs },
  card: { flex: 1, padding: space.xs, gap: 6, borderRadius: radius.sm, borderWidth: 1.5 },
  sketch: { height: 78, borderRadius: 10, borderWidth: 1, padding: 6, gap: 6, overflow: 'hidden' },
  bar: { height: 26, borderRadius: 6, justifyContent: 'center', paddingHorizontal: 6 },
  accent: { width: 18, height: 4, borderRadius: 2 },
  days: { flexDirection: 'row', gap: 3 },
  day: { flex: 1, height: 14, borderRadius: 3 },
});
