import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Field, Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { SeasonArt } from '@/components/SeasonArt';
import { Text } from '@/components/Text';
import { PREDICTION_DISCLAIMER } from '@/domain/cycleCopy';
import { addDays, compareISO, diffDays, formatShort, isISODate, ISODate, localISODate } from '@/domain/dates';
import { useProfile, useUpdateProfile } from '@/data/profile';
import { isAdult } from '@/domain/age';
import { PinSetup } from '@/screens/PinSetup';
import { DateField } from '@/components/DateField';
import { Icon } from '@/components/Icon';
import { LIFE_STAGE_OPTIONS, LifeStage } from '@/domain/lifeStage';
import { dueDateFromLastPeriod } from '@/domain/pregnancy';
import { redeemPartnerInvite } from '@/data/partner';
import { INVALID_CODE, redeemErrorMessage, takePendingCode } from '@/lib/partnerInvite';
import { StagePicker } from '@/components/StagePicker';
import type { RelationshipStage } from '@/domain/relationship';
import { HIT, radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';

type Step = 'welcome' | 'partner' | 'lifestage' | 'pregnancy' | 'postpartum' | 'period' | 'lengths' | 'season' | 'pin';

const CYCLE_OPTIONS = ['24', '26', '28', '30', '32', '35'].map((n) => ({ id: n, label: `${n} days` }));
const PERIOD_OPTIONS = ['3', '4', '5', '6', '7'].map((n) => ({ id: n, label: `${n} days` }));

export default function Onboarding() {
  const styles = useThemed(makeStyles);
  const today = localISODate();
  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState('');
  const [lastStart, setLastStart] = useState<ISODate | null>(null);
  const [cycle, setCycle] = useState('28');
  const [period, setPeriod] = useState('5');
  const [stage, setStage] = useState<RelationshipStage | null>(null);
  const [life, setLife] = useState<LifeStage>('cycle');
  const [lmp, setLmp] = useState<ISODate | null>(null);
  const [birthDate, setBirthDate] = useState<ISODate | null>(null);
  const profile = useProfile();
  // Partner sharing is for adults (18+); her birth year also fills in the menopause step.
  const adult = isAdult(profile.data?.birthDate, today);
  const [birthYear, setBirthYear] = useState(profile.data?.birthDate?.slice(0, 4) ?? '');
  const [code, setCode] = useState('');

  // Opened from her invite link before signing up: fill in the code and go to the partner step.
  useEffect(() => {
    takePendingCode().then((c) => {
      if (!c || !adult) return;
      setCode(c);
      setStep('partner');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [partnerError, setPartnerError] = useState<string | null>(null);
  const update = useUpdateProfile();

  const recentDays = Array.from({ length: 35 }, (_, i) => addDays(today, -i));

  const finish = async () => {
    await update.mutateAsync({
      displayName: name || null,
      defaultCycleLength: Number(cycle),
      defaultPeriodLength: Number(period),
      lastPeriodStartHint: lastStart && isISODate(lastStart) && compareISO(lastStart, today) <= 0 ? lastStart : null,
      relationshipStatus: stage,
      lifeStage: life,
      dueDate: life === 'pregnancy' && lmp ? dueDateFromLastPeriod(lmp) : null,
      babyBirthDate: life === 'postpartum' ? birthDate : null,
      birthYear: life === 'menopause' && /^\d{4}$/.test(birthYear) ? Number(birthYear) : null,
      onboarded: true,
    });
  };

  const finishAsPartner = async (withCode: boolean) => {
    setPartnerError(null);
    try {
      await update.mutateAsync({ displayName: name || null, appRole: 'partner' });
      if (withCode) {
        let ok = false;
        try {
          ok = await redeemPartnerInvite(code);
          if (!ok) setPartnerError(`${INVALID_CODE} You can also enter it later from your home screen.`);
        } catch (e) {
          setPartnerError(redeemErrorMessage(e));
        }
        if (!ok) return;
      }
      await update.mutateAsync({ onboarded: true });
    } catch {
      setPartnerError('We couldn’t save that. Check your connection and try again.');
    }
  };

  const afterLifeStage = () => {
    if (life === 'pregnancy') setStep('pregnancy');
    else if (life === 'postpartum') setStep('postpartum');
    else setStep('period');
  };

  if (step === 'pin') {
    return (
      <PinSetup
        title="Keep Abide private"
        intro="Choose a PIN to lock the app. You can also use Face ID or your fingerprint after this."
        onDone={finish}
        onSkip={finish}
        busy={update.isPending}
        error={update.isError ? 'We couldn’t save your settings. Check your connection and try again.' : null}
      />
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      {step === 'welcome' && (
        <View style={styles.block}>
          <SeasonArt motif="bloom" tone="sage" height={170} rounded={radius.lg} />
          <Text variant="eyebrow" color="sageInk">Welcome</Text>
          <Text variant="display" accessibilityRole="header">Welcome to Abide</Text>
          <Text>A quiet place to notice your body, bring it all to God, and remember you are held through every phase.</Text>
          <Field label="What should we call you? (optional)" value={name} onChangeText={setName} autoComplete="given-name" maxLength={60} />
          <Button label="Begin" onPress={() => setStep('lifestage')} />
          {adult && <Button label="I’m here to support my partner" variant="quiet" onPress={() => setStep('partner')} />}
        </View>
      )}

      {step === 'partner' && adult && (
        <View style={styles.block}>
          <SeasonArt motif="nest" tone="lavender" height={150} rounded={radius.lg} />
          <Text variant="eyebrow" color="lavenderInk">For partners</Text>
          <Text variant="title" accessibilityRole="header">Welcome</Text>
          <Text>Abide gives you practical, Christ-centred ways to love her well through her cycle, pregnancy, after birth and menopause, based only on what she chooses to share.</Text>
          <Text color="textMuted">Ask her to open Abide and go to Me → Share with my partner to send you an invite. If she sent a link, it fills the code in for you.</Text>
          <Field label="Invite code (optional for now)" value={code} onChangeText={(t) => setCode(t.toUpperCase())} autoCapitalize="characters" autoCorrect={false} placeholder="ABCD-2345" maxLength={9} error={partnerError} />
          <Button label={code ? 'Link and continue' : 'Continue without a code'} onPress={() => finishAsPartner(!!code)} loading={update.isPending} />
          <Button label="Back" variant="quiet" onPress={() => setStep('welcome')} />
        </View>
      )}

      {step === 'lifestage' && (
        <View style={styles.block}>
          <Text variant="eyebrow" color="sageInk">Your season</Text>
          <Text variant="title" accessibilityRole="header">Where are you right now?</Text>
          <Text color="textMuted">Abide adapts to your season. You can change this any time in Me → Life stage.</Text>
          <Text variant="small" color="textMuted">Period tracking, general pregnancy, after-birth and menopause information, and every warning sign are free.</Text>
          {LIFE_STAGE_OPTIONS.map((o) => {
            const on = life === o.id;
            return (
              <PressableScale key={o.id} onPress={() => setLife(o.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={`${o.label}. ${o.detail}`} style={[styles.option, on && styles.on]}>
                <View style={styles.flex}>
                  <Text variant="bodyMedium">{o.label}</Text>
                  <Text variant="small" color="textMuted">{o.detail}</Text>
                </View>
                <Icon name={on ? 'check-circle' : 'circle'} color={on ? 'sageInk' : 'textFaint'} />
              </PressableScale>
            );
          })}
          {life === 'menopause' && (
            <Field label="The year you were born (optional)" value={birthYear} onChangeText={setBirthYear} keyboardType="number-pad" maxLength={4} placeholder="e.g. 1978" />
          )}
          <Button label="Continue" onPress={afterLifeStage} />
        </View>
      )}

      {step === 'pregnancy' && (
        <View style={styles.block}>
          <SeasonArt motif="seed" tone="blush" height={150} rounded={radius.lg} />
          <Text variant="title" accessibilityRole="header">Congratulations!</Text>
          <Text color="textMuted">When did your last period start? Abide will estimate your due date. You can change it later if your clinic gives you a different date.</Text>
          <DateField label="First day of your last period" value={lmp} onChange={setLmp} minimum={addDays(today, -300)} maximum={today} />
          <Button label="Continue" onPress={() => setStep('season')} disabled={!lmp} />
          <Button label="Back" variant="quiet" onPress={() => setStep('lifestage')} />
        </View>
      )}

      {step === 'postpartum' && (
        <View style={styles.block}>
          <Text variant="title" accessibilityRole="header">Welcome, mama</Text>
          <Text color="textMuted">When was your baby born? Abide will check in on you each day.</Text>
          <DateField label="Your baby’s birthday" value={birthDate} onChange={setBirthDate} minimum={addDays(today, -400)} maximum={today} />
          <Button label="Continue" onPress={() => setStep('season')} disabled={!birthDate} />
          <Button label="Back" variant="quiet" onPress={() => setStep('lifestage')} />
        </View>
      )}

      {step === 'period' && (
        <View style={styles.block}>
          <Text variant="title" accessibilityRole="header">When did your last period start?</Text>
          <Text color="textMuted">This gives Abide a starting point. Your logs will soon do the work.</Text>
          <Text variant="small" color="textMuted">Coming from Flo or Clue? After setup, you can bring your history across in Me → Bring history from Flo or Clue.</Text>
          <Chips
            label="Last period start"
            multiple={false}
            tone="blush"
            options={recentDays.map((d) => ({ id: d, label: diffDays(d, today) === 0 ? 'Today' : formatShort(d) }))}
            selected={lastStart ? [lastStart] : []}
            onChange={(sel) => setLastStart(sel[0] ?? null)}
          />
          <Button label="Continue" onPress={() => setStep('lengths')} disabled={!lastStart} />
          <Button label="I’m not sure" variant="quiet" onPress={() => { setLastStart(null); setStep('lengths'); }} />
          <Button label="Back" variant="quiet" onPress={() => setStep('lifestage')} />
        </View>
      )}

      {step === 'lengths' && (
        <View style={styles.block}>
          <Text variant="title" accessibilityRole="header">Your usual rhythm</Text>
          <Text color="textMuted">Roughly how long is your cycle, from the first day of one period to the next?</Text>
          <Chips label="Cycle length" multiple={false} options={CYCLE_OPTIONS} selected={[cycle]} onChange={(s) => s[0] && setCycle(s[0])} />
          <Text color="textMuted">And how many days does your period usually last?</Text>
          <Chips label="Period length" multiple={false} tone="blush" options={PERIOD_OPTIONS} selected={[period]} onChange={(s) => s[0] && setPeriod(s[0])} />
          <Note>{PREDICTION_DISCLAIMER}</Note>
          <Button label="Continue" onPress={() => setStep('season')} />
          <Button label="Back" variant="quiet" onPress={() => setStep('period')} />
        </View>
      )}

      {step === 'season' && (
        <View style={styles.block}>
          <Text variant="title" accessibilityRole="header">Your season of life</Text>
          <Text color="textMuted">Abide shapes its relationship guidance, devotional questions and tips to where you are. Every season is a good one. You can change this any time.</Text>
          <Text variant="small" color="textMuted">Guidance for your relationship season is part of Abide Premium.</Text>
          <StagePicker value={stage} onChange={setStage} />
          <Button label="Continue" onPress={() => setStep('pin')} />
          <Button label="Back" variant="quiet" onPress={() => setStep(life === 'pregnancy' ? 'pregnancy' : life === 'postpartum' ? 'postpartum' : 'lengths')} />
        </View>
      )}
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  block: { gap: space.md, marginTop: space.xl },
  option: {
    minHeight: HIT + 16, flexDirection: 'row', alignItems: 'center', gap: space.sm,
    paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line,
  },
  on: { backgroundColor: colors.sage, borderColor: colors.sageDeep },
  flex: { flex: 1 },
});
