import { router } from 'expo-router';
import { useState } from 'react';
import { CycleStrip } from '@/components/CycleStrip';
import {
  ActionList, CheckInCards, DateIdeaBlock, FeelingsCard, HormoneMeters, InsightsSection, InsightTile, SymptomCards,
} from '@/components/DailyInsights';
import { NudgeCard } from '@/components/Nudges';
import { PartnerHero } from '@/components/PartnerHero';
import { PARTNER_SEASONS, pregnancyWeek, seasonKey } from '@/content/partnerSeasons';
import { cycleDayFor } from '@/content/cycleDays';
import { nextPeriodLine, PHASE_LABEL } from '@/domain/cycleCopy';
import { ALL_MOOD_OPTIONS, ALL_SYMPTOM_OPTIONS, labelFor } from '@/domain/logOptions';
import { partnerCycle } from '@/domain/partnerCycle';
import { dateIdea, daySeed, herLine, PARTNER_CHECK_IN, partnerHeadline } from '@/domain/partnerHome';
import { useNudges } from '@/data/nudges';
import { pickForSummary } from '@/hooks/useCycleDay';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Field, Note, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { ErrorState, friendlyError, Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { formatLong, localISODate } from '@/domain/dates';
import { PARTNER_FOOTER, partnerAdvice, sharedSummary } from '@/domain/partnerAdvice';
import { redeemPartnerInvite, useHerNudgesOn, usePartnerLink, useSharedPrayers, useSharedView } from '@/data/partner';
import { useProfile } from '@/data/profile';
import { queryClient } from '@/lib/queryClient';
import { space } from '@/theme/tokens';
import { PressableScale } from '@/components/PressableScale';
import { INVALID_CODE, normaliseCode, redeemErrorMessage } from '@/lib/partnerInvite';

/** Home for her partner: her day at a glance, in her colours, and ways to love her well. */
export default function PartnerHome() {
  const profile = useProfile();
  const link = usePartnerLink();
  const linked = link.data?.role === 'partner';
  const view = useSharedView(linked);
  const prayers = useSharedPrayers(linked);
  const nudgesOn = useHerNudgesOn(linked);
  const nudges = useNudges(linked && nudgesOn.data !== false);
  const today = localISODate();

  if (link.isLoading || profile.isLoading) return <Loading />;
  if (link.error) return <ErrorState message={friendlyError(link.error)} onRetry={link.refetch} />;
  if (!linked) return <LinkWithWife />;

  const refresh = async () => {
    await Promise.all([link.refetch(), view.refetch(), prayers.refetch(), nudges.refetch()]);
  };

  if (link.data && !link.data.ownerPremium) {
    return (
      <Screen onRefresh={refresh}>
        <Header name={profile.data?.displayName} />
        <Surface size="lg">
          <Text>Sharing is paused for now. Her Abide Premium isn’t active, and sharing with you is part of it. It will resume as soon as her subscription is active again.</Text>
          <Text color="textMuted">In the meantime, keep loving her well: ask her what would help most this week, and pray for her by name.</Text>
        </Surface>
        <VerseCard passageId="cor1_13_4_7" title="Love well" tone="sage" />
        <SettingsLink />
      </Screen>
    );
  }

  if (!link.data?.ownerMarried) {
    return (
      <Screen onRefresh={refresh}>
        <Header name={profile.data?.displayName} />
        <Surface size="lg">
          <Text>Sharing is paused. Abide’s partner view is for couples, and her relationship stage isn’t set to dating, engaged or married right now.</Text>
        </Surface>
        <SettingsLink />
      </Screen>
    );
  }

  const v = view.data ?? null;
  const wife = link.data?.otherName ?? v?.name ?? 'your partner';
  const her = wife.trim().split(/\s+/)[0] || 'her';
  const advice = v ? partnerAdvice(v, today) : null;
  const pc = v ? partnerCycle(v, today) : null;
  const current = pc?.summary.current ?? null;
  const seed = daySeed(today);
  const headline = partnerHeadline({ phase: current?.phase ?? null, daysUntilPeriod: current?.daysUntilNextPeriod ?? null, stage: v?.lifeStage ?? null, daySeed: seed });
  const pick = pc && v?.todayShared ? pickForSummary(pc.summary, today) : null;
  const guide = pick ? cycleDayFor(pick.slot) : null;
  const nextLine = current ? herLine(nextPeriodLine(current.daysUntilNextPeriod, current.daysLate)) : null;
  const pWeek = v?.lifeStage === 'pregnancy' ? pregnancyWeek(v.dueDate, today) : null;
  const season = seasonKey({ stage: v?.lifeStage ?? null, phase: current?.phase ?? null, daysUntilPeriod: current?.daysUntilNextPeriod ?? null, pregnancyWeek: pWeek });
  const feelings = v?.loggedOn ? [...(v.moods ?? []).map((m) => labelFor(ALL_MOOD_OPTIONS, m)), ...(v.symptoms ?? []).map((x) => labelFor(ALL_SYMPTOM_OPTIONS, x))] : [];

  const herDayTitle = guide ? guide.title : current ? PHASE_LABEL[current.phase] : 'Her day today';
  const tiles: InsightTile[] = [
    {
      id: 'her-day',
      topic: guide ? 'hormones' : 'energy',
      who: 'Her',
      title: 'Her day today',
      meta: current ? `Day ${current.cycleDay} · ${PHASE_LABEL[current.phase]}` : null,
      icon: 'sun',
      tone: 'blush',
      sheet: {
        title: herDayTitle,
        body: (
          <>
            <Text>{guide ? guide.body : advice?.summary ?? 'When she shares her cycle, you’ll see what her body may be doing today.'}</Text>
            {guide && <HormoneMeters day={guide} />}
            {guide && guide.symptoms.length > 0 && <SymptomCards items={guide.symptoms} />}
            <Note>Every body is different. This is general guidance, not a diagnosis.</Note>
          </>
        ),
      },
    },
    {
      id: 'love',
      topic: 'breasts',
      who: 'You',
      title: 'How to love her today',
      icon: 'heart',
      tone: 'sage',
      sheet: {
        title: 'How to love her today',
        lead: advice?.summary ?? null,
        body: <ActionList tone="sage" items={advice?.actions ?? ['Ask her how she’s really doing, then listen.', 'Pray for her by name.']} />,
      },
    },
    {
      id: 'date',
      topic: 'cravings',
      who: 'Both',
      title: 'A date idea for you two',
      icon: 'coffee',
      tone: 'lavender',
      sheet: {
        title: 'A date idea',
        body: <DateIdeaBlock idea={dateIdea(current?.phase ?? null, seed)} note="Simple is perfect. What matters is time together without phones." />,
      },
    },
    {
      id: 'check-in',
      topic: 'sleep',
      who: 'You',
      title: 'Your daily check-in',
      icon: 'check-circle',
      tone: 'blush',
      sheet: {
        title: 'Your daily check-in',
        body: <CheckInCards note="A quiet minute for you. No one sees your answers." questions={PARTNER_CHECK_IN} />,
      },
    },
  ];

  return (
    <Screen onRefresh={refresh} refreshing={view.isRefetching} edges={[]}>
      <PartnerHero
        date={formatLong(today)}
        kicker={headline.kicker}
        title={headline.title}
        badge={current ? `Day ${current.cycleDay} · ${PHASE_LABEL[current.phase]}` : season ? PARTNER_SEASONS[season].name : null}
        motif={season ? PARTNER_SEASONS[season].motif : 'olive'}
        tone={season ? PARTNER_SEASONS[season].tone : 'lavender'}
      />

      {/* Her days at a glance, high up: swipe to see her period, fertile days and where she is. */}
      {current && pc && (
        <CycleStrip
          today={today}
          cycleDay={current.cycleDay}
          cycleLength={pc.summary.typicalCycleLength}
          phase={current.phase}
          nextLine={nextLine ?? ''}
          markers={pc.markers}
          onOpen={pc.markers ? () => router.push('/(partner)/calendar') : undefined}
        />
      )}

      <SectionTitle eyebrow="Today’s pages">Shared daily insights</SectionTitle>
      <InsightsSection tiles={tiles} />

      {view.isLoading && <Loading />}

      {nudgesOn.data !== false && <NudgeCard otherName={wife} tone="blush" />}

      {feelings.length > 0 && <FeelingsCard title={`How ${her} is feeling${v?.loggedOn === today ? ' today' : ''}`} feelings={feelings} />}

      {v && <Note>{sharedSummary(v)}{v.updatedAt ? ` Last updated ${formatLong(localISODate(new Date(v.updatedAt)))}.` : ''}</Note>}

      <Note icon="lock">{PARTNER_FOOTER}</Note>
    </Screen>
  );
}

function Header({ name }: { name?: string | null }) {
  return (
    <View style={styles.header}>
      <Text variant="small" color="textMuted">{formatLong(localISODate())}</Text>
      <Text variant="title" accessibilityRole="header">{name ? `Hello, ${name}` : 'Hello'}</Text>
    </View>
  );
}

function SettingsLink() {
  return (
    <PressableScale onPress={() => router.push('/(partner)/settings')} accessibilityRole="button" style={styles.settings}>
      <Icon name="settings" color="textMuted" />
      <Text color="textMuted">Settings</Text>
    </PressableScale>
  );
}

function LinkWithWife() {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    setError(null);
    const c = normaliseCode(code);
    if (!c) return setError('Enter the 8-character code from her Abide app, like ABCD-2345.');
    setBusy(true);
    try {
      const ok = await redeemPartnerInvite(c);
      if (!ok) setError(INVALID_CODE);
      else await queryClient.invalidateQueries({ queryKey: ['partner'] });
    } catch (e) {
      setError(redeemErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen edges={['top', 'bottom']}>
      <Header />
      <Surface size="lg">
        <Text variant="heading">Link with your partner</Text>
        <Text>Ask her to open Abide and go to Me → Share with my partner to send you an invite. Open her link, or enter the code here.</Text>
        <Field label="Invite code" value={code} onChangeText={(t) => setCode(t.toUpperCase())} autoCapitalize="characters" autoCorrect={false} placeholder="ABCD-2345" maxLength={9} error={error} />
        <Button label="Link" onPress={submit} loading={busy} />
      </Surface>
      <Note icon="lock">{PARTNER_FOOTER}</Note>
      <SettingsLink />
    </Screen>
  );
}

const styles = StyleSheet.create({
  ringCard: { alignItems: 'center', gap: space.md },
  ringText: { gap: 2 },
  kicker: { letterSpacing: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  chip: { paddingHorizontal: space.sm, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.55)' },
  header: { gap: 2, marginTop: space.xs },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
  settings: { flexDirection: 'row', gap: space.xs, alignItems: 'center', justifyContent: 'center', paddingVertical: space.md },
});
