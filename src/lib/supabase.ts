import 'react-native-url-polyfill/auto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';
import { env } from './env';
import { secureSessionStorage } from './secureSessionStorage';

let client: SupabaseClient | null = null;

/** The single Supabase client (anon key only — RLS protects every table). */
export function supabase(): SupabaseClient {
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        storage: secureSessionStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: 'pkce',
      },
    });
    // Only refresh tokens while the app is in the foreground.
    AppState.addEventListener('change', (state) => {
      if (state === 'active') client?.auth.startAutoRefresh();
      else client?.auth.stopAutoRefresh();
    });
  }
  return client;
}

/** Current user id, or throws (every data call requires a signed-in user). */
export async function requireUserId(): Promise<string> {
  const { data, error } = await supabase().auth.getSession();
  if (error) throw error;
  const id = data.session?.user.id;
  if (!id) throw new Error('auth: not signed in');
  return id;
}
