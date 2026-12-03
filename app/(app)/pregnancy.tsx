import { router } from 'expo-router';
import { PremiumLock } from '@/components/PremiumLock';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import {
  PREGNANCY_CARE_CHECKLIST, PREGNANCY_DISCLAIMER, PREGNANCY_EMERGENCY, PREGNANCY_WARNING_SIGNS, pregnancyProgress,
  TRIMESTER_HEART, weekGuide, weeklyPrayer, weeklyVerse,
} from '@/domain/pregnancy';
import { useCycle } from '@/hooks/useCycle';
import { HIT, radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';

export default function PregnancyGuide() {
  const styles = useThemed(makeStyles);
  const cycle = useCycle();
  const due = cycle.life.dueDate;
  const current = due ? Math.min(42, Math.max(4, pregnancyProgress(due, cycle.today).week)) : 4;
  const [week, setWeek] = useState<number | null>(null);
  const { premium } = useSubscription();
  const unlocked = hasAccess('life_stages', premium);
  if (cycle.isLoading) return <Loading />;
  const w = week ?? current;
  const g = weekGuide(w);
  const trimester = w < 14 ? 1 : w < 28 ? 2 : 3;
  const heart = TRIMESTER_HEART[trimester];

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Your season" title={unlocked ? `Week ${w}` : 'Your pregnancy'} />
      {!unlocked && (
        <PremiumLock
          title="Week-by-week pregnancy guidance"
          body="See your baby’s growth, the changes in your body, the feelings each trimester can bring, and a verse and prayer for every week."
        />
      )}
      {unlocked && (
      <>
      <View style={styles.weekNav}>
        <PressableScale disabled={w <= 4} onPress={() => setWeek(w - 1)} accessibilityRole="button" accessibilityLabel="Previous week" style={styles.navBtn}>
          <Icon name="chevron-left" color={w <= 4 ? 'textFaint' : 'text'} />
        </PressableScale>
        <Text variant="smallMedium" color="textMuted" style={styles.flex} center>
          {w === current ? 'This week' : w < current ? 'Looking back' : 'Looking ahead'}
        </Text>
        <PressableScale disabled={w >= 42} onPress={() => setWeek(w + 1)} accessibilityRole="button" accessibilityLabel="Next week" style={styles.navBtn}>
          <Icon name="chevron-right" color={w >= 42 ? 'textFaint' : 'text'} />
        </PressableScale>
      </View>

      <Surface size="lg">
        <Text variant="small" color="textMuted">About the size of</Text>
        <Text variant="title">{g.size}</Text>
        <Text variant="smallMedium" color="sageInk">Baby</Text>
        <Text>{g.baby}</Text>
        <Text variant="smallMedium" color="sageInk">Your body</Text>
        <Text>{g.body}</Text>
        <Text variant="smallMedium" color="lavenderInk">Your heart</Text>
        <Text>{g.heart}</Text>
      </Surface>

      <VerseCard passageId={weeklyVerse(w)} tone="sage" />
      <Surface>
        <Text variant="smallMedium" color="textMuted">Pray</Text>
        <Text variant="verse">{weeklyPrayer(w)}</Text>
      </Surface>

      <SectionTitle>{heart.title}</SectionTitle>
      <Text>{heart.body}</Text>
      {heart.tips.map((t) => (
        <View key={t} style={styles.tip}>
          <Icon name="check" size={16} color="sageInk" />
          <Text style={styles.flex}>{t}</Text>
        </View>
      ))}
      </>
      )}
      <Button label="Steady my heart" icon="wind" variant="secondary" onPress={() => router.push('/steady')} />

      <SectionTitle>Looking after you both</SectionTitle>
      {PREGNANCY_CARE_CHECKLIST.map((t) => (
        <View key={t} style={styles.tip}>
          <Icon name="clipboard" size={16} color="text" />
          <Text style={styles.flex}>{t}</Text>
        </View>
      ))}

      <Surface tone="blush" size="lg">
        <Text variant="heading" color="danger">Call your clinic or maternity unit straight away if you have</Text>
        {PREGNANCY_WARNING_SIGNS.map((s) => (
          <View key={s} style={styles.tip}>
            <Icon name="alert-triangle" size={16} color="danger" />
            <Text style={styles.flex}>{s}</Text>
          </View>
        ))}
        <Text variant="bodyMedium">{PREGNANCY_EMERGENCY}</Text>
      </Surface>

      <Button label="If I’ve had a loss" variant="quiet" onPress={() => router.push('/loss')} />
      <Note>{PREGNANCY_DISCLAIMER}</Note>
    </Screen>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  weekNav: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.pill },
  navBtn: { width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
  tip: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
