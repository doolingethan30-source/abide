import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useProfile } from '@/data/profile';
import { DEFAULT_TRANSLATION, translationFor } from '@/data/scripture';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { widgetColorsFrom } from '@/domain/widgetColors';
import { syncWidgets } from '@/lib/widgetPrefs';
import { paletteFor } from '@/theme/palette';
import { useTheme } from '@/theme/ThemeProvider';

/** Keeps the home-screen widget in her translation and its verses up to date. */
export function useWidgetSync() {
  const profile = useProfile();
  const { premium } = useSubscription();
  // The daily verse and choosing a translation are Premium.
  const translation = premium ? profile.data?.translation ?? DEFAULT_TRANSLATION : translationFor(false, profile.data?.translation, undefined);
  const { active, prefs } = useTheme();
  // A fixed Light or Dark choice in Abide applies to the widget too.
  const lightScheme = prefs.mode === 'dark' ? 'dark' : 'light';
  const darkScheme = prefs.mode === 'light' ? 'light' : 'dark';
  const light = paletteFor(active, lightScheme);
  const dark = paletteFor(active, darkScheme);

  useEffect(() => {
    if (profile.isLoading) return;
    const theme = { light: widgetColorsFrom(light), dark: widgetColorsFrom(dark) };
    syncWidgets(translation, theme, premium).catch(() => undefined);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') syncWidgets(translation, theme, premium).catch(() => undefined);
    });
    return () => sub.remove();
  }, [translation, profile.isLoading, light, dark, premium]);
}
