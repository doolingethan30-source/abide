import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Botanical } from '@/components/Botanical';
import { PHASE_TONE } from '@/components/CycleContent';
import { CycleRing } from '@/components/CycleRing';
import { FertileWindowCard, GuideFeature, WatchCard, WeekLoveCard } from '@/components/DailyInsights';
import { Note, PageTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { CycleTimeline, LearnHerCycle, SeasonGuide } from '@/components/SeasonGuide';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { cycleDayFor } from '@/content/cycleDays';
import { nextPeriodLine, PHASE_LABEL } from '@/domain/cycleCopy';
import { formatLong } from '@/domain/dates';
import { cycleNow } from '@/domain/partnerAdvice';
import { herLine } from '@/domain/partnerHome';
import { pickForSummary } from '@/hooks/useCycleDay';
import { usePartnerHome } from '@/hooks/usePartnerHome';
import { useColors } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

/** A numbered chapter heading: a big number, a short title and one line on why it matters. */
function Chapter({ n, title, line, children }: { n: number; title: string; line?: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={styles.chapter}>
      <View style={styles.chapterHead}>
        <Text variant="display" style={[styles.num, { color: c.primary }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {String(n).padStart(2, '0')}
        </Text>
        <View style={styles.flex}>
          <Text variant="heading" accessibilityRole="header">{title}</Text>
          {!!line && <Text variant="small" color="textMuted">{line}</Text>}
        </View>
      </View>
      <View style={[styles.rule, { backgroundColor: c.line }]} />
      {children}
    </View>
  );
}

/**
 * His Explore: a field guide to her, in chapters. Where she is today (high
 * up), today's briefing, this week's game plan, her season in depth, timing,
 * and all four seasons explained.
 */
export default function PartnerExplore() {
  const { season, current, pc, pWeek, advice, her, wife, v, today, view } = usePartnerHome();
  const [guideOpen, setGuideOpen] = useState(false);
  const dayLine = current ? `DAY ${current.cycleDay}` : pWeek ? `WEEK ${pWeek}` : null;
  const nextLine = current ? herLine(nextPeriodLine(current.daysUntilNextPeriod, current.daysLate)) : null;
  const pick = pc && v?.todayShared ? pickForSummary(pc.summary, today) : null;
  const guide = pick ? cycleDayFor(pick.slot) : null;
  const now = v ? cycleNow(v, today) : null;
  let n = 0;

  return (
    <Screen onRefresh={() => view.refetch()} refreshing={view.isRefetching}>
      <PageTitle eyebrow="Explore" title="Know " accent={her} motif="bloom" />
      <Text color="textMuted">Your field guide to {her}: where she is today, what helps, and what’s coming next.</Text>

      {current && pc ? (
        <Surface size="lg" style={styles.ringCard}>
          <Text variant="eyebrow" color="sageInk" center>Her cycle today</Text>
          <CycleRing
            cycleLength={pc.summary.typicalCycleLength}
            periodLength={pc.summary.typicalPeriodLength}
            ovulationDay={pc.ovulationDay}
            cycleDay={current.cycleDay}
            nextLine={nextLine ?? ''}
          />
          <View style={styles.ringText}>
            <Text variant="title" center>{PHASE_LABEL[current.phase]}</Text>
            {!!nextLine && <Text color="textMuted" center>{nextLine}</Text>}
          </View>
          <CycleTimeline cycleLength={pc.summary.typicalCycleLength} periodLength={pc.summary.typicalPeriodLength} ovulationDay={pc.ovulationDay} cycleDay={current.cycleDay} phase={current.phase} />
        </Surface>
      ) : (
        <Surface tone="lavender" size="lg">
          <Botanical motif="bloom" size={84} tone="lavender" />
          <Text variant="heading">Understand what {her} is going through</Text>
          <Text color="textMuted">When {her} shares her cycle with you, you’ll see where she is each day: what her body is doing, how she may feel, and how to help. Until then, learn her cycle below.</Text>
        </Surface>
      )}

      {guide && pick && current && (
        <Chapter n={++n} title="Today’s briefing" line="What her body may be doing today.">
          <GuideFeature
            tone={PHASE_TONE[pick.phase]}
            fresh={`Today in her cycle · Day ${current.cycleDay}`}
            title={guide.title}
            lead={guide.body.split(/(?<=\.)\s/).slice(0, 2).join(' ')}
            rest={guide.body}
            day={guide}
            open={guideOpen}
            onToggle={() => setGuideOpen(!guideOpen)}
          />
        </Chapter>
      )}

      {advice && (
        <Chapter n={++n} title="This week’s game plan" line="Small, practical ways to love her well.">
          <WeekLoveCard eyebrow={`${wife} · ${advice.season}`} title="How to love her this week" summary={advice.summary} actions={advice.actions} />
        </Chapter>
      )}

      {season && (
        <Chapter n={++n} title="Her season, in depth" line="Her body, her heart, how to help and what to avoid.">
          <SeasonGuide season={season} dayLine={dayLine} />
          {advice?.watchFor && <WatchCard items={advice.watchFor} />}
        </Chapter>
      )}

      {now?.fertileStart && now.fertileEnd && (
        <Chapter n={++n} title="Timing" line="Her estimated fertile window this cycle.">
          <FertileWindowCard
            start={now.fertileStart}
            end={now.fertileEnd}
            startLabel={formatLong(now.fertileStart)}
            endLabel={formatLong(now.fertileEnd)}
            caption="An estimate only. It can’t confirm fertility or infertility and isn’t contraception."
          />
        </Chapter>
      )}

      <Chapter n={++n} title="The four seasons" line="Each part of her cycle, with what helps. Tap one to learn more.">
        <LearnHerCycle current={season} />
      </Chapter>

      <Note>Every body is different. This is general guidance, not a diagnosis.</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  ringCard: { alignItems: 'center', gap: space.md },
  ringText: { gap: 2 },
  chapter: { gap: space.sm, marginTop: space.sm },
  chapterHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  num: { fontSize: 44, lineHeight: 48, minWidth: 58 },
  rule: { height: StyleSheet.hairlineWidth * 2 },
});
