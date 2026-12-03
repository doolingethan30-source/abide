import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Checkbox, SectionTitle } from '@/components/Misc';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import {
  buildEncouragement, CARE_CHECK_COPY, EMERGENCY_ZA, SABBATH_CHECKLIST, SABBATH_VERSE, SUPPORT_CONTACTS_ZA,
} from '@/domain/encouragement';
import type { DayLog } from '@/domain/logOptions';
import { space } from '@/theme/tokens';
import { PremiumLock } from '@/components/PremiumLock';
import { useAccess } from '@/providers/SubscriptionProvider';

type LogLike = Pick<DayLog, 'moods' | 'symptoms' | 'soul' | 'soulChips'>;

/** "Hey, it's okay" — shown after a hard log, from the rest nudge, or the care check-in. */
export function EncouragementView({ log, showCare }: { log: LogLike; showCare: boolean }) {
  const e = buildEncouragement(log);
  const [done, setDone] = useState<string[]>([]);
  const can = useAccess();
  const unlocked = can('encouragement');

  const remind = async () => {
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Notifications are off', 'You can turn them on for Abide in your phone’s settings.');
      return;
    }
    await Notifications.scheduleNotificationAsync({
      content: { title: 'A Sabbath moment', body: 'Lie down, something warm, two quiet minutes with God.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2 * 60 * 60 },
    });
    Alert.alert('Reminder set', 'We’ll gently remind you in two hours.');
  };

  return (
    <View style={styles.root}>
      {unlocked && <Text variant="display" accessibilityRole="header">{e.headline}</Text>}
      {unlocked && <Text>{e.message}</Text>}

      {showCare && (
        <Surface tone="lavender" size="lg">
          <Text variant="heading">{CARE_CHECK_COPY.title}</Text>
          <Text>{CARE_CHECK_COPY.body}</Text>
          {SUPPORT_CONTACTS_ZA.map((c) => (
            <Button
              key={c.phone}
              label={`Call ${c.name}`}
              variant="secondary"
              icon="phone"
              onPress={() => Linking.openURL(`tel:${c.phone}`)}
              accessibilityHint={c.detail}
            />
          ))}
          <Text variant="small">{CARE_CHECK_COPY.emergency}</Text>
          <Button label={`Call emergency services (${EMERGENCY_ZA.phone})`} variant="danger" icon="alert-circle" onPress={() => Linking.openURL(`tel:${EMERGENCY_ZA.phone}`)} />
        </Surface>
      )}

      {/* Help lines above are for everyone; the encouragement below is Premium. */}
      {!unlocked && (
        <PremiumLock compact title="Encouragement for hard days" body="“Hey, it’s okay”: gentle words, Scripture for how you feel and a Sabbath moment to rest." />
      )}
      {unlocked && e.affirmations.length > 0 && (
        <Surface tone="blush" size="lg">
          {e.affirmations.map((a) => (
            <Text key={a} variant="bodyMedium">{a}</Text>
          ))}
        </Surface>
      )}
      {unlocked && e.identityVerse && <VerseCard passageId={e.identityVerse} title="Who you are" />}
      {unlocked && e.painVerse && <VerseCard passageId={e.painVerse} title="A verse for the pain" tone="sage" />}

      {unlocked && e.showSabbath && (
        <>
          <SectionTitle>A Sabbath moment</SectionTitle>
          <Text variant="small" color="textMuted">Your body is a temple of the Holy Spirit. Caring for it is worship, not indulgence.</Text>
          {SABBATH_CHECKLIST.map((item) => (
            <Checkbox
              key={item.id}
              label={item.label}
              checked={done.includes(item.id)}
              onChange={(on) => setDone((d) => (on ? [...d, item.id] : d.filter((x) => x !== item.id)))}
            />
          ))}
          <Button label="Remind me in two hours" variant="secondary" icon="bell" onPress={remind} />
          <VerseCard passageId={SABBATH_VERSE} />
        </>
      )}

      {unlocked && <Button
        label="Calm worship songs"
        icon="music"
        variant="secondary"
        onPress={() => router.push({ pathname: '/songs', params: { mood: e.songMood } })}
      />}
    </View>
  );
}

const styles = StyleSheet.create({ root: { gap: space.md } });
