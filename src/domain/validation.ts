export function emailProblem(email: string): string | null {
  return /^\S+@\S+\.\S+$/.test(email.trim()) ? null : 'Enter a valid email address.';
}

/** Mirrors the Supabase password policy in supabase/config.toml. */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return 'Use at least 10 characters.';
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return 'Include upper and lower case letters and a number.';
  return null;
}

/**
 * Abide is for people aged 16 and older; under 18s join with a parent or
 * guardian's permission (POPIA treats them as children). See domain/age.ts.
 */
export { MIN_AGE as MINIMUM_AGE } from './age';
