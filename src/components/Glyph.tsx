import Svg, { Circle, Path } from 'react-native-svg';
import { useColors } from '@/theme/ThemeProvider';
import type { ColorName } from '@/theme/tokens';

/**
 * A few icons Feather doesn't have, drawn to match it exactly (24 × 24,
 * 2px round strokes) so the icon set stays consistent: the poke, hug,
 * prayer and compliment icons, and a filled star for ratings.
 */
export type GlyphName = 'poke' | 'hug' | 'pray' | 'sparkle' | 'star-filled';

export function Glyph({ name, size = 22, color = 'text' }: { name: GlyphName; size?: number; color?: ColorName }) {
  const c = useColors()[color];
  const s = { stroke: c, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'poke' && (
        <>
          <Circle cx={12} cy={12} r={2.5} fill={c} />
          <Path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9" {...s} />
          <Path d="M4.2 4.2a11 11 0 0 0 0 15.6M19.8 4.2a11 11 0 0 1 0 15.6" {...s} opacity={0.55} />
        </>
      )}
      {name === 'hug' && (
        <>
          <Path d="M12 17.5l-3.6-3.4a2.4 2.4 0 1 1 3.6-3.1 2.4 2.4 0 1 1 3.6 3.1Z" {...s} />
          <Path d="M5 8c-2.4 2.6-2.4 6.8.3 9.6M19 8c2.4 2.6 2.4 6.8-.3 9.6" {...s} />
        </>
      )}
      {name === 'pray' && (
        <>
          <Path d="M11.4 3.2c-1.9 1.3-3 3.9-3 6.9v4.6l-3.3 3.9 2 1.9 4.3-3.6Z" {...s} />
          <Path d="M12.6 3.2c1.9 1.3 3 3.9 3 6.9v4.6l3.3 3.9-2 1.9-4.3-3.6Z" {...s} />
        </>
      )}
      {name === 'sparkle' && (
        <>
          <Path d="M11 3l1.7 5.3L18 10l-5.3 1.7L11 17l-1.7-5.3L4 10l5.3-1.7Z" {...s} />
          <Path d="M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z" {...s} strokeWidth={1.6} />
        </>
      )}
      {name === 'star-filled' && <Path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.7 3 1.1-6.4L2.8 9.5l6.4-.9Z" fill={c} stroke={c} strokeWidth={1.5} strokeLinejoin="round" />}
    </Svg>
  );
}
