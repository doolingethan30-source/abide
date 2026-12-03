// Permanently deletes the signed-in user's account and all of her data, everywhere:
//
// - Database: every table references auth.users with ON DELETE CASCADE (a test
//   checks this), so deleting the auth user removes her logs, prayers, saved
//   items, partner link, shared snapshot, pokes both ways, push address,
//   guardian record and subscription records in one step.
// - Supabase sign-in history: purged before and after (it has no cascade).
// - RevenueCat: her customer record is deleted.
// - Store subscriptions themselves belong to Apple/Google: the app tells her to
//   cancel in her store settings first.
//
// Deploy: supabase functions deploy delete-account
import { createClient } from 'npm:@supabase/supabase-js@2';
import { bearerToken, corsHeaders, json, requireEnv } from '../_shared/http.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);

  const token = bearerToken(req);
  if (!token) return json({ error: 'not signed in' }, 401);

  const url = requireEnv('SUPABASE_URL');
  const admin = createClient(url, requireEnv('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return json({ error: 'not signed in' }, 401);
  const userId = data.user.id;

  const body = await req.json().catch(() => ({}));
  if (body?.confirm !== 'DELETE') return json({ error: 'confirmation required' }, 400);

  const rcKey = Deno.env.get('REVENUECAT_SECRET_API_KEY');
  if (rcKey) {
    const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${rcKey}` },
    });
    if (!res.ok && res.status !== 404) console.error('RevenueCat delete failed', res.status);
  }

  await admin.rpc('purge_auth_audit', { target: userId });
  const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
  if (deleteError) {
    console.error('delete failed', deleteError);
    return json({ error: 'could not delete account' }, 500);
  }
  // Deleting the user writes one last history entry naming her; remove it too.
  const { error: purgeError } = await admin.rpc('purge_auth_audit', { target: userId });
  if (purgeError) console.error('history purge failed', purgeError.message);
  return json({ ok: true });
});
