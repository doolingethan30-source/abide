import { StyleSheet, View } from 'react-native';
import { useProfile } from '@/data/profile';
import { isAdult, TEEN_STAGES } from '@/domain/age';
import { localISODate } from '@/domain/dates';
import { STAGE_OPTIONS, RelationshipStage } from '@/domain/relationship';
import { HIT, radius, space } from '@/theme/tokens';
import { Icon } from './Icon';
import { Text } from './Text';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from './PressableScale';

/** Choose a relationship stage, or "Prefer not to say" (null). */
export function StagePicker({ value, onChange }: { value: RelationshipStage | null; onChange: (v: RelationshipStage | null) => void }) {
  const styles = useThemed(makeStyles);
  const profile = useProfile();
  // Under-18s choose from single or dating: marriage guidance is written for adults.
  const adult = !profile.data?.birthDate || isAdult(profile.data.birthDate, localISODate());
  const options: { id: RelationshipStage | null; label: string; detail: string }[] = [
    ...STAGE_OPTIONS.filter((o) => adult || (TEEN_STAGES as readonly string[]).includes(o.id)),
    { id: null, label: 'Prefer not to say', detail: 'You’ll see general guidance' },
  ];
  return (
    <View style={styles.list} accessibilityRole="radiogroup" accessibilityLabel="Relationship stage">
      {options.map((o) => {
        const on = value === o.id;
        return (
          <PressableScale
            key={o.label}
            onPress={() => onChange(o.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${o.label}. ${o.detail}`}
            style={[styles.option, on && styles.on]}
          >
            <View style={styles.flex}>
              <Text variant="bodyMedium">{o.label}</Text>
              <Text variant="small" color="textMuted">{o.detail}</Text>
            </View>
            <Icon name={on ? 'check-circle' : 'circle'} color={on ? 'sageInk' : 'textFaint'} />
          </PressableScale>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  list: { gap: space.xs },
  option: {
    minHeight: HIT + 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
  },
  on: { backgroundColor: colors.sage, borderColor: colors.sageDeep },
  flex: { flex: 1 },
});
