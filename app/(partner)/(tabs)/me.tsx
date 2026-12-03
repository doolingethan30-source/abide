import { router, type Href } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import { CheckInCards } from '@/components/DailyInsights';
import { Icon, type IconName } from '@/components/Icon';
import { Note, Row, RowGroup, SectionTitle } from '@/components/Misc';
import { NudgeHistory } from '@/components/Nudges';
import { PartnerLookPicker } from '@/components/PartnerLookPicker';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useNudges } from '@/data/nudges';
import { useHerNudgesOn } from '@/data/partner';
import { useProfile } from '@/data/profile';
import { diffDays, localISODate } from '@/domain/dates';
import { PARTNER_CHECK_IN } from '@/domain/partnerHome';
import { PARTNER_FOOTER } from '@/domain/partnerAdvice';
import { usePartnerHome } from '@/hooks/usePartnerHome';
import { useAuth } from '@/providers/AuthProvider';
import { useColors } from '@/theme/ThemeProvider';
import { elevation, radius, space } from '@/theme/tokens';

function Stat({ value, label }: { value: string; label: string }) {
  const c = useColors();
  return (
    <View style={[styles.stat, { backgroundColor: c.surfaceRaised, borderColor: c.line }]} accessible accessibilityLabel={`${value} ${label}`}>
      <Text variant="title">{value}</Text>
      <Text variant="caption" color="textMuted" center>{label}</Text>
    </View>
  );
}

function SettingTile({ icon, label, href }: { icon: IconName; label: string; href: Href }) {
  const c = useColors();
  return (
    <PressableScale
      scaleTo={0.95}
      haptic="select"
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.setting, { backgroundColor: c.surfaceRaised, borderColor: c.line }]}
    >
      <Icon name={icon} size={22} color="primary" />
      <Text variant="smallMedium" center numberOfLines={2}>{label}</Text>
    </PressableScale>
  );
}

/**
 * His Me tab: who he's linked with, a few numbers about how he's loving her,
 * a quiet check-in just for him, his love notes, exactly what she shares with
 * him, and his settings.
 */
export default function PartnerMe() {
  const c = useColors();
  const { session, signOut } = useAuth();
  const profile = useProfile();
  const { link, linked, v, her } = usePartnerHome();
  const nudgesOn = useHerNudgesOn(linked);
  const nudges = useNudges(linked && nudgesOn.data !== false);
  const name = profile.data?.displayName ?? 'You';
  const today = localISODate();
  const since = link.data?.linkedAt ? localISODate(new Date(link.data.linkedAt)) : null;
  const daysLinked = since ? Math.max(1, diffDays(since, today) + 1) : 0;
  const mine = (nudges.data ?? []).filter((n) => n.fromMe);
  const prayersSent = mine.filter((n) => n.kind === 'prayer').length;

  const shares: { label: string; on: boolean }[] = [
    { label: 'Her cycle day and phase', on: !!v?.cycleStart },
    { label: 'Her calendar', on: !!v?.periodDays },
    { label: 'Her fertile window', on: !!v?.fertileShared },
    { label: 'Today’s cycle guide', on: !!v?.todayShared },
    { label: 'How she’s feeling (mood)', on: !!v?.moods },
    { label: 'Her symptoms', on: !!v?.symptoms },
    { label: 'Her life stage', on: !!v?.lifeStage },
    { label: 'Her colours', on: !!v?.theme },
  ];

  const confirmSignOut = () =>
    Alert.alert('Sign out?', 'You’ll need your email and password to sign back in.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
    ]);

  return (
    <Screen>
      <View style={styles.head}>
        <View style={[styles.avatar, { backgroundColor: c.primary }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text variant="display" style={{ color: c.onPrimary }}>{name.trim().charAt(0).toUpperCase() || 'A'}</Text>
        </View>
        <Text variant="display" accessibilityRole="header" center>{name}</Text>
        {!!session?.user.email && <Text variant="small" color="textMuted" center>{session.user.email}</Text>}
        <View style={[styles.chip, { backgroundColor: linked ? c.sage : c.surfaceRaised }]}>
          <Icon name={linked ? 'heart' : 'link'} size={13} color={linked ? 'sageInk' : 'textMuted'} />
          <Text variant="smallMedium" color={linked ? 'sageInk' : 'textMuted'}>{linked ? `Linked with ${her}` : 'Not linked yet'}</Text>
        </View>
      </View>

      {linked && (
        <View style={styles.stats}>
          <Stat value={String(daysLinked)} label={daysLinked === 1 ? 'day linked' : 'days linked'} />
          <Stat value={String(mine.length)} label="love notes sent" />
          <Stat value={String(prayersSent)} label="prayers sent" />
        </View>
      )}

      <SectionTitle eyebrow="Make it yours">Your look</SectionTitle>
      <PartnerLookPicker />

      <SectionTitle eyebrow="Just for you">Your daily check-in</SectionTitle>
      <CheckInCards note="A quiet minute for you. No one sees your answers." questions={PARTNER_CHECK_IN} />

      {mine.length > 0 && (
        <>
          <SectionTitle>Your love notes</SectionTitle>
          <NudgeHistory otherName={her} items={nudges.data ?? []} />
        </>
      )}

      {linked && (
        <>
          <SectionTitle>What {her} shares with you</SectionTitle>
          <View style={[styles.shareBox, { backgroundColor: c.surfaceRaised, borderColor: c.line }]}>
            {shares.map((s) => (
              <View key={s.label} style={styles.shareRow} accessible accessibilityLabel={`${s.label}: ${s.on ? 'shared' : 'not shared'}`}>
                <Icon name={s.on ? 'check-circle' : 'minus-circle'} size={18} color={s.on ? 'sageInk' : 'textFaint'} />
                <Text color={s.on ? 'text' : 'textMuted'} style={styles.flex}>{s.label}</Text>
                <Text variant="caption" color={s.on ? 'sageInk' : 'textFaint'}>{s.on ? 'Shared' : 'Not shared'}</Text>
              </View>
            ))}
          </View>
          <Note icon="lock">{`${PARTNER_FOOTER} Only ${her} can change what’s shared.`}</Note>
        </>
      )}

      <SectionTitle>Settings</SectionTitle>
      <View style={styles.grid3}>
        <SettingTile icon="bell" label="Love tips" href="/(partner)/settings" />
        <SettingTile icon="message-circle" label={`Updates from ${her}`} href="/(partner)/settings" />
        <SettingTile icon="lock" label="PIN lock" href="/(partner)/settings" />
      </View>
      <RowGroup>
        <Row icon="settings" label="All settings" detail="Link, account" onPress={() => router.push('/(partner)/settings')} />
        <Row icon="shield" label="Privacy Policy" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })} />
        <Row icon="file-text" label="Terms of Use" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terms' } })} />
      </RowGroup>
      <RowGroup>
        <Row icon="log-out" label="Sign out" onPress={confirmSignOut} danger />
      </RowGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { alignItems: 'center', gap: space.xs, paddingTop: space.sm },
  avatar: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.sm, paddingVertical: 6, borderRadius: radius.pill },
  stats: { flexDirection: 'row', gap: space.xs },
  stat: { flex: 1, alignItems: 'center', paddingVertical: space.sm, borderRadius: radius.sm, borderWidth: StyleSheet.hairlineWidth, ...elevation.card },
  shareBox: { borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: space.md, gap: space.sm },
  shareRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  grid3: { flexDirection: 'row', gap: space.sm },
  setting: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: space.md, paddingHorizontal: space.xs, borderRadius: radius.sm, borderWidth: StyleSheet.hairlineWidth, minHeight: 92 },
});
