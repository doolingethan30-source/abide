import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ISODate } from '@/domain/dates';
import type { LifeStage } from '@/domain/lifeStage';
import type { SharedView } from '@/domain/partnerAdvice';
import { requireUserId, supabase } from '@/lib/supabase';
import { parseSharedTheme, SharedTheme } from '@/theme/sharedTheme';

export interface PartnerLink {
  role: 'owner' | 'partner';
  otherName: string | null;
  linkedAt: string;
  ownerMarried: boolean;
  /** her Premium is active (sharing pauses if it lapses) */
  ownerPremium: boolean;
}

export const partnerKeys = {
  link: ['partner', 'link'] as const,
  shares: ['partner', 'shares'] as const,
  view: ['partner', 'view'] as const,
  prayers: ['partner', 'prayers'] as const,
};

export function usePartnerLink(enabled = true) {
  return useQuery({
    queryKey: partnerKeys.link,
    enabled,
    queryFn: async (): Promise<PartnerLink | null> => {
      const { data, error } = await supabase().rpc('my_partner_link');
      if (error) throw error;
      const row = (data as { role: string; other_name: string | null; linked_at: string; owner_married: boolean; owner_premium: boolean }[] | null)?.[0];
      return row ? { role: row.role as PartnerLink['role'], otherName: row.other_name, linkedAt: row.linked_at, ownerMarried: row.owner_married, ownerPremium: row.owner_premium !== false } : null;
    },
  });
}

export async function createPartnerInvite(): Promise<string> {
  const { data, error } = await supabase().rpc('create_partner_invite');
  if (error) throw error;
  return data as string;
}

/** Returns true when linked, false when the code was wrong or expired. */
export async function redeemPartnerInvite(code: string): Promise<boolean> {
  const { data, error } = await supabase().rpc('redeem_partner_invite', { invite_code: code });
  if (error) throw error;
  return !!data;
}

export function useUnlinkPartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase().rpc('unlink_partner');
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['partner'] }),
  });
}

/* ------------------------------ her sharing choices ------------------------------ */

export interface Shares {
  phase: boolean;
  fertile: boolean;
  mood: boolean;
  symptoms: boolean;
  lifeStage: boolean;
  prayers: boolean;
  /** her calendar: period days, predictions and the days she logged (needs phase) */
  calendar: boolean;
  /** today's page of the cycle guide (needs phase) */
  today: boolean;
  /** Abide on his phone follows her theme */
  theme: boolean;
  /** pokes, hugs and compliments, both ways */
  nudges: boolean;
  /** a gentle push to him when she logs (never the details) */
  notifyPartner: boolean;
}

export const NO_SHARES: Shares = {
  phase: false, fertile: false, mood: false, symptoms: false, lifeStage: false, prayers: false,
  calendar: false, today: false, theme: true, nudges: true, notifyPartner: true,
};

/** Everything at once, for "Share everything". */
export const ALL_SHARES: Shares = {
  phase: true, fertile: true, mood: true, symptoms: true, lifeStage: true, prayers: true,
  calendar: true, today: true, theme: true, nudges: true, notifyPartner: true,
};

/** Some items depend on the cycle being shared. */
export function normaliseShares(s: Shares): Shares {
  return s.phase ? s : { ...s, fertile: false, calendar: false, today: false };
}

export function useShares(enabled = true) {
  return useQuery({
    queryKey: partnerKeys.shares,
    enabled,
    queryFn: async (): Promise<Shares> => {
      const userId = await requireUserId();
      const { data, error } = await supabase().from('partner_shares').select('*').eq('owner_id', userId).maybeSingle();
      if (error) throw error;
      if (!data) return NO_SHARES;
      return {
        phase: data.share_phase,
        fertile: data.share_fertile,
        mood: data.share_mood,
        symptoms: data.share_symptoms,
        lifeStage: data.share_life_stage,
        prayers: data.share_prayers,
        calendar: data.share_calendar === true,
        today: data.share_today === true,
        theme: data.share_theme !== false,
        nudges: data.share_nudges !== false,
        notifyPartner: data.notify_partner !== false,
      };
    },
  });
}

