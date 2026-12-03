import { useState } from 'react';
import { Button } from '@/components/Button';
import { PrayerCard } from '@/components/DailyInsights';
import { Note, PageTitle, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { useSendNudge } from '@/data/nudges';
import { useHerNudgesOn, useSharedPrayers } from '@/data/partner';
import { formatLong } from '@/domain/dates';
import { verseOfTheDay } from '@/domain/scripture/match';
import { usePartnerHome } from '@/hooks/usePartnerHome';

/** Pray for her: today's prayer, the requests she shares, and Scripture for loving well. */
export default function PrayForHer() {
  const { linked, sharing, advice, her, today } = usePartnerHome();
  const prayers = useSharedPrayers(linked);
  const nudgesOn = useHerNudgesOn(linked);
  const sendNudge = useSendNudge();
  const [prayed, setPrayed] = useState(false);
  const prayer = advice?.prayer ?? `Lord, thank You for ${her}. Help me to love her patiently and kindly, and to see her as You do. Amen.`;
  return (
    <Screen onRefresh={() => prayers.refetch()} refreshing={prayers.isRefetching}>
      <PageTitle eyebrow="Pray" title="Pray for " accent={her} motif="sprig" />

      <PrayerCard
        prayer={prayer}
        action={
          sharing && nudgesOn.data !== false ? (
            <Button
              label={prayed ? 'She knows you prayed' : 'Let her know you prayed'}
              variant="secondary"
              disabled={prayed}
              loading={sendNudge.isPending}
              onPress={() => sendNudge.mutate({ kind: 'prayer' }, { onSuccess: () => setPrayed(true) })}
            />
          ) : undefined
        }
      />

      <SectionTitle>Praying together</SectionTitle>
      {prayers.data && prayers.data.length > 0 ? (
        prayers.data.map((p) => (
          <Surface key={p.id}>
            <Text variant="bodyMedium">{p.title}</Text>
            {!!p.details && <Text color="textMuted">{p.details}</Text>}
            <Text variant="caption" color={p.answered_on ? 'sageInk' : 'textMuted'}>
              {p.answered_on ? `Answered ${formatLong(p.answered_on)}` : `Praying since ${formatLong(p.prayed_on)}`}
            </Text>
          </Surface>
        ))
      ) : (
        <Text color="textMuted">When {her} shares a prayer request with you, it will appear here.</Text>
      )}

      {advice && <VerseCard passageId={advice.passageId} title="Love well" tone="sage" />}
      <VerseCard passageId={verseOfTheDay(today)} title="Verse of the day" />
      <Note icon="lock">Only the prayers she chooses to share appear here. Her prayer journal stays private.</Note>
    </Screen>
  );
}
