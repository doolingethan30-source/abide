import { router } from 'expo-router';
import * as Application from 'expo-application';
import { Linking } from 'react-native';
import { Button } from '@/components/Button';
import { ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { MEDICAL_DISCLAIMER, PREDICTION_DISCLAIMER } from '@/domain/cycleCopy';
import { COMPANY, contactEmail, PUBLISHER_SHORT } from '@/content/company';
import { env } from '@/lib/env';

export default function About() {
  const supportEmail = contactEmail(env.supportEmail);
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="About Abide" />
      <Text>A Christ-centred cycle tracker: a quiet place to notice your body and bring it all to God.</Text>

      <SectionTitle>Health</SectionTitle>
      <Text color="textMuted">{MEDICAL_DISCLAIMER}</Text>
      <Text color="textMuted">{PREDICTION_DISCLAIMER}</Text>
      <Text color="textMuted">Abide is not a medical device and is not a substitute for advice from a doctor, nurse or pharmacist.</Text>

      <SectionTitle>Scripture and songs</SectionTitle>
      <Text color="textMuted">
        Bible verses are from the Berean Standard Bible (BSB) unless you choose another translation in Settings. The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com and the Berean Bible Translation Committee. This text of God’s Word has been dedicated to the public domain. Devotionals and encouragement are written for Abide. Worship songs are listed by title and artist only; they belong to their writers and publishers.
      </Text>

      <SectionTitle>Contact</SectionTitle>
      <Button label="Send feedback or a review" icon="message-circle" onPress={() => router.push('/settings/feedback')} />
      <Button label={`Email ${supportEmail}`} variant="secondary" icon="mail" onPress={() => Linking.openURL(`mailto:${supportEmail}`)} />
      <Text variant="small" color="textMuted">{COMPANY.name} · {COMPANY.phone}</Text>
      <Text variant="caption" color="textMuted">{PUBLISHER_SHORT}</Text>
      <Button label="Privacy Policy" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })} />
      <Button label="Terms of Use" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terms' } })} />
      <Text variant="caption" color="textFaint">Version {Application.nativeApplicationVersion ?? '1.0.0'} ({Application.nativeBuildVersion ?? '1'})</Text>
    </Screen>
  );
}
