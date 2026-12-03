import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Field, Note, ScreenHeader, SectionTitle, ToggleRow } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { friendlyError, Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { addDays, compareISO, formatLong, formatShort, ISODate, localISODate } from '@/domain/dates';
import { Prayer, useDeletePrayer, useMarkAnswered, usePrayers, useSavePrayer } from '@/data/prayers';
import { usePartnerLink, useShares } from '@/data/partner';

export default function PrayerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const prayers = usePrayers();
  if (id !== 'new' && prayers.isLoading) return <Loading />;
  const existing = prayers.data?.find((p) => p.id === id) ?? null;
  return <PrayerForm key={existing?.id ?? 'new'} id={id} existing={existing} />;
}

function PrayerForm({ id, existing }: { id: string; existing: Prayer | null }) {
  const isNew = id === 'new';
  const save = useSavePrayer();
  const answer = useMarkAnswered();
  const remove = useDeletePrayer();
  const today = localISODate();

  const [title, setTitle] = useState(existing?.title ?? '');
  const [details, setDetails] = useState(existing?.details ?? '');
  const [createdOn, setCreatedOn] = useState<ISODate>(existing?.createdOn ?? today);
  const [answerNote, setAnswerNote] = useState(existing?.answerNote ?? '');
  const [error, setError] = useState<string | null>(null);
  const [shared, setShared] = useState(existing?.shared ?? false);
  const link = usePartnerLink();
  const linked = link.data?.role === 'owner';
  const shares = useShares(linked);
  const canShare = linked && !!shares.data?.prayers;

  const dayOptions = Array.from({ length: 7 }, (_, i) => addDays(today, -i)).map((d) => ({ id: d, label: i0(d, today) }));

  const submit = async () => {
    if (!title.trim()) return setError('Give your prayer a short title.');
    try {
      await save.mutateAsync({ id: isNew ? undefined : id, title, details, createdOn, shared: canShare ? shared : (existing?.shared ?? false) });
      router.back();
    } catch (e) {
      Alert.alert('Not saved', friendlyError(e));
    }
  };

  const markAnswered = async (answered: boolean) => {
    if (!existing) return;
    const answeredOn = answered ? (compareISO(today, existing.createdOn) >= 0 ? today : existing.createdOn) : null;
    try {
      await answer.mutateAsync({ id: existing.id, answeredOn, answerNote });
    } catch (e) {
      Alert.alert('Not saved', friendlyError(e));
    }
  };

  const confirmDelete = () =>
    Alert.alert('Delete this prayer?', 'This can’t be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await remove.mutateAsync(id).catch((e) => Alert.alert('Not deleted', friendlyError(e)));
          router.back();
        },
      },
    ]);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader eyebrow="Prayer" title={isNew ? 'New prayer request' : 'Prayer request'} />
      <Field label="What are you praying for?" value={title} onChangeText={setTitle} maxLength={200} error={error} />
      <Field label="Details (optional)" value={details} onChangeText={setDetails} multiline maxLength={4000} />
      {canShare && (
        <ToggleRow label="Share with my partner" detail="They’ll see this request so they can pray with you. Your other prayers stay private." value={shared} onChange={setShared} />
      )}
      {isNew && (
        <>
          <Text variant="smallMedium" color="textMuted">Started praying</Text>
          <Chips label="Date" multiple={false} options={dayOptions} selected={[createdOn]} onChange={(s) => s[0] && setCreatedOn(s[0])} />
        </>
      )}
      <Note icon="lock">Private — only you can see this prayer.</Note>
      <Button label={isNew ? 'Save prayer' : 'Save changes'} onPress={submit} loading={save.isPending} />

      {existing && (
        <>
          <SectionTitle>How God answered</SectionTitle>
          {existing.answeredOn ? (
            <Surface tone="sage">
              <Text variant="smallMedium" color="sageInk">Answered {formatLong(existing.answeredOn)}</Text>
              {existing.answerNote ? <Text>{existing.answerNote}</Text> : null}
            </Surface>
          ) : null}
          <Field label="A note on how He answered" value={answerNote} onChangeText={setAnswerNote} multiline maxLength={4000} />
          <Button
            label={existing.answeredOn ? 'Update answer' : 'Mark as answered'}
            variant="secondary"
            icon="check-circle"
            onPress={() => markAnswered(true)}
            loading={answer.isPending}
          />
          {existing.answeredOn && <Button label="Mark as still praying" variant="quiet" onPress={() => markAnswered(false)} />}
          <Button label="Delete prayer" variant="danger" onPress={confirmDelete} />
        </>
      )}
    </Screen>
  );
}

function i0(d: ISODate, today: ISODate) {
  return d === today ? 'Today' : formatShort(d);
}
