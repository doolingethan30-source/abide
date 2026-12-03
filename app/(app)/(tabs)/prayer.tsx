import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Icon } from '@/components/Icon';
import { PageTitle, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { EmptyState, ErrorState, friendlyError, Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { formatLong, localISODate } from '@/domain/dates';
import { answeredSince } from '@/domain/insights';
import { Prayer, usePrayers } from '@/data/prayers';
import { useLogs } from '@/data/logs';
import { space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';
import { withPremium } from '@/components/withPremium';

type Tab = 'requests' | 'journal' | 'circles';
const TABS = [
  { id: 'requests', label: 'Requests' },
  { id: 'journal', label: 'Journal' },
  { id: 'circles', label: 'Circles' },
];

function PrayerScreen() {
  const [tab, setTab] = useState<Tab>('requests');
  return (
    <Screen>
      <PageTitle eyebrow="Bring it to Him" title="Prayer" motif="olive" />
      <Chips label="Prayer sections" multiple={false} options={TABS} selected={[tab]} onChange={(s) => s[0] && setTab(s[0] as Tab)} />
      {tab === 'requests' && <Requests />}
      {tab === 'journal' && <Journal />}
      {tab === 'circles' && (
        <EmptyState
          icon="users"
          title="Prayer circles are on the way"
          body="Soon you’ll be able to pray with a small, invite-only group. Nothing you log will ever be shared unless you choose to share it."
        />
      )}
    </Screen>
  );
}

function Requests() {
  const prayers = usePrayers();
  const year = localISODate().slice(0, 4);

  if (prayers.isLoading) return <Loading />;
  if (prayers.error) return <ErrorState message={friendlyError(prayers.error)} onRetry={prayers.refetch} />;

  const list = prayers.data ?? [];
  const open = list.filter((p) => !p.answeredOn);
  const answered = list.filter((p) => p.answeredOn);
  const count = answeredSince(list, `${year}-01-01`);

  return (
    <>
      <Button label="Add a prayer request" icon="plus" onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: 'new' } })} />
      {count > 0 && (
        <Surface tone="sage" size="lg" onPress={() => router.push('/faithfulness')} accessibilityHint="Opens your answered-prayer timeline">
          <Text variant="small" color="sageInk">God’s faithfulness</Text>
          <Text variant="title">{count === 1 ? '1 prayer answered' : `${count} prayers answered`} since January</Text>
          <Text variant="smallMedium" color="sageInk">Look back on the timeline</Text>
        </Surface>
      )}
      {list.length === 0 ? (
        <EmptyState icon="feather" title="Bring it to Him" body="Write down what you’re praying for. When God answers, you’ll have a record of His faithfulness." />
      ) : (
        <>
          {open.length > 0 && <SectionTitle>Praying for</SectionTitle>}
          {open.map((p) => <PrayerRow key={p.id} prayer={p} />)}
          {answered.length > 0 && <SectionTitle>Answered</SectionTitle>}
          {answered.map((p) => <PrayerRow key={p.id} prayer={p} />)}
        </>
      )}
    </>
  );
}

function PrayerRow({ prayer }: { prayer: Prayer }) {
  const styles = useThemed(makeStyles);
  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: prayer.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${prayer.title}${prayer.answeredOn ? ', answered' : ''}`}
      style={styles.row}
    >
      <Icon name={prayer.answeredOn ? 'check-circle' : 'circle'} color={prayer.answeredOn ? 'sageInk' : 'textFaint'} />
      <View style={styles.flex}>
        <Text variant="bodyMedium">{prayer.title}</Text>
        <Text variant="caption" color="textMuted">
          {prayer.answeredOn ? `Answered ${formatLong(prayer.answeredOn)}` : `Since ${formatLong(prayer.createdOn)}`}
        </Text>
      </View>
      <Icon name="chevron-right" color="textFaint" />
    </PressableScale>
  );
}

function Journal() {
  const logs = useLogs();
  if (logs.isLoading) return <Loading />;
  if (logs.error) return <ErrorState message={friendlyError(logs.error)} onRetry={logs.refetch} />;
  const entries = (logs.data ?? []).filter((l) => l.prayerJournal).reverse();
  return (
    <>
      <Button
        label="Write today’s prayer"
        icon="edit-3"
        variant="secondary"
        onPress={() => router.push({ pathname: '/log/[date]', params: { date: localISODate() } })}
      />
      {entries.length === 0 ? (
        <EmptyState icon="book" title="Your prayer journal" body="A few honest words to God each day add up. Write in the prayer journal when you log your day." />
      ) : (
        entries.map((e) => (
          <Surface key={e.date} onPress={() => router.push({ pathname: '/log/[date]', params: { date: e.date } })} accessibilityHint="Opens this day’s log">
            <Text variant="caption" color="textMuted">{formatLong(e.date)}</Text>
            <Text>{e.prayerJournal}</Text>
          </Surface>
        ))
      )}
    </>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  flex: { flex: 1 },
});

export default withPremium(PrayerScreen, 'prayer_requests', { title: 'Prayer', body: 'Keep your prayer requests, mark answered prayers and write in your prayer journal.', tab: true });
