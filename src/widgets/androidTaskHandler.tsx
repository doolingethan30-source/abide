import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { localISODate } from '@/domain/dates';
import { widgetVerse } from '@/domain/widgetVerse';
import { currentWidgetColors, loadWidgetTheme, loadWidgetTranslation } from '@/lib/widgetPrefs';
import { VerseWidgetAndroid } from './VerseWidget.android';

/** Runs in the background when Android asks the widget to draw or refresh. */
export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  if (props.widgetInfo.widgetName !== 'VerseOfTheDay') return;
  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const [translation, theme] = await Promise.all([loadWidgetTranslation(), loadWidgetTheme()]);
      const compact = props.widgetInfo.height < 140;
      props.renderWidget(<VerseWidgetAndroid verse={widgetVerse(localISODate(), translation, compact ? 140 : 260)} compact={compact} colors={currentWidgetColors(theme)} />);
      break;
    }
    default:
      break;
  }
}
