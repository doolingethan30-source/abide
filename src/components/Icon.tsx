import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { ColorName } from '@/theme/tokens';
import { useColors } from '@/theme/ThemeProvider';

export type IconName = ComponentProps<typeof Feather>['name'];

/** Simple line icons only (Feather), per the brief: no emoji, no filled glyphs. */
export function Icon({ name, size = 20, color = 'text' }: { name: IconName; size?: number; color?: ColorName }) {
  const colors = useColors();
  return <Feather name={name} size={size} color={colors[color]} accessibilityElementsHidden importantForAccessibility="no" />;
}
