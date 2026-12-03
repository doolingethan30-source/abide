import { router } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Botanical, Motif } from './Botanical';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

/**
 * The top of his home screen, in her colours: a softly tinted panel under
 * the status bar that ends in a gentle curve, the season's botanical drawing,
 * the date, where she is today and one loving idea for the day.
 */
export function PartnerHero({
  date,
  kicker,
  title,
  badge,
  motif = 'sprig',
  tone = 'lavender',
  children,
}: {
  date: string;
  kicker: string;
  title: string;
  badge?: string | null;
  motif?: Motif;
  tone?: 'sage' | 'blush' | 'lavender';
  children?: ReactNode;
}) {
  const { colors: c, partnerLook } = useTheme();
  const insets = useSafeAreaInsets();
  const bg = c[tone];
  const ink = tone === 'sage' ? 'sageInk' : tone === 'lavender' ? 'lavenderInk' : 'blushDeep';
  const curve = 36;
  return (
    <View style={[styles.wrap, { marginHorizontal: -space.gutter, marginTop: -space.md, paddingTop: insets.top + space.xs }]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: bg, bottom: curve }]} />
      <Svg width="100%" height={curve + 1} viewBox="0 0 400 37" preserveAspectRatio="none" style={styles.curve}>
        <Path d="M0 0 H400 V2 C 300 36 100 36 0 2 Z" fill={bg} />
      </Svg>
      <View style={styles.art} pointerEvents="none">
        {/* His looks: a quieter mountain, so it never sits over the headline. */}
        <Botanical motif={motif} size={partnerLook ? 150 : 210} tone={tone} opacity={partnerLook ? 0.35 : 0.9} />
      </View>
      <View style={styles.top}>
        <Text variant="eyebrow" color={ink}>{date}</Text>
        <PressableScale onPress={() => router.push('/(partner)/settings')} accessibilityRole="button" accessibilityLabel="Settings" hitSlop={10} scaleTo={0.9} style={[styles.iconBtn, { backgroundColor: c.surfaceRaised }]}>
          <Icon name="settings" size={19} />
        </PressableScale>
      </View>
      <View style={styles.body}>
        {!!badge && (
          <View style={[styles.badge, { backgroundColor: c.surfaceRaised }]}>
            <Text variant="smallMedium" color={ink}>{badge}</Text>
          </View>
        )}
        <Text variant="lead" color="textMuted">{kicker}</Text>
        <Text variant="display" accessibilityRole="header" style={styles.title}>{title}</Text>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', paddingBottom: 36 + space.lg, paddingHorizontal: space.gutter },
  curve: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  art: { position: 'absolute', right: -40, top: 30 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  body: { paddingTop: space.xl, gap: space.xs, maxWidth: 330 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: space.sm, paddingVertical: 5, borderRadius: radius.pill, marginBottom: space.xs },
  title: { fontSize: 32, lineHeight: 38 },
});
