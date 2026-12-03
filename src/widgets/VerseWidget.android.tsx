import { FlexWidget, TextWidget } from 'react-native-android-widget';
import type { WidgetColors } from '@/domain/widgetColors';
import type { WidgetVerse } from '@/domain/widgetVerse';

/** Android home-screen widget: the verse of the day. Tapping opens Abide. */
export function VerseWidgetAndroid({ verse, compact, colors }: { verse: WidgetVerse; compact: boolean; colors: WidgetColors }) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      accessibilityLabel={`Verse of the day. ${verse.text} ${verse.reference}`}
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: colors.bg as `#${string}`,
        borderRadius: 24,
        padding: compact ? 12 : 16,
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <TextWidget text="Verse of the day" style={{ fontSize: 12, fontFamily: 'Outfit_500Medium', color: colors.label as `#${string}` }} />
      <TextWidget
        text={verse.text}
        maxLines={compact ? 4 : 8}
        truncate="END"
        style={{ fontSize: compact ? 14 : 16, fontFamily: 'DMSerifDisplay_400Regular_Italic', color: colors.text as `#${string}`, lineHeight: compact ? 19 : 22 }}
      />
      <TextWidget text={`${verse.reference} · ${verse.translation}`} style={{ fontSize: 12, fontFamily: 'Outfit_500Medium', color: colors.muted as `#${string}` }} />
    </FlexWidget>
  );
}
