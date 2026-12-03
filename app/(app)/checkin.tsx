import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Checkbox, Field, Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { SoulScale } from '@/components/SoulScale';
import { friendlyError, Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { EMERGENCY_ZA, SUPPORT_CONTACTS_ZA } from '@/domain/encouragement';
import { MOOD_OPTIONS, POSTPARTUM_SYMPTOM_OPTIONS } from '@/domain/logOptions';
import {
  BLEEDING_OPTIONS, Bleeding, checkInFromLog, Feeding, FEEDING_OPTIONS, POSTPARTUM_DISCLAIMER, SLEEP_OPTIONS, SleepBand,
} from '@/domain/postpartum';
import { StoredLog, useSaveLog } from '@/data/logs';
import { useCycle } from '@/hooks/useCycle';
import { space } from '@/theme/tokens';

/** The daily postpartum check-up: mind, body and soul, in about a minute. */
export default function PostpartumCheckIn() {
  const cycle = useCycle();
  if (cycle.isLoading) return <Loading />;
  return <Form initial={cycle.todayLog} date={cycle.today} />;
}

function Form({ initial, date }: { initial: StoredLog | null; date: string }) {
  const save = useSaveLog();
  const prev = checkInFromLog(initial);
  const [moods, setMoods] = useState<string[]>(initial?.moods ?? []);
  const [sleep, setSleep] = useState<SleepBand | undefined>(prev?.sleep);
  const [bleeding, setBleeding] = useState<Bleeding | undefined>(prev?.bleeding);
  const [feeding, setFeeding] = useState<Feeding | undefined>(prev?.feeding);
  const [hadSupport, setHadSupport] = useState<boolean>(prev?.hadSupport ?? false);
  const [symptoms, setSymptoms] = useState<string[]>(initial?.symptoms ?? []);
  const [closeness, setCloseness] = useState<number | undefined>(initial?.soul.closeness);
  const [journal, setJournal] = useState(initial?.prayerJournal ?? '');
  const [scared, setScared] = useState(false);

  const submit = async () => {
    const log: StoredLog = {
      date,
      flow: initial?.flow ?? null,
      symptoms,
      moods,
      soul: { ...(initial?.soul ?? {}), closeness },
      soulChips: initial?.soulChips ?? [],
      notes: initial?.notes ?? null,
      prayerJournal: journal,
      extras: { ...(initial?.extras ?? {}), postpartum: { sleep, bleeding, feeding, hadSupport } },
    };
    try {
      await save.mutateAsync(log);
      router.replace({ pathname: '/log-result', params: { date } });
    } catch (e) {
      Alert.alert('Not saved', friendlyError(e));
    }
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <View style={styles.footer}>
          <Button label="Save my check-in" onPress={submit} loading={save.isPending} />
        </View>
      }
    >
      <ScreenHeader eyebrow="Check-in" title="How are you today?" />
      <Text color="textMuted">This is about you, not the baby. There are no wrong answers.</Text>

      <SectionTitle>Your heart</SectionTitle>
      <Chips label="Mood" tone="lavender" options={MOOD_OPTIONS} selected={moods} onChange={setMoods} />

      <Surface tone="blush">
        <Checkbox label="I’m having thoughts that scare me" checked={scared} onChange={setScared} />
        {scared && (
          <View style={styles.support}>
            <Text>Thank you for being honest. Thoughts like these are more common than you might think after birth, and help is available right now. You are not a bad mother, and you are not alone.</Text>
            <Text variant="bodyMedium">If you feel you might act on them, or you’re worried about your baby’s safety, call {EMERGENCY_ZA.phone} or go to an emergency unit now. Please don’t stay alone.</Text>
            {SUPPORT_CONTACTS_ZA.map((c) => (
              <Button key={c.phone} label={`Call ${c.name}`} icon="phone" onPress={() => Linking.openURL(`tel:${c.phone}`)} />
            ))}
            <Text variant="small" color="textMuted">Please also tell your partner or someone you trust, and your clinic or doctor today.</Text>
          </View>
        )}
      </Surface>

      <SectionTitle>Sleep in the last 24 hours</SectionTitle>
      <Chips label="Sleep" multiple={false} options={SLEEP_OPTIONS} selected={sleep ? [sleep] : []} onChange={(s) => setSleep(s[0] as SleepBand | undefined)} />

      <SectionTitle>Bleeding</SectionTitle>
      <Chips label="Bleeding" multiple={false} tone="blush" options={BLEEDING_OPTIONS} selected={bleeding ? [bleeding] : []} onChange={(s) => setBleeding(s[0] as Bleeding | undefined)} />
      {bleeding === 'heavy' && (
        <Note icon="alert-triangle">Heavy bleeding after birth should be checked today. If you soak a pad within an hour, pass large clots, or feel dizzy or faint, call {EMERGENCY_ZA.phone} now.</Note>
      )}

      <SectionTitle>Your body</SectionTitle>
      <Chips label="Body" tone="blush" options={POSTPARTUM_SYMPTOM_OPTIONS} selected={symptoms} onChange={setSymptoms} />

      <SectionTitle>Feeding</SectionTitle>
      <Chips label="Feeding" multiple={false} options={FEEDING_OPTIONS} selected={feeding ? [feeding] : []} onChange={(s) => setFeeding(s[0] as Feeding | undefined)} />
      <Text variant="caption" color="textMuted">Breast, bottle or both: however your baby is fed, you are a good mother.</Text>

      <Checkbox label="Someone helped me today" checked={hadSupport} onChange={setHadSupport} />

      <SectionTitle>Your soul</SectionTitle>
      <SoulScale left="Far from God" right="Close to God" value={closeness} onChange={setCloseness} />
      <Field label="A few words to God (optional)" value={journal} onChangeText={setJournal} multiline maxLength={4000} placeholder="Lord, today I…" />

      <Note>{POSTPARTUM_DISCLAIMER}</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  support: { gap: space.sm, marginTop: space.xs },
  footer: { paddingHorizontal: space.md, paddingVertical: space.sm },
});
