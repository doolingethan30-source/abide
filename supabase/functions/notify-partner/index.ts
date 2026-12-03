// Sends her partner a gentle push notification after she logs, if she has
// turned "Let my partner know when I log" on. Also sends the push for a poke,
// hug, prayer or compliment (body: { nudge: id }), in either direction.
//
// Privacy: the notification never says how she feels, what she logged or
// anything about her cycle. It only invites him to open Abide, where he sees
// just what she already shares. It respects his quiet hours, and at most one
// is sent every four hours (three a day).
//
// Deploy: supabase functions deploy notify-partner
// Optional secret: EXPO_ACCESS_TOKEN (if you turn on "enhanced push security" in Expo)
import { createClient } from 'npm:@supabase/supabase-js@2';
import { bearerToken, corsHeaders, json, requireEnv } from '../_shared/http.ts';

const IN_RELATIONSHIP = ['dating', 'engaged', 'married'];

type Msg = { title: string; body: string };

// {name} is her first name. Warm, Scripture-rooted, and never specific.
const WHEN_SHE_SHARES_FEELINGS: Msg[] = [
  { title: '{name} checked in', body: 'She shared how she’s doing today. Open Abide to see how to love her well.' },
  { title: 'A moment to love well', body: '{name} logged her day. A kind word or a hug might mean a lot right now.' },
  { title: 'Check in with {name}', body: 'She shared an update. Ask her how she’s really doing, then listen.' },
  { title: 'Carry it together', body: '{name} shared how she feels. Carry one another’s burdens. Galatians 6:2' },
  { title: 'Pray for {name}', body: 'She logged her day. Take a minute to pray for her, then tell her you did.' },
  { title: 'How {name} is feeling', body: 'She just shared an update. Open Abide to see how she’s doing and how to help.' },
  { title: 'An update from {name}', body: 'She logged how today is going. Open Abide, then go and love her well.' },
];
const GENERAL_UPDATE: Msg[] = [
  { title: '{name} updated Abide', body: 'There’s a fresh idea for loving her well waiting for you.' },
  { title: 'Love tip', body: '{name} just checked in. Open Abide for a simple way to support her today.' },
  { title: 'Small things, big love', body: '{name} updated Abide. Today’s idea for loving her is ready.' },
];
const SMILE: Msg[] = [
  { title: 'Snack delivery?', body: '{name} checked in. Ministry sometimes looks like tea and her favourite snack.' },
  { title: 'Hero moment', body: '{name} updated Abide. Your mission, should you choose to accept it: one kind act today.' },
];

