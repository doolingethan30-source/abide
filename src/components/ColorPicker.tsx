import { useState } from 'react';
import { GlassBackdrop } from './GlassBackdrop';
import { GestureResponderEvent, LayoutChangeEvent, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { contrast, hexToHsv, hsvToHex, normalizeHex } from '@/theme/color';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { HIT, radius, space } from '@/theme/tokens';
import { Button } from './Button';
import { Text } from './Text';

const QUICK = [
  '#F7F3EF', '#FFFFFF', '#1C1A18', '#3D3833', '#5F7559', '#A9BCA3', '#D7E2D2', '#E7C9C2',
  '#B5707A', '#8E4F57', '#7D6C9E', '#E9E3F0', '#4F8796', '#2F5C68', '#B07D43', '#76824C',
];

interface Props {
  visible: boolean;
  title: string;
  value: string;
  /** shown under the preview, e.g. "on your background" */
  against?: { label: string; color: string };
  onCancel: () => void;
  onDone: (hex: string) => void;
}

/** Full colour picker: saturation/brightness square, hue slider and HEX entry. */
export function ColorPicker(props: Props) {
  return (
    <Modal visible={props.visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={props.onCancel}>
      {props.visible && <PickerBody key={props.value} {...props} />}
    </Modal>
  );
}

function PickerBody({ title, value, against, onCancel, onDone }: Props) {
  const styles = useThemed(makeStyles);
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [hexText, setHexText] = useState(value);
  const [hexError, setHexError] = useState(false);

  const hex = hsvToHex(hsv.h, hsv.s, hsv.v);
  const setFromHsv = (next: { h: number; s: number; v: number }) => {
    setHsv(next);
    setHexText(hsvToHex(next.h, next.s, next.v));
    setHexError(false);
  };

  const onHex = (t: string) => {
    setHexText(t);
    const n = normalizeHex(t);
    setHexError(!n && t.replace('#', '').length >= 3);
    if (n) setHsv(hexToHsv(n));
  };

  const ratio = against ? contrast(hex, against.color) : null;

  return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <GlassBackdrop />
        <View style={styles.header}>
          <Text variant="heading" accessibilityRole="header" style={styles.flex}>{title}</Text>
          <View style={[styles.preview, { backgroundColor: hex }]} accessibilityLabel={`Chosen colour ${hex}`} />
        </View>

        <SatValSquare hue={hsv.h} s={hsv.s} v={hsv.v} onChange={(s, v) => setFromHsv({ ...hsv, s, v })} />
        <HueSlider hue={hsv.h} onChange={(h) => setFromHsv({ ...hsv, h })} />

        <View style={styles.hexRow}>
          <Text variant="smallMedium" color="textMuted">HEX</Text>
          <TextInput
            value={hexText}
            onChangeText={onHex}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={7}
            accessibilityLabel="HEX colour code"
            style={[styles.hexInput, hexError && styles.hexBad]}
            placeholder="#A9BCA3"
          />
        </View>
        {hexError && <Text variant="caption" color="danger">Use 3 or 6 characters, like #A9BCA3.</Text>}

        <View style={styles.quick}>
          {QUICK.map((q) => (
            <Pressable
              key={q}
              onPress={() => setFromHsv(hexToHsv(q))}
              accessibilityRole="button"
              accessibilityLabel={`Use ${q}`}
              style={[styles.quickDot, { backgroundColor: q }, q === hex && styles.quickOn]}
            />
          ))}
        </View>

        {against && ratio !== null && (
          <Text variant="caption" color="textMuted">
            {ratio >= 4.5
              ? `Reads well ${against.label}.`
              : `Low contrast ${against.label}. Abide will adjust nearby colours so text stays readable.`}
          </Text>
        )}

        <View style={styles.flex} />
        <Button label="Use this colour" onPress={() => onDone(hex)} disabled={hexError} />
        <Button label="Cancel" variant="quiet" onPress={onCancel} />
      </SafeAreaView>
  );
}

/** Touch handlers for a draggable area: x and y as 0–1 of its size. */
function useDrag(onMove: (x: number, y: number) => void) {
  const [box, setBox] = useState({ w: 1, h: 1 });
  const at = (e: GestureResponderEvent) =>
    onMove(Math.min(1, Math.max(0, e.nativeEvent.locationX / box.w)), Math.min(1, Math.max(0, e.nativeEvent.locationY / box.h)));
  return {
    box,
    handlers: {
      onLayout: (e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width || 1, h: e.nativeEvent.layout.height || 1 }),
      onStartShouldSetResponder: () => true,
      onMoveShouldSetResponder: () => true,
      onResponderTerminationRequest: () => false,
      onResponderGrant: at,
      onResponderMove: at,
    },
  };
}

function SatValSquare({ hue, s, v, onChange }: { hue: number; s: number; v: number; onChange: (s: number, v: number) => void }) {
  const styles = useThemed(makeStyles);
  const { box, handlers } = useDrag((x, y) => onChange(x, 1 - y));
  const pure = hsvToHex(hue, 1, 1);
  return (
    <View
      style={styles.square}
      {...handlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Colour strength and brightness"
      accessibilityValue={{ text: `${Math.round(s * 100)}% strength, ${Math.round(v * 100)}% brightness` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange(s, Math.min(1, Math.max(0, v + (e.nativeEvent.actionName === 'increment' ? 0.1 : -0.1))))}
    >
      <Svg width="100%" height="100%" pointerEvents="none">
        <Defs>
          <LinearGradient id="sat" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </LinearGradient>
          <LinearGradient id="val" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000000" stopOpacity="0" />
            <Stop offset="1" stopColor="#000000" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={pure} />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#sat)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#val)" />
      </Svg>
      <View
        pointerEvents="none"
        style={[styles.thumb, { left: s * box.w - 12, top: (1 - v) * box.h - 12, backgroundColor: hsvToHex(hue, s, v) }]}
      />
    </View>
  );
}

const HUES = [0, 60, 120, 180, 240, 300, 360];

function HueSlider({ hue, onChange }: { hue: number; onChange: (h: number) => void }) {
  const styles = useThemed(makeStyles);
  const { box, handlers } = useDrag((x) => onChange(Math.min(359.9, x * 360)));
  return (
    <View
      style={styles.hue}
      {...handlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Hue"
      accessibilityValue={{ min: 0, max: 360, now: Math.round(hue) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange((hue + (e.nativeEvent.actionName === 'increment' ? 15 : 345)) % 360)}
    >
      <Svg width="100%" height="100%" pointerEvents="none">
        <Defs>
          <LinearGradient id="hue" x1="0" y1="0" x2="1" y2="0">
            {HUES.map((h) => <Stop key={h} offset={h / 360} stopColor={hsvToHex(h, 1, 1)} />)}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" rx="14" fill="url(#hue)" />
      </Svg>
      <View pointerEvents="none" style={[styles.hueThumb, { left: (hue / 360) * box.w - 14, backgroundColor: hsvToHex(hue, 1, 1) }]} />
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, padding: space.lg, gap: space.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  preview: { width: 44, height: 44, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line },
  square: { width: '100%', aspectRatio: 1.4, borderRadius: radius.md, overflow: 'hidden' },
  thumb: { position: 'absolute', width: 24, height: 24, borderRadius: 12, borderWidth: 3, borderColor: '#FFFFFF' },
  hue: { height: 28, borderRadius: 14 },
  hueThumb: { position: 'absolute', top: -2, width: 28, height: 32, borderRadius: 14, borderWidth: 3, borderColor: '#FFFFFF' },
  hexRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  hexInput: {
    flex: 1,
    minHeight: HIT,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    color: colors.text,
    paddingHorizontal: space.sm,
    fontSize: 16,
    letterSpacing: 1,
  },
  hexBad: { borderColor: colors.danger },
  quick: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  quickDot: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: colors.line },
  quickOn: { borderWidth: 3, borderColor: colors.text },
});
