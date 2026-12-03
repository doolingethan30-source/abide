import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, lineLimit, padding } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

type Colors = { bg: string; label: string; text: string; muted: string };
export type VerseWidgetProps = { text: string; reference: string; translation: string; light?: Colors; dark?: Colors };

/**
 * iPhone home-screen and Lock Screen widget: the verse of the day.
 * Runs in its own runtime: no imports, hooks or outside values inside.
 */
const VerseOfTheDay = (props: VerseWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  // Before Abide has been opened, show a verse rather than an empty widget.
  const text = props?.text ?? 'Remain in Me, and I will remain in you.';
  const reference = props?.reference ?? 'John 15:4';
  const translation = props?.translation ?? 'BSB';
  // Her theme's colours, light or dark to match the phone.
  const c = (environment.colorScheme === 'dark' ? props?.dark : props?.light) ??
    (environment.colorScheme === 'dark'
      ? { bg: '#1C1A18', label: '#9DB596', text: '#EFE8E1', muted: '#B9AFA6' }
      : { bg: '#F7F3EF', label: '#5F7559', text: '#3D3833', muted: '#6F665F' });
  const small = environment.widgetFamily === 'systemSmall';
  const lock = environment.widgetFamily === 'accessoryRectangular';
  if (lock) {
    return (
      <VStack alignment="leading" modifiers={[containerBackground('#00000000', 'widget')]}>
        <Text modifiers={[font({ size: 13, design: 'serif' }), lineLimit(3)]}>{text}</Text>
        <Text modifiers={[font({ size: 11, weight: 'semibold' })]}>{reference}</Text>
      </VStack>
    );
  }
  return (
    <VStack alignment="leading" spacing={6} modifiers={[padding({ all: 2 }), containerBackground(c.bg, 'widget')]}>
      <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle(c.label)]}>Verse of the day</Text>
      <Text modifiers={[font({ size: small ? 13 : 16, design: 'serif' }), foregroundStyle(c.text), lineLimit(small ? 5 : 7)]}>
        {text}
      </Text>
      <Text modifiers={[font({ size: 11 }), foregroundStyle(c.muted)]}>
        {reference} · {translation}
      </Text>
    </VStack>
  );
};

export default createWidget('VerseOfTheDay', VerseOfTheDay);
