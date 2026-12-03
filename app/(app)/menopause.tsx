import { router } from 'expo-router';
import { PremiumLock } from '@/components/PremiumLock';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, Row, RowGroup, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import {
  HORMONE_SHIFT, MENOPAUSE_SEASON, MENOPAUSE_SEE_DOCTOR, MENOPAUSE_URGENT, menopauseOutlook,
} from '@/domain/menopause';
import { GUIDANCE_DISCLAIMER, SYMPTOM_GUIDES } from '@/domain/symptomGuide';
import { useCycle } from '@/hooks/useCycle';
import { space } from '@/theme/tokens';

export default function MenopauseGuide() {
  const cycle = useCycle();
  const { premium } = useSubscription();
  const unlocked = hasAccess('life_stages', premium);
  if (cycle.isLoading) return <Loading />;
  const p = cycle.profile;
  const outlook = p?.birthYear ? menopauseOutlook(p.birthYear, cycle.today, p.motherMenopauseAge) : null;

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Your season" title="Menopause" />
      {!unlocked && (
        <PremiumLock
          title="Understand menopause"
          body="When to expect it for you, the hormonal shift explained, signs from your own logs, and encouragement for this season of life."
        />
      )}
      {unlocked && (
      <>
      <Surface size="lg">
        <Text variant="small" color="textMuted">When to expect it</Text>
        <Text variant="heading">{outlook?.headline ?? 'Usually between 45 and 55'}</Text>
        <Text>{outlook?.body ?? 'Most women reach menopause between 45 and 55, on average at 51. Perimenopause often begins in the 40s. Add the year you were born for a personal estimate.'}</Text>
        {!outlook && <Button label="Add my details" variant="secondary" onPress={() => router.push('/settings/life-stage')} />}
        <Text variant="caption" color="textMuted">An estimate based on typical ages, not a prediction. Every woman is different.</Text>
      </Surface>

      <SectionTitle>{HORMONE_SHIFT.title}</SectionTitle>
      {HORMONE_SHIFT.points.map((t) => (
        <View key={t} style={styles.row}>
          <Icon name="circle" size={10} color="sageInk" />
          <Text style={styles.flex}>{t}</Text>
        </View>
      ))}

      <SectionTitle>Caring for your heart</SectionTitle>
      <Text>Fluctuating hormones can make anxiety, sadness or irritability rise quickly. That isn’t a lack of faith. “Steady my heart” walks you through naming the feeling, breathing a prayer, hearing God’s word and taking one small step.</Text>
      <Button label="Steady my heart" icon="wind" onPress={() => router.push('/steady')} />
      {MENOPAUSE_SEASON.map((s) => (
        <Surface key={s.title} tone="lavender">
          <Text variant="bodyMedium">{s.title}</Text>
          <Text>{s.body}</Text>
        </Surface>
      ))}
      <VerseCard passageId="isa_46_4" tone="sage" />
      </>
      )}

      <SectionTitle>Common symptoms</SectionTitle>
      <RowGroup>{SYMPTOM_GUIDES.filter((g) => g.stage === 'menopause').map((g) => (
        <Row key={g.id} label={g.label} onPress={() => router.push({ pathname: '/symptoms/[id]', params: { id: g.id } })} />
      ))}</RowGroup>

      <SectionTitle>See your doctor if</SectionTitle>
      {MENOPAUSE_SEE_DOCTOR.map((s) => (
        <View key={s} style={styles.row}>
          <Icon name="user-check" size={16} color="text" />
          <Text style={styles.flex}>{s}</Text>
        </View>
      ))}
      <Surface tone="blush">
        <Text variant="bodyMedium" color="danger">Get help promptly if you have</Text>
        {MENOPAUSE_URGENT.map((s) => (
          <View key={s} style={styles.row}>
            <Icon name="alert-triangle" size={16} color="danger" />
            <Text style={styles.flex}>{s}</Text>
          </View>
        ))}
      </Surface>
      <Note>{GUIDANCE_DISCLAIMER}</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
