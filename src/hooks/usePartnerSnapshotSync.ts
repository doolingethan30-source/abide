import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { PERIOD_FLOWS } from '@/domain/cycle';
import { diffDays, localISODate } from '@/domain/dates';
import { useTheme } from '@/theme/ThemeProvider';
import { toSharedTheme } from '@/theme/sharedTheme';
import { usePartnerLink, useShares, writeSnapshot, SnapshotInput } from '@/data/partner';
import { useCycle } from './useCycle';

/**
 * While she is linked to her partner, keep her partner snapshot current.
 * Her app sends what it knows; the server keeps only what she has chosen to
 * share (see enforce_partner_shares in the migrations).
 */
export function usePartnerSnapshotSync() {
  const cycle = useCycle();
  const link = usePartnerLink(cycle.profile?.appRole !== 'partner');
  const active = link.data?.role === 'owner';
  // Re-send when her sharing choices change: switching a share back on needs fresh data.
  const shares = useShares(active);

  const theme = useTheme();
  // His calendar shows her period days and logged days from roughly the last year.
  const recent = cycle.logs.filter((l) => diffDays(l.date, cycle.today) <= 400);
  const periodDays = recent.filter((l) => l.flow && PERIOD_FLOWS.includes(l.flow)).map((l) => l.date).slice(-400);
  const loggedDays = recent.filter((l) => diffDays(l.date, cycle.today) <= 120).map((l) => l.date).slice(-400);
  const latestLog = [...cycle.logs].reverse().find((l) => diffDays(l.date, cycle.today) <= 1 && (l.moods.length || l.symptoms.length));
  const input: SnapshotInput = {
    displayName: cycle.profile?.displayName ?? null,
    cycleStart: cycle.summary.current?.start ?? null,
    cycleLength: cycle.summary.current ? cycle.summary.typicalCycleLength : null,
    periodLength: cycle.summary.current ? cycle.summary.typicalPeriodLength : null,
    loggedOn: latestLog?.date ?? null,
    moods: latestLog ? latestLog.moods : null,
    symptoms: latestLog ? latestLog.symptoms : null,
    lifeStage: cycle.life.stage,
    dueDate: cycle.life.dueDate,
    babyBirthDate: cycle.life.birthDate,
    periodDays,
    loggedDays,
    theme: toSharedTheme(theme.active, theme.glass ? theme.prefs.glass : null, theme.prefs.mode),
  };
  const signature = JSON.stringify(input);
  const key = `${signature}|${JSON.stringify(shares.data ?? null)}`;
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (!active || cycle.isLoading || sent.current === key) return;
    sent.current = key;
    const snapshot = JSON.parse(signature) as SnapshotInput;
    writeSnapshot(snapshot)
      .then(() => (shares.data?.notifyPartner && (shares.data?.mood || shares.data?.symptoms) ? notifyIfNewLog(snapshot) : undefined))
      .catch((e) => {
        sent.current = null;
        console.warn('Could not update partner view', e?.message);
      });
  }, [active, cycle.isLoading, signature, key, shares.data?.notifyPartner, shares.data?.mood, shares.data?.symptoms]);
}

const LAST_NOTIFIED = 'abide.partner.lastNotifiedLog';

/**
 * Ask the server to let her partner know, only when she has logged something new
 * (not every time the app opens). The server decides whether to send: her
 * consent, his quiet hours and a gentle limit.
 */
async function notifyIfNewLog(s: SnapshotInput) {
  if (!s.loggedOn) return;
  const logKey = JSON.stringify([s.loggedOn, s.moods, s.symptoms]);
  const last = await AsyncStorage.getItem(LAST_NOTIFIED).catch(() => null);
  if (last === logKey) return;
  await AsyncStorage.setItem(LAST_NOTIFIED, logKey).catch(() => undefined);
  // First time on this phone: only nudge for something logged today.
  if (last === null && s.loggedOn !== localISODate()) return;
  // Only the kinds she logged (never what); the server sends only for kinds she shares.
  const logged = [...(s.moods?.length ? ['mood'] : []), ...(s.symptoms?.length ? ['symptoms'] : [])];
  await supabase().functions.invoke('notify-partner', { body: { logged } }).catch(() => undefined);
}
