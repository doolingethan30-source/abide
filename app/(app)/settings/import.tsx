import { useQueryClient } from '@tanstack/react-query';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { DateField } from '@/components/DateField';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { saveImportedDays } from '@/data/logs';
import { addDays, formatLong, ISODate, localISODate } from '@/domain/dates';
import { ImportResult, manualPeriods, parseImport, planImport } from '@/domain/importers';
import { useCycle } from '@/hooks/useCycle';
import { keys } from '@/lib/queryClient';
import { HIT, radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';

const MAX_BYTES = 30 * 1024 * 1024;

export default function ImportHistory() {
  const styles = useThemed(makeStyles);
  const cycle = useCycle();
  const qc = useQueryClient();
  const today = localISODate();
  const [result, setResult] = useState<ImportResult | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [manual, setManual] = useState<{ start: ISODate | null; days: number }[]>([{ start: null, days: cycle.summary.typicalPeriodLength || 5 }]);

  const existing = new Set(cycle.logs.map((l) => l.date));

  const chooseFile = async () => {
    try {
      const pick = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', 'application/octet-stream', '*/*'], copyToCacheDirectory: true });
      if (pick.canceled || !pick.assets?.[0]) return;
      const file = pick.assets[0];
      if (/\.zip$/i.test(file.name)) {
        Alert.alert('Please unzip it first', 'Open the .zip file with its password (on a computer is easiest), then choose the measurements.json file inside.');
        return;
      }
      if (file.size && file.size > MAX_BYTES) {
        Alert.alert('That file is too large', 'Choose the measurements.json file from your Clue download, or the data file from Flo.');
        return;
      }
      setReading(true);
      const text = await FileSystem.readAsStringAsync(file.uri);
      const r = parseImport(text, today);
      setResult(r);
      if (!r.days.length) {
        Alert.alert('Nothing found', 'Abide couldn’t find any periods or symptoms in that file. Check that it’s the Clue measurements.json or the file Flo sent you, or add your past periods by hand below.');
      }
    } catch (e) {
      Alert.alert('Couldn’t read that file', friendlyError(e));
    } finally {
      setReading(false);
    }
  };

  const save = async (r: ImportResult) => {
    const { add, skipped } = planImport(r, existing);
    if (!add.length) {
      Alert.alert('Nothing new to add', 'You’ve already logged every one of these days in Abide.');
      return;
    }
    setSaving(true);
    try {
      const n = await saveImportedDays(add, r.source ?? 'manual');
      await qc.invalidateQueries({ queryKey: keys.logs });
      setResult(null);
      setManual([{ start: null, days: cycle.summary.typicalPeriodLength || 5 }]);
      Alert.alert(
        'History added',
        `${n} day${n === 1 ? '' : 's'} added.${skipped ? ` ${skipped} day${skipped === 1 ? '' : 's'} you’d already logged ${skipped === 1 ? 'was' : 'were'} left as they are.` : ''} Your predictions have been updated.`,
      );
    } catch (e) {
      Alert.alert('Not saved', friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  const manualEntries = manual.filter((m): m is { start: ISODate; days: number } => !!m.start);
  const manualResult = manualEntries.length ? manualPeriods(manualEntries, today) : null;
  const setRow = (i: number, patch: Partial<{ start: ISODate | null; days: number }>) =>
    setManual((rows) => rows.map((r, n) => (n === i ? { ...r, ...patch } : r)));

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Bring your history" />
      <Text color="textMuted">Moving from another app? Bring your past periods and symptoms so Abide’s predictions start off accurate. Nothing you’ve already logged in Abide is changed.</Text>

      <SectionTitle>From Clue</SectionTitle>
      <Steps
        items={[
          'In Clue, open More → Settings → Download my data. Clue shows a password, so copy it, and emails you a download link.',
          'Download the .zip file and open it with the password. A computer is easiest.',
          'Inside, find measurements.json and save it to your phone, for example by emailing it to yourself or using Google Drive or iCloud Drive.',
          'Tap “Choose file” below and select measurements.json.',
        ]}
      />

      <SectionTitle>From Flo</SectionTitle>
      <Steps
        items={[
          'In Flo, open the menu → Help → Contact us, and ask for a copy of your data.',
          'Flo’s team will send you a data file. Save it to your phone.',
          'Tap “Choose file” below and select it. If Abide can’t find your periods in it, add them by hand below.',
        ]}
      />

      <Button label="Choose file" icon="upload" onPress={chooseFile} loading={reading} />

      {result && result.days.length > 0 && (
        <ImportPreview result={result} existing={existing} saving={saving} onSave={() => save(result)} onCancel={() => setResult(null)} />
      )}

      <SectionTitle>Or add past periods by hand</SectionTitle>
      <Text color="textMuted">Add the first day of each period you remember, and roughly how many days it lasted. Two or three is enough to start.</Text>
      {manual.map((m, i) => (
        <Surface key={i}>
          <DateField label={`Period ${i + 1} started`} value={m.start} onChange={(d) => setRow(i, { start: d })} minimum={addDays(today, -730)} maximum={today} />
          <View style={styles.daysRow}>
            <Text style={styles.flex}>Lasted about {m.days} day{m.days === 1 ? '' : 's'}</Text>
            <Stepper label="Fewer days" icon="minus" disabled={m.days <= 1} onPress={() => setRow(i, { days: m.days - 1 })} />
            <Stepper label="More days" icon="plus" disabled={m.days >= 10} onPress={() => setRow(i, { days: m.days + 1 })} />
          </View>
        </Surface>
      ))}
      {manual.length < 12 && (
        <Button label="Add another period" icon="plus" variant="quiet" onPress={() => setManual((rows) => [...rows, { start: null, days: rows[rows.length - 1]?.days ?? 5 }])} />
      )}
      <Button
        label={manualEntries.length ? `Save ${manualEntries.length} past period${manualEntries.length === 1 ? '' : 's'}` : 'Save past periods'}
        variant="secondary"
        disabled={!manualResult}
        loading={saving && !result}
        onPress={() => manualResult && save(manualResult)}
      />

      <Note icon="lock">Only periods, symptoms, moods and notes are brought in. Abide never imports sex, contraception or medication entries.</Note>
    </Screen>
  );
}

function Steps({ items }: { items: string[] }) {
  const styles = useThemed(makeStyles);
  return (
    <View style={styles.steps}>
      {items.map((t, i) => (
        <View key={t} style={styles.step}>
          <Text variant="smallMedium" color="sageInk" style={styles.num}>{i + 1}</Text>
          <Text style={styles.flex}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

function Stepper({ label, icon, onPress, disabled }: { label: string; icon: 'plus' | 'minus'; onPress: () => void; disabled?: boolean }) {
  const styles = useThemed(makeStyles);
  return (
    <PressableScale onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} style={[styles.stepper, disabled && styles.dim]}>
      <Icon name={icon} size={18} color="text" />
    </PressableScale>
  );
}

function ImportPreview({ result, existing, saving, onSave, onCancel }: {
  result: ImportResult; existing: ReadonlySet<string>; saving: boolean; onSave: () => void; onCancel: () => void;
}) {
  const { add, skipped } = planImport(result, existing);
  const from = result.source === 'clue' ? 'Clue' : result.source === 'flo' ? 'Flo' : 'your file';
  return (
    <Surface tone="sage" size="lg">
      <Text variant="heading">Found in {from}</Text>
      <Text>
        {result.periods} period{result.periods === 1 ? '' : 's'} and {result.days.length} logged day{result.days.length === 1 ? '' : 's'}
        {result.from && result.to ? `, from ${formatLong(result.from)} to ${formatLong(result.to)}` : ''}.
      </Text>
      {skipped > 0 && <Text color="textMuted">{skipped} of these days are already in Abide and will be left as they are.</Text>}
      <Button label={`Add ${add.length} day${add.length === 1 ? '' : 's'}`} onPress={onSave} loading={saving} disabled={!add.length} />
      <Button label="Cancel" variant="quiet" onPress={onCancel} />
    </Surface>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  steps: { gap: space.xs },
  step: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  num: { width: 18 },
  flex: { flex: 1 },
  daysRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.xs },
  stepper: { width: HIT, height: HIT, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line },
  dim: { opacity: 0.4 },
});
