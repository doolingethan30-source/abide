import { Stack } from 'expo-router';
import { useColors } from '@/theme/ThemeProvider';
import { useStackMotion } from '@/hooks/useStackMotion';

export default function AuthLayout() {
  const colors = useColors();
  const motion = useStackMotion();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, ...motion.page }} />;
}
