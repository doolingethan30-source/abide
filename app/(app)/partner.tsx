import { isAdult, PARTNER_ADULTS_ONLY } from '@/domain/age';
import { Icon } from '@/components/Icon';
import { useMutation } from '@tanstack/react-query';
import { PremiumLock } from '@/components/PremiumLock';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useState } from 'react';
import { Alert, Share, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Note, ScreenHeader, SectionTitle, ToggleRow } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError, Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { formatLong, localISODate } from '@/domain/dates';
import { ALL_SHARES, createPartnerInvite, NO_SHARES, Shares, usePartnerLink, useShares, useUnlinkPartner, useUpdateShares } from '@/data/partner';
import { NudgeCard } from '@/components/Nudges';
import { NudgePushToggle } from '@/components/NudgePushToggle';
import { useProfile, useUpdateProfile } from '@/data/profile';
import { StagePicker } from '@/components/StagePicker';
import { inviteLink, inviteMessage } from '@/lib/partnerInvite';
import { radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

type ShareRow = { key: keyof Shares; label: string; detail: string; needsCycle?: boolean };

const SHARE_GROUPS: { title: string; rows: ShareRow[] }[] = [
  {
    title: 'Your cycle',
    rows: [
      { key: 'phase', label: 'Cycle ring and phase', detail: 'Your cycle day, phase and when your next period is expected, on the same cycle ring you see.' },
      { key: 'calendar', label: 'Calendar', detail: 'Your calendar as you see it: period days, predicted periods and the days you logged something (not what you logged).', needsCycle: true },
      { key: 'fertile', label: 'Fertile window and ovulation', detail: 'Your estimated fertile days and ovulation, on the ring and calendar.', needsCycle: true },
      { key: 'today', label: 'Today’s cycle guide', detail: 'The same “Today in your cycle” page you read, so they understand what your body is doing.', needsCycle: true },
    ],
  },
  {
    title: 'How you’re doing',
    rows: [
      { key: 'mood', label: 'Today’s mood', detail: 'The moods you logged today or yesterday.' },
      { key: 'symptoms', label: 'Today’s symptoms', detail: 'The symptoms you logged today or yesterday.' },
      { key: 'lifeStage', label: 'Life stage', detail: 'Whether you’re tracking your cycle, pregnant (with your due date), after birth (with baby’s birthday) or in menopause.' },
    ],
  },
  {
    title: 'Together',
    rows: [
      { key: 'prayers', label: 'Shared prayer requests', detail: 'Only the requests you mark “Share with my partner”.' },
      { key: 'theme', label: 'Your theme', detail: 'Abide on their phone takes on your colours and glass look, and changes when you change yours.' },
      { key: 'nudges', label: 'Pokes and compliments', detail: 'You can send each other pokes, hugs, prayers and compliments.' },
    ],
  },
];

export default function PartnerSharing() {
  const styles = useThemed(makeStyles);
  const profile = useProfile();
  const link = usePartnerLink();
  const status = profile.data?.relationshipStatus;
  const inRelationship = status === 'dating' || status === 'engaged' || status === 'married';
  const linked = link.data?.role === 'owner';
  const shares = useShares(linked);
  const update = useUpdateShares();
  const unlink = useUnlinkPartner();
  const [code, setCode] = useState<string | null>(null);
  const invite = useMutation({ mutationFn: createPartnerInvite, onSuccess: setCode });
  const { premium } = useSubscription();
  const setStage = useUpdateProfile();

  if (profile.isLoading || link.isLoading) return <Loading />;

  // Partner sharing is for adults (18+), even with Premium.
  if (!isAdult(profile.data?.birthDate, localISODate())) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Partner sharing" title="Share with my partner" />
        <Surface tone="lavender">
          <Icon name="lock" size={22} color="lavenderInk" />
          <Text variant="heading" color="lavenderInk">For 18 and older</Text>
          <Text color="lavenderInk">{PARTNER_ADULTS_ONLY} It will open for you on your 18th birthday.</Text>
        </Surface>
        <Text color="textMuted">Everything you log stays private to your account. If you’d like support, talking with a parent, guardian or trusted adult at church can really help.</Text>
      </Screen>
    );
  }

  if (!hasAccess('partner_sharing', premium) && !linked) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Partner sharing" title="Share with my partner" />
        <PremiumLock
          title="Help your partner love you well"
          body="Send your partner an invite link to their own Abide account. They get practical, Christ-centred ways to support you through your cycle and every season, seeing only what you choose to share."
        />
        <Note icon="info">Your partner doesn’t need Premium; your Premium covers sharing with them.</Note>
      </Screen>
    );
  }

  if (!inRelationship) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Partner sharing" title="Share with my partner" />
        <Text>Sharing is for when you’re in a relationship. Choose your season, and if you’re dating, engaged or married you can invite your partner straight away.</Text>
        <StagePicker value={status ?? null} onChange={(v) => setStage.mutate({ relationshipStatus: v })} />
        {setStage.isError && <Text variant="small" color="danger">{friendlyError(setStage.error)}</Text>}
      </Screen>
    );
  }

  if (!linked) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Partner sharing" title="Share with my partner" />
        <Text>Invite your partner to their own Abide account. They’ll get practical, Christ-centred ideas for loving you well through your cycle and every season of life.</Text>
        <Surface size="lg">
          <Text variant="bodyMedium">How it works</Text>
          <Text>1. Create an invite here and send it to them.</Text>
          <Text>2. They install Abide and open your link, or choose “I’m here to support my partner” and enter the code.</Text>
          <Text>3. You choose exactly what they can see. Nothing is shared until you switch it on.</Text>
        </Surface>
        {code ? (
          <Surface tone="sage" size="lg">
            <Text variant="small" color="sageInk">Your invite code (works once, for 24 hours)</Text>
            <View style={styles.code}>
              <Text variant="display" selectable accessibilityLabel={`Code ${code.split('').join(' ')}`}>{code}</Text>
            </View>
            <Button
              label="Send invite link to my partner"
              icon="share"
              onPress={() => Share.share({ message: inviteMessage(code, profile.data?.displayName) })}
            />
            <Text variant="small" color="textMuted" selectable>Link: {inviteLink(code)}</Text>
            <Text variant="small" color="textMuted">On their phone, they can open the link, or enter the code in Abide.</Text>
            <Button label="Create a new code" variant="quiet" onPress={() => invite.mutate()} loading={invite.isPending} />
          </Surface>
        ) : (
          <Button label="Create an invite" icon="user-plus" onPress={() => invite.mutate()} loading={invite.isPending} />
        )}
        {invite.isError && <Text variant="small" color="danger">{friendlyError(invite.error)}</Text>}
        <Note icon="lock">They never see your journal, notes, private prayers or full logs. You can remove them at any time, and access ends straight away.</Note>
      </Screen>
    );
  }

  const s = shares.data ?? NO_SHARES;
  const set = (key: keyof Shares, v: boolean) => update.mutate({ ...s, [key]: v });
  const everything = (Object.keys(ALL_SHARES) as (keyof Shares)[]).every((k) => k === 'notifyPartner' || s[k]);

  const remove = () =>
    Alert.alert('Remove your partner?', 'They will immediately lose access to everything you’ve shared. You can invite them again later.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => unlink.mutate(undefined, { onError: (e) => Alert.alert('Not removed', friendlyError(e)) }) },
    ]);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Partner sharing" title="Share with my partner" />
      {!hasAccess('partner_sharing', premium) && (
        <PremiumLock
          compact
          title="Sharing is paused"
          body="Sharing with your partner is part of Abide Premium. While your subscription isn’t active, they can’t see anything you’ve shared. Renew, and it resumes straight away."
        />
      )}
      <Surface tone="sage">
        <Text variant="bodyMedium">Linked with {link.data?.otherName ?? 'your partner'}</Text>
        <Text variant="small" color="textMuted">Since {formatLong(localISODate(new Date(link.data!.linkedAt)))}</Text>
      </Surface>

      {hasAccess('partner_sharing', premium) && s.nudges && <NudgeCard otherName={link.data?.otherName ?? 'your partner'} />}

      <SectionTitle>What they can see</SectionTitle>
      <Text color="textMuted">They can see everything you see, but only what you switch on. Changes apply straight away.</Text>
      <View style={styles.quick}>
        <Button
          label={everything ? 'Sharing all' : 'Share all'}
          icon={everything ? 'check' : 'eye'}
          variant="secondary"
          disabled={everything || update.isPending}
          onPress={() => update.mutate({ ...ALL_SHARES, notifyPartner: s.notifyPartner })}
          style={styles.flex}
        />
        <Button label="Share nothing" variant="quiet" onPress={() => update.mutate({ ...NO_SHARES, theme: false, nudges: s.nudges, notifyPartner: s.notifyPartner })} style={styles.flex} />
      </View>
      {SHARE_GROUPS.map((g) => (
        <View key={g.title} style={styles.group}>
          <Text variant="smallMedium" color="textMuted">{g.title}</Text>
          {g.rows.map((r) => (
            <ToggleRow
              key={r.key}
              label={r.label}
              detail={r.needsCycle && !s.phase ? `${r.detail} Turn on “Cycle ring and phase” first.` : r.detail}
              value={s[r.key]}
              disabled={!!r.needsCycle && !s.phase}
              onChange={(v) => set(r.key, v)}
            />
          ))}
        </View>
      ))}

      <SectionTitle>Updates</SectionTitle>
      <ToggleRow
        label="Let them know when I log"
        detail="When you log your mood or symptoms and share that with them, they get a gentle note to check in with you, at most every few hours. The note never says how you feel or what you logged; they see only what you share above, in the app."
        value={s.notifyPartner}
        onChange={(v) => set('notifyPartner', v)}
      />
      {s.nudges && <NudgePushToggle />}

      <Note icon="lock">They always get general ideas for loving you well, even with everything switched off. Your journal, notes, private prayers and full history are never shared.</Note>
      <Button label="Remove my partner" variant="danger" onPress={remove} loading={unlink.isPending} />
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  flex: { flex: 1 },
  quick: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  group: { gap: space.xxs },
  code: { backgroundColor: colors.surfaceRaised, borderRadius: radius.md, paddingVertical: space.md, alignItems: 'center' },
});
