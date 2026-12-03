import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNudges } from '@/data/nudges';
import { usePartnerLink } from '@/data/partner';
import { useProfile } from '@/data/profile';
import { isAdult } from '@/domain/age';
import { localISODate } from '@/domain/dates';
import { Nudge, nudgeKind, nudgeLine } from '@/domain/nudges';
import { useNudgePushSetup } from '@/hooks/useNudgePushSetup';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';
import { Glyph } from './Glyph';
import { LoveBurst } from './Nudges';
import { PressableScale, tapFeel } from './PressableScale';
import { Text } from './Text';

const NATIVE = Platform.OS !== 'web';

/**
 * Lives in the background on both phones while linked: registers this phone
 * for poke notifications, and when a poke, hug, prayer or compliment arrives
 * while Abide is open, slides a little banner down from the top.
 */
export function PartnerLive() {
  const profile = useProfile();
  const adult = isAdult(profile.data?.birthDate, localISODate());
  const link = usePartnerLink(adult);
  const linked = !!link.data && (link.data.role === 'partner' || link.data.ownerPremium);
  useNudgePushSetup(linked);
  const nudges = useNudges(linked);
  const [showing, setShowing] = useState<Nudge | null>(null);
  const seen = useRef<Set<number> | null>(null);

  useEffect(() => {
    const list = nudges.data;
    if (!list) return;
    // The first time: anything already there was "before", except the last 10 minutes.
    if (!seen.current) {
      seen.current = new Set(list.filter((n) => Date.now() - Date.parse(n.createdAt) > 10 * 60_000).map((n) => n.id));
    }
    const fresh = list.find((n) => !n.fromMe && !n.seen && !seen.current!.has(n.id));
    if (fresh) {
      seen.current.add(fresh.id);
      tapFeel('light');
      setShowing(fresh);
    }
  }, [nudges.data]);

  if (!showing) return null;
  return <Banner key={showing.id} nudge={showing} otherName={link.data?.otherName ?? 'Your partner'} onDone={() => setShowing(null)} />;
}

function Banner({ nudge, otherName, onDone }: { nudge: Nudge; otherName: string; onDone: () => void }) {
  const styles = useThemed(makeStyles);
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const show = Animated.timing(v, { toValue: 1, duration: reduce ? 0 : 420, easing: Easing.out(Easing.back(1.2)), useNativeDriver: NATIVE });
    const hide = Animated.timing(v, { toValue: 0, duration: reduce ? 0 : 300, easing: Easing.in(Easing.quad), useNativeDriver: NATIVE });
    show.start();
    const t = setTimeout(() => hide.start(({ finished }) => finished && onDone()), 5500);
    return () => clearTimeout(t);
  }, [v, reduce, onDone]);
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        { top: insets.top + space.xs, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-120, 0] }) }] },
      ]}
    >
      <PressableScale
        onPress={() => {
          onDone();
          router.push('/');
        }}
        accessibilityRole="button"
        accessibilityLabel={nudgeLine(nudge, otherName)}
        style={styles.banner}
      >
        <View style={styles.emojiWrap}>
          <Glyph name={nudgeKind(nudge.kind).glyph} size={24} color="blushDeep" />
        </View>
        <View style={styles.flex}>
          <Text variant="bodyMedium">{nudgeLine(nudge, otherName)}</Text>
          {nudge.message ? <Text variant="small" color="textMuted" numberOfLines={2}>“{nudge.message}”</Text> : <Text variant="small" color="textMuted">Tap to send some love back</Text>}
        </View>
      </PressableScale>
      <LoveBurst trigger={1} />
    </Animated.View>
  );
}

const makeStyles = (c: Palette) => StyleSheet.create({
  wrap: { position: 'absolute', left: space.md, right: space.md, zIndex: 100, alignItems: 'stretch' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.sm, paddingRight: space.md, borderRadius: radius.lg, backgroundColor: c.surfaceRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  emojiWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.blush, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
});
