import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSendNudge } from '@/data/nudges';
import { firstNameOf, nudgeErrorMessage, NUDGE_KINDS, pushNote, type NudgeKind } from '@/domain/nudges';
import { usePartnerHome } from '@/hooks/usePartnerHome';
import { useColors } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Glyph } from './Glyph';
import { Icon, type IconName } from './Icon';
import { ComplimentSheet, LoveBurst } from './Nudges';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

const LINKS: { label: string; icon: IconName; href: Href }[] = [
  { label: 'Plan a date', icon: 'calendar', href: '/(partner)/date' },
  { label: 'Pray for her', icon: 'feather', href: '/(partner)/(tabs)/pray' },
  { label: 'Her calendar', icon: 'grid', href: '/(partner)/calendar' },
  { label: 'Love her this week', icon: 'heart', href: '/(partner)/(tabs)/explore' },
];

/**
 * What his + opens: send her a poke, hug, prayer or compliment in one tap,
 * then quick ways into a date idea, prayer and her calendar.
 */
export function PartnerQuickActions({ open, onClose, bottom }: { open: boolean; onClose: () => void; bottom: number }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { wife, sharing } = usePartnerHome();
  const first = firstNameOf(wife) ?? 'her';
  const send = useSendNudge();
  const [note, setNote] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [composing, setComposing] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);

  const close = () => {
    setNote(null);
    onClose();
  };
  const go = (href: Href) => {
    close();
    router.push(href);
  };
  const nudge = (kind: NudgeKind, message?: string) => {
    setNote(null);
    send.mutate(
      { kind, message },
      {
        onSuccess: (r) => {
          setBurst((b) => b + 1);
          const sent = NUDGE_KINDS.find((k) => k.kind === kind)?.sent ?? 'Sent';
          const extra = pushNote(r.push, wife);
          setNote(extra ? `${sent}. ${extra}` : sent);
          setComposing(false);
        },
        onError: (e) => setNote(nudgeErrorMessage(e)),
      },
    );
  };

  return (
    <>
      <Modal visible={open && !composing} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
        <Pressable style={styles.backdrop} onPress={close} accessibilityRole="button" accessibilityLabel="Close" />
        <View style={[styles.sheet, { backgroundColor: c.background, bottom: bottom + space.sm, marginBottom: insets.bottom ? 0 : space.xs }]} accessibilityViewIsModal>
          <View style={styles.head}>
            <Text variant="heading" accessibilityRole="header" style={styles.flex}>{`Show ${first} some love`}</Text>
            <PressableScale onPress={close} accessibilityRole="button" accessibilityLabel="Close" style={styles.close} hitSlop={8}>
              <Icon name="x" size={22} color="textMuted" />
            </PressableScale>
          </View>

          {sharing ? (
            <View style={[styles.love, { backgroundColor: c.primary }]}>
              {NUDGE_KINDS.map((k) => (
                <PressableScale
                  key={k.kind}
                  scaleTo={0.9}
                  haptic="light"
                  disabled={send.isPending}
                  onPress={() => {
                    if (k.kind === 'compliment') {
                      setSheetKey((x) => x + 1);
                      setComposing(true);
                    } else nudge(k.kind);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${k.label} ${first}`}
                  style={styles.loveBtn}
                >
                  <View style={[styles.bubble, { backgroundColor: c.surfaceRaised }]}>
                    <Glyph name={k.glyph} size={24} color="primary" />
                  </View>
                  <Text variant="caption" style={{ color: c.onPrimary }}>{k.label}</Text>
                </PressableScale>
              ))}
            </View>
          ) : (
            <Text color="textMuted">{`Pokes and compliments come back when ${first}’s sharing is on.`}</Text>
          )}
          {!!note && <Text variant="small" color={send.isError ? 'danger' : 'sageInk'} center accessibilityLiveRegion="polite">{note}</Text>}

          <View style={styles.grid}>
            {LINKS.map((l) => (
              <PressableScale
                key={l.label}
                scaleTo={0.95}
                haptic="select"
                onPress={() => go(l.href)}
                accessibilityRole="button"
                accessibilityLabel={l.label}
                style={[styles.tile, { backgroundColor: c.surfaceRaised, borderColor: c.line }]}
              >
                <Icon name={l.icon} size={20} color="primary" />
                <Text variant="smallMedium">{l.label}</Text>
              </PressableScale>
            ))}
          </View>
          <LoveBurst trigger={burst} />
        </View>
      </Modal>
      <ComplimentSheet key={sheetKey} visible={composing} name={first} busy={send.isPending} onClose={() => setComposing(false)} onSend={(m) => nudge('compliment', m)} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(20, 20, 24, 0.45)' },
  sheet: { position: 'absolute', left: space.sm, right: space.sm, borderRadius: radius.xl, padding: space.card, gap: space.md, maxWidth: 560, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  love: { flexDirection: 'row', justifyContent: 'space-around', borderRadius: radius.md, paddingVertical: space.md, paddingHorizontal: space.xs },
  loveBtn: { alignItems: 'center', gap: 6, minWidth: 64 },
  bubble: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  tile: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, borderRadius: radius.sm, borderWidth: StyleSheet.hairlineWidth, minHeight: 56 },
});
