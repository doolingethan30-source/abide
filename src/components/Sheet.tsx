import { ReactNode } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { space } from '@/theme/tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

/**
 * Abide's one bottom sheet: slides up as an iOS page sheet, with a grabber,
 * a round close button, an optional eyebrow and serif title, scrolling
 * content and an optional footer pinned to the bottom (for a main button).
 */
export function Sheet({
  visible,
  onClose,
  title,
  eyebrow,
  children,
  footer,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const styles = useThemed(makeStyles);
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.sheet, Platform.OS === 'android' && { paddingTop: insets.top }]}>
        <View style={styles.grabber} />
        <View style={styles.bar}>
          <View style={styles.flex} />
          <PressableScale onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} scaleTo={0.9} style={styles.close}>
            <Icon name="x" size={20} />
          </PressableScale>
        </View>
        <ScrollView contentContainerStyle={[styles.body, { paddingBottom: (footer ? space.md : insets.bottom + space.xl) }]} keyboardShouldPersistTaps="handled">
          {!!eyebrow && <Text variant="eyebrow" color="sageInk">{eyebrow}</Text>}
          {!!title && <Text variant="title" accessibilityRole="header">{title}</Text>}
          {children}
        </ScrollView>
        {footer && <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>{footer}</View>}
      </View>
    </Modal>
  );
}

const makeStyles = (c: Palette) => StyleSheet.create({
  flex: { flex: 1 },
  sheet: { flex: 1, backgroundColor: c.background },
  grabber: { alignSelf: 'center', width: 38, height: 5, borderRadius: 3, backgroundColor: c.line, marginTop: space.xs },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, paddingTop: space.xs },
  close: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface },
  body: { paddingHorizontal: space.gutter, paddingTop: space.xs, gap: space.md },
  footer: { paddingHorizontal: space.gutter, paddingTop: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line, backgroundColor: c.background },
});
