/**
 * Age rules. Abide is for people aged 16 and older. Anyone under 18 needs a
 * parent or guardian's permission (POPIA treats under-18s as children), and
 * partner sharing is for adults only. The database enforces the same rules
 * (supabase/migrations/20261109000001_age_and_guardian_consent.sql).
 */
import type { ISODate } from './dates';

export const MIN_AGE = 16;
export const ADULT_AGE = 18;

export type AgeGroup = 'under16' | 'teen' | 'adult';

/** Whole years between a birth date and a day (birthdays count from the day itself). */
export function ageOn(birth: ISODate, day: ISODate): number {
  const [by, bm, bd] = birth.split('-').map(Number);
  const [y, m, d] = day.split('-').map(Number);
  let age = y - by;
  if (m < bm || (m === bm && d < bd)) age -= 1;
  return age;
}

export function ageGroup(birth: ISODate, today: ISODate): AgeGroup {
  const age = ageOn(birth, today);
  if (age < MIN_AGE) return 'under16';
  if (age < ADULT_AGE) return 'teen';
  return 'adult';
}

/** Adults only; an unknown age counts as not yet confirmed. */
export function isAdult(birth: ISODate | null | undefined, today: ISODate): boolean {
  return !!birth && ageOn(birth, today) >= ADULT_AGE;
}

/** A sensible birth date range for the date picker. */
export function birthDateLimits(today: ISODate): { minimum: ISODate; maximum: ISODate } {
  const y = Number(today.slice(0, 4));
  return { minimum: `${y - 110}-01-01`, maximum: today };
}

export type GuardianRelationship = 'parent' | 'guardian';

export interface GuardianConsent {
  name: string;
  email: string;
  relationship: GuardianRelationship;
  agreed: boolean;
}

/** What's wrong with the guardian's details, in words a teen and parent can act on. */
export function guardianProblem(g: GuardianConsent): string | null {
  if (g.name.trim().length < 2) return 'Please enter your parent or guardian’s full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email.trim())) return 'Please enter your parent or guardian’s email address.';
  if (!g.agreed) return 'Your parent or guardian needs to tick the box to give permission.';
  return null;
}

export const UNDER_16_MESSAGE = 'Abide is for people aged 16 and older. We hope to see you when you’re 16.';
export const PARTNER_ADULTS_ONLY = 'Sharing with a partner is for people aged 18 and older.';

/** Stages open to under-18s: marriage and intimacy guidance is written for adults. */
export const TEEN_STAGES = ['single', 'dating'] as const;

/** Her relationship stage as Abide uses it: under-18s never get the engaged or married guidance. */
export function stageForAge<T extends string>(stage: T | null, birth: ISODate | null | undefined, today: ISODate): T | 'dating' | null {
  if (!stage || !birth || isAdult(birth, today)) return stage;
  return stage === 'engaged' || stage === 'married' ? 'dating' : stage;
}
