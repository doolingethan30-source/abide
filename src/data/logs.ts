import type { ImportedDay, ImportSource } from '@/domain/importers';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addDays, ISODate, localISODate } from '@/domain/dates';
import type { Flow } from '@/domain/cycle';
import { DayLog, isEmptyLog } from '@/domain/logOptions';
import { keys } from '@/lib/queryClient';
import { requireUserId, supabase } from '@/lib/supabase';

export interface StoredLog extends DayLog {
  prayerJournal: string | null;
}

interface Row {
  log_date: string;
  flow: Flow | null;
  symptoms: string[];
  moods: string[];
  soul_closeness: number | null;
  soul_peace: number | null;
  soul_prayer: number | null;
  soul_hunger: number | null;
  soul_chips: string[];
  prayer_journal: string | null;
  notes: string | null;
  extras: Record<string, unknown> | null;
}

const COLUMNS =
  'log_date, flow, symptoms, moods, soul_closeness, soul_peace, soul_prayer, soul_hunger, soul_chips, prayer_journal, notes, extras';

export function fromRow(r: Row): StoredLog {
  const soul: DayLog['soul'] = {};
  if (r.soul_closeness != null) soul.closeness = r.soul_closeness;
  if (r.soul_peace != null) soul.peace = r.soul_peace;
  if (r.soul_prayer != null) soul.prayer = r.soul_prayer;
  if (r.soul_hunger != null) soul.hunger = r.soul_hunger;
  return {
    date: r.log_date,
    flow: r.flow,
    symptoms: r.symptoms ?? [],
    moods: r.moods ?? [],
    soul,
    soulChips: r.soul_chips ?? [],
    notes: r.notes,
    extras: r.extras ?? {},
    prayerJournal: r.prayer_journal,
  };
}

/** How far back the app loads for predictions and insights. */
export const HISTORY_DAYS = 400;

async function fetchLogs(): Promise<StoredLog[]> {
  const userId = await requireUserId();
  const since = addDays(localISODate(), -HISTORY_DAYS);
  const { data, error } = await supabase()
    .from('daily_logs')
    .select(COLUMNS)
    .eq('user_id', userId)
    .gte('log_date', since)
    .order('log_date', { ascending: true });
  if (error) throw error;
  return (data as Row[]).map(fromRow);
}

export function useLogs() {
  return useQuery({ queryKey: keys.logs, queryFn: fetchLogs });
}

export function useLogFor(date: ISODate) {
  const logs = useLogs();
  return { ...logs, data: logs.data?.find((l) => l.date === date) ?? null };
}

export function useSaveLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (log: StoredLog) => {
      const userId = await requireUserId();
      if (isEmptyLog(log) && !log.prayerJournal?.trim()) {
        const { error } = await supabase().from('daily_logs').delete().eq('user_id', userId).eq('log_date', log.date);
        if (error) throw error;
        return null;
      }
      const { error } = await supabase()
        .from('daily_logs')
        .upsert(
          {
            user_id: userId,
            log_date: log.date,
            flow: log.flow,
            symptoms: log.symptoms,
            moods: log.moods,
            soul_closeness: log.soul.closeness ?? null,
            soul_peace: log.soul.peace ?? null,
            soul_prayer: log.soul.prayer ?? null,
            soul_hunger: log.soul.hunger ?? null,
            soul_chips: log.soulChips,
            prayer_journal: log.prayerJournal?.trim() || null,
            notes: log.notes?.trim() || null,
            extras: log.extras ?? {},
          },
          { onConflict: 'user_id,log_date' },
        );
      if (error) throw error;
      return log;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.logs }),
  });
}

/** Add imported days in batches. Days she already logged are never overwritten. */
export async function saveImportedDays(days: ImportedDay[], source: ImportSource): Promise<number> {
  const userId = await requireUserId();
  let saved = 0;
  for (let i = 0; i < days.length; i += 300) {
    const rows = days.slice(i, i + 300).map((d) => ({
      user_id: userId,
      log_date: d.date,
      flow: d.flow,
      symptoms: d.symptoms.slice(0, 40),
      moods: d.moods.slice(0, 30),
      notes: d.notes,
      extras: { imported: source },
    }));
    const { error } = await supabase().from('daily_logs').upsert(rows, { onConflict: 'user_id,log_date', ignoreDuplicates: true });
    if (error) throw error;
    saved += rows.length;
  }
  return saved;
}
