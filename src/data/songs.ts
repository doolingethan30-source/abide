import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addDays, ISODate } from '@/domain/dates';
import { Song, SONG_LIBRARY } from '@/domain/songs/library';
import { isSongMood, SONG_MOODS, SongMood } from '@/domain/songs/moods';
import { buildDailySongs, DEFAULT_NO_REPEAT_DAYS, RotationHistoryEntry } from '@/domain/songs/rotation';
import { keys } from '@/lib/queryClient';
import { requireUserId, supabase } from '@/lib/supabase';

async function loadLibrary(): Promise<Song[]> {
  const { data, error } = await supabase().from('song_library').select('id, title, artist, moods').eq('active', true);
  if (error || !data?.length) return SONG_LIBRARY; // offline or not yet seeded
  return data.map((r) => ({ id: r.id, title: r.title, artist: r.artist, moods: (r.moods as string[]).filter(isSongMood) }));
}

async function loadHistory(userId: string, today: ISODate): Promise<RotationHistoryEntry[]> {
  const { data, error } = await supabase()
    .from('song_rotation_history')
    .select('mood, song_id, shown_on')
    .eq('user_id', userId)
    .gte('shown_on', addDays(today, -(DEFAULT_NO_REPEAT_DAYS * 3)));
  if (error) throw error;
  return data
    .filter((r) => isSongMood(r.mood))
    .map((r) => ({ mood: r.mood as SongMood, songId: r.song_id, shownOn: r.shown_on }));
}

/**
 * Today's songs for every mood, with `featured` (her logged mood) first.
 * New picks are saved to the rotation history so they stay put today and
 * aren't repeated for about two weeks.
 */
export function useDailySongs(today: ISODate, featured: SongMood | null, enabled = true, order?: readonly SongMood[]) {
  return useQuery({
    queryKey: [...keys.songs(today, featured), order?.join(',') ?? ''],
    enabled,
    staleTime: Infinity,
    queryFn: async () => {
      const userId = await requireUserId();
      const [library, history] = await Promise.all([loadLibrary(), loadHistory(userId, today)]);
      const result = buildDailySongs({
        library,
        history,
        moods: order?.length ? [...order] : SONG_MOODS.map((m) => m.id),
        featured,
        date: today,
        seed: userId,
      });
      if (result.newEntries.length) {
        const { error } = await supabase()
          .from('song_rotation_history')
          .upsert(
            result.newEntries.map((e) => ({ user_id: userId, mood: e.mood, song_id: e.songId, shown_on: e.shownOn })),
            { onConflict: 'user_id,mood,song_id,shown_on', ignoreDuplicates: true },
          );
        if (error) console.warn('Could not save song history', error.message);
      }
      return result;
    },
  });
}

export function useSavedSongs(enabled = true) {
  return useQuery({
    queryKey: keys.savedSongs,
    enabled,
    queryFn: async () => {
      const userId = await requireUserId();
      const { data, error } = await supabase().from('saved_songs').select('song_id').eq('user_id', userId);
      if (error) throw error;
      return new Set(data.map((r) => r.song_id as string));
    },
  });
}

export function useToggleSavedSong() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, saved }: { id: string; saved: boolean }) => {
      const userId = await requireUserId();
      const q = saved
        ? supabase().from('saved_songs').delete().eq('user_id', userId).eq('song_id', id)
        : supabase().from('saved_songs').upsert({ user_id: userId, song_id: id });
      const { error } = await q;
      if (error) throw error;
    },
    onMutate: async ({ id, saved }) => {
      await qc.cancelQueries({ queryKey: keys.savedSongs });
      const prev = qc.getQueryData<Set<string>>(keys.savedSongs);
      const next = new Set(prev);
      if (saved) next.delete(id);
      else next.add(id);
      qc.setQueryData(keys.savedSongs, next);
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(keys.savedSongs, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.savedSongs }),
  });
}
