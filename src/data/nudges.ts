import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Nudge, NudgeKind } from '@/domain/nudges';
import { requireUserId, supabase } from '@/lib/supabase';

const KEY = ['partner', 'nudges'] as const;

/** Recent pokes and compliments, both ways. Checks every 30 seconds while open. */
export function useNudges(enabled = true) {
  return useQuery({
    queryKey: KEY,
    enabled,
    refetchInterval: enabled ? 30_000 : false,
    queryFn: async (): Promise<Nudge[]> => {
      const me = await requireUserId();
      const { data, error } = await supabase()
        .from('partner_nudges')
        .select('id, from_id, kind, message, created_at, seen_at')
        .order('created_at', { ascending: false })
        .limit(30);
      if (error) throw error;
      return (data ?? []).map((r: { id: number; from_id: string; kind: NudgeKind; message: string | null; created_at: string; seen_at: string | null }) => ({
        id: r.id,
        fromMe: r.from_id === me,
        kind: r.kind,
        message: r.message,
        createdAt: r.created_at,
        seen: r.from_id === me || !!r.seen_at,
      }));
    },
  });
}

export function useSendNudge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ kind, message }: { kind: NudgeKind; message?: string | null }) => {
      const { data, error } = await supabase().rpc('send_partner_nudge', { nudge_kind: kind, nudge_message: message ?? null });
      if (error) throw error;
      // The push is a bonus: if it can't go (quiet hours, notifications off), it still shows in Abide.
      const push = await supabase()
        .functions.invoke('notify-partner', { body: { nudge: data } })
        .then((r: { data: { sent?: boolean; reason?: string } | null; error: unknown }) => (r.error ? { sent: false, reason: 'function unavailable' } : { sent: r.data?.sent === true, reason: r.data?.reason ?? null }))
        .catch(() => ({ sent: false, reason: 'function unavailable' }));
      return { id: data as number, push };
    },
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export async function markNudgesSeen() {
  const { error } = await supabase().rpc('mark_partner_nudges_seen');
  if (error) throw error;
}
