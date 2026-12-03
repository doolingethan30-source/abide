import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chips } from '@/components/Chips';
import { BreathGuide } from '@/components/BreathGuide';
import { Gear, MoveCard } from '@/components/MoveCard';
import { Button } from '@/components/Button';
import { router } from 'expo-router';
import { MOVE_BY_ID } from '@/content/exercises';
import { FadeIn } from '@/components/FadeIn';
import { Icon } from '@/components/Icon';
import { Kicker } from '@/components/DailyInsights';
import { toneColors } from '@/components/InsightArt';
import { EmptyState } from '@/components/States';
import { Note, ScreenHeader } from '@/components/Misc';
import { withPremium } from '@/components/withPremium';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Sheet } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { VerseCard } from '@/components/VerseCard';
import { Tip, TIP_CATEGORIES, TipCategory } from '@/content/tips';
import { TIP_DETAILS } from '@/content/tipDetails';
import { MEDICAL_DISCLAIMER, PHASE_LABEL } from '@/domain/cycleCopy';
import { CategoryFilter, categoryLabel, groupTips, PHASE_FILTERS, PhaseFilter, tipsFor } from '@/domain/tips';
import { useCycle } from '@/hooks/useCycle';
import { withAlpha } from '@/theme/glass';
import { useTheme, useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';

const TONE: Record<TipCategory, 'sage' | 'blush' | 'lavender'> = { food: 'sage', move: 'blush', rest: 'lavender', soul: 'blush' };

function TipTile({ tip, onPress, delay }: { tip: Tip; onPress: () => void; delay: number }) {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const t = toneColors(c, TONE[tip.category]);
  return (
    <FadeIn delay={delay} style={styles.cell}>
      <PressableScale scaleTo={0.95} haptic="select" onPress={onPress} accessibilityRole="button" accessibilityLabel={`${tip.title}. ${tip.short}`} style={[styles.tile, { backgroundColor: t.from, borderColor: withAlpha(t.ink, 0.12) }]}>
        <View style={[styles.glow, { backgroundColor: t.tint }]} />
        <View style={[styles.iconWrap, { backgroundColor: withAlpha(c.surfaceRaised, 0.8) }]}>
          <Icon name={tip.icon} size={24} color={TONE[tip.category] === 'sage' ? 'sageInk' : TONE[tip.category] === 'lavender' ? 'lavenderInk' : 'blushDeep'} />
        </View>
        <Text variant="smallMedium" style={styles.tileText} numberOfLines={3}>{tip.title}</Text>
      </PressableScale>
    </FadeIn>
  );
}

/** Ideas for food, movement, rest and soul, filtered by where she is in her cycle. */
function Tips() {
  const styles = useThemed(makeStyles);
  const { solid: c } = useTheme();
  const { summary } = useCycle();
  const now = summary.current?.phase ?? null;
  const [phase, setPhase] = useState<PhaseFilter>(now ?? 'all');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [open, setOpen] = useState<Tip | null>(null);
  const [shown, setShown] = useState<Tip | null>(null);
  const [gear, setGear] = useState<Gear>('body');
  if (open && open !== shown) setShown(open);

  const groups = groupTips(tipsFor(phase, category));
  const t = shown ? toneColors(c, TONE[shown.category]) : null;
  const detail = shown ? TIP_DETAILS[shown.id] : undefined;
  let i = 0;
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Your cycle" title="Tips for every season" subtitle="Small, kind ideas for what to eat, how to move, when to rest and how to tend your heart." />

      <Chips
        label="Part of your cycle"
        multiple={false}
        tone="lavender"
        options={PHASE_FILTERS.map((f) => ({ id: f.id, label: f.id === now ? `${f.label} · now` : f.label }))}
        selected={[phase]}
        onChange={(s) => setPhase((s[0] as PhaseFilter) ?? 'all')}
      />
      <Chips
        label="Kind of idea"
        multiple={false}
        tone="sage"
        options={[{ id: 'all', label: 'Everything' }, ...TIP_CATEGORIES.map((x) => ({ id: x.id, label: x.label }))]}
        selected={[category]}
        onChange={(s) => setCategory((s[0] as CategoryFilter) ?? 'all')}
      />
      {phase !== 'all' && now === phase && (
        <Text variant="small" color="textMuted">Showing ideas for where you are now: {PHASE_LABEL[phase].toLowerCase()}.</Text>
      )}

      {groups.length === 0 && <EmptyState icon="search" title="Nothing here yet" body="Try another part of your cycle." />}
      {groups.map((g) => (
        <View key={g.id} style={styles.group}>
          <Kicker tone={TONE[g.id]}>{g.label}</Kicker>
          <View style={styles.grid}>
            {g.tips.map((tip) => (
              <TipTile key={tip.id} tip={tip} delay={Math.min(i++, 9) * 45} onPress={() => setOpen(tip)} />
            ))}
          </View>
        </View>
      ))}

      <Note>{MEDICAL_DISCLAIMER}</Note>

      <Sheet visible={!!open} onClose={() => setOpen(null)} eyebrow={shown ? categoryLabel(shown.category) : undefined} title={shown?.title}>
        {shown && t && (
          <View style={styles.detail}>
            <View style={[styles.hero, { backgroundColor: t.from }]}>
              <View style={[styles.heroIcon, { backgroundColor: withAlpha(c.surfaceRaised, 0.85) }]}>
                <Icon name={shown.icon} size={34} color={TONE[shown.category] === 'sage' ? 'sageInk' : TONE[shown.category] === 'lavender' ? 'lavenderInk' : 'blushDeep'} />
              </View>
              <Text variant="heading" style={styles.heroText}>{shown.short}</Text>
            </View>
            {detail && (
              <View style={[styles.timeChip, { backgroundColor: t.from }]}>
                <Icon name="clock" size={14} color="textMuted" />
                <Text variant="smallMedium">{detail.time}</Text>
              </View>
            )}
            {detail?.breath && <BreathGuide />}
            {detail && (
              <>
                <Text variant="eyebrow" style={{ color: t.ink }}>How to</Text>
                {detail.how.map((step, n) => (
                  <View key={step} style={styles.step}>
                    <View style={[styles.stepNum, { backgroundColor: t.from }]}>
                      <Text variant="smallMedium" style={{ color: t.ink }}>{n + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}
              </>
            )}
            {shown.category === 'food' && (
              <Button label="What to eat, by cycle and feeling" variant="secondary" onPress={() => { setOpen(null); router.push('/eat'); }} />
            )}
            {detail?.moves && (
              <>
                <Text variant="eyebrow" style={{ color: t.ink }}>Try these</Text>
                <Chips
                  label="What you have"
                  multiple={false}
                  tone="sage"
                  options={[{ id: 'body', label: 'Just my body' }, { id: 'weights', label: 'I have weights' }]}
                  selected={[gear]}
                  onChange={(g) => setGear((g[0] as Gear) ?? 'body')}
                />
                {detail.moves.map((id) => MOVE_BY_ID[id]).filter(Boolean).map((m) => (
                  <MoveCard key={m.id} move={m} gear={gear} tone={TONE[shown.category]} />
                ))}
                <Button label="Today’s workout, different every day" variant="secondary" onPress={() => { setOpen(null); router.push('/move'); }} />
              </>
            )}
            <Text variant="eyebrow" style={{ color: t.ink }}>Why it may help</Text>
            <Text>{shown.why}</Text>
            <View style={[styles.faith, { backgroundColor: shown.category === 'soul' ? c.lavender : t.from }]}>
              <Text variant="eyebrow" style={{ color: shown.category === 'soul' ? c.lavenderInk : t.ink }}>{shown.category === 'soul' ? 'For your heart' : 'A real note'}</Text>
              <Text variant="verse">{shown.withGod}</Text>
            </View>
            <Text variant="eyebrow" style={{ color: t.ink }}>Suits</Text>
            <View style={styles.pills}>
              {shown.phases.map((p) => (
                <View key={p} style={[styles.pill, { backgroundColor: t.from }]}>
                  <Text variant="smallMedium">{PHASE_LABEL[p]}</Text>
                </View>
              ))}
            </View>
            {shown.passageId && shown.category === 'soul' && <VerseCard passageId={shown.passageId} title="A verse for this" tone="lavender" />}
            <Note>Every body is different. If something doesn’t feel right for you, leave it. This is general guidance, not medical advice.</Note>
          </View>
        )}
      </Sheet>
    </Screen>
  );
}

const makeStyles = (c: Palette) => StyleSheet.create({
  group: { gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: '30.6%' },
  tile: { minHeight: 118, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: space.sm, alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden' },
  glow: { position: 'absolute', right: -18, top: -18, width: 64, height: 64, borderRadius: 32, opacity: 0.55 },
  iconWrap: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  tileText: { textAlign: 'center', lineHeight: 18 },
  detail: { gap: space.sm },
  hero: { borderRadius: radius.lg, padding: space.cardLg, gap: space.sm, alignItems: 'flex-start' },
  heroIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  heroText: { fontSize: 22, lineHeight: 30 },
  faith: { borderRadius: radius.md, padding: space.md, gap: 4 },
  timeChip: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  step: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  stepNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepText: { flex: 1 },
  exercise: { borderRadius: radius.lg, padding: space.sm, flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  exerciseArt: { borderRadius: radius.md, padding: 4 },
  exerciseText: { flex: 1, gap: 2 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill },
});

export default withPremium(Tips, 'tips', { title: 'Tips for every season', body: 'Small, kind ideas for what to eat, how to move, when to rest and how to tend your heart.' });
