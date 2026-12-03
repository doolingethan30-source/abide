import { StyleSheet, View } from 'react-native';
import { useIsOnline } from '@/lib/network';
import { space } from '@/theme/tokens';
import { Text } from './Text';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

export function OfflineBanner() {
  const styles = useThemed(makeStyles);
  const online = useIsOnline();
  if (online) return null;
  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text variant="small" color="lavenderInk" center>
        You’re offline. You can read what’s already loaded; changes will need a connection to save.
      </Text>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  banner: { backgroundColor: colors.lavender, paddingVertical: space.xs, paddingHorizontal: space.md },
});
