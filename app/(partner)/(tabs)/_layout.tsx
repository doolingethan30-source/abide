import { Tabs } from 'expo-router';
import { FloatingTabs, type TabSpec } from '@/components/FloatingTabs';
import { PartnerQuickActions } from '@/components/PartnerQuickActions';

const TABS: TabSpec = {
  index: { label: 'Her day', icon: 'sun' },
  explore: { label: 'Explore', icon: 'compass' },
  love: { label: 'Love', icon: 'plus', plus: true, hint: 'Send her a poke, hug, prayer or compliment, or plan a date' },
  pray: { label: 'Pray', icon: 'feather' },
  me: { label: 'Me', icon: 'user' },
};

/** His tabs: her day, exploring her cycle, (+) show her love, praying for her, and his own space. */
export default function PartnerTabs() {
  return (
    <FloatingTabs tabs={TABS} quick={PartnerQuickActions}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="love" />
      <Tabs.Screen name="pray" />
      <Tabs.Screen name="me" />
    </FloatingTabs>
  );
}
