/** Saving her date of birth (and a parent or guardian's permission if she's under 18). */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { GuardianConsent } from '@/domain/age';
import { LEGAL_UPDATED } from '@/content/legal';
import { supabase } from '@/lib/supabase';

/** Sign-up details the server checks before the account is created. */
export function signUpAgeData(birthDate: string, guardian: GuardianConsent | null) {
  return {
    birth_date: birthDate,
    policy_version: LEGAL_UPDATED,
    ...(guardian
      ? {
          guardian_name: guardian.name.trim(),
          guardian_email: guardian.email.trim(),
          guardian_relationship: guardian.relationship,
          guardian_consent: guardian.agreed,
        }
      : {}),
  };
}

/** For accounts made before Abide asked: answer once. */
export function useSetBirthDate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ birthDate, guardian }: { birthDate: string; guardian: GuardianConsent | null }) => {
      const { error } = await supabase().rpc('set_my_birth_date', {
        birth: birthDate,
        guardian_name: guardian?.name.trim() ?? null,
        guardian_email: guardian?.email.trim() ?? null,
        guardian_relationship: guardian?.relationship ?? null,
        guardian_consent: guardian?.agreed ?? false,
        policy_version: LEGAL_UPDATED,
      });
      if (error) throw error;
    },
    onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: ['profile'] }), qc.invalidateQueries({ queryKey: ['partner'] })]),
  });
}
