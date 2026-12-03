import { router } from 'expo-router';
import { useEdgeOnlyBackSwipe } from '@/hooks/useEdgeOnlyBackSwipe';
import { useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { FadeIn } from '@/components/FadeIn';
import { Icon } from '@/components/Icon';
import { ScreenHeader, SectionTitle } from '@/components/Misc';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Sheet } from '@/components/Sheet';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { contactEmail } from '@/content/company';
import { ACTION_CARDS, CARDS, ExplainAction, ExplainBlock, ExplainCard, HERO, questions, VERSE } from '@/content/privacyExplained';
import { env } from '@/lib/env';
import { space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';

/**
 * The friendly version of Abide's Privacy Policy: three promises, three
 * cards that open into the detail, common questions, and quick ways to act.
 */
export default function PrivacyExplained() {
  useEdgeOnlyBackSwipe();
  const styles = useThemed(makeStyles);
  const [card, setCard] = useState<ExplainCard | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const faq = questions(contactEmail(env.supportEmail));

  const go = (a: ExplainAction) => {
    setCard(null);
    if (a.to === 'privacy-policy') router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } });
    else router.push(a.to);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Settings" title="Privacy explained" />
      <Surface tone="sage" size="lg">
        <Text variant="title" color="sageInk" accessibilityRole="header">{HERO.title}</Text>
        <Text color="sageInk">{HERO.lead}</Text>
        <View style={styles.promises}>
          {HERO.promises.map((p) => (
            <View key={p} style={styles.promise}>
              <Icon name="check" size={18} color="sageInk" />
              <Text variant="bodyMedium" color="sageInk" style={styles.flex}>{p}</Text>
            </View>
          ))}
        </View>
      </Surface>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards} style={styles.cardsScroll}>
        {CARDS.map((c) => (
          <Surface key={c.id} tone="surfaceRaised" style={styles.card} onPress={() => setCard(c)} accessibilityLabel={c.title} accessibilityHint="Opens more detail">
            <Icon name={c.icon} size={28} color="sageInk" />
            <View style={styles.cardFoot}>
              <Text variant="bodyMedium" style={styles.flex}>{c.title}</Text>
              <Icon name="chevron-right" size={18} color="textMuted" />
            </View>
          </Surface>
        ))}
      </ScrollView>

      <Surface tone="surfaceRaised" style={styles.faq}>
        <Text variant="heading" style={styles.faqTitle}>Your questions answered</Text>
        {faq.map((item, i) => {
          const isOpen = open === i;
          return (
            <View key={item.q} style={styles.faqItem}>
              <PressableScale
                scaleTo={0.99}
                onPress={() => setOpen(isOpen ? null : i)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                style={styles.faqQ}
              >
                <Text variant="bodyMedium" style={styles.flex}>{item.q}</Text>
                <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} color="textMuted" />
              </PressableScale>
              {isOpen && (
                <FadeIn rise={4} style={styles.faqA}>
                  <Blocks blocks={item.blocks} />
                  {item.actions?.map((a) => <Button key={a.label} label={a.label} variant="secondary" onPress={() => go(a)} />)}
                </FadeIn>
              )}
            </View>
          );
        })}
      </Surface>

      <SectionTitle>Stay in control</SectionTitle>
      {ACTION_CARDS.map((a) => (
        <Surface key={a.title} tone="surfaceRaised">
          <View style={styles.actionTop}>
            <View style={styles.flex}>
              <Text variant="bodyMedium">{a.title}</Text>
              <Text variant="small" color="textMuted">{a.body}</Text>
            </View>
            <View style={styles.actionIcon}>
              <Icon name={a.icon} size={24} color="sageInk" />
            </View>
          </View>
          <Button label={a.action.label} onPress={() => go(a.action)} style={styles.actionButton} />
        </Surface>
      ))}

      <Surface tone="lavender">
        <Text variant="verse" color="lavenderInk" center>{VERSE.text}</Text>
        <Text variant="small" color="lavenderInk" center>{VERSE.ref}</Text>
      </Surface>

      <Button label="Read the full Privacy Policy" variant="quiet" onPress={() => go({ label: '', to: 'privacy-policy' })} />
      <Button label="Terms of Use" variant="quiet" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terms' } })} />

      <CardSheet card={card} onClose={() => setCard(null)} onAction={go} />
    </Screen>
  );
}

function Blocks({ blocks }: { blocks: ExplainBlock[] }) {
  const styles = useThemed(makeStyles);
  return (
    <>
      {blocks.map((b, i) =>
        'p' in b ? (
          <Text key={i}>{b.p}</Text>
        ) : (
          <View key={i} style={styles.list}>
            {b.list.map((li) => (
              <View key={li} style={styles.li}>
                <Text color="sageInk">•</Text>
                <Text style={styles.flex}>{li}</Text>
              </View>
            ))}
          </View>
        ),
      )}
    </>
  );
}

function CardSheet({ card, onClose, onAction }: { card: ExplainCard | null; onClose: () => void; onAction: (a: ExplainAction) => void }) {
  return (
    <Sheet visible={!!card} onClose={onClose} eyebrow="Abide privacy" title={card?.title}>
      {card && (
        <>
          <Blocks blocks={card.blocks} />
          <Surface tone="sage">
            <Text variant="eyebrow" color="sageInk">What you can do</Text>
            <Text color="sageInk">{card.youCan}</Text>
          </Surface>
          {card.actions.map((a, i) => (
            <Button key={a.label} label={a.label} variant={i === 0 ? 'primary' : 'secondary'} onPress={() => onAction(a)} />
          ))}
        </>
      )}
    </Sheet>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  flex: { flex: 1 },
  promises: { gap: space.xs, marginTop: space.xs },
  promise: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  cardsScroll: { marginHorizontal: -space.gutter, flexGrow: 0 },
  cards: { gap: space.sm, paddingHorizontal: space.gutter, paddingVertical: space.xxs },
  card: { width: 172, minHeight: 128, justifyContent: 'space-between' },
  cardFoot: { flexDirection: 'row', alignItems: 'flex-end', gap: space.xs },
  faq: { paddingVertical: space.sm, gap: 0 },
  faqTitle: { paddingVertical: space.sm },
  faqItem: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  faqQ: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.md, minHeight: 48 },
  faqA: { gap: space.sm, paddingBottom: space.md },
  list: { gap: space.xs },
  li: { flexDirection: 'row', gap: space.sm },
  actionTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  actionIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center' },
  actionButton: { alignSelf: 'flex-start' },
  sheet: { flex: 1, backgroundColor: colors.background },
  sheetBar: { paddingHorizontal: space.md, paddingTop: space.md, alignItems: 'flex-start' },
  sheetBody: { paddingHorizontal: space.lg, paddingTop: space.md, gap: space.md },
});