export function useUpdateShares() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Shares) => {
      const s = normaliseShares(input);
      const userId = await requireUserId();
      const { error } = await supabase().from('partner_shares').upsert({
        owner_id: userId,
        share_phase: s.phase,
        share_fertile: s.phase && s.fertile,
        share_mood: s.mood,
        share_symptoms: s.symptoms,
        share_life_stage: s.lifeStage,
        share_prayers: s.prayers,
        share_calendar: s.calendar,
        share_today: s.today,
        share_theme: s.theme,
        share_nudges: s.nudges,
        notify_partner: s.notifyPartner,
      });
      if (error) throw error;
    },
    onMutate: async (s) => {
      await qc.cancelQueries({ queryKey: partnerKeys.shares });
      const prev = qc.getQueryData<Shares>(partnerKeys.shares);
      qc.setQueryData(partnerKeys.shares, normaliseShares(s));
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(partnerKeys.shares, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: partnerKeys.shares }),
  });
}

/* ------------------------------ her snapshot (written by her app) ------------------------------ */

export interface SnapshotInput {
  displayName: string | null;
  cycleStart: ISODate | null;
  cycleLength: number | null;
  periodLength: number | null;
  loggedOn: ISODate | null;
  moods: string[] | null;
  symptoms: string[] | null;
  lifeStage: LifeStage;
  dueDate: ISODate | null;
  babyBirthDate: ISODate | null;
  /** days with period flow, for his calendar (last ~13 months) */
  periodDays: ISODate[];
  /** days she logged anything, for the calendar dots */
  loggedDays: ISODate[];
  /** her current theme and glass look */
  theme: SharedTheme | null;
}

/** The server blanks anything she hasn't chosen to share. */
export async function writeSnapshot(s: SnapshotInput): Promise<void> {
  const userId = await requireUserId();
  const { error } = await supabase().from('partner_snapshots').upsert({
    owner_id: userId,
    display_name: s.displayName,
    cycle_start: s.cycleStart,
    cycle_length: s.cycleLength,
    period_length: s.periodLength,
    logged_on: s.loggedOn,
    moods: s.moods,
    symptoms: s.symptoms,
    life_stage: s.lifeStage,
    due_date: s.dueDate,
    baby_birth_date: s.babyBirthDate,
    period_days: s.periodDays,
    logged_days: s.loggedDays,
    theme: s.theme,
  });
  if (error) throw error;
}

/* ------------------------------ his view ------------------------------ */

export function useSharedView(enabled = true) {
  return useQuery({
    queryKey: partnerKeys.view,
    enabled,
    // Fresh every 30 seconds while open, so her theme and today's changes show quickly.
    refetchInterval: enabled ? 30_000 : false,
    queryFn: async (): Promise<SharedView | null> => {
      const { data, error } = await supabase().from('partner_snapshots').select('*').limit(1).maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        name: data.display_name,
        cycleStart: data.cycle_start,
        cycleLength: data.cycle_length,
        periodLength: data.period_length,
        fertileShared: data.fertile_shared,
        loggedOn: data.logged_on,
        moods: data.moods,
        symptoms: data.symptoms,
        lifeStage: data.life_stage,
        dueDate: data.due_date,
        babyBirthDate: data.baby_birth_date,
        updatedAt: data.updated_at,
        periodDays: Array.isArray(data.period_days) ? data.period_days : null,
        loggedDays: Array.isArray(data.logged_days) ? data.logged_days : null,
        todayShared: data.today_shared === true,
        theme: parseSharedTheme(data.theme),
      };
    },
  });
}

export function useSharedPrayers(enabled = true) {
  return useQuery({
    queryKey: partnerKeys.prayers,
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase()
        .from('prayer_requests')
        .select('id, title, details, prayed_on, answered_on, answer_note')
        .eq('visibility', 'partner')
        .order('prayed_on', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

/** On his phone: whether she has pokes and compliments switched on. */
export function useHerNudgesOn(enabled = true) {
  return useQuery({
    queryKey: ['partner', 'herNudges'],
    enabled,
    queryFn: async (): Promise<boolean> => {
      const { data, error } = await supabase().from('partner_shares').select('share_nudges').limit(1).maybeSingle();
      if (error) throw error;
      return data?.share_nudges !== false;
    },
  });
}