function hashDay(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function fill(m: Msg, name: string): Msg {
  const n = name.trim().split(/\s+/)[0] || 'She';
  const f = (s: string) => s.replace(/\{name\}/g, n);
  return { title: f(m.title), body: f(m.body) };
}

/** Is "now" inside his quiet hours (which may run past midnight)? */
function inQuietHours(utcOffsetMinutes: number, start: number, end: number): boolean {
  const now = new Date();
  const local = (now.getUTCHours() * 60 + now.getUTCMinutes() + utcOffsetMinutes + 1440) % 1440;
  return start <= end ? local >= start && local < end : local >= start || local < end;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  const token = bearerToken(req);
  if (!token) return json({ error: 'not signed in' }, 401);

  const admin = createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
  const { data: auth } = await admin.auth.getUser(token);
  const me = auth?.user?.id;
  if (!me) return json({ error: 'not signed in' }, 401);

  const skip = (reason: string) => json({ sent: false, reason });
  const body = (await req.json().catch(() => ({}))) as { nudge?: unknown; test?: unknown; logged?: unknown };
  if (body && (typeof body.nudge === 'number' || typeof body.nudge === 'string')) return sendNudgePush(admin, me, Number(body.nudge));
  if (body && body.test === true) return sendTestPush(admin, me);
  const isAdult = (birth?: string | null) => {
    if (!birth) return false;
    const [y, m, d] = birth.split('-').map(Number);
    const now = new Date();
    let age = now.getUTCFullYear() - y;
    if (now.getUTCMonth() + 1 < m || (now.getUTCMonth() + 1 === m && now.getUTCDate() < d)) age -= 1;
    return age >= 18;
  };

  const [{ data: link }, { data: profile }, { data: shares }, { data: sub }, { data: trial }] = await Promise.all([
    admin.from('partner_links').select('partner_id').eq('owner_id', me).is('revoked_at', null).maybeSingle(),
    admin.from('profiles').select('display_name, relationship_status, birth_date').eq('id', me).maybeSingle(),
    admin.from('partner_shares').select('notify_partner, share_mood, share_symptoms').eq('owner_id', me).maybeSingle(),
    admin.from('subscription_state').select('active, expires_at').eq('user_id', me).maybeSingle(),
    admin.from('premium_trials').select('ends_at').eq('user_id', me).maybeSingle(),
  ]);
  if (!link?.partner_id) return skip('no partner');
  if (!shares?.notify_partner) return skip('not switched on');
  // Only when what she logged is something she shares with him (mood or symptoms).
  const logged = Array.isArray(body.logged) ? body.logged.filter((x): x is string => typeof x === 'string') : null;
  if (logged) {
    const sharedKind = (logged.includes('mood') && shares.share_mood) || (logged.includes('symptoms') && shares.share_symptoms);
    if (!sharedKind) return skip('not a shared category');
  }
  if (!profile || !IN_RELATIONSHIP.includes(profile.relationship_status ?? '')) return skip('not in a relationship');
  const nowIso = new Date().toISOString();
  const premium = (!!sub?.active && (sub.expires_at === null || sub.expires_at > nowIso)) || (!!trial && trial.ends_at > nowIso);
  if (!premium) return skip('premium needed');
  // Partner sharing is for adults (18+), on both sides.
  const { data: partnerProfile } = await admin.from('profiles').select('birth_date').eq('id', link.partner_id).maybeSingle();
  if (!isAdult(profile.birth_date) || !isAdult(partnerProfile?.birth_date)) return skip('adults only');

  // Gentle rate limit: one every 4 hours, three a day.
  const { data: recent } = await admin
    .from('partner_notify_log')
    .select('sent_at')
    .eq('owner_id', me)
    .gte('sent_at', new Date(Date.now() - 24 * 3600_000).toISOString())
    .order('sent_at', { ascending: false });
  if (recent && recent.length >= 3) return skip('daily limit');
  if (recent?.[0] && Date.now() - Date.parse(recent[0].sent_at) < 4 * 3600_000) return skip('too soon');

  const { data: device } = await admin.from('push_tokens').select('*').eq('user_id', link.partner_id).maybeSingle();
  if (!device || !device.updates_enabled) return skip('partner has updates off');
  if (inQuietHours(device.utc_offset_minutes, device.quiet_start, device.quiet_end)) return skip('quiet hours');

  const day = new Date().toISOString().slice(0, 10);
  const n = hashDay(`${me}|${day}|${recent?.length ?? 0}`);
  const sharesFeelings = !!(shares.share_mood || shares.share_symptoms);
  const bank = n % 5 === 0 ? SMILE : sharesFeelings ? WHEN_SHE_SHARES_FEELINGS : GENERAL_UPDATE;
  const msg = fill(bank[n % bank.length], profile.display_name ?? '');

  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  const expoToken = Deno.env.get('EXPO_ACCESS_TOKEN');
  if (expoToken) headers.Authorization = `Bearer ${expoToken}`;
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers,
    body: JSON.stringify({ to: device.token, title: msg.title, body: msg.body, data: { kind: 'partner-update' }, channelId: 'reminders' }),
  });
  const out = await res.json().catch(() => null);
  const ticket = out?.data;
  if (ticket?.status === 'error') {
    if (ticket?.details?.error === 'DeviceNotRegistered') await admin.from('push_tokens').delete().eq('user_id', link.partner_id);
    return skip('push failed');
  }
  if (!res.ok) return skip('push failed');

  await admin.from('partner_notify_log').insert({ owner_id: me });
  return json({ sent: true });
});

// ---------------------------------------------------------------------------
// Pokes, hugs, prayers and compliments (either direction).
// The push says who sent what kind, never the words. Quiet hours apply, and
// at most one push a minute and 30 a day reach the same phone.
// ---------------------------------------------------------------------------
const NUDGE_TEXT: Record<string, { title: string; body: string }> = {
  poke: { title: '{name} poked you 👉', body: 'Poke back?' },
  hug: { title: '{name} sent you a hug 🤗', body: 'Open Abide to send one back.' },
  prayer: { title: '{name} is praying for you 🙏', body: 'You’re loved and prayed for today.' },
  compliment: { title: '{name} sent you a compliment 💛', body: 'Open Abide to read it.' },
};

