import { router } from 'expo-router';
import { PremiumLock } from '@/components/PremiumLock';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { Linking, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import {
  POSTNATAL_SUPPORT, POSTPARTUM_DISCLAIMER, POSTPARTUM_SEE_DOCTOR, POSTPARTUM_URGENT_SIGNS, postpartumDay, postpartumGuide,
} from '@/domain/postpartum';
import { useCycle } from '@/hooks/useCycle';
import { space } from '@/theme/tokens';

export default function PostpartumGuide() {
  const cycle = useCycle();
  const { premium } = useSubscription();
  const unlocked = hasAccess('life_stages', premium);
  if (cycle.isLoading) return <Loading />;
  const birth = cycle.life.birthDate;
  const g = postpartumGuide(birth ? postpartumDay(birth, cycle.today) : 1);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Your season" title={unlocked ? g.title : 'After birth'} />
      {!unlocked && (
        <PremiumLock
          title="Your recovery guide for the first year"
          body="What’s happening in your body and heart week by week after birth, practical tips, and Scripture for each season with your baby."
        />
      )}
      {unlocked && (
      <>
      <Surface size="lg">
        <Text variant="smallMedium" color="sageInk">Your body</Text>
        <Text>{g.body}</Text>
        <Text variant="smallMedium" color="lavenderInk">Your heart</Text>
        <Text>{g.heart}</Text>
        <Text variant="smallMedium" color="textMuted">Try this</Text>
        <Text>{g.tip}</Text>
      </Surface>
      <VerseCard passageId={g.passageId} tone="sage" />
      </>
      )}

      <SectionTitle>Baby blues or something more?</SectionTitle>
      <Text>
        Many new mums feel weepy, anxious or overwhelmed in the first days after birth. These “baby blues” usually pass within about two weeks. If low mood, anxiety or numbness lasts longer, or feels very heavy at any point in the first year, it may be postnatal depression or anxiety. They’re common, they’re not your fault, and they can be treated.
      </Text>
      <Button label="Steady my heart" icon="wind" variant="secondary" onPress={() => router.push('/steady')} />

      <SectionTitle>See your clinic or doctor if</SectionTitle>
      {POSTPARTUM_SEE_DOCTOR.map((s) => (
        <View key={s} style={styles.row}>
          <Icon name="user-check" size={16} color="text" />
          <Text style={styles.flex}>{s}</Text>
        </View>
      ))}

      <Surface tone="blush" size="lg">
        <Text variant="heading" color="danger">Get help straight away if you have</Text>
        {POSTPARTUM_URGENT_SIGNS.map((s) => (
          <View key={s} style={styles.row}>
            <Icon name="alert-triangle" size={16} color="danger" />
            <Text style={styles.flex}>{s}</Text>
          </View>
        ))}
        <Text variant="bodyMedium">Call 112 from a mobile or go to your nearest emergency unit.</Text>
      </Surface>

      <SectionTitle>Support</SectionTitle>
      {POSTNATAL_SUPPORT.map((c) =>
        c.phone ? (
          <Button key={c.name} label={`Call ${c.name}`} icon="phone" variant="secondary" onPress={() => Linking.openURL(`tel:${c.phone}`)} />
        ) : (
          <Surface key={c.name}>
            <Text variant="bodyMedium">{c.name}</Text>
            <Text variant="small" color="textMuted">{c.detail}</Text>
          </Surface>
        ),
      )}
      <Note>{POSTPARTUM_DISCLAIMER}</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
