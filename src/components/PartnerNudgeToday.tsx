import { usePartnerLink, useShares } from '@/data/partner';
import { useProfile } from '@/data/profile';
import { localISODate } from '@/domain/dates';
import { isAdult } from '@/domain/age';
import { hasAccess } from '@/domain/features';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { NudgeCard } from './Nudges';

/** On her Today screen while she's linked: pokes and compliments with her partner. */
export function PartnerNudgeToday() {
  const profile = useProfile();
  const { premium } = useSubscription();
  const adult = isAdult(profile.data?.birthDate, localISODate());
  const link = usePartnerLink(adult && profile.data?.appRole !== 'partner');
  const linked = link.data?.role === 'owner';
  const shares = useShares(linked);
  if (!linked || !adult || !hasAccess('partner_sharing', premium) || shares.data?.nudges === false) return null;
  return <NudgeCard otherName={link.data?.otherName ?? 'your partner'} tone="lavender" />;
}
