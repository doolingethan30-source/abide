import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { markNudgesSeen, useNudges, useSendNudge } from '@/data/nudges';
import { COMPLIMENT_MAX, COMPLIMENTS, firstNameOf, Nudge, pushNote, nudgeKind, nudgeErrorMessage, NudgeKind, nudgeLine, NUDGE_KINDS, timeAgo } from '@/domain/nudges';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { queryClient } from '@/lib/queryClient';
import { useColors, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';
import { Button } from './Button';
import { Glyph } from './Glyph';
import { Field } from './Misc';
import { PressableScale } from './PressableScale';
import { Sheet } from './Sheet';
import { Surface } from './Surface';
import { Text } from './Text';

const HEART = 'M12 21l-1.4-1.3C5.4 15 2 12 2 8.3 2 5.3 4.4 3 7.4 3c1.7 0 3.4.8 4.6 2.1C13.2 3.8 14.9 3 16.6 3 19.6 3 22 5.3 22 8.3c0 3.7-3.4 6.7-8.6 11.4Z';
const LEAF = 'M12 22C6 18 4 12 6 5c6 1 11 5 10 12-1 3-2 4-4 5Z';

/** A few small hearts and leaves drifting up and fading, once. Skipped with Reduce Motion. */
export function LoveBurst({ trigger }: { trigger: number }) {
  const reduce = useReduceMotion();
  const c = useColors();
  const [parts] = useState(() => Array.from({ length: 7 }, () => new Animated.Value(0)));
  // A slightly different spread each time, without randomness during render.
  const offsets = parts.map((_, i) => (i - 3) * 16 + (((trigger * 7 + i * 13) % 11) - 5));
  const inks = [c.blushDeep, c.sageInk, c.lavenderInk];
  useEffect(() => {
    if (!trigger || reduce) return;
    parts.forEach((p) => p.setValue(0));
    const a = Animated.stagger(
      55,
      parts.map((p) => Animated.timing(p, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' })),
    );
    a.start();
    return () => a.stop();
  }, [trigger, reduce, parts]);
  if (!trigger || reduce) return null;
  return (
    <View pointerEvents="none" style={burst.wrap}>
      {parts.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            burst.part,
            {
              opacity: p.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, offsets[i]] }) },
                { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, -90 - (i % 3) * 18] }) },
                { rotate: p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i - 3) * 12}deg`] }) },
                { scale: p.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1.1, 0.85] }) },
              ],
            },
          ]}
        >
          <Svg width={18} height={18} viewBox="0 0 24 24">
            <Path d={i % 3 === 1 ? LEAF : HEART} fill={inks[i % 3]} />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}

const burst = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 40, alignItems: 'center', zIndex: 10 },
  part: { position: 'absolute' },
});

/** A soft, slow pulse to draw the eye to something new. */
function usePulse(on: boolean) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!on || reduce) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(v, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
      ]),
      { iterations: 3 },
    );
    loop.start();
    return () => loop.stop();
  }, [on, reduce, v]);
  return v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
}

/**
 * Pokes, hugs, prayers and compliments with her partner (or with her).
 * Shows what arrived, and four quick ways to send some love back.
 */
export function NudgeCard({ otherName, tone = 'surfaceRaised' }: { otherName: string; tone?: 'surfaceRaised' | 'blush' | 'lavender' | 'sage' }) {
  const styles = useThemed(makeStyles);
  const nudges = useNudges();
  const send = useSendNudge();
  const [burst, setBurst] = useState(0);
  const [composing, setComposing] = useState(false);
  // A fresh, empty sheet each time it opens.
  const [sheetKey, setSheetKey] = useState(0);
  const compose = () => {
    setSheetKey((k) => k + 1);
    setComposing(true);
  };
  const [note, setNote] = useState<string | null>(null);
  const first = firstNameOf(otherName) ?? 'your partner';

  const list = nudges.data ?? [];
  const fresh = list.filter((n) => !n.fromMe && !n.seen);
  const latestIn = list.find((n) => !n.fromMe);
  const pulse = usePulse(fresh.length > 0);

  // Celebrate what's new, then mark it seen after a moment.
  const celebrated = useRef<number | null>(null);
  useEffect(() => {
    const top = fresh[0];
    if (!top || celebrated.current === top.id) return;
    celebrated.current = top.id;
    setBurst((b) => b + 1);
    const t = setTimeout(() => {
      markNudgesSeen()
        .then(() => queryClient.invalidateQueries({ queryKey: ['partner', 'nudges'] }))
        .catch(() => undefined);
    }, 2500);
    return () => clearTimeout(t);
  }, [fresh]);

  const go = (kind: NudgeKind, message?: string) => {
    setNote(null);
    send.mutate(
      { kind, message },
      {
        onSuccess: (r) => {
          setBurst((b) => b + 1);
          const sent = NUDGE_KINDS.find((k) => k.kind === kind)?.sent ?? 'Sent';
          const extra = pushNote(r.push, otherName);
          setNote(extra ? `${sent}. ${extra}` : sent);
          setComposing(false);
        },
        onError: (e) => setNote(nudgeErrorMessage(e)),
      },
    );
  };

  return (
    <Surface tone={tone} size="lg" style={styles.card}>
      <View style={styles.head}>
        <Animated.View style={[styles.badge, { transform: [{ scale: pulse }] }]}>
          <Glyph name={latestIn ? nudgeKind(latestIn.kind).glyph : 'sparkle'} size={24} color="blushDeep" />
        </Animated.View>
        <View style={styles.flex}>
          <Text variant="eyebrow" color="textMuted">Pokes and compliments</Text>
          {latestIn ? (
            <>
              <Text variant="bodyMedium">{nudgeLine(latestIn, first)}</Text>
              {!!latestIn.message && <Text variant="verse" style={styles.message}>“{latestIn.message}”</Text>}
              <Text variant="caption" color="textMuted">{timeAgo(latestIn.createdAt)}</Text>
            </>
          ) : (
            <Text variant="bodyMedium">Send {first} a little love</Text>
          )}
        </View>
      </View>

      <View style={styles.actions}>
        {NUDGE_KINDS.map((k) => (
          <PressableScale
            key={k.kind}
            scaleTo={0.9}
            haptic="light"
            disabled={send.isPending}
            onPress={() => (k.kind === 'compliment' ? compose() : go(k.kind))}
            accessibilityRole="button"
            accessibilityLabel={`${k.label} ${first}`}
            style={styles.action}
          >
            <View style={styles.actionBubble}>
              <Glyph name={k.glyph} size={24} color={k.tone === 'sage' ? 'sageInk' : k.tone === 'lavender' ? 'lavenderInk' : 'blushDeep'} />
            </View>
            <Text variant="caption" color="textMuted">{k.label}</Text>
          </PressableScale>
        ))}
      </View>
      {!!note && <Text variant="small" color={send.isError ? 'danger' : 'sageInk'} center accessibilityLiveRegion="polite">{note}</Text>}

      <LoveBurst trigger={burst} />
      <ComplimentSheet key={sheetKey} visible={composing} name={first} busy={send.isPending} onClose={() => setComposing(false)} onSend={(m) => go('compliment', m)} />
    </Surface>
  );
}

/** Recent history, newest first (both ways). */
export function NudgeHistory({ otherName, items }: { otherName: string; items: Nudge[] }) {
  if (!items.length) return null;
  return (
    <View style={{ gap: space.xs }}>
      {items.slice(0, 6).map((n) => (
        <View key={n.id} style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
          <Glyph name={nudgeKind(n.kind).glyph} size={18} color="blushDeep" />
          <Text variant="small" style={{ flex: 1 }}>
            {nudgeLine(n, otherName)}
            {n.message ? `: “${n.message}”` : ''}
          </Text>
          <Text variant="caption" color="textMuted">{timeAgo(n.createdAt)}</Text>
        </View>
      ))}
    </View>
  );
}

export function ComplimentSheet({ visible, name, busy, onClose, onSend }: { visible: boolean; name: string; busy: boolean; onClose: () => void; onSend: (m: string) => void }) {
  const styles = useThemed(makeStyles);
  const [text, setText] = useState('');
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      eyebrow="Compliment"
      title={`Something kind for ${name}`}
      footer={<Button label="Send compliment" icon="send" onPress={() => onSend(text.trim())} disabled={!text.trim()} loading={busy} />}
    >
      <Text color="textMuted">Pick one, or write your own.</Text>
      <View style={styles.presets}>
        {COMPLIMENTS.map((c) => (
          <PressableScale key={c} scaleTo={0.96} haptic="select" onPress={() => setText(c)} accessibilityRole="button" style={[styles.preset, text === c && styles.presetOn]}>
            <Text variant="small" color={text === c ? 'sageInk' : 'text'}>{c}</Text>
          </PressableScale>
        ))}
      </View>
      <Field label="Your words" value={text} onChangeText={(t) => setText(t.slice(0, COMPLIMENT_MAX))} placeholder={`Something kind for ${name}…`} multiline maxLength={COMPLIMENT_MAX} />
      <Text variant="caption" color="textMuted">{text.length}/{COMPLIMENT_MAX}</Text>
    </Sheet>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  flex: { flex: 1 },
  card: { overflow: 'visible' },
  head: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  badge: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  message: { marginTop: 2 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.xs },
  action: { alignItems: 'center', gap: 4, flex: 1 },
  actionBubble: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  sheet: { flex: 1, backgroundColor: colors.background },
  sheetBar: { paddingHorizontal: space.md, paddingTop: space.md, alignItems: 'flex-start' },
  sheetBody: { paddingHorizontal: space.lg, paddingTop: space.md, gap: space.md },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  preset: { paddingHorizontal: space.sm, paddingVertical: space.xs, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  presetOn: { backgroundColor: colors.sage, borderColor: colors.sageDeep },
});
