import { Redirect } from 'expo-router';
import { localISODate } from '@/domain/dates';

/** The centre tab button opens today's log directly; this route is a fallback. */
export default function LogTab() {
  return <Redirect href={{ pathname: '/log/[date]', params: { date: localISODate() } }} />;
}
