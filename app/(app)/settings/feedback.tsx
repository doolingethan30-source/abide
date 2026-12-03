import * as Application from 'expo-application';
import { useState } from 'react';
import { Alert, Linking, Platform, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Glyph } from '@/components/Glyph';
import { Icon } from '@/components/Icon';
import { Field, Note, ScreenHeader, ToggleRow } from '@/components/Misc';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { contactEmail } from '@/content/company';
import { FEEDBACK_KINDS, FeedbackInput, FeedbackKind, feedbackProblem, kindOf, mailtoUrl, MAX_MESSAGE } from '@/domain/feedback';
import { env } from '@/lib/env';
import { space } from '@/theme/tokens';

function phoneDetails(): NonNullable<FeedbackInput['details']> {
  const ios = Platform.OS === 'ios';
  return {
    appVersion: Application.nativeApplicationVersion ?? '1.0.0',
    build: Application.nativeBuildVersion ?? '1',
    system: `${ios ? 'iOS' : Platform.OS === 'android' ? 'Android' : Platform.OS} ${Platform.Version}`,
    device: ios ? ((Platform as { isPad?: boolean }).isPad ? 'iPad' : 'iPhone') : Platform.OS === 'android' ? 'Android phone' : 'Web',
  };
}

/**
 * Reviews, problem reports and ideas. Her own mail app opens with everything
 * filled in, addressed to us; she checks it and taps Send.
 */
export default function Feedback() {
  const to = contactEmail(env.supportEmail);
  const [kind, setKind] = useState<FeedbackKind>('review');
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [includeDetails, setIncludeDetails] = useState(true);
  const [problem, setProblem] = useState<string | null>(null);
  const k = kindOf(kind);

  const input = (): FeedbackInput => ({ kind, rating: kind === 'review' ? rating : null, message, details: includeDetails ? phoneDetails() : null });

  const send = async () => {
    const f = input();
    const p = feedbackProblem(f);
    setProblem(p);
    if (p) return;
    const url = mailtoUrl(to, f);
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('No mail app found', `Please email your message to ${to} from any email app.`);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Feedback and reviews" />
      <Text>We read every message. Tell us what you love, what isn’t working, or what you’d like Abide to do next.</Text>

      <Chips
        label="What would you like to send?"
        options={FEEDBACK_KINDS.map(({ id, label }) => ({ id, label }))}
        selected={[kind]}
        multiple={false}
        onChange={(s) => {
          if (s[0]) setKind(s[0] as FeedbackKind);
          setProblem(null);
        }}
      />

      {kind === 'review' && (
        <Surface tone="surfaceRaised">
          <Text variant="bodyMedium">How would you rate Abide?</Text>
          <View style={styles.stars} accessibilityRole="radiogroup" accessibilityLabel="Star rating">
            {[1, 2, 3, 4, 5].map((n) => {
              const on = (rating ?? 0) >= n;
              return (
                <PressableScale
                  key={n}
                  scaleTo={0.9}
                  haptic="select"
                  hitSlop={6}
                  onPress={() => setRating(rating === n ? null : n)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: rating === n }}
                  accessibilityLabel={`${n} star${n === 1 ? '' : 's'}`}
                  style={styles.star}
                >
                  {on ? <Glyph name="star-filled" size={32} color="blushDeep" /> : <Icon name="star" size={30} color="textFaint" />}
                </PressableScale>
              );
            })}
          </View>
        </Surface>
      )}

      <Field
        label={k.prompt}
        value={message}
        onChangeText={(t) => setMessage(t.slice(0, MAX_MESSAGE))}
        placeholder={k.placeholder}
        multiline
        textAlignVertical="top"
        maxLength={MAX_MESSAGE}
      />

      <ToggleRow
        label="Include app and phone details"
        detail="The Abide version and your phone’s system version. It helps us fix problems faster. Nothing you’ve logged is included."
        value={includeDetails}
        onChange={setIncludeDetails}
      />

      <Note icon="lock">Please don’t include health details you’d rather keep private. Your message goes from your own email address, and we only use it to reply and improve Abide.</Note>

      {!!problem && <Text variant="small" color="danger" accessibilityLiveRegion="polite">{problem}</Text>}
      <Button label="Send by email" icon="mail" onPress={send} />
      <View style={styles.after}>
        <Icon name="info" size={16} color="textMuted" />
        <Text variant="caption" color="textMuted" style={styles.flex}>Your mail app opens with your message ready to {to}. Just check it and tap Send.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stars: { flexDirection: 'row', gap: space.xs, marginTop: space.xs },
  star: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  after: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start' },
});
