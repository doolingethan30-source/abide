/**
 * Feedback and reviews. She writes in Abide; her own mail app sends it to us,
 * so nothing goes through a server and she sees exactly what's sent. Health
 * details are never added automatically.
 */

export type FeedbackKind = 'review' | 'problem' | 'idea';

export const FEEDBACK_KINDS: { id: FeedbackKind; label: string; subject: string; prompt: string; placeholder: string }[] = [
  {
    id: 'review',
    label: 'Leave a review',
    subject: 'Abide review',
    prompt: 'What do you think of Abide?',
    placeholder: 'What you love, what could be better…',
  },
  {
    id: 'problem',
    label: 'Something’s not working',
    subject: 'Abide problem report',
    prompt: 'What went wrong?',
    placeholder: 'What you were doing, what you expected, and what happened instead…',
  },
  {
    id: 'idea',
    label: 'An idea',
    subject: 'Abide idea',
    prompt: 'What would you like Abide to do?',
    placeholder: 'Tell us your idea…',
  },
];

export const MAX_MESSAGE = 4000;

export interface FeedbackInput {
  kind: FeedbackKind;
  /** 1–5, or null when she didn't choose */
  rating: number | null;
  message: string;
  /** app version, phone model and system, only when she allows it */
  details: { appVersion: string; build: string; system: string; device: string } | null;
}

export function kindOf(id: FeedbackKind) {
  return FEEDBACK_KINDS.find((k) => k.id === id) ?? FEEDBACK_KINDS[0];
}

/** What's missing before it can be sent, in words she can act on. */
export function feedbackProblem(f: FeedbackInput): string | null {
  const text = f.message.trim();
  if (f.kind === 'review' && !f.rating && text.length === 0) return 'Choose a star rating or write a few words.';
  if (f.kind !== 'review' && text.length < 5) return f.kind === 'problem' ? 'Please tell us a little about what went wrong.' : 'Please tell us a little about your idea.';
  if (text.length > MAX_MESSAGE) return `Please keep it under ${MAX_MESSAGE} characters.`;
  return null;
}

export function stars(rating: number): string {
  const r = Math.max(0, Math.min(5, Math.round(rating)));
  return `${'★'.repeat(r)}${'☆'.repeat(5 - r)} (${r} out of 5)`;
}

/** The email, exactly as it will appear in her mail app. */
export function feedbackEmail(f: FeedbackInput): { subject: string; body: string } {
  const k = kindOf(f.kind);
  const lines: string[] = [];
  if (f.rating) lines.push(`Rating: ${stars(f.rating)}`, '');
  lines.push(f.message.trim() || '(No message)');
  if (f.details) {
    lines.push(
      '',
      '—',
      `Abide ${f.details.appVersion} (${f.details.build})`,
      `${f.details.device}, ${f.details.system}`,
    );
  }
  const subject = f.rating && f.kind === 'review' ? `${k.subject} (${f.rating}/5)` : k.subject;
  return { subject, body: lines.join('\n') };
}

export function mailtoUrl(to: string, f: FeedbackInput): string {
  const { subject, body } = feedbackEmail(f);
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
