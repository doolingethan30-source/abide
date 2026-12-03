import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ISODate } from '@/domain/dates';
import { keys } from '@/lib/queryClient';
import { requireUserId, supabase } from '@/lib/supabase';

export interface Prayer {
  id: string;
  title: string;
  details: string | null;
  createdOn: ISODate;
  answeredOn: ISODate | null;
  answerNote: string | null;
  /** visible to her linked husband (when she shares prayers) */
  shared: boolean;
}

const COLUMNS = 'id, title, details, prayed_on, answered_on, answer_note, visibility';

function fromRow(r: { id: string; title: string; details: string | null; prayed_on: string; answered_on: string | null; answer_note: string | null; visibility: string }): Prayer {
  return { id: r.id, title: r.title, details: r.details, createdOn: r.prayed_on, answeredOn: r.answered_on, answerNote: r.answer_note, shared: r.visibility === 'partner' };
}

export function usePrayers() {
  return useQuery({
    queryKey: keys.prayers,
    queryFn: async () => {
      const userId = await requireUserId();
      const { data, error } = await supabase()
        .from('prayer_requests')
        .select(COLUMNS)
        .eq('user_id', userId)
        .order('prayed_on', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data.map(fromRow);
    },
  });
}

export function useSavePrayer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: { id?: string; title: string; details?: string | null; createdOn: ISODate; shared?: boolean }) => {
      const userId = await requireUserId();
      const row = { user_id: userId, title: p.title.trim(), details: p.details?.trim() || null, prayed_on: p.createdOn, visibility: p.shared ? 'partner' : 'private' };
      const query = p.id
        ? supabase().from('prayer_requests').update(row).eq('id', p.id).eq('user_id', userId)
        : supabase().from('prayer_requests').insert(row);
      const { error } = await query;
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.prayers }),
  });
}

export function useMarkAnswered() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: { id: string; answeredOn: ISODate | null; answerNote: string | null }) => {
      const userId = await requireUserId();
      const { error } = await supabase()
        .from('prayer_requests')
        .update({ answered_on: p.answeredOn, answer_note: p.answeredOn ? p.answerNote?.trim() || null : null })
        .eq('id', p.id)
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.prayers }),
  });
}

export function useDeletePrayer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const userId = await requireUserId();
      const { error } = await supabase().from('prayer_requests').delete().eq('id', id).eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.prayers }),
  });
}
