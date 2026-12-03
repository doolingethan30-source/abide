import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { GradientCard } from '@/components/GradientCard';
import { Icon, type IconName } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { PHASE_FOOD } from '@/content/foodGuide';
import { usePartnerLink } from '@/data/partner';
import { useProfile } from '@/data/profile';
import { isAdult } from '@/domain/age';
import { CONDITION_GUIDES } from '@/domain/conditions';
import { MEDICAL_DISCLAIMER, PHASE_LABEL } from '@/domain/cycleCopy';
import { localISODate } from '@/domain/dates';
import type { Feature } from '@/domain/features';
import { resourcesForToday } from '@/domain/resources';
import { songMoodLabel } from '@/domain/songs/moods';
import { STEADY_FEELINGS } from '@/domain/steady';
import { tipsFor } from '@/domain/tips';
import { workoutFor } from '@/domain/workout';
import { useCycle } from '@/hooks/useCycle';
import { usePersonal } from '@/hooks/usePersonal';
import { useAccess } from '@/providers/SubscriptionProvider';
import { useColors } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { HIT, radius, space } from '@/theme/tokens';

type Tint = 'sage' | 'blush' | 'lavender' | 'surfaceRaised';
const inkFor = (c: Palette, t: Tint) => (t === 'sage' ? c.sageInk : t === 'blush' ? c.blushDeep : t === 'lavender' ? c.lavenderInk : c.textMuted);

/** A small "Premium" lock, shown on anything she'd need Premium to open. */
function Locked({ color }: { color: string }) {
  return (
    <View style={styles.lock} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Icon name="lock" size={12} color="textMuted" />
      <Text variant="caption" style={{ color }}>Premium</Text>
    </View>
  );
}

/** A wide card with an icon, for today's workout and food. */
function BigCard({ icon, tint, kicker, title, detail, href }: { icon: IconName; tint: Tint; kicker: string; title: string; detail: string; href: Href }) {
  const c = useColors();
  const ink = inkFor(c, tint);
  return (
    <PressableScale
      scaleTo={0.98}
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={`${kicker}. ${title}. ${detail}`}
      style={[styles.big, { backgroundColor: c[tint] }]}
    >
      <View style={[styles.bigIcon, { backgroundColor: c.surfaceRaised }]}>
        <Icon name={icon} size={26} color={tint === 'sage' ? 'sageInk' : tint === 'blush' ? 'blushDeep' : 'lavenderInk'} />
      </View>
      <View style={styles.flex}>
        <Text variant="caption" style={{ color: ink }}>{kicker}</Text>
        <Text variant="heading">{title}</Text>
        <Text variant="small" style={{ color: ink }} numberOfLines={2}>{detail}</Text>
      </View>
      <Icon name="chevron-right" size={20} color="textMuted" />
    </PressableScale>
  );
}

interface TileItem { key: string; kicker?: string; label: string; detail?: string; href: Href; tint: Tint; feature?: Feature; icon?: IconName }

function Tiles({ items }: { items: TileItem[] }) {
  const c = useColors();
  const can = useAccess();
  return (
    <View style={styles.grid}>
      {items.map((t) => {
        const locked = !!t.feature && !can(t.feature);
        const ink = inkFor(c, t.tint);
        return (
          <PressableScale
            key={t.key}
            scaleTo={0.97}
            onPress={() => router.push(t.href)}
            accessibilityRole="button"
            accessibilityLabel={`${t.kicker ? `${t.kicker}. ` : ''}${t.label}${t.detail ? `. ${t.detail}` : ''}${locked ? '. Premium' : ''}`}
            style={[styles.tile, { backgroundColor: c[t.tint] }, t.tint === 'surfaceRaised' && { borderColor: c.line, borderWidth: StyleSheet.hairlineWidth }]}
          >
            {!!t.icon && <Icon name={t.icon} size={20} color={t.tint === 'sage' ? 'sageInk' : t.tint === 'blush' ? 'blushDeep' : t.tint === 'lavender' ? 'lavenderInk' : 'primary'} />}
            {!!t.kicker && <Text variant="caption" style={{ color: ink }}>{t.kicker}</Text>}
            <Text variant="bodyMedium" numberOfLines={2}>{t.label}</Text>
            {!!t.detail && <Text variant="caption" style={{ color: ink }} numberOfLines={2}>{t.detail}</Text>}
            {locked && <Locked color={ink} />}
          </PressableScale>
        );
      })}
    </View>
  );
}

/**
 * Your Space: everything tied to her cycle, in one place, changing as she
 * moves through the month. Body first (movement, food, guides), then her
 * heart and faith, then love and life. Open to everyone; the Premium parts
 * show a small lock and open their own preview.
 */
