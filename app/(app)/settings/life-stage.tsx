import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { DateField } from '@/components/DateField';
import { Icon } from '@/components/Icon';
import { Field, Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError, Loading } from '@/components/States';
import { Text } from '@/components/Text';
import { addDays, formatLong, ISODate, localISODate } from '@/domain/dates';
import { LIFE_STAGE_OPTIONS, LifeStage, lifeStageFrom } from '@/domain/lifeStage';
import { dueDateFromLastPeriod, PREGNANCY_DISCLAIMER } from '@/domain/pregnancy';
import { Profile, useProfile, useUpdateProfile } from '@/data/profile';
import { useCycle } from '@/hooks/useCycle';
import { HIT, radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';

export default function LifeStageSettings() {
  const profile = useProfile();
  if (profile.isLoading || !profile.data) return <Loading />;
  return <Form profile={profile.data} />;
}

function Form({ profile }: { profile: Profile }) {
  const styles = useThemed(makeStyles);
  const update = useUpdateProfile();
  const cycle = useCycle();
  const today = localISODate();
  const current = lifeStageFrom(profile.trackingMode, profile.dueDate, profile.babyBirthDate).stage;
  const [stage, setStage] = useState<LifeStage>(current);
  const [dueMethod, setDueMethod] = useState<'due' | 'lmp'>(profile.dueDate ? 'due' : 'lmp');
  const [dueDate, setDueDate] = useState<ISODate | null>(profile.dueDate);
  const lastLoggedStart = [...cycle.summary.periods].reverse().find((p) => !p.estimated)?.start ?? null;
  const [lmp, setLmp] = useState<ISODate | null>(lastLoggedStart);
  const [birthDate, setBirthDate] = useState<ISODate | null>(profile.babyBirthDate);
  const [birthYear, setBirthYear] = useState(profile.birthYear ? String(profile.birthYear) : '');
  const [motherAge, setMotherAge] = useState(profile.motherMenopauseAge ? String(profile.motherMenopauseAge) : '');
  const [error, setError] = useState<string | null>(null);

  const resolvedDue = dueMethod === 'due' ? dueDate : lmp ? dueDateFromLastPeriod(lmp) : null;

  const save = async () => {
    setError(null);
    try {
      if (stage === 'pregnancy') {
        if (!resolvedDue) return setError('Choose your due date, or the first day of your last period.');
        await update.mutateAsync({ lifeStage: 'pregnancy', dueDate: resolvedDue });
      } else if (stage === 'postpartum') {
        if (!birthDate) return setError('Choose your baby’s birthday.');
        await update.mutateAsync({ lifeStage: 'postpartum', babyBirthDate: birthDate });
      } else if (stage === 'menopause') {
        const y = birthYear ? Number(birthYear) : null;
        const thisYear = Number(today.slice(0, 4));
        if (y !== null && (!Number.isInteger(y) || y < thisYear - 100 || y > thisYear - 18)) return setError('Enter the year you were born, like 1978.');
        const m = motherAge ? Number(motherAge) : null;
        if (m !== null && (!Number.isInteger(m) || m < 30 || m > 65)) return setError('Enter your mother’s age at menopause between 30 and 65, or leave it blank.');
        await update.mutateAsync({ lifeStage: 'menopause', birthYear: y, motherMenopauseAge: m });
      } else {
        await update.mutateAsync({ lifeStage: 'cycle' });
      }
      router.back();
    } catch (e) {
      Alert.alert('Not saved', friendlyError(e));
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Life stage" />
      <Text color="textMuted">Abide adapts its guidance, reminders and your partner’s tips (if you share with them) to your season.</Text>
      <Note icon="star">General pregnancy, after-birth and menopause information, every warning sign and the after-birth daily check-up are free for everyone. The week-by-week guide personalised to you is part of Premium.</Note>

      <View style={styles.list} accessibilityRole="radiogroup">
        {LIFE_STAGE_OPTIONS.map((o) => {
          const on = stage === o.id;
          return (
            <PressableScale
              key={o.id}
              onPress={() => setStage(o.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${o.label}. ${o.detail}`}
              style={[styles.option, on && styles.on]}
            >
              <View style={styles.flex}>
                <Text variant="bodyMedium">{o.label}</Text>
                <Text variant="small" color="textMuted">{o.detail}</Text>
              </View>
              <Icon name={on ? 'check-circle' : 'circle'} color={on ? 'sageInk' : 'textFaint'} />
            </PressableScale>
          );
        })}
      </View>

      {stage === 'pregnancy' && (
        <>
          <SectionTitle>Congratulations</SectionTitle>
          <Chips
            label="How to work out your due date"
            multiple={false}
            options={[{ id: 'lmp', label: 'From my last period' }, { id: 'due', label: 'I know my due date' }]}
            selected={[dueMethod]}
            onChange={(s) => s[0] && setDueMethod(s[0] as 'due' | 'lmp')}
          />
          {dueMethod === 'lmp' ? (
            <DateField label="First day of your last period" value={lmp} onChange={setLmp} minimum={addDays(today, -300)} maximum={today} />
          ) : (
            <DateField label="Due date (from your clinic or scan)" value={dueDate} onChange={setDueDate} minimum={addDays(today, -21)} maximum={addDays(today, 300)} />
          )}
          {resolvedDue && <Text variant="bodyMedium">Estimated due date: {formatLong(resolvedDue)}</Text>}
          <Note>{PREGNANCY_DISCLAIMER} If your clinic gives you a different date after a scan, update it here.</Note>
        </>
      )}

      {stage === 'postpartum' && (
        <>
          <SectionTitle>Welcome, little one</SectionTitle>
          <DateField label="Your baby’s birthday" value={birthDate} onChange={setBirthDate} minimum={addDays(today, -400)} maximum={today} />
          <Note>Abide will check in on you each day and walk with you through your first year as a mum.</Note>
        </>
      )}

      {stage === 'menopause' && (
        <>
          <SectionTitle>A few details (optional)</SectionTitle>
          <Field label="The year you were born" value={birthYear} onChangeText={setBirthYear} keyboardType="number-pad" maxLength={4} placeholder="e.g. 1978" />
          <Field label="Your mother’s age when she reached menopause, if you know it" value={motherAge} onChangeText={setMotherAge} keyboardType="number-pad" maxLength={2} />
          <Note>These help Abide estimate when menopause is likely for you. They stay private to your account.</Note>
        </>
      )}

      {stage === 'cycle' && current === 'pregnancy' && (
        <Note icon="heart">
          If you’ve experienced a loss, we’re so sorry. Tap “I’ve had a loss” below for gentle support and next steps.
        </Note>
      )}

      {!!error && <Text variant="small" color="danger" accessibilityLiveRegion="polite">{error}</Text>}
      <Button label="Save" onPress={save} loading={update.isPending} />
      {current === 'pregnancy' && stage === 'cycle' && (
        <Button label="I’ve had a loss" variant="quiet" onPress={() => router.push('/loss')} />
      )}
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  list: { gap: space.xs },
  option: {
    minHeight: HIT + 16, flexDirection: 'row', alignItems: 'center', gap: space.sm,
    paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line,
  },
  on: { backgroundColor: colors.sage, borderColor: colors.sageDeep },
  flex: { flex: 1 },
});
