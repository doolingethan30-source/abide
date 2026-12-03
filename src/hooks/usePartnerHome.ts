import { usePartnerLink, useSharedView } from '@/data/partner';
import { localISODate } from '@/domain/dates';
import { partnerAdvice } from '@/domain/partnerAdvice';
import { partnerCycle } from '@/domain/partnerCycle';
import { pregnancyWeek, seasonKey } from '@/content/partnerSeasons';

/** What every partner tab needs: the link, her shared view, her name, today's advice and season. */
export function usePartnerHome() {
  const link = usePartnerLink();
  const linked = link.data?.role === 'partner';
  const view = useSharedView(linked);
  const today = localISODate();
  const v = view.data ?? null;
  const wife = link.data?.otherName ?? v?.name ?? 'your partner';
  const her = wife.trim().split(/\s+/)[0] || 'her';
  const sharing = linked && !!link.data?.ownerPremium && !!link.data?.ownerMarried;
  const advice = v && sharing ? partnerAdvice(v, today) : null;
  const pc = v && sharing ? partnerCycle(v, today) : null;
  const current = pc?.summary.current ?? null;
  const pWeek = v?.lifeStage === 'pregnancy' ? pregnancyWeek(v.dueDate, today) : null;
  const season = sharing ? seasonKey({ stage: v?.lifeStage ?? null, phase: current?.phase ?? null, daysUntilPeriod: current?.daysUntilNextPeriod ?? null, pregnancyWeek: pWeek }) : null;
  return { link, linked, sharing, view, v, today, wife, her, advice, pc, current, pWeek, season };
}
