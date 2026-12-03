import { router, type Href } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { GradientCard } from '@/components/GradientCard';
import { Icon, type IconName } from '@/components/Icon';
import { Row, RowGroup, SectionTitle } from '@/components/Misc';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { usePartnerLink } from '@/data/partner';
import { useProfile } from '@/data/profile';
import { translationFor } from '@/data/scripture';
import { isAdult } from '@/domain/age';
import { CONDITION_GUIDES } from '@/domain/conditions';
import { PHASE_LABEL } from '@/domain/cycleCopy';
import { addDays, localISODate } from '@/domain/dates';
import { lifeStageFrom, lifeStageLabel } from '@/domain/lifeStage';
import { stageLabel } from '@/domain/relationship';
import { useCycle } from '@/hooks/useCycle';
import { useAuth } from '@/providers/AuthProvider';
import { useLock } from '@/providers/LockProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useColors } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { elevation, radius, space } from '@/theme/tokens';

/** Her initial inside a ring that fills as her cycle goes on. */
function Avatar({ initial, progress }: { initial: string; progress: number | null }) {
  const c = useColors();
  const S = 116;
  const r = 52;
  const len = 2 * Math.PI * r;
  return (
    <View style={{ width: S, height: S }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={S} height={S}>
        <Circle cx={S / 2} cy={S / 2} r={r} fill="none" stroke={c.blush} strokeWidth={7} />
        {progress !== null && (
          <Circle
            cx={S / 2}
            cy={S / 2}
            r={r}
            fill="none"
            stroke={c.primary}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={`${len * progress} ${len}`}
            transform={`rotate(-90 ${S / 2} ${S / 2})`}
          />
        )}
      </Svg>
      <View style={[styles.initial, { backgroundColor: c.primary }]}>
        <Text variant="display" style={{ color: c.onPrimary }}>{initial}</Text>
      </View>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const c = useColors();
  return (
    <View style={[styles.stat, { backgroundColor: c.surfaceRaised, borderColor: c.line }]} accessible accessibilityLabel={`${value} ${label}`}>
      <Text variant="title">{value}</Text>
      <Text variant="caption" color="textMuted" center>{label}</Text>
    </View>
  );
}

type Tint = 'blush' | 'lavender' | 'sage' | 'surfaceRaised';
const inkFor = (c: Palette, t: Tint) => (t === 'sage' ? c.sageInk : t === 'blush' ? c.blushDeep : t === 'lavender' ? c.lavenderInk : c.textMuted);

function AboutTile({ kicker, value, tint, href }: { kicker: string; value: string; tint: Tint; href: Href }) {
  const c = useColors();
  return (
    <PressableScale
      scaleTo={0.97}
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={`${kicker}: ${value}`}
      style={[styles.about, { backgroundColor: c[tint] }, tint === 'surfaceRaised' && { borderColor: c.line, borderWidth: StyleSheet.hairlineWidth }]}
    >
      <Text variant="caption" style={{ color: inkFor(c, tint) }}>{kicker}</Text>
      <Text variant="bodyMedium" numberOfLines={2}>{value}</Text>
    </PressableScale>
  );
}

function SettingTile({ icon, label, detail, href, swatches }: { icon?: IconName; label: string; detail?: string; href: Href; swatches?: boolean }) {
  const c = useColors();
  return (
    <PressableScale
      scaleTo={0.95}
      haptic="select"
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      style={[styles.setting, { backgroundColor: c.surfaceRaised, borderColor: c.line }]}
    >
      {swatches ? (
        <View style={styles.swatches}>
          <View style={[styles.swatch, { backgroundColor: c.primary }]} />
          <View style={[styles.swatch, styles.overlap, { backgroundColor: c.lavenderDeep }]} />
          <View style={[styles.swatch, styles.overlap, { backgroundColor: c.sageDeep }]} />
        </View>
      ) : (
        <Icon name={icon ?? 'settings'} size={22} color="primary" />
      )}
      <Text variant="smallMedium" center numberOfLines={1}>{label}</Text>
      {!!detail && <Text variant="caption" color="textMuted" center numberOfLines={1}>{detail}</Text>}
    </PressableScale>
  );
}

/**
 * Me: starts with her, a ring of her cycle around her initial and a few
 * numbers about her body, then Your Space, the things that describe her, and
 * settings as quick tiles instead of a long list.
 */
export default function Me() {
  const c = useColors();
  const { session, signOut } = useAuth();
  const profile = useProfile();
  const cycle = useCycle();
  const { premium, trial } = useSubscription();
  const { mode: lockMode } = useLock();
  const today = localISODate();
  const adult = isAdult(profile.data?.birthDate, today);
  const link = usePartnerLink(adult);
  const p = profile.data;
  const name = p?.displayName ?? 'Me';
  const current = cycle.summary.current;
  const cycleLength = cycle.summary.typicalCycleLength;
  const loggedThisWeek = Array.from({ length: 7 }, (_, i) => addDays(today, -i)).filter((d) => cycle.loggedDays.has(d)).length;

  const plan = trial.active ? `Free trial · ${trial.daysLeft} day${trial.daysLeft === 1 ? '' : 's'} left` : premium ? 'Premium' : 'Go Premium';
  const conditions = (p?.conditions ?? []).map((id) => CONDITION_GUIDES[id].name.split(' (')[0]);
  const partnerValue = link.data ? `${link.data.otherName ?? 'Partner'} · linked` : 'Not shared yet';

  const confirmSignOut = () =>
    Alert.alert('Sign out?', 'Your data stays safe in your account. You’ll need your email and password to sign back in.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
    ]);

  return (
    <Screen>
      <View style={styles.head}>
        <Avatar initial={name.trim().charAt(0).toUpperCase() || 'A'} progress={current ? Math.min(1, current.cycleDay / cycleLength) : null} />
        <Text variant="display" accessibilityRole="header" center>{name}</Text>
        {!!session?.user.email && <Text variant="small" color="textMuted" center>{session.user.email}</Text>}
        <View style={styles.chips}>
          {current && (
            <View style={[styles.chip, { backgroundColor: c.surfaceRaised }]}>
              <Text variant="small">{`Day ${current.cycleDay} · ${PHASE_LABEL[current.phase]}`}</Text>
            </View>
          )}
          <PressableScale
            onPress={() => router.push('/subscription')}
            accessibilityRole="button"
            accessibilityLabel={`Subscription: ${plan}`}
            style={[styles.chip, { backgroundColor: c.primary }]}
            hitSlop={8}
          >
            <Icon name="star" size={13} color="onPrimary" />
            <Text variant="smallMedium" style={{ color: c.onPrimary }}>{plan}</Text>
          </PressableScale>
        </View>
      </View>

      <View style={styles.stats}>
        <Stat value={String(cycleLength)} label="day cycle" />
        <Stat value={String(cycle.summary.typicalPeriodLength)} label="day period" />
        <Stat value={`${loggedThisWeek}/7`} label="days logged" />
      </View>

      <GradientCard onPress={() => router.push('/your-space')} accessibilityLabel="Your Space. Your workout, food, tips, guide and quiz for this part of your cycle, plus your faith and heart.">
        <Text variant="eyebrow" style={{ color: c.onPrimary }}>{current ? `For your ${PHASE_LABEL[current.phase].toLowerCase()}` : 'Made for you'}</Text>
        <Text variant="title" style={{ color: c.onPrimary }}>Your Space</Text>
        <Text variant="small" style={{ color: c.onPrimary }}>Your workout, food, tips, guide and quiz for this part of your cycle, plus your faith and heart.</Text>
        <View style={styles.chips} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {['Workout', 'Food', 'Quiz', 'Steady my heart'].map((t) => (
            <View key={t} style={[styles.glassChip, { borderColor: c.onPrimary }]}>
              <Text variant="caption" style={{ color: c.onPrimary }}>{t}</Text>
            </View>
          ))}
        </View>
      </GradientCard>

      <RowGroup>
        <Row icon="tag" label="How pricing works" detail="Free, Premium, launch prices and your partner" onPress={() => router.push('/pricing')} />
      </RowGroup>

      <SectionTitle>About you</SectionTitle>
      <View style={styles.grid2}>
        <AboutTile kicker="Life stage" value={lifeStageLabel(lifeStageFrom(p?.trackingMode, p?.dueDate ?? null, p?.babyBirthDate ?? null).stage)} tint="blush" href="/settings/life-stage" />
        <AboutTile kicker="Relationship" value={stageLabel(p?.relationshipStatus ?? null)} tint="lavender" href="/settings/relationship" />
        {/* Partner sharing is for adults (18+). */}
        {adult && <AboutTile kicker="Partner" value={partnerValue} tint="sage" href="/partner" />}
        <AboutTile kicker="Endo and PCOS" value={conditions.length ? conditions.join(', ') : 'Not tracking'} tint="surfaceRaised" href="/settings/conditions" />
      </View>

      <SectionTitle>Settings</SectionTitle>
      <View style={styles.grid3}>
        <SettingTile icon="bell" label="Notifications" href="/settings/notifications" />
        <SettingTile icon="calendar" label="Cycle" href="/settings/cycle" />
        <SettingTile swatches label="Themes" href="/settings/themes" />
        <SettingTile icon="lock" label="App lock" detail={lockMode === 'off' ? 'Off' : lockMode === 'pin' ? 'PIN' : 'Face ID'} href="/settings/security" />
        <SettingTile icon="shield" label="Privacy" href="/settings/privacy" />
        <SettingTile icon="book-open" label="Bible" detail={translationFor(premium, p?.translation, undefined)} href="/settings/translation" />
      </View>

      <RowGroup>
        {adult && !link.data && <Row icon="link" label="I have a code from my partner" onPress={() => router.push('/partner-join')} />}
        <Row icon="download" label="Bring history from Flo or Clue" onPress={() => router.push('/settings/import')} />
        <Row icon="info" label="Abide privacy explained" detail="The short version" onPress={() => router.push('/settings/privacy-explained')} />
        <Row icon="message-circle" label="Feedback and reviews" detail="Tell us what you think" onPress={() => router.push('/settings/feedback')} />
        <Row icon="heart" label="About Abide" onPress={() => router.push('/settings/about')} />
      </RowGroup>
      <RowGroup>
        <Row icon="log-out" label="Sign out" onPress={confirmSignOut} danger />
      </RowGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', gap: space.xs, paddingTop: space.sm },
  initial: { position: 'absolute', top: 14, left: 14, right: 14, bottom: 14, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.sm, paddingVertical: 6, borderRadius: radius.pill, minHeight: 32 },
  glassChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, borderWidth: 1 },
  stats: { flexDirection: 'row', gap: space.xs },
  stat: { flex: 1, alignItems: 'center', paddingVertical: space.sm, borderRadius: radius.sm, borderWidth: StyleSheet.hairlineWidth, ...elevation.card },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  about: { flexBasis: '46%', flexGrow: 1, padding: space.md, borderRadius: radius.sm, gap: 2, minHeight: 76 },
  grid3: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  setting: { flexBasis: '30%', flexGrow: 1, alignItems: 'center', gap: 6, paddingVertical: space.md, paddingHorizontal: space.xs, borderRadius: radius.sm, borderWidth: StyleSheet.hairlineWidth, minHeight: 92 },
  swatches: { flexDirection: 'row', height: 22, alignItems: 'center' },
  swatch: { width: 16, height: 16, borderRadius: 8 },
  overlap: { marginLeft: -5 },
});
