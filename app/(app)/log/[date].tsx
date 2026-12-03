import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { LogGroup } from '@/components/LogGroup';
import { LogProgress } from '@/components/LogProgress';
import { Field, Note, Row, RowGroup, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { SoulScale } from '@/components/SoulScale';
import { ErrorState, friendlyError, Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { compareISO, formatLong, isISODate, localISODate } from '@/domain/dates';
import type { Flow } from '@/domain/cycle';
import { MEDICAL_DISCLAIMER } from '@/domain/cycleCopy';
import { isAdult } from '@/domain/age';
import { ALL_MOOD_OPTIONS, DESIRE_OPTIONS, DISCHARGE_OPTIONS, ENERGY_OPTIONS, extraChoice, extraList, FLOW_OPTIONS, MORE_BODY_OPTIONS, PERIOD_DETAIL_OPTIONS, SKIN_HAIR_IDS, SKIN_HAIR_OPTIONS, SLEEP_OPTIONS, SOUL_CHIPS, SOUL_SCALES, SoulScores, symptomOptionsFor, TUMMY_OPTIONS, withExtraChoice, withExtraList, ExtraListKey } from '@/domain/logOptions';
import { LifeStage, lifeStageFrom } from '@/domain/lifeStage';
import { useProfile } from '@/data/profile';
import { conditionLogOptions, CONDITION_GUIDES, ConditionId } from '@/domain/conditions';
import { dailyEncouragement, seedFrom } from '@/domain/dailyEncouragement';
import { hasAccess } from '@/domain/features';
import { useAuth } from '@/providers/AuthProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { Surface } from '@/components/Surface';
import { StoredLog, useLogFor, useSaveLog } from '@/data/logs';
import { useColors } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

export default function DailyLog() {
  const params = useLocalSearchParams<{ date: string }>();
  const today = localISODate();
  const date = isISODate(params.date) && compareISO(params.date, today) <= 0 ? params.date : today;
  const existing = useLogFor(date);
  const profile = useProfile();
  const stage = lifeStageFrom(profile.data?.trackingMode, profile.data?.dueDate ?? null, profile.data?.babyBirthDate ?? null).stage;
  const { premium } = useSubscription();
  const conditions = hasAccess('condition_info', premium) ? profile.data?.conditions ?? [] : [];

  if (existing.isLoading) return <Loading label="Loading this day" />;
  if (existing.error) return <ErrorState message={friendlyError(existing.error)} onRetry={existing.refetch} />;
  return <LogForm key={date} date={date} today={today} initial={existing.data} stage={stage} conditions={conditions} premium={premium} adult={isAdult(profile.data?.birthDate, today)} />;
}

const FLOW_TITLE: Record<LifeStage, string> = { cycle: 'Period', pregnancy: 'Bleeding or spotting', postpartum: 'Bleeding after birth', menopause: 'Period' };

function LogForm({ date, today, initial, stage, conditions, premium, adult }: {
  date: string; today: string; initial: StoredLog | null; stage: LifeStage; conditions: ConditionId[]; premium: boolean; adult: boolean;
}) {
  const colors = useColors();
  const { session } = useAuth();
  const save = useSaveLog();
  const [flow, setFlow] = useState<Flow | null>(initial?.flow ?? null);
  const [symptoms, setSymptoms] = useState<string[]>(initial?.symptoms ?? []);
  const [moods, setMoods] = useState<string[]>(initial?.moods ?? []);
  const [soul, setSoul] = useState<SoulScores>(initial?.soul ?? {});
  const [soulChips, setSoulChips] = useState<string[]>(initial?.soulChips ?? []);
  const [journal, setJournal] = useState(initial?.prayerJournal ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [extras, setExtras] = useState<Record<string, unknown>>(initial?.extras ?? {});

  // Keep anything stored alongside the day (e.g. the after-birth check-in).
  const log: StoredLog = { date, flow, symptoms, moods, soul, soulChips, notes, prayerJournal: journal, extras };
  const conditionOptions = conditionLogOptions(conditions);
  const conditionIds = new Set(conditionOptions.map((o) => o.id));
  const symptomOptions = symptomOptionsFor(stage, (initial?.symptoms ?? []).filter((id) => !conditionIds.has(id)));
  // Skin and hair have their own section, so the body list leaves them out.
  const bodyOptions = [...symptomOptions, ...MORE_BODY_OPTIONS].filter((o, i, a) => !SKIN_HAIR_IDS.has(o.id) && a.findIndex((x) => x.id === o.id) === i);
  const listProps = (key: ExtraListKey) => ({
    selected: extraList(extras, key),
    onChange: (next: string[]) => setExtras((x) => withExtraList(x, key, next)),
  });
  const skinOptions = SKIN_HAIR_OPTIONS.filter((o) => o.id !== 'acne' || symptomOptions.some((x) => x.id === 'acne') || symptoms.includes('acne'));
  const prompt = hasAccess('journal_prompts', premium) ? dailyEncouragement({ symptoms, moods }, date, seedFrom(session?.user.id)).prompt : null;

  const submit = async () => {
    try {
      await save.mutateAsync(log);
      router.replace({ pathname: '/log-result', params: { date } });
    } catch (e) {
      Alert.alert('Not saved', friendlyError(e));
    }
  };

  const clearDay = () =>
    Alert.alert('Clear this day?', 'Everything logged for this day will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          try {
            await save.mutateAsync({ date, flow: null, symptoms: [], moods: [], soul: {}, soulChips: [], notes: '', prayerJournal: '' });
            router.back();
          } catch (e) {
            Alert.alert('Not cleared', friendlyError(e));
          }
        },
      },
    ]);

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <View style={[styles.footer, { borderTopColor: colors.line }]}>
          <Button label="Save" onPress={submit} loading={save.isPending} />
        </View>
      }
    >
      <ScreenHeader title={date === today ? 'Today' : formatLong(date)} />
      <LogProgress
        total={6}
        done={[
          flow !== null || extraList(extras, 'period').length > 0,
          symptoms.some((id) => !SKIN_HAIR_IDS.has(id)),
          moods.length > 0,
          extraChoice(extras, 'energy') !== null,
          extraList(extras, 'sleep').length > 0,
          extraList(extras, 'tummy').length > 0,
        ].filter(Boolean).length}
      />

      <LogGroup topic="flow" tone="blush" eyebrow="Your body" title={FLOW_TITLE[stage]} hint="Log it even when it’s light. Patterns are how you start to see your own cycle.">
        {stage === 'pregnancy' && (
          <Surface tone="blush">
            <Text variant="small">Any bleeding in pregnancy should be checked. If it’s heavy, comes with pain, cramping, dizziness or fluid leaking, go to your clinic or hospital now, or call 112.</Text>
          </Surface>
        )}
        {stage === 'postpartum' && (
          <Text variant="small" color="textMuted">Bleeding (lochia) usually lessens over about six weeks. Soaking a pad in an hour, or large clots, needs urgent care.</Text>
        )}
        <Chips
          label="Period flow"
          multiple={false}
          tone="blush"
          options={FLOW_OPTIONS}
          selected={flow ? [flow] : []}
          onChange={(s) => setFlow((s[0] as Flow) ?? null)}
        />
        {stage !== 'pregnancy' && stage !== 'postpartum' && (
          <Text variant="smallMedium" color="textMuted" style={{ marginTop: space.xs }}>Colour and details</Text>
        )}
        {stage !== 'pregnancy' && stage !== 'postpartum' && (
          <Chips label="Colour and details" tone="blush" options={PERIOD_DETAIL_OPTIONS} {...listProps('period')} />
        )}
      </LogGroup>

      <LogGroup topic="pain" tone="blush" eyebrow="Your body" title="Symptoms" hint="Tap everything, even the small stuff. It all counts, and none of it is too much.">
        <Chips label="Symptoms" options={bodyOptions} selected={symptoms} onChange={setSymptoms} tone="blush" />
        {stage === 'postpartum' && <Row icon="sun" label="Today’s check-up" onPress={() => router.push('/checkin')} />}
        {conditions.map((c) => {
          const opts = CONDITION_GUIDES[c].logOptions.filter((o) => !symptomOptions.some((x) => x.id === o.id));
          return opts.length ? (
            <View key={c} style={styles.group}>
              <Text variant="smallMedium" color="textMuted">For {CONDITION_GUIDES[c].name.toLowerCase() === 'pcos' ? 'PCOS' : CONDITION_GUIDES[c].name.toLowerCase()}</Text>
              <Chips label={CONDITION_GUIDES[c].name} options={opts} selected={symptoms} onChange={setSymptoms} tone="blush" />
            </View>
          ) : null;
        })}
      </LogGroup>

      <LogGroup topic="mood" tone="lavender" eyebrow="Your heart" title="Mood" hint="Mixed feelings are allowed. Tap as many as are true right now.">
        <Chips label="Mood" options={ALL_MOOD_OPTIONS} selected={moods} onChange={setMoods} tone="lavender" />
      </LogGroup>

      <LogGroup topic="energy" tone="sage" eyebrow="Your day" title="Energy" hint="No pressure to be productive. Just how the tank feels. Only you see this.">
        <Chips
          label="Energy"
          multiple={false}
          tone="sage"
          options={ENERGY_OPTIONS}
          selected={extraChoice(extras, 'energy') ? [extraChoice(extras, 'energy') as string] : []}
          onChange={(s) => setExtras((x) => withExtraChoice(x, 'energy', s[0] ?? null))}
        />
      </LogGroup>

      <LogGroup topic="sleep" tone="lavender" eyebrow="Your night" title="Sleep" hint="Sleep and your cycle are tied together more than most of us were ever told. Only you see this.">
        <Chips label="Sleep" options={SLEEP_OPTIONS} tone="lavender" {...listProps('sleep')} />
      </LogGroup>

      <LogGroup topic="cravings" tone="blush" eyebrow="Your body" title="Appetite and tummy" hint="Cravings aren’t a lack of willpower. What your body asks for shifts through the month. Only you see this.">
        <Chips label="Appetite and tummy" options={TUMMY_OPTIONS} tone="blush" {...listProps('tummy')} />
      </LogGroup>

      {stage !== 'pregnancy' && (
        <LogGroup topic="fertility" tone="sage" eyebrow="Private" title="Discharge" hint="Completely normal, and one of the best clues to where you are in your cycle. Only you see this.">
          <Chips label="Discharge" options={DISCHARGE_OPTIONS} tone="sage" {...listProps('discharge')} />
          {extraList(extras, 'discharge').some((id) => id === 'itchy' || id === 'different_smell' || id === 'unusual_colour') && (
            <Text variant="small" color="textMuted">Itching, a new smell or an unusual colour can be a simple infection. It’s common and easy to treat, so it’s worth a quick check with your clinic or pharmacist.</Text>
          )}
        </LogGroup>
      )}

      <LogGroup topic="skin" tone="sage" eyebrow="Your body" title="Skin and hair" hint="Your skin has a cycle too. Tap what’s true today, no judgement.">
        <Chips label="Skin and hair" options={skinOptions} selected={symptoms} onChange={(next) => setSymptoms([...symptoms.filter((id) => !SKIN_HAIR_IDS.has(id)), ...next])} tone="sage" />
      </LogGroup>

      {adult && (
        <LogGroup topic="breasts" tone="blush" eyebrow="Private" title="Desire" hint="Normal, and it moves with your cycle. Only you can see this. It’s never shared with a partner, in notifications or in the partner view.">
          <Chips
            label="Desire"
            multiple={false}
            tone="blush"
            options={DESIRE_OPTIONS}
            selected={extraChoice(extras, 'desire') ? [extraChoice(extras, 'desire') as string] : []}
            onChange={(s) => setExtras((x) => withExtraChoice(x, 'desire', s[0] ?? null))}
          />
          {extraChoice(extras, 'desire') === 'high' && (
            <Text variant="small" color="textMuted">Feeling it more strongly is common, often around ovulation. Nothing is wrong with you. If it feels hard to carry today, the guide below is there.</Text>
          )}
          <Row icon="heart" label="Desire, God’s way" onPress={() => router.push('/desire')} />
        </LogGroup>
      )}

      <SectionTitle>How is your soul?</SectionTitle>
      <Text variant="small" color="textMuted">There are no right answers here. Tap where you are today, or leave it blank.</Text>
      {SOUL_SCALES.map((s) => (
        <SoulScale
          key={s.id}
          left={s.left}
          right={s.right}
          value={soul[s.id]}
          onChange={(v) => setSoul((prev) => ({ ...prev, [s.id]: v }))}
        />
      ))}
      <Chips label="Spiritual state" options={SOUL_CHIPS} selected={soulChips} onChange={setSoulChips} />

      {prompt ? (
        <Surface tone="lavender">
          <Text variant="smallMedium" color="lavenderInk">Today’s journaling prompt</Text>
          <Text>{prompt}</Text>
        </Surface>
      ) : (
        <Text variant="small" color="textMuted" onPress={() => router.push('/subscription/paywall')} accessibilityRole="link">
          A new journaling prompt each day, matched to what you log, comes with Abide Premium.
        </Text>
      )}
      <Field
        label="Prayer journal"
        placeholder="A few words to God about today…"
        value={journal}
        onChangeText={setJournal}
        multiline
        maxLength={4000}
      />
      <Field label="Notes" placeholder="Anything else you want to remember" value={notes} onChangeText={setNotes} multiline maxLength={4000} />

      <RowGroup>
        <Row icon="coffee" label="What to eat, and when" onPress={() => router.push('/eat')} />
        <Row icon="activity" label="Today’s movement" onPress={() => router.push('/move')} />
        <Row icon="compass" label="Tips for your cycle" onPress={() => router.push('/tips')} />
        <Row icon="activity" label="Body and mood guide" onPress={() => router.push('/symptoms')} />
        <Row icon="wind" label="Steady my heart" onPress={() => router.push('/steady')} />
        <Row icon="heart" label="Relationship guidance" onPress={() => router.push('/relationship')} />
      </RowGroup>
      <Note>{MEDICAL_DISCLAIMER}</Note>
      {initial && <Button label="Clear this day" variant="danger" onPress={clearDay} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.xs },
  footer: { paddingHorizontal: space.md, paddingVertical: space.sm, borderTopWidth: StyleSheet.hairlineWidth },
});
