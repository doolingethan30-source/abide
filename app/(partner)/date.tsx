import { StyleSheet, View } from 'react-native';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { PHASE_LABEL } from '@/domain/cycleCopy';
import { dateIdeas, daySeed } from '@/domain/partnerHome';
import { usePartnerHome } from '@/hooks/usePartnerHome';
import { useColors } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

/** Plan a date: three ideas for today, chosen for where she is in her cycle. */
export default function PlanADate() {
  const c = useColors();
  const { current, her, today } = usePartnerHome();
  const ideas = dateIdeas(current?.phase ?? null, daySeed(today), 3);
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader
        eyebrow={current ? `Day ${current.cycleDay} · ${PHASE_LABEL[current.phase]}` : 'Plan a date'}
        title="Plan a date"
        subtitle={`Three ideas for today, chosen for how ${her} may be feeling. New ones tomorrow.`}
      />
      {ideas.map((idea, i) => (
        <Surface key={idea} size="lg">
          <View style={styles.row}>
            <Text variant="title" style={{ color: c.primary }}>{String(i + 1).padStart(2, '0')}</Text>
            <Text variant="bodyMedium" style={styles.flex}>{idea}</Text>
          </View>
        </Surface>
      ))}
      <Note>Simple is perfect. What matters is time together without phones. Ask her what she’d enjoy most.</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1 },
});