// deno-lint-ignore no-explicit-any
async function sendNudgePush(admin: any, me: string, id: number): Promise<Response> {
  const skip = (reason: string) => json({ sent: false, reason });
  const { data: nudge } = await admin.from('partner_nudges').select('id, from_id, to_id, kind, created_at, pushed_at').eq('id', id).maybeSingle();
  if (!nudge || nudge.from_id !== me) return skip('not yours');
  if (nudge.pushed_at) return skip('already sent');
  if (Date.now() - Date.parse(nudge.created_at) > 10 * 60_000) return skip('too old');

  const { data: device } = await admin.from('push_tokens').select('*').eq('user_id', nudge.to_id).maybeSingle();
  if (!device || device.nudges_enabled === false) return skip('notifications off');
  if (inQuietHours(device.utc_offset_minutes, device.quiet_start, device.quiet_end)) return skip('quiet hours');

  const { data: recent } = await admin
    .from('partner_nudges')
    .select('pushed_at')
    .eq('to_id', nudge.to_id)
    .gte('pushed_at', new Date(Date.now() - 24 * 3600_000).toISOString())
    .order('pushed_at', { ascending: false });
  if (recent && recent.length >= 30) return skip('daily limit');
  if (recent?.[0]?.pushed_at && Date.now() - Date.parse(recent[0].pushed_at) < 60_000) return skip('too soon');

  const { data: sender } = await admin.from('profiles').select('display_name').eq('id', me).maybeSingle();
  const msg = fill(NUDGE_TEXT[nudge.kind] ?? NUDGE_TEXT.poke, sender?.display_name ?? 'Your partner');

  const result = await expoPush(device.token, msg, { kind: 'partner-nudge' });
  if (!result.ok) {
    if (result.error === 'DeviceNotRegistered') await admin.from('push_tokens').delete().eq('user_id', nudge.to_id);
    return skip(`push failed: ${result.error}`);
  }
  await admin.from('partner_nudges').update({ pushed_at: new Date().toISOString() }).eq('id', nudge.id);
  return json({ sent: true });
}

const PUSH_HEADERS = (): Record<string, string> => {
  const h: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  const expoToken = Deno.env.get('EXPO_ACCESS_TOKEN');
  if (expoToken) h.Authorization = `Bearer ${expoToken}`;
  return h;
};

/** Send one push through Expo. Returns Expo's ticket id, or the error it gave. */
async function expoPush(to: string, msg: { title: string; body: string }, data: Record<string, string>): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: PUSH_HEADERS(),
      body: JSON.stringify({ to, title: msg.title, body: msg.body, data, sound: 'default', channelId: 'reminders' }),
    });
    const out = await res.json().catch(() => null);
    const ticket = Array.isArray(out?.data) ? out.data[0] : out?.data;
    if (ticket?.status === 'ok') return { ok: true, id: ticket.id };
    return { ok: false, error: ticket?.details?.error ?? out?.errors?.[0]?.code ?? `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, error: String((e as Error)?.message ?? e) };
  }
}

/**
 * "Send me a test notification": pushes to the caller's own phone, then asks
 * Apple/Google (through Expo) whether it was delivered, and says why if not.
 */
// deno-lint-ignore no-explicit-any
async function sendTestPush(admin: any, me: string): Promise<Response> {
  const { data: device } = await admin.from('push_tokens').select('token, nudges_enabled').eq('user_id', me).maybeSingle();
  if (!device) return json({ sent: false, reason: 'no device' });
  const sent = await expoPush(device.token, { title: 'Abide notifications are working ✅', body: 'Pokes, hugs and compliments will arrive like this.' }, { kind: 'test' });
  if (!sent.ok || !sent.id) return json({ sent: false, reason: sent.error ?? 'unknown' });
  // Apple and Google answer within a few seconds.
  for (let i = 0; i < 4; i++) {
    await new Promise((r) => setTimeout(r, 2500));
    const res = await fetch('https://exp.host/--/api/v2/push/getReceipts', { method: 'POST', headers: PUSH_HEADERS(), body: JSON.stringify({ ids: [sent.id] }) });
    const out = await res.json().catch(() => null);
    const receipt = out?.data?.[sent.id];
    if (receipt?.status === 'ok') return json({ sent: true, delivered: true });
    if (receipt?.status === 'error') return json({ sent: false, reason: receipt?.details?.error ?? receipt?.message ?? 'unknown' });
  }
  return json({ sent: true, delivered: null });
}
