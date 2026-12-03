import type { Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { identifyBillingUser, resetBillingUser } from '@/billing/revenuecat';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';
import { clearAllLockSettings } from '@/security/pinStore';
import { resetReminders } from '@/lib/reminders';

interface AuthState {
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({ session: null, loading: true, signOut: async () => undefined });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase()
      .auth.getSession()
      .then(({ data }) => mounted && setSession(data.session))
      .finally(() => mounted && setLoading(false));

    const { data: sub } = supabase().auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) queryClient.clear(); // never show one account's data to another
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Keep the billing customer tied to the signed-in account.
  const userId = session?.user.id;
  useEffect(() => {
    if (userId) identifyBillingUser(userId).catch((e) => console.warn('billing identify failed', e?.message));
  }, [userId]);

  const value = useMemo<AuthState>(
    () => ({
      session,
      loading,
      signOut: async () => {
        await resetBillingUser().catch(() => undefined);
        await clearAllLockSettings();
        await resetReminders().catch(() => undefined);
        await supabase().auth.signOut();
        queryClient.clear();
      },
    }),
    [session, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
