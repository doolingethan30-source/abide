/**
 * His view of her cycle, rebuilt on his phone from what she shares, with the
 * same maths her app uses, so his ring and calendar match hers.
 */
import { buildDayMarkers, CycleSummary, DayMarkers, FlowLog, summarizeCycle } from './cycle';
import { diffDays, ISODate } from './dates';
import type { SharedView } from './partnerAdvice';

export interface PartnerCycle {
  summary: CycleSummary;
  /** null when she doesn't share her calendar */
  markers: Map<ISODate, DayMarkers> | null;
  loggedDays: Set<ISODate>;
  ovulationDay: number;
}

export function partnerCycle(view: SharedView, today: ISODate): PartnerCycle | null {
  if (!view.cycleStart || !view.cycleLength || !view.periodLength) return null;
  const logs: FlowLog[] = (view.periodDays ?? []).map((date) => ({ date, flow: 'medium' }));
  const summary = summarizeCycle(
    logs,
    { defaultCycleLength: view.cycleLength, defaultPeriodLength: view.periodLength, lastPeriodStartHint: view.cycleStart },
    today,
  );
  if (!summary.current) return null;
  let markers: Map<ISODate, DayMarkers> | null = null;
  if (view.periodDays) {
    markers = buildDayMarkers(summary, logs);
    // Fertile days only when she shares them.
    if (!view.fertileShared) {
      for (const m of markers.values()) {
        m.fertile = false;
        m.ovulation = false;
      }
    }
  }
  return {
    summary,
    markers,
    loggedDays: new Set(view.loggedDays ?? []),
    ovulationDay: diffDays(summary.current.start, summary.current.ovulation) + 1,
  };
}
