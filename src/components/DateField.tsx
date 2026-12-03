import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { formatLong, ISODate, localISODate } from '@/domain/dates';
import { HIT, radius, space } from '@/theme/tokens';
import { Icon } from './Icon';
import { Text } from './Text';
import { useColors, useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from './PressableScale';

interface Props {
  label: string;
  value: ISODate | null;
  onChange: (value: ISODate) => void;
  minimum?: ISODate;
  maximum?: ISODate;
  /** where the picker starts when nothing is chosen yet */
  initial?: ISODate;
  /** wheels instead of a calendar on iPhone (easier for dates of birth) */
  spinner?: boolean;
}

function toDate(iso: ISODate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

/** A labelled date button that opens the phone's own date picker. */
export function DateField({ label, value, onChange, minimum, maximum, initial, spinner }: Props) {
  const colors = useColors();
  const { scheme } = useTheme();
  const styles = useThemed(makeStyles);
  const [open, setOpen] = useState(false);
  const handle = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'set' && date) onChange(localISODate(date));
  };
  return (
    <View style={styles.root}>
      <Text variant="smallMedium" color="textMuted">{label}</Text>
      <PressableScale
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatLong(value) : 'not set'}`}
        accessibilityHint="Opens a date picker"
        style={styles.button}
      >
        <Text style={styles.flex} color={value ? 'text' : 'textFaint'}>{value ? formatLong(value) : 'Choose a date'}</Text>
        <Icon name="calendar" color="textMuted" />
      </PressableScale>
      {open && (
        <DateTimePicker
          value={toDate(value ?? initial ?? maximum ?? localISODate())}
          mode="date"
          display={Platform.OS === 'ios' ? (spinner ? 'spinner' : 'inline') : spinner ? 'spinner' : 'default'}
          minimumDate={minimum ? toDate(minimum) : undefined}
          maximumDate={maximum ? toDate(maximum) : undefined}
          onChange={handle}
          accentColor={colors.sageInk}
          themeVariant={scheme}
        />
      )}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 6 },
  button: {
    minHeight: HIT + 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: space.sm,
  },
  flex: { flex: 1 },
});
