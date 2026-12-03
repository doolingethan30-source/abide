import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ArticleCard, InsightCard, TodayInCycleCard } from '@/components/CycleContent';
import { DailyEncouragementCard } from '@/components/DailyEncouragementCard';
import { PremiumLock } from '@/components/PremiumLock';
import { PremiumTeaser } from '@/components/PremiumTeaser';
import { PlanCard, ReminderInvite, SteadyCard } from '@/components/TodayBits';
import { YourSpaceCard } from '@/components/YourSpace';
import { freshness, insightOfTheWindow, learnArticleOfTheWeek } from '@/domain/contentSchedule';
import { recentLogged } from '@/domain/dailyEncouragement';
import { devotionalFor, PHASE_THEME } from '@/domain/devotionals';
import { needsRestNudge } from '@/domain/encouragement';
import { hasAccess } from '@/domain/features';
import { useCycle } from '@/hooks/useCycle';
import { useCycleDay } from '@/hooks/useCycleDay';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';
import { Icon } from './Icon';
import { SectionTitle } from './Misc';
import { Surface } from './Surface';
import { Text } from './Text';

/**
 * "For today" on Explore: the daily cards that used to fill Today (today in
 * her cycle, devotional, encouragement, her plan, Your Space, the read of the
 * week and so on). Today now keeps only her cycle, verse, calendar and three
 * discover cubes.
 */
export function ExploreToday() {
  const cycle = useCycle();
  const daily = useCycleDay();
  const { premium } = useSubscription();
  const { summary, today, todayLog, profile } = cycle;
  const current = summary.current;
  const recent = recentLogged(cycle.logs, todayLog, today);
  const article = learnArticleOfTheWeek(today);
  const relationshipOn = hasAccess('relationship', premium);

  return (
    <View style={styles.wrap}>
      <SectionTitle>For today</SectionTitle>

      {needsRestNudge(todayLog) && (
        <Surface tone="blush" onPress={() => router.push('/encouragement')} accessibilityHint="Opens rest ideas">
          <View style={styles.row}>
            <Icon name="moon" color="text" />
            <View style={styles.flex}>
              <Text variant="bodyMedium">A gentle nudge to rest</Text>
              <Text variant="small" color="textMuted">You logged a hard body day. Your Sabbath moment is ready when you are.</Text>
            </View>
          </View>
        </Surface>
      )}

      {daily ? <TodayInCycleCard pick={daily.pick} day={daily.day} cycleDay={daily.cycleDay} /> : null}

      {premium && current && <DevotionalTeaser phase={current.phase} cycleDay={current.cycleDay} />}


      {cycle.life.stage === 'menopause' && !hasAccess('life_stages', premium) && (
        <PremiumLock compact title="Understand menopause" body="When to expect it, the hormonal shift explained, signs from your own logs and encouragement for this season." />
      )}

      {premium ? (
        <>
          <DailyEncouragementCard date={today} logged={recent} />
          <PlanCard stage={cycle.life.stage} recent={recent} conditions={profile?.conditions} />
          <YourSpaceCard />
          {current && relationshipOn && (() => {
            const ins = insightOfTheWindow(today, profile?.relationshipStatus ?? null);
            return <InsightCard insight={ins.item} phase={current.phase} fresh={freshness(ins, today)} onPress={() => router.push('/relationship')} />;
          })()}
          <SteadyCard />
        </>
      ) : (
        <PremiumTeaser />
      )}

      <ArticleCard article={article.item} kicker="Learn this week" fresh={freshness(article, today)} locked={!hasAccess('weekly_articles', premium)} />
      <ReminderInvite />
    </View>
  );
}

function DevotionalTeaser({ phase, cycleDay }: { phase: Parameters<typeof devotionalFor>[0]; cycleDay: number }) {
  const d = devotionalFor(phase, cycleDay);
  return (
    <Surface
      tone="sage"
      size="lg"
      onPress={() => router.push({ pathname: '/devotional', params: { id: d.id } })}
      accessibilityLabel={`Today’s devotional: ${d.title}`}
      accessibilityHint="Opens the reading"
    >
      <Text variant="small" color="sageInk">{PHASE_THEME[phase]}</Text>
      <Text variant="heading">{d.title}</Text>
      <Text color="textMuted" numberOfLines={2}>{d.body}</Text>
      <View style={styles.row}>
        <Icon name="book-open" size={16} color="sageInk" />
        <Text variant="smallMedium" color="sageInk">Read today’s devotional</Text>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
});
