import { Redirect } from 'expo-router';

/** The centre + opens "Show her some love"; this route is only a fallback. */
export default function LoveTab() {
  return <Redirect href="/(partner)/(tabs)" />;
}
