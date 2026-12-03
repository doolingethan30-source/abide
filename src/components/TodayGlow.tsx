import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { BACKGROUNDS } from '@/content/photos';
import { useTheme } from '@/theme/ThemeProvider';

/** Two soft glows of colour behind the top of Today. Decorative only. */
export function TodayGlow() {
  const { solid: c, scheme, active } = useTheme();
  const dark = scheme === 'dark';
  if (BACKGROUNDS.length > 0 || active.sky) return null; // a photo, or a photo theme's sky, is showing instead
  return (
    <View pointerEvents="none" style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={420} height={420} style={styles.svg}>
        <Defs>
          <RadialGradient id="g1" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={c.blush} stopOpacity={dark ? 0.22 : 0.85} />
            <Stop offset="1" stopColor={c.blush} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="g2" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={c.lavender} stopOpacity={dark ? 0.2 : 0.9} />
            <Stop offset="1" stopColor={c.lavender} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={110} cy={120} r={190} fill="url(#g1)" />
        <Circle cx={330} cy={250} r={150} fill="url(#g2)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: -120, left: -40, width: 420, height: 420 },
  svg: { position: 'absolute' },
});