export default function YourSpace() {
  const c = useColors();
  const can = useAccess();
  const { summary } = useCycle();
  const profile = useProfile();
  const { needs, seed, today } = usePersonal();
  const current = summary.current;
  const phase = current?.phase ?? null;
  const workout = workoutFor(localISODate(), phase);
  const food = phase ? PHASE_FOOD[phase] : null;
  const tipCount = tipsFor(phase ?? 'all', 'all').length;
  const read = resourcesForToday(needs, today, seed).recommended;
  const feeling = STEADY_FEELINGS.find((f) => f.id === needs.steady[0])?.label;
  const adult = isAdult(profile.data?.birthDate, localISODate());
  const married = profile.data?.relationshipStatus === 'married';
  const link = usePartnerLink(adult);
  // A real first name reads warmly ("What Ethan can see"); otherwise keep it lower-case.
  const otherName = link.data?.otherName?.trim() || null;
  const partnerName = link.data ? (otherName && !/^your /i.test(otherName) ? otherName : 'your partner') : null;
  const steadyLocked = !can('steady');

  const body: TileItem[] = [
    { key: 'guide', kicker: 'Your phase guide', label: phase ? PHASE_LABEL[phase] : 'Your cycle, explained', detail: '1 min read + quiz', href: phase ? { pathname: '/phases/[id]', params: { id: phase } } : '/phases', tint: 'surfaceRaised' },
    { key: 'tips', kicker: 'Tips for this season', label: 'Food, move, rest, soul', detail: `${tipCount} tips`, href: '/tips', tint: 'surfaceRaised' },
    { key: 'symptoms', kicker: 'For what you logged', label: 'Body and mood guides', detail: needs.reason || undefined, href: '/symptoms', tint: 'surfaceRaised' },
    { key: 'read', kicker: 'A read for today', label: read.title, href: '/resources', tint: 'surfaceRaised' },
    { key: 'patterns', kicker: 'Over time', label: 'Your patterns', detail: 'Cycles, moods and symptoms', href: '/insights', tint: 'surfaceRaised', feature: 'insights' },
    ...(profile.data?.conditions ?? []).map((id): TileItem => ({
      key: `condition-${id}`, kicker: 'Your health', label: CONDITION_GUIDES[id].name, detail: 'Support and your record', href: { pathname: '/conditions/[id]', params: { id } }, tint: 'surfaceRaised',
    })),
  ];

  const heart: TileItem[] = [
    { key: 'songs', icon: 'music', label: 'Worship for today', detail: `For feeling ${songMoodLabel(needs.songMoods[0]).toLowerCase()}`, href: '/songs', tint: 'lavender', feature: 'worship_songs' },
    { key: 'plans', icon: 'sun', label: 'Reading plans', detail: 'Short plans for your season', href: '/plans', tint: 'blush', feature: 'reading_plans' },
    { key: 'faithfulness', icon: 'feather', label: 'God’s faithfulness', detail: 'Answered prayers', href: '/faithfulness', tint: 'sage', feature: 'prayer_requests' },
    { key: 'verses', icon: 'bookmark', label: 'Saved verses', detail: 'Words you’ve kept', href: '/verses', tint: 'lavender', feature: 'saved_verses' },
  ];

  const love: TileItem[] = [
    { key: 'relationship', icon: 'heart', label: married ? 'Your marriage this week' : 'Relationships', detail: married ? 'Guidance for the two of you' : 'Wisdom for where you are', href: '/relationship', tint: 'blush', feature: 'relationship' },
    ...(adult
      ? [
          { key: 'partner', icon: 'user-plus' as IconName, label: partnerName ? `What ${partnerName} can see` : 'Share with my partner', detail: partnerName ? 'You choose, and can change it' : 'Send an invite', href: '/partner' as Href, tint: 'sage' as Tint, feature: 'partner_sharing' as Feature },
          { key: 'desire', icon: 'lock' as IconName, label: 'Desire, God’s way', detail: 'Honest and private', href: '/desire' as Href, tint: 'lavender' as Tint },
        ]
      : []),
  ];

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader
        eyebrow={current ? `Day ${current.cycleDay} · ${PHASE_LABEL[current.phase]}` : 'For you'}
        title="Your Space"
        subtitle="Everything for this part of your cycle, in one place. It changes as you move through the month."
      />

      <SectionTitle>Your body this week</SectionTitle>
      <BigCard icon="activity" tint="sage" kicker={`Today’s movement · ${workout.moves.length} moves`} title={workout.title} detail={workout.moves.slice(0, 3).map((m) => m.name).join(', ') + (workout.moves.length > 3 ? ` and ${workout.moves.length - 3} more` : '')} href="/move" />
      <BigCard
        icon="coffee"
        tint="blush"
        kicker="What to eat"
        title={food ? food.title : 'Food for every phase'}
        detail={food ? food.foods.slice(0, 3).map((f) => f.food).join(' · ') : 'Ideas by phase and by how you feel'}
        href="/eat"
      />
      <Tiles items={body} />

      <SectionTitle>Your heart</SectionTitle>
      <GradientCard
        onPress={() => router.push('/steady')}
        accessibilityLabel={`Steady my heart. One minute. ${feeling ? `For feeling ${feeling.toLowerCase()}` : 'Feeling anxious? Breathe with God'}${steadyLocked ? '. Premium' : ''}`}
      >
        <View style={styles.heroTop}>
          <Text variant="eyebrow" style={{ color: c.onPrimary }}>Steady my heart · 1 min</Text>
          {steadyLocked && <Icon name="lock" size={14} color="onPrimary" />}
        </View>
        <Text variant="heading" style={{ color: c.onPrimary }}>
          {feeling ? `Feeling ${feeling.toLowerCase()}? Breathe with God.` : 'Feeling anxious? Breathe with God.'}
        </Text>
      </GradientCard>
      <Tiles items={heart} />

      <SectionTitle>Love and life</SectionTitle>
      <Tiles items={love} />

      <Note>{MEDICAL_DISCLAIMER}</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  big: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, minHeight: HIT + 40 },
  bigIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tile: { flexBasis: '46%', flexGrow: 1, minHeight: 112, padding: space.md, gap: 4, borderRadius: radius.md },
  lock: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 'auto', paddingTop: space.xxs },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
