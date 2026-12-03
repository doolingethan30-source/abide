import { useEffect } from 'react';
import { Platform } from 'react-native';
import { ensureNudgePush } from '@/lib/push';

/** While linked, make sure this phone can receive pokes and compliments. */
export function useNudgePushSetup(linked: boolean) {
  useEffect(() => {
    if (!linked || Platform.OS === 'web') return;
    ensureNudgePush().catch(() => undefined);
  }, [linked]);
}
