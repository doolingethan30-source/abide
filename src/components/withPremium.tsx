import type { ComponentType, ReactNode } from 'react';
import type { Feature } from '@/domain/features';
import { useAccess, useSubscription } from '@/providers/SubscriptionProvider';
import { ScreenHeader } from './Misc';
import { PremiumLock } from './PremiumLock';
import { Screen } from './Screen';
import { Loading } from './States';
import { Text } from './Text';

interface LockCopy {
  title: string;
  body: string;
  /** a tab screen (no back button) */
  tab?: boolean;
  /** shown to everyone, e.g. urgent-help numbers */
  safety?: ReactNode;
}

/** A Premium screen: the real screen with access, a short locked preview without. */
export function withPremium<P extends object>(Screen_: ComponentType<P>, feature: Feature, copy: LockCopy) {
  function Gated(props: P) {
    const can = useAccess();
    const { loading } = useSubscription();
    if (loading) return <Loading />;
    if (can(feature)) return <Screen_ {...props} />;
    return (
      <Screen edges={copy.tab ? ['top'] : ['top', 'bottom']}>
        {copy.tab ? <Text variant="title" accessibilityRole="header">{copy.title}</Text> : <ScreenHeader title={copy.title} />}
        <PremiumLock title={copy.title} body={copy.body} safety={copy.safety} />
      </Screen>
    );
  }
  Gated.displayName = `Premium(${Screen_.displayName ?? Screen_.name})`;
  return Gated;
}
