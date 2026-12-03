/**
 * Public configuration. Only EXPO_PUBLIC_* values are available in the app,
 * and none of them are secrets. Server secrets live in Supabase.
 */
function read(name: string, value: string | undefined): string {
  if (!value || value.includes('YOUR-PROJECT') || value.includes('xxxx')) {
    throw new Error(`Missing ${name}. Copy .env.example to .env and fill it in (see docs/SETUP.md).`);
  }
  return value;
}

export const env = {
  get supabaseUrl() {
    return read('EXPO_PUBLIC_SUPABASE_URL', process.env.EXPO_PUBLIC_SUPABASE_URL);
  },
  get supabaseAnonKey() {
    return read('EXPO_PUBLIC_SUPABASE_ANON_KEY', process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);
  },
  revenueCatIosKey: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '',
  revenueCatAndroidKey: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '',
  privacyPolicyUrl: process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL ?? '',
  termsUrl: process.env.EXPO_PUBLIC_TERMS_URL ?? '',
  supportEmail: process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? '',
};

export function configProblem(): string | null {
  try {
    void env.supabaseUrl;
    void env.supabaseAnonKey;
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}
