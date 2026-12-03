import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { Note, SectionTitle } from '@/components/Misc';
import { SymptomCard } from '@/components/SymptomCard';
import { GUIDANCE_DISCLAIMER, guidesForLog } from '@/domain/symptomGuide';
import { concernNotes } from '@/domain/symptomPatterns';
import { phaseOnDate } from '@/domain/notifications';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { songMoodLabel } from '@/domain/songs/moods';
import { isHardLog, shouldShowCareCheck } from '@/domain/encouragement';
import { matchVerse } from '@/domain/scripture/match';
import { useCycle } from '@/hooks/useCycle';
import { pickForSummary } from '@/hooks/useCycleDay';
import { postpartumWellbeing } from '@/domain/postpartum';
import { DailyEncouragementCard } from '@/components/DailyEncouragementCard';
import { seedFrom } from '@/domain/dailyEncouragement';
import { useAuth } from '@/providers/AuthProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { PremiumLock } from '@/components/PremiumLock';
import { Surface } from '@/components/Surface';
import { EncouragementView } from '@/screens/EncouragementView';

/** After saving a log: a verse matched to what she logged, or "Hey, it's okay" after a hard day. */
export default function LogResult() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const cycle = useCycle();
  const { session } = useAuth();
  const { premium } = useSubscription();
  if (cycle.isLoading) return <Loading />;

  const log = cycle.logs.find((l) => l.date === date);
  const done = () => router.dismissAll();

  if (!log) {
    return (
      <Screen edges={['top', 'bottom']}>
        <Text variant="title">Saved</Text>
        <Button label="Done" onPress={done} />
      </Screen>
    );
  }

  const isToday = date === cycle.today;
  const phase = cycle.summary.current?.phase ?? null;
  const match = matchVerse(log, phase);
  const guides = guidesForLog(log);
  // Today's cycle day, so each symptom is explained for where she actually is.
  const pick = isToday && cycle.life.stage === 'cycle' ? pickForSummary(cycle.summary, cycle.today) : null;
  const dayPhase = isToday ? phase : phaseOnDate(cycle.summary, log.date);
  const pp = isToday && cycle.life.stage === 'postpartum' && cycle.life.birthDate
    ? postpartumWellbeing(cycle.logs, cycle.life.birthDate, cycle.today)
    : null;

  return (
    <Screen edges={['top', 'bottom']}>
      {pp && pp.level !== 'okay' && (
        <Surface tone={pp.level === 'baby_blues' ? 'lavender' : 'blush'} size="lg">
          <Text variant="bodyMedium" color={pp.level === 'baby_blues' ? 'lavenderInk' : 'danger'}>{pp.title}</Text>
          <Text>{pp.body}</Text>
          <Button label="Today’s check-up" variant="secondary" onPress={() => router.push('/checkin')} />
        </Surface>
      )}
      {!premium ? (
        <>
          {isHardLog(log) ? (
            <EncouragementView log={log} showCare={isToday && shouldShowCareCheck(cycle.logs, cycle.today)} />
          ) : (
            <>
              <Text variant="title" accessibilityRole="header">Saved.</Text>
              <PremiumLock compact title="A word for what you logged" body="Encouragement, Scripture and a prayer for how you are today." />
            </>
          )}
        </>
      ) : isHardLog(log) ? (
        <>
          <EncouragementView log={log} showCare={isToday && shouldShowCareCheck(cycle.logs, cycle.today)} />
          <DailyEncouragementCard date={log.date} logged={log} showPrompt />
        </>
      ) : (
        <>
          <Text variant="title" accessibilityRole="header">Saved. Here’s a word for you.</Text>
          {log.symptoms.length + log.moods.length > 0 ? (
            <DailyEncouragementCard date={log.date} logged={log} showPrompt />
          ) : (
            <VerseCard passageId={match.passageId} line={match.line} tone="sage" />
          )}
          <Button
            label={`Worship songs for feeling ${songMoodLabel(match.songMood).toLowerCase()}`}
            icon="music"
            variant="secondary"
            onPress={() => router.push({ pathname: '/songs', params: { mood: match.songMood } })}
          />
        </>
      )}
      {guides.length > 0 && (
        <>
          <SectionTitle>About what you logged</SectionTitle>
          {guides.map((g) => (
            <SymptomCard key={g.id} guide={g} phase={dayPhase} pick={pick} date={log.date} seed={seedFrom(session?.user.id) + 1} concerns={isToday ? concernNotes(cycle.logs, cycle.today, g.id, g.label) : []} />
          ))}
          <Note>{GUIDANCE_DISCLAIMER}</Note>
        </>
      )}
      <Button label="Done" onPress={done} />
    </Screen>
  );
}
