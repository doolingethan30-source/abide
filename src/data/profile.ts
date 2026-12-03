import { stageForAge } from '@/domain/age';
import { localISODate } from '@/domain/dates';
import { ConditionId, isConditionId } from '@/domain/conditions';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LifeStage } from '@/domain/lifeStage';
import type { RelationshipStage } from '@/domain/relationship';
import { keys } from '@/lib/queryClient';
import { requireUserId, supabase } from '@/lib/supabase';

export type Translation = 'BSB' | 'WEB' | 'ASV' | 'BBE' | 'NIV' | 'NLT' | 'ESV' | 'MSG' | 'TPT';

export interface Profile {
  id: string;
  displayName: string | null;
  defaultCycleLength: number;
  defaultPeriodLength: number;
  lastPeriodStartHint: string | null;
  translation: Translation;
  relationshipStatus: RelationshipStage | null;
  trackingMode: string;
  appRole: 'tracker' | 'partner';
  dueDate: string | null;
  babyBirthDate: string | null;
  birthYear: number | null;
  /** her date of birth (YYYY-MM-DD); set once at sign-up */
  birthDate: string | null;
  motherMenopauseAge: number | null;
  conditions: ConditionId[];
  onboardedAt: string | null;
}

async function fetchProfile(): Promise<Profile> {
  const userId = await requireUserId();
  const { data, error } = await supabase()
    .from('profiles')
    .select('id, display_name, default_cycle_length, default_period_length, last_period_start_hint, translation, relationship_status, tracking_mode, app_role, due_date, baby_birth_date, birth_year, mother_menopause_age, conditions, onboarded_at, birth_date')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return {
    id: data.id,
    displayName: data.display_name,
    defaultCycleLength: data.default_cycle_length,
    defaultPeriodLength: data.default_period_length,
    lastPeriodStartHint: data.last_period_start_hint,
    translation: data.translation,
    // Under-18s never get the engaged or married guidance.
    relationshipStatus: stageForAge(data.relationship_status, data.birth_date, localISODate()) as RelationshipStage | null,
    trackingMode: data.tracking_mode,
    appRole: data.app_role,
    dueDate: data.due_date,
    babyBirthDate: data.baby_birth_date,
    birthYear: data.birth_year,
    birthDate: data.birth_date ?? null,
    motherMenopauseAge: data.mother_menopause_age,
    conditions: ((data.conditions ?? []) as unknown[]).filter(isConditionId),
    onboardedAt: data.onboarded_at,
  };
}

export function useProfile(enabled = true) {
  return useQuery({ queryKey: keys.profile, queryFn: fetchProfile, enabled });
}

export interface ProfilePatch {
  displayName?: string | null;
  defaultCycleLength?: number;
  defaultPeriodLength?: number;
  lastPeriodStartHint?: string | null;
  translation?: Translation;
  /** null = prefer not to say */
  relationshipStatus?: RelationshipStage | null;
  lifeStage?: LifeStage;
  appRole?: 'tracker' | 'partner';
  dueDate?: string | null;
  babyBirthDate?: string | null;
  birthYear?: number | null;
  motherMenopauseAge?: number | null;
  conditions?: ConditionId[];
  onboarded?: boolean;
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: ProfilePatch) => {
      const userId = await requireUserId();
      const row: Record<string, unknown> = {};
      if (patch.displayName !== undefined) row.display_name = patch.displayName?.trim() || null;
      if (patch.defaultCycleLength !== undefined) row.default_cycle_length = patch.defaultCycleLength;
      if (patch.defaultPeriodLength !== undefined) row.default_period_length = patch.defaultPeriodLength;
      if (patch.lastPeriodStartHint !== undefined) row.last_period_start_hint = patch.lastPeriodStartHint;
      if (patch.translation !== undefined) row.translation = patch.translation;
      if (patch.relationshipStatus !== undefined) row.relationship_status = patch.relationshipStatus;
      if (patch.lifeStage !== undefined) row.tracking_mode = patch.lifeStage;
      if (patch.appRole !== undefined) row.app_role = patch.appRole;
      if (patch.dueDate !== undefined) row.due_date = patch.dueDate;
      if (patch.babyBirthDate !== undefined) row.baby_birth_date = patch.babyBirthDate;
      if (patch.birthYear !== undefined) row.birth_year = patch.birthYear;
      if (patch.motherMenopauseAge !== undefined) row.mother_menopause_age = patch.motherMenopauseAge;
      if (patch.conditions !== undefined) row.conditions = patch.conditions;
      if (patch.onboarded) row.onboarded_at = new Date().toISOString();
      const { error } = await supabase().from('profiles').update(row).eq('id', userId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.profile }),
  });
}
