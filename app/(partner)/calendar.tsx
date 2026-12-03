import { useState } from 'react';
import { Calendar } from '@/components/Calendar';
import { Note, ScreenHeader } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import type { ISODate } from '@/domain/dates';
import { PHASE_LABEL } from '@/domain/cycleCopy';
import { usePartnerHome } from '@/hooks/usePartnerHome';

/** Her full calendar, opened from the day strip on his home. */
export default function PartnerCalendar() {
  const { pc, current, her, today } = usePartnerHome();
  const [month, setMonth] = useState<ISODate>(today);
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow={current ? `Day ${current.cycleDay} · ${PHASE_LABEL[current.phase]}` : 'Her month'} title={`${her}’s calendar`} />
      {pc?.markers ? (
        <Calendar month={month} today={today} markers={pc.markers} loggedDays={pc.loggedDays} onSelectDay={() => undefined} onChangeMonth={setMonth} />
      ) : (
        <Text color="textMuted">When {her} shares her calendar with you, it will appear here.</Text>
      )}
      <Note>Predictions are estimates from her past cycles. They can’t confirm fertility or infertility and aren’t contraception.</Note>
    </Screen>
  );
}
