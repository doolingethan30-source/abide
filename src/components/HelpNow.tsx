import { useState } from 'react';
import { Linking, Modal, StyleSheet, View } from 'react-native';
import { EMERGENCY_ZA } from '@/domain/encouragement';
import { POSTNATAL_SUPPORT } from '@/domain/postpartum';
import { radius, space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { Button } from './Button';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

const call = (phone: string) => Linking.openURL(`tel:${phone}`).catch(() => undefined);

/**
 * Urgent help, reachable without unlocking, signing in or paying: Abide's
 * privacy features must never stand between her and help.
 */
export function HelpNowButton({ label = 'Need help now?' }: { label?: string }) {
  const styles = useThemed(makeStyles);
  const [open, setOpen] = useState(false);
  const lines = [{ name: EMERGENCY_ZA.label, detail: 'Police, ambulance and fire', phone: EMERGENCY_ZA.phone }, ...POSTNATAL_SUPPORT.filter((s) => s.phone)];
  return (
    <>
      <PressableScale onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={label} hitSlop={8} style={styles.link}>
        <Icon name="life-buoy" size={16} color="sageInk" />
        <Text variant="smallMedium" color="sageInk">{label}</Text>
      </PressableScale>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.scrim}>
          <View style={styles.sheet} accessibilityViewIsModal>
            <Text variant="heading" accessibilityRole="header">You don’t have to face this alone</Text>
            <Text color="textMuted">If you or someone else is in danger, call now. These work without unlocking Abide.</Text>
            {lines.map((l) => (
              <PressableScale key={l.phone} onPress={() => call(l.phone)} accessibilityRole="button" accessibilityLabel={`Call ${l.name}, ${l.phone}`} style={styles.line}>
                <Icon name="phone" size={18} color="sageInk" />
                <View style={styles.flex}>
                  <Text variant="bodyMedium">{l.name}</Text>
                  <Text variant="small" color="textMuted">{l.detail} · {l.phone}</Text>
                </View>
              </PressableScale>
            ))}
            <Text variant="small" color="textMuted" center>“The Lord is near to the brokenhearted.” Psalm 34:18</Text>
            <Button label="Close" variant="secondary" onPress={() => setOpen(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, alignSelf: 'center', paddingVertical: space.xs },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end', padding: space.md },
  sheet: { backgroundColor: colors.background, borderRadius: radius.xl, padding: space.lg, gap: space.md },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surfaceRaised, borderRadius: radius.md, padding: space.md },
  flex: { flex: 1 },
});
