import { Tabs } from 'expo-router';
import { FloatingTabs, type TabSpec } from '@/components/FloatingTabs';
import { QuickActions } from '@/components/QuickActions';

const TABS: TabSpec = {
  index: { label: 'Today', icon: 'sun' },
  explore: { label: 'Explore', icon: 'compass' },
  log: { label: 'Log', icon: 'plus', plus: true, hint: 'Log today, a workout, what to eat and more. Press and hold to log today straight away' },
  prayer: { label: 'Prayer', icon: 'feather' },
  me: { label: 'Me', icon: 'user' },
};

/**
 * Today · Explore · (+) · Prayer · Me. The centre button opens quick actions
 * (log today first). Insights lives in Explore as "Your patterns", so it has
 * no tab of its own.
 */
export default function TabsLayout() {
  return (
    <FloatingTabs tabs={TABS} quick={QuickActions}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="log" />
      <Tabs.Screen name="prayer" />
      <Tabs.Screen name="me" />
      <Tabs.Screen name="insights" />
    </FloatingTabs>
  );
}
