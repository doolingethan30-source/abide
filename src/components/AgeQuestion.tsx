import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { contactEmail } from '@/content/company';
import { addDays, localISODate } from '@/domain/dates';
import {
  ageGroup, birthDateLimits, GuardianConsent, GuardianRelationship, guardianProblem, UNDER_16_MESSAGE,
} from '@/domain/age';
import { env } from '@/lib/env';
import { space } from '@/theme/tokens';
import { Button } from './Button';
import { Chips } from './Chips';
import { DateField } from './DateField';
import { Icon } from './Icon';
import { Checkbox, Field, Note } from './Misc';
import { Surface } from './Surface';
import { Text } from './Text';

const RELATIONSHIPS = [
  { id: 'parent', label: 'Parent' },
  { id: 'guardian', label: 'Legal guardian' },
] as const;

/**
 * Asks for her date of birth. Under 16: Abide isn't for her yet. 16–17: a
 * parent or guardian reads what Abide is and gives permission on this phone.
 * 18+: straight on. The server checks the same rules again.
 */
export function AgeQuestion({
  onDone,
  busy,
  error,
  continueLabel = 'Continue',
  onUnder13,
}: {
  onDone: (birthDate: string, guardian: GuardianConsent | null) => void;
  busy?: boolean;
  error?: string | null;
  continueLabel?: string;
  /** shown under the "not yet" message, e.g. sign out */
  onUnder13?: { label: string; onPress: () => void };
}) {
  const today = localISODate();
  const limits = birthDateLimits(today);
  const [birth, setBirth] = useState<string | null>(null);
  const [step, setStep] = useState<'birth' | 'guardian' | 'under16'>('birth');
  const [guardian, setGuardian] = useState<GuardianConsent>({ name: '', email: '', relationship: 'parent', agreed: false });
  const [problem, setProblem] = useState<string | null>(null);
  const email = contactEmail(env.supportEmail);

  const next = () => {
    setProblem(null);
    if (!birth) return setProblem('Please choose your date of birth.');
    const group = ageGroup(birth, today);
    if (group === 'under16') return setStep('under16');
    if (group === 'teen') return setStep('guardian');
    onDone(birth, null);
  };

  const permit = () => {
    setProblem(null);
    const p = guardianProblem(guardian);
    if (p) return setProblem(p);
    onDone(birth!, guardian);
  };

  if (step === 'under16') {
    return (
      <View style={styles.gap}>
        <Surface tone="lavender">
          <Icon name="heart" size={22} color="lavenderInk" />
          <Text variant="heading" color="lavenderInk">Not just yet</Text>
          <Text color="lavenderInk">{UNDER_16_MESSAGE}</Text>
          <Text color="lavenderInk">Until then, a parent, older sister or trusted adult is a wonderful person to ask about growing up. “I praise You, for I am fearfully and wonderfully made.” Psalm 139:14</Text>
        </Surface>
        <Button label="I entered the wrong date" variant="secondary" onPress={() => setStep('birth')} />
        {onUnder13 && <Button label={onUnder13.label} variant="quiet" onPress={onUnder13.onPress} />}
      </View>
    );
  }

  if (step === 'guardian') {
    return (
      <View style={styles.gap}>
        <Note icon="users">Because you’re under 18, a parent or guardian needs to give permission. Please hand your phone to them for this step.</Note>
        <Surface tone="sage">
          <Text variant="bodyMedium" color="sageInk">For your parent or guardian</Text>
          <Text variant="small" color="sageInk">
            Abide is a Christ-centred cycle tracker and journal. Your child can log their period, symptoms and moods, read body and faith guides, and get encouraging reminders. What they log is private to their account. We never sell data or show ads, and sharing with a partner is switched off for everyone under 18.
          </Text>
          <Text variant="small" color="sageInk">
            You can ask to see or delete your child’s information at any time by emailing {email}.
          </Text>
        </Surface>
        <Field label="Your full name" value={guardian.name} onChangeText={(name) => setGuardian({ ...guardian, name })} autoComplete="name" textContentType="name" />
        <Field
          label="Your email address"
          value={guardian.email}
          onChangeText={(e) => setGuardian({ ...guardian, email: e })}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="off"
        />
        <Text variant="smallMedium" color="textMuted">You are their</Text>
        <Chips
          label="You are their"
          options={RELATIONSHIPS}
          selected={[guardian.relationship]}
          multiple={false}
          onChange={(s) => s[0] && setGuardian({ ...guardian, relationship: s[0] as GuardianRelationship })}
        />
        <Checkbox
          label="I am this person’s parent or legal guardian. I give permission for them to use Abide, and for Abide to store the health and faith details they choose to log, as described in the Privacy Policy."
          checked={guardian.agreed}
          onChange={(agreed) => setGuardian({ ...guardian, agreed })}
        />
        <Button label="Read the Privacy Policy" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })} />
        {!!(problem || error) && <Text variant="small" color="danger" accessibilityLiveRegion="polite">{problem || error}</Text>}
        <Button label="Give permission" onPress={permit} loading={busy} />
        <Button label="Back" variant="quiet" onPress={() => setStep('birth')} />
      </View>
    );
  }

  return (
    <View style={styles.gap}>
      <DateField
        label="Your date of birth"
        value={birth}
        onChange={setBirth}
        minimum={limits.minimum}
        maximum={limits.maximum}
        initial={addDays(today, -365 * 20)}
        spinner
      />
      <Text variant="caption" color="textMuted">Abide is for people aged 16 and older. We use your age to keep Abide right for you, and never show it to anyone.</Text>
      {!!(problem || error) && <Text variant="small" color="danger" accessibilityLiveRegion="polite">{problem || error}</Text>}
      <Button label={continueLabel} onPress={next} loading={busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: space.md },
});
