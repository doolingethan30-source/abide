import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance, Platform } from 'react-native';
import type { Translation } from '@/data/profile';
import { localISODate } from '@/domain/dates';
import { DEFAULT_WIDGET_THEME, parseWidgetTheme, WidgetTheme } from '@/domain/widgetColors';
import { widgetVerseTimeline } from '@/domain/widgetVerse';

const KEY = 'abide.widget.translation';
const COLORS_KEY = 'abide.widget.colors';

export async function loadWidgetTheme(): Promise<WidgetTheme> {
  try {
    return parseWidgetTheme(await AsyncStorage.getItem(COLORS_KEY));
  } catch {
    return DEFAULT_WIDGET_THEME;
  }
}

/** Android draws the widget once, so use the phone's current light/dark setting. */
export function currentWidgetColors(theme: WidgetTheme) {
  return Appearance.getColorScheme() === 'dark' ? theme.dark : theme.light;
}

/** The widget runs outside the app, so it reads her translation from device storage. */
export async function loadWidgetTranslation(): Promise<Translation | null> {
  try {
    return ((await AsyncStorage.getItem(KEY)) as Translation | null) ?? null;
  } catch {
    return null;
  }
}

/** Save her translation for the widget and refresh any widgets on the home screen. */
export async function syncWidgets(translation: Translation, theme: WidgetTheme = DEFAULT_WIDGET_THEME, daily = true): Promise<void> {
  try {
    await AsyncStorage.multiSet([[KEY, translation], [COLORS_KEY, JSON.stringify(theme)]]);
  } catch {
    // Storage can fail on some devices; the widget falls back to the default translation.
  }
  if (Platform.OS === 'android') {
    const { requestWidgetUpdate } = await import('react-native-android-widget');
    const { VerseWidgetAndroid } = await import('@/widgets/VerseWidget.android');
    const { widgetVerse } = await import('@/domain/widgetVerse');
    await requestWidgetUpdate({
      widgetName: 'VerseOfTheDay',
      renderWidget: (info) => {
        const compact = info.height < 140;
        return <VerseWidgetAndroid verse={widgetVerse(localISODate(), translation, compact ? 140 : 260, daily)} compact={compact} colors={currentWidgetColors(theme)} />;
      },
      widgetNotFound: () => undefined,
    });
  } else if (Platform.OS === 'ios') {
    const VerseWidget = (await import('@/widgets/VerseWidget')).default;
    // Two weeks ahead, so the verse changes each midnight even if Abide isn't opened.
    const entries = widgetVerseTimeline(localISODate(), translation, 14, daily).map(({ date, verse }) => {
      const [y, m, d] = date.split('-').map(Number);
      return { date: new Date(y, m - 1, d, 0, 0, 1), props: { ...verse, light: theme.light, dark: theme.dark } };
    });
    VerseWidget.updateTimeline(entries);
  }
}
