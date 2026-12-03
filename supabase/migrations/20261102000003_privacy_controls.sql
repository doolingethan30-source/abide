-- Privacy controls: she can clear her own song history when she deletes her
-- day history (the songs shown were chosen from her moods).
drop policy if exists "own song history: remove" on public.song_rotation_history;
create policy "own song history: remove" on public.song_rotation_history
  for delete to authenticated using ((select auth.uid()) = user_id);
grant delete on public.song_rotation_history to authenticated;
