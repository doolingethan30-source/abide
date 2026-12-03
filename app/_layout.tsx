import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display/400Regular';
import { DMSerifDisplay_400Regular_Italic } from '@expo-google-fonts/dm-serif-display/400Regular_Italic';
import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_500Medium } from '@expo-google-fonts/outfit/500Medium';
import { Outfit_700Bold } from '@expo-google-fonts/outfit/700Bold';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { configureBilling } from '@/billing/revenuecat';
import { Text } from '@/components/Text';
import { useProfile } from '@/data/profile';
import { configProblem } from '@/lib/env';
import { initMonitoring, withMonitoring } from '@/lib/monitoring';
import { wireOnlineManager } from '@/lib/network';
import { queryClient } from '@/lib/queryClient';
import { AuthProvider, useAuth } from '@/providers/AuthProvider';
import { LockProvider } from '@/providers/LockProvider';
import { SubscriptionProvider } from '@/providers/SubscriptionProvider';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import { useColors, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { useStackMotion } from '@/hooks/useStackMotion';

initMonitoring();
SplashScreen.preventAutoHideAsync().catch(() => undefined);
wireOnlineManager();
// Gentle reminders (e.g. the Sabbath moment) show quietly, without sound or badges.
Notifications.setNotificationHandler({
  handleNotification: async (n) => {
    // A poke while Abide is open: Abide shows its own banner straight away instead.
    const poke = (n.request.content.data as { kind?: string } | undefined)?.kind === 'partner-nudge';
    if (poke) queryClient.invalidateQueries({ queryKey: ['partner', 'nudges'] }).catch(() => undefined);
    return {
      shouldShowBanner: !poke,
      shouldShowList: true,
      shouldPlaySound: poke,
      shouldSetBadge: false,
    };
  },
});

function RootLayout() {
  const styles = useThemed(makeStyles);
  const [fontsLoaded, fontError] = useFonts({
    DMSerifDisplay_400Regular,
    DMSerifDisplay_400Regular_Italic,
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_700Bold,
  });
  const problem = configProblem();

  useEffect(() => {
    if (!problem) configureBilling();
  }, [problem]);

  if (!fontsLoaded && !fontError) return null;

  if (problem) {
    SplashScreen.hideAsync().catch(() => undefined);
    return (
      <View style={styles.config}>
        <Text variant="title">Abide isn’t configured yet</Text>
        <Text color="textMuted">{problem}</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SubscriptionProvider>
            <ThemeProvider>
              <LockProvider>
                <ThemedStatusBar />
                <Navigator />
              </LockProvider>
            </ThemeProvider>
          </SubscriptionProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

function ThemedStatusBar() {
  const { scheme } = useTheme();
  return <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />;
}

function Navigator() {
  const colors = useColors();
  const motion = useStackMotion();
  const { session, loading } = useAuth();
  const profile = useProfile(!!session);
  const theme = useTheme();
  const ready = theme.ready && !loading && (!session || !profile.isLoading);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;

  const signedIn = !!session;
  // If the profile can't load (e.g. offline), don't trap her in onboarding.
  const onboarded = !!profile.data?.onboardedAt || (!!profile.error && !profile.data);
  const partner = profile.data?.appRole === 'partner';
  // Accounts made before Abide asked for a date of birth answer once.
  const needsAge = signedIn && !!profile.data && !profile.data.birthDate;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, ...motion.section }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={needsAge}>
        <Stack.Screen name="age-check" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !needsAge && !onboarded}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !needsAge && onboarded && !partner}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !needsAge && onboarded && partner}>
        <Stack.Screen name="(partner)" />
      </Stack.Protected>
      <Stack.Screen name="auth-callback" options={motion.page} />
      <Stack.Screen name="partner-join" options={motion.page} />
      <Stack.Screen name="reset-password" options={motion.page} />
      <Stack.Screen name="legal/[doc]" options={motion.page} />
    </Stack>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  config: { flex: 1, backgroundColor: colors.background, padding: space.lg, justifyContent: 'center', gap: space.sm },
});

export default withMonitoring(RootLayout);
