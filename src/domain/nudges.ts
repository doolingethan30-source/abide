/**
 * Pokes, hugs, prayers and compliments between partners, like the old
 * Facebook poke: small, warm and quick. Nothing here mentions her cycle.
 */
import type { GlyphName } from '@/components/Glyph';

export type NudgeKind = 'poke' | 'hug' | 'compliment' | 'prayer';

export interface Nudge {
  id: number;
  fromMe: boolean;
  kind: NudgeKind;
  message: string | null;
  createdAt: string;
  seen: boolean;
}

export const NUDGE_KINDS: { kind: NudgeKind; label: string; glyph: GlyphName; tone: 'sage' | 'blush' | 'lavender'; sent: string }[] = [
  { kind: 'poke', label: 'Poke', glyph: 'poke', tone: 'sage', sent: 'Poke sent' },
  { kind: 'hug', label: 'Hug', glyph: 'hug', tone: 'blush', sent: 'Hug sent' },
  { kind: 'prayer', label: 'Praying', glyph: 'pray', tone: 'lavender', sent: 'They’ll know you’re praying' },
  { kind: 'compliment', label: 'Compliment', glyph: 'sparkle', tone: 'blush', sent: 'Compliment sent' },
];

export const COMPLIMENT_MAX = 140;

/** Ready-made compliments; she or he can also write their own. */
export const COMPLIMENTS = [
  'You are beautiful, inside and out.',
  'I’m so proud of you.',
  'Thinking of you right now.',
  'You make me smile.',
  'Thank you for everything you do.',
  'God gave me a gift in you.',
  'You’re my favourite person.',
  'You’re stronger than you know.',
  'I love the way you love people.',
  'Can’t wait to see you.',
];

export function nudgeKind(kind: NudgeKind) {
  return NUDGE_KINDS.find((k) => k.kind === kind) ?? NUDGE_KINDS[3];
}

/** "Daniel poked you", "You sent a hug" … */
/** Their first name, or "your partner" when Abide doesn't know it yet. */
export function firstNameOf(otherName: string | null | undefined): string | null {
  const n = (otherName ?? '').trim();
  if (!n || /^your partner$/i.test(n)) return null;
  return n.split(/\s+/)[0];
}

export function nudgeLine(n: Pick<Nudge, 'kind' | 'fromMe'>, otherName: string): string {
  const name = firstNameOf(otherName);
  const who = name ?? (n.fromMe ? 'your partner' : 'Your partner');
  if (n.fromMe) {
    switch (n.kind) {
      case 'poke': return `You poked ${who}`;
      case 'hug': return `You sent ${who} a hug`;
      case 'prayer': return `You told ${who} you’re praying`;
      default: return `You sent ${who} a compliment`;
    }
  }
  switch (n.kind) {
    case 'poke': return `${who} poked you`;
    case 'hug': return `${who} sent you a hug`;
    case 'prayer': return `${who} is praying for you`;
    default: return `${who} sent you a compliment`;
  }
}

/** "just now", "5 min ago", "2 h ago", "yesterday", "3 days ago" */
export function timeAgo(iso: string, now = Date.now()): string {
  const mins = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

/** Friendly wording for the server's limits. */
export function nudgeErrorMessage(e: unknown): string {
  const m = (e as { message?: string })?.message ?? '';
  if (/a lot of love/i.test(m)) return 'That’s a lot of love for one day. Try again tomorrow.';
  if (/linked partners/i.test(m)) return 'Pokes and compliments work while you’re linked and sharing is on.';
  if (/140/i.test(m)) return 'Please keep it under 140 characters.';
  if (/needs a message/i.test(m)) return 'Write or choose a compliment first.';
  return 'It didn’t send. Check your connection and try again.';
}

/** What happened to the notification, in words for the sender ("" when it went). */
export function pushNote(push: { sent: boolean; reason: string | null } | null | undefined, otherName: string): string {
  const who = firstNameOf(otherName) ?? 'They';
  if (!push || push.sent) return '';
  const r = push.reason ?? '';
  if (/notifications off|no device/.test(r)) return `${who} will see it next time they open Abide (their notifications for pokes are off).`;
  if (/quiet hours/.test(r)) return `It’s quiet hours for ${who}, so no notification; they’ll see it in Abide.`;
  if (/too soon|daily limit/.test(r)) return 'Sent. We held back the notification so their phone isn’t buzzing too much.';
  if (/function unavailable/.test(r)) return 'Sent. Notifications aren’t switched on on Abide’s server yet (see setup).';
  if (/push failed/.test(r)) return `Sent, but the notification couldn’t be delivered (${r.replace('push failed: ', '')}).`;
  return '';
}

/** Results of "Send me a test notification". */
export function testPushMessage(res: { sent?: boolean; delivered?: boolean | null; reason?: string } | null): { ok: boolean; text: string } {
  if (!res) return { ok: false, text: 'Abide’s notification service isn’t reachable. The server function may need deploying.' };
  if (res.sent && res.delivered) return { ok: true, text: 'It worked! You should see the test notification now.' };
  if (res.sent) return { ok: true, text: 'Sent. If nothing appears in a minute, check Settings → Notifications → Abide on this phone.' };
  const r = res.reason ?? '';
  if (r === 'no device') return { ok: false, text: 'This phone isn’t registered for notifications yet. Switch the toggle off and on again, and allow notifications.' };
  if (/InvalidCredentials/i.test(r)) return { ok: false, text: 'Apple’s push key isn’t set up for Abide yet, so iPhones can’t receive notifications. It’s a one-time setup in Expo (see the steps from Claude).' };
  if (/DeviceNotRegistered/i.test(r)) return { ok: false, text: 'This phone’s notification address has expired. Switch the toggle off and on again.' };
  if (/MismatchSenderId|InvalidProviderToken/i.test(r)) return { ok: false, text: 'The push credentials don’t match this app. Check the push key in Expo.' };
  return { ok: false, text: `The notification didn’t go through (${r || 'unknown reason'}).` };
}
