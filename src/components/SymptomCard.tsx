import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Phase } from '@/domain/cycle';
import { phaseExplanation, SymptomGuide } from '@/domain/symptomGuide';
import { dailyEncouragement } from '@/domain/dailyEncouragement';
import type { ISODate } from '@/domain/dates';
import type { SlotPick } from '@/domain/cycleDayContent';
import { symptomContext } from '@/domain/symptomTiming';
import { space } from '@/theme/tokens';
import { Icon } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';
import { PressableScale } from './PressableScale';

/** Compact guidance shown after logging: encouragement, why now, two tips. */
export function SymptomCard({ guide, phase, concerns, date, seed = 0, pick }: { guide: SymptomGuide; phase: Phase | null; concerns: string[]; date: ISODate; seed?: number; pick?: SlotPick | null }) {
  const [open, setOpen] = useState(false);
  // A different acknowledgement and tip each day, so it never feels stale.
  const today = dailyEncouragement({ symptoms: [guide.id], moods: [] }, date, seed);
  // Where she is in her cycle today, and whether this is typical now (it may not be the cycle at all).
  const ctx = pick ? symptomContext(guide.id, guide.label, pick, guide.otherCauses) : null;
  return (
    <Surface tone={guide.kind === 'body' ? 'blush' : 'lavender'} size="lg">
      <PressableScale
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${guide.label}. ${open ? 'Hide' : 'Show'} why and what may help`}
        style={styles.head}
      >
        <Text variant="heading" style={styles.flex}>{guide.label}</Text>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} color="textMuted" />
      </PressableScale>
      <Text>{today.acknowledgement ?? guide.encouragement}</Text>
      {concerns.map((c) => (
        <View key={c} style={styles.row}>
          <Icon name="alert-circle" size={16} color="danger" />
          <Text variant="small" style={styles.flex}>{c}</Text>
        </View>
      ))}
      {open && (
        <View style={styles.body}>
          {ctx ? (
            <>
              <Text variant="smallMedium" color="textMuted">{ctx.where} · {ctx.fitLabel}</Text>
              <Text>{ctx.text}</Text>
              {ctx.fit !== 'unusual' && <Text variant="small" color="textMuted">{ctx.hormones}</Text>}
            </>
          ) : (
            <>
              <Text variant="smallMedium" color="textMuted">Why it may happen{phase ? ' now' : ''}</Text>
              <Text>{phaseExplanation(guide, phase)}</Text>
            </>
          )}
          <Text variant="smallMedium" color="textMuted">What may help</Text>
          {[today.tip, ...guide.selfCare.filter((t) => t !== today.tip)].slice(0, 2).map((tip) => (
            <View key={tip} style={styles.row}>
              <Icon name="check" size={16} color="sageInk" />
              <Text variant="small" style={styles.flex}>{tip}</Text>
            </View>
          ))}
          {guide.seeDoctor[0] && (
            <View style={styles.row}>
              <Icon name="alert-circle" size={16} color="danger" />
              <Text variant="small" style={styles.flex}>See a doctor if {guide.seeDoctor[0].charAt(0).toLowerCase()}{guide.seeDoctor[0].slice(1)}</Text>
            </View>
          )}
          <PressableScale
            onPress={() => router.push({ pathname: '/symptoms/[id]', params: { id: guide.id } })}
            accessibilityRole="link"
            style={styles.row}
          >
            <Text variant="smallMedium" color="sageInk">Read more, including when to see a doctor</Text>
            <Icon name="arrow-right" size={16} color="sageInk" />
          </PressableScale>
        </View>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  body: { gap: space.xs, marginTop: space.xs },
  row: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
