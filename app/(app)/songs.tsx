import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Note, ScreenHeader, SectionTitle } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { ErrorState, friendlyError, Loading } from '@/components/States';
import { Surface } from '@/components/Surface';
import { Text } from '@/components/Text';
import { hasAccess } from '@/domain/features';
import type { Song } from '@/domain/songs/library';
import { isSongMood, songMoodFromLog, songMoodLabel, type SongMood } from '@/domain/songs/moods';
import { usePersonal } from '@/hooks/usePersonal';
import { useDailySongs, useSavedSongs, useToggleSavedSong } from '@/data/songs';
import { useCycle } from '@/hooks/useCycle';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { space } from '@/theme/tokens';
import { useThemed } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/palette';
import { PressableScale } from '@/components/PressableScale';

/** Worship songs for how she feels — fresh every day, titles and artists only. */
export default function Songs() {
  const styles = useThemed(makeStyles);
  const params = useLocalSearchParams<{ mood?: string }>();
  const { premium, loading } = useSubscription();
  const cycle = useCycle();
  const { needs } = usePersonal();
  const unlocked = hasAccess('worship_songs', premium);
  // What she logged today decides first; otherwise her recent logs, phase or stage.
  const fromToday = cycle.todayLog ? songMoodFromLog(cycle.todayLog) : null;
  const featured: SongMood = params.mood && isSongMood(params.mood) ? params.mood : fromToday ?? needs.songMoods[0];
  const order: SongMood[] = [featured, ...needs.songMoods.filter((m) => m !== featured)];
  const songs = useDailySongs(cycle.today, featured, unlocked && !cycle.isLoading, order);
  const saved = useSavedSongs(unlocked);

  if (loading || cycle.isLoading) return <Loading />;

  if (!unlocked) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader eyebrow="Faith" title="Worship for today" />
        <Text color="textMuted">A fresh set of worship songs for how you feel, every day, without repeats for about two weeks.</Text>
        <Button label="See Abide Premium" onPress={() => router.push('/subscription/paywall')} />
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']} onRefresh={songs.refetch} refreshing={songs.isRefetching}>
      <ScreenHeader eyebrow="Faith" title="Worship for today" />
      {songs.isLoading && <Loading label="Choosing today’s songs" />}
      {songs.error && <ErrorState message={friendlyError(songs.error)} onRetry={songs.refetch} />}
      {songs.data && (
        <>
          {songs.data.featured && (
            <Surface tone="sage" size="lg">
              <Text variant="smallMedium" color="sageInk">For you today</Text>
              <Text variant="heading" accessibilityRole="header">For feeling {songMoodLabel(songs.data.featured.mood).toLowerCase()}</Text>
              {!params.mood && !!needs.reason && <Text variant="caption" color="textMuted">{fromToday ? 'Because of what you logged today' : needs.reason}</Text>}
              {songs.data.featured.songs.map((s, i) => (
                <SongRow key={s.id} song={s} number={i + 1} saved={saved.data?.has(s.id) ?? false} />
              ))}
            </Surface>
          )}
          {songs.data.others.map((group) => (
            <View key={group.mood} style={styles.group}>
              <SectionTitle>{songMoodLabel(group.mood)}</SectionTitle>
              {group.songs.map((s) => (
                <SongRow key={s.id} song={s} saved={saved.data?.has(s.id) ?? false} />
              ))}
            </View>
          ))}
          <Note icon="music">Find these songs on the music app you already use. New songs arrive tomorrow.</Note>
        </>
      )}
    </Screen>
  );
}

function SongRow({ song, number, saved }: { song: Song; number?: number; saved: boolean }) {
  const styles = useThemed(makeStyles);
  const toggle = useToggleSavedSong();
  return (
    <View style={styles.row}>
      {number !== undefined && <Text variant="heading" color="sageInk" style={styles.number}>{number}</Text>}
      <View style={styles.flex}>
        <Text variant="bodyMedium">{song.title}</Text>
        <Text variant="small" color="textMuted">{song.artist}</Text>
      </View>
      <PressableScale
        onPress={() => toggle.mutate({ id: song.id, saved })}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={saved ? `Remove ${song.title} from favourites` : `Save ${song.title} to favourites`}
        accessibilityState={{ selected: saved }}
      >
        <Icon name="heart" color={saved ? 'blushDeep' : 'textFaint'} />
      </PressableScale>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  group: { gap: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.xs, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  number: { width: 24 },
  flex: { flex: 1 },
});
