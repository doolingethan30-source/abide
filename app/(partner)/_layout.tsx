import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { PartnerLive } from '@/components/PartnerLive';
import { useEffect } from 'react';
import { useSharedView } from '@/data/partner';
import { personSeed } from '@/domain/personal';
import { applyUpdatePrefs, loadUpdatePrefs } from '@/lib/push';
import { syncReminders } from '@/lib/reminders';
import { useAuth } from '@/providers/AuthProvider';
import { useColors } from '@/theme/ThemeProvider';
import { usePartnerLink } from '@/data/partner';
import { useStackMotion } from '@/hooks/useStackMotion';
import { followSharedTheme, setPartnerSide } from '@/theme/sharedTheme';

export default function PartnerLayout() {
  const colors = useColors();
  const motion = useStackMotion();
  const { session } = useAuth();
  const view = useSharedView();
  const link = usePartnerLink(true);
  const ownerPremium = link.data ? link.data.ownerPremium : true;
  const v = view.data;
  const seed = personSeed(session?.user.id);
  // His side has its own look (and heading fonts), loaded only here.
  useFonts({ SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold, BarlowCondensed_600SemiBold, BarlowCondensed_700Bold });
  useEffect(() => {
    setPartnerSide(true);
    return () => setPartnerSide(false);
  }, []);
  // His love tips use her name, and her week when she shares her cycle.
  const ctxKey = `${v?.name}|${v?.cycleStart}|${v?.cycleLength}|${v?.periodLength}|${seed}|${ownerPremium}`;
  useEffect(() => {
    const [name, cycleStart, cycleLength, periodLength, , owner] = ctxKey.split('|');
    const num = (x: string) => (x && x !== 'null' && x !== 'undefined' ? Number(x) : null);
    const str = (x: string) => (x && x !== 'null' && x !== 'undefined' ? x : null);
    syncReminders(null, undefined, null, true, true, {
      partner: { seed, name: str(name), cycleStart: str(cycleStart), cycleLength: num(cycleLength), periodLength: num(periodLength), ownerPremium: owner !== 'false' },
    }).catch(() => undefined);
  }, [ctxKey, seed]);
  // Abide on his phone wears her colours, and changes when she changes hers.
  const theme = v?.theme ?? null;
  useEffect(() => {
    followSharedTheme(theme);
  }, [theme]);
  useEffect(() => () => followSharedTheme(null), []);
  // Keep his push address current (tokens can change), if he has updates on.
  useEffect(() => {
    loadUpdatePrefs()
      .then((p) => (p.enabled ? applyUpdatePrefs(p) : undefined))
      .catch(() => undefined);
  }, []);
  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, ...motion.page }} />
      <PartnerLive />
    </>
  );
}
