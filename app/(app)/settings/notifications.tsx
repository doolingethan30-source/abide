import { router } from 'expo-router';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle, ToggleRow } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { formatShort } from '@/domain/dates';
import {
  buildSchedule, CATEGORY_INFO, formatTime, FREE_CATEGORIES, NotificationCategory, NotificationSettings,
} from '@/domain/notifications';
import { usePersonal } from '@/hooks/usePersonal';
import {
  ensurePermission, loadDailyHistory, loadReminderSettings, markAsked, saveReminderSettings, sendTestReminder, syncReminders,
} from '@/lib/reminders';
import { HIT, radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';

const DAYS = [
  { id: '1', label: 'Mon' }, { id: '2', label: 'Tue' }, { id: '3', label: 'Wed' }, { id: '4', label: 'Thu' },
  { id: '5', label: 'Fri' }, { id: '6', label: 'Sat' }, { id: '0', label: 'Sun' },
];
const EVERY = [0, 1, 2, 3, 4, 5, 6];
const FREQUENCY = [
  { id: 'daily', label: 'Every day', days: EVERY },
  { id: 'weekdays', label: 'Weekdays', days: [1, 2, 3, 4, 5] },
  { id: 'three', label: '3 times a week', days: [1, 3, 5] },
  { id: 'weekly', label: 'Once a week', days: [0] },
];
const sameDays = (a: number[], b: number[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
const PRESETS = [
  { label: 'Morning', hour: 7, minute: 30 },
  { label: 'Lunchtime', hour: 12, minute: 30 },
  { label: 'Evening', hour: 19, minute: 30 },
  { label: 'Bedtime', hour: 21, minute: 30 },
];

export default function NotificationSettingsScreen() {
  const settingsQuery = useQuery({ queryKey: ['reminderSettings'], queryFn: () => loadReminderSettings(), staleTime: Infinity });
  if (!settingsQuery.data) return <Loading />;
  return <Form initial={settingsQuery.data} />;
}

function Form({ initial }: { initial: NotificationSettings }) {
  const styles = useThemed(makeStyles);
  const qc = useQueryClient();
  const { cycle, seed } = usePersonal();
  const history = useQuery({ queryKey: ['dailyHistory'], queryFn: loadDailyHistory });
  const personal = { seed, name: cycle.profile?.displayName ?? null };
  const { premium } = useSubscription();
  const [s, setS] = useState(initial);
  const [saving, setSaving] = useState(false);

  const apply = async (next: NotificationSettings) => {
    setS(next);
    setSaving(true);
    try {
      await saveReminderSettings(next);
      qc.setQueryData(['reminderSettings'], next);
      await syncReminders(cycle.summary, next, cycle.life, false, premium, { personal });
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async (on: boolean) => {
    await markAsked();
    if (on && !(await ensurePermission())) {
      Alert.alert('Notifications are turned off for Abide', 'You can allow them in your phone’s settings.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open settings', onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    await apply({ ...s, enabled: on });
  };

  const toggleTips = async (on: boolean) => {
    if (on && !(await ensurePermission())) {
      Alert.alert('Notifications are turned off for Abide', 'You can allow them in your phone’s settings.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open settings', onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    await apply({ ...s, premiumTips: on });
  };

  const setTime = (hour: number, minute: number) => apply({ ...s, hour: (hour + 24) % 24, minute: (minute + 60) % 60 });
  const now = new Date();
  const preview = buildSchedule({ ...s, enabled: true }, cycle.summary, cycle.today, now.getHours() * 60 + now.getMinutes(), 14, cycle.life, premium, { ...personal, history: history.data ?? {} }).slice(0, 3);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Notifications" />
      <Text color="textMuted">Short, kind notes from Abide: an encouraging word or a smile, plus a few helpful nudges like a check-in, a workout or a quiet moment to pray. At most one a day. You choose when.</Text>
      <ToggleRow label="Send me reminders" value={s.enabled} onChange={toggleEnabled} />
      {!premium && (
        <ToggleRow
          label="Try Abide Premium"
          detail="Twice a month (the 1st and 15th), a short note about what Premium offers. Never while you subscribe."
          value={s.premiumTips}
          onChange={toggleTips}
        />
      )}

      {premium && (
        <ToggleRow
          label="Subscription and price updates"
          detail="Two days before your free trial ends or your plan renews, exactly what you’ll be charged."
          value={s.billingNotices !== false}
          onChange={(v) => apply({ ...s, billingNotices: v })}
        />
      )}
      {s.enabled && (
        <>
          <SectionTitle>What time?</SectionTitle>
          <View style={styles.timeRow}>
            <Stepper label="hour" value={s.hour} onChange={(h) => setTime(h, s.minute)} />
            <Text variant="display">:</Text>
            <Stepper label="minute" value={s.minute} step={5} onChange={(m) => setTime(s.hour, m)} />
          </View>
          <Chips
            label="Quick times"
            multiple={false}
            options={PRESETS.map((p) => ({ id: `${p.hour}:${p.minute}`, label: `${p.label} ${formatTime(p.hour, p.minute)}` }))}
            selected={[`${s.hour}:${s.minute}`]}
            onChange={(sel) => {
              const p = PRESETS.find((x) => `${x.hour}:${x.minute}` === sel[0]);
              if (p) setTime(p.hour, p.minute);
            }}
          />

          <SectionTitle>How often?</SectionTitle>
          <Chips
            label="How often"
            multiple={false}
            options={FREQUENCY}
            selected={FREQUENCY.filter((f) => sameDays(f.days, s.days)).map((f) => f.id)}
            onChange={(sel) => {
              const f = FREQUENCY.find((x) => x.id === sel[0]);
              if (f) apply({ ...s, days: f.days });
            }}
          />
          <Text variant="small" color="textMuted">Or choose your own days:</Text>
          <Chips
            label="Days of the week"
            options={DAYS}
            selected={s.days.map(String)}
            onChange={(sel) => apply({ ...s, days: sel.map(Number) })}
          />
          {s.days.length === 0 && <Text variant="small" color="danger">Choose at least one day, or turn reminders off.</Text>}

          <SectionTitle>What kind?</SectionTitle>
          {(Object.keys(CATEGORY_INFO) as NotificationCategory[]).map((c) => {
            const locked = !premium && !FREE_CATEGORIES.includes(c);
            return (
              <ToggleRow
                key={c}
                label={CATEGORY_INFO[c].label}
                detail={locked ? `${CATEGORY_INFO[c].detail} Available on Premium.` : CATEGORY_INFO[c].detail}
                value={!locked && s.categories[c]}
                disabled={locked}
                onChange={(v) => apply({ ...s, categories: { ...s.categories, [c]: v } })}
              />
            );
          })}
          {!premium && <Button label="See Premium" variant="quiet" onPress={() => router.push('/subscription/paywall')} />}

          <ToggleRow
            label="Helpful nudges"
            detail="A few days a week, a nudge that opens something useful: a Monday check-in, a workout or food ideas, prayer or a quick quiz, and your week wrapped on Sunday. Still one notification a day at most."
            value={s.nudges !== false}
            onChange={(v) => apply({ ...s, nudges: v })}
          />
          <ToggleRow
            label="Jokes and smiles"
            detail="About four in ten of the daily messages are light and playful. Turn off for only encouragement and Scripture."
            value={s.playful !== false}
            onChange={(v) => apply({ ...s, playful: v })}
          />

          <SectionTitle>Privacy</SectionTitle>
          <ToggleRow
            label="Discreet on my lock screen"
            detail="Reminders never mention your period, cycle or anything private. Recommended if others see your phone."
            value={s.discreet}
            onChange={(v) => apply({ ...s, discreet: v })}
          />

          {preview.length > 0 && (
            <>
              <SectionTitle>Coming up</SectionTitle>
              {preview.map((p) => (
                <Surface key={p.id} tone="surfaceRaised">
                  <Text variant="caption" color="textMuted">{formatShort(p.date)} · {formatTime(p.hour, p.minute)}</Text>
                  <Text variant="bodyMedium">{p.title}</Text>
                  <Text variant="small" color="textMuted">{p.body}</Text>
                </Surface>
              ))}
            </>
          )}

          <Button label="Send me a test" variant="secondary" icon="bell" onPress={() => sendTestReminder()} loading={saving} />
          <Note>Reminders are set on this phone only, at the time you choose, so they never arrive in the night. If you use Abide on another device, choose your times there too. Updates to your partner are set in Me → Share with your partner, and respect their quiet hours.</Note>
        </>
      )}
    </Screen>
  );
}

function Stepper({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  const styles = useThemed(makeStyles);
  return (
    <View
      style={styles.stepper}
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: String(value).padStart(2, '0') }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange(value + (e.nativeEvent.actionName === 'increment' ? step : -step))}
    >
      <PressableScale onPress={() => onChange(value + step)} hitSlop={8} style={styles.stepBtn} accessibilityElementsHidden importantForAccessibility="no">
        <Icon name="chevron-up" />
      </PressableScale>
      <Text variant="display">{String(value).padStart(2, '0')}</Text>
      <PressableScale onPress={() => onChange(value - step)} hitSlop={8} style={styles.stepBtn} accessibilityElementsHidden importantForAccessibility="no">
        <Icon name="chevron-down" />
      </PressableScale>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md },
  stepper: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: space.md },
  stepBtn: { width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
});
