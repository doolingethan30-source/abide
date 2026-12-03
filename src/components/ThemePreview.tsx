import { StyleSheet, Text as RNText, View } from 'react-native';
import type { Palette } from '@/theme/palette';
import { fonts, radius, space } from '@/theme/tokens';
import Feather from '@expo/vector-icons/Feather';

/** A small picture of Abide in the given colours, for choosing a theme. */
export function ThemePreview({ p, compact = false }: { p: Palette; compact?: boolean }) {
  const days = [0, 1, 2, 3, 4, 5, 6];
  return (
    <View style={[styles.root, { backgroundColor: p.background, borderColor: p.line }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.card, { backgroundColor: p.surface }]}>
        <RNText style={[styles.title, { color: p.text }]}>Hello</RNText>
        {!compact && <RNText style={[styles.body, { color: p.textMuted }]}>Remain in Me, and I will remain in you.</RNText>}
        <View style={styles.days}>
          {days.map((d) => (
            <View
              key={d}
              style={[
                styles.day,
                d < 2 && { backgroundColor: p.period },
                d === 2 && { borderColor: p.periodInk, borderWidth: 1, borderStyle: 'dashed' },
                (d === 4 || d === 5) && { backgroundColor: p.fertile },
                d === 6 && { backgroundColor: p.ovulation },
              ]}
            >
              <RNText style={[styles.dayText, { color: p.text }]}>{d + 1}</RNText>
            </View>
          ))}
        </View>
        <View style={[styles.track, { backgroundColor: p.progressTrack }]}>
          <View style={[styles.fill, { backgroundColor: p.progress }]} />
        </View>
      </View>
      {!compact && (
        <View style={styles.row}>
          <View style={[styles.check, { backgroundColor: p.control }]}>
            <Feather name="check" size={12} color={p.onControl} />
          </View>
          <RNText style={[styles.body, { color: p.text, flex: 1 }]}>Read today’s verse</RNText>
          <View style={[styles.tint, { backgroundColor: p.sage }]}>
            <RNText style={[styles.small, { color: p.sageInk }]}>Peace</RNText>
          </View>
        </View>
      )}
      <View style={[styles.button, { backgroundColor: p.primary }]}>
        <RNText style={[styles.small, { color: p.onPrimary }]}>Save</RNText>
      </View>
      <View style={[styles.nav, { backgroundColor: p.nav, borderTopColor: p.line }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.navDot, { backgroundColor: i === 0 ? p.navActive : p.navInactive }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { borderRadius: radius.md, borderWidth: 1, overflow: 'hidden', paddingTop: space.sm, gap: space.xs },
  card: { marginHorizontal: space.sm, borderRadius: radius.sm, padding: space.sm, gap: 6 },
  title: { fontFamily: fonts.serif, fontSize: 16 },
  body: { fontFamily: fonts.sans, fontSize: 12 },
  small: { fontFamily: fonts.sansMedium, fontSize: 11 },
  days: { flexDirection: 'row', gap: 3 },
  day: { flex: 1, aspectRatio: 1, borderRadius: 99, alignItems: 'center', justifyContent: 'center', maxWidth: 22 },
  dayText: { fontFamily: fonts.sans, fontSize: 9 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { width: '60%', height: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginHorizontal: space.sm },
  check: { width: 16, height: 16, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  tint: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  button: { marginHorizontal: space.sm, borderRadius: 99, paddingVertical: 6, alignItems: 'center' },
  nav: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth },
  navDot: { width: 14, height: 4, borderRadius: 2 },
});
