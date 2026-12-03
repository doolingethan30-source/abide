-- "Set a Fire" is credited to Will Reagan & United Pursuit (the original
-- recording), not Jesus Culture with Kim Walker-Smith. Re-key the song so the
-- id matches the app's bundled list, keeping saved songs and history.
insert into public.song_library (id, title, artist, moods, active, verified_note)
select 'set-a-fire-will-reagan-united-pursuit', title, 'Will Reagan, United Pursuit', moods, active, 'curated library v1; credit corrected 2026-11-27'
from public.song_library where id = 'set-a-fire-jesus-culture-kim-walker-smith'
on conflict (id) do nothing;

update public.saved_songs set song_id = 'set-a-fire-will-reagan-united-pursuit'
where song_id = 'set-a-fire-jesus-culture-kim-walker-smith';
update public.song_rotation_history set song_id = 'set-a-fire-will-reagan-united-pursuit'
where song_id = 'set-a-fire-jesus-culture-kim-walker-smith';

delete from public.song_library where id = 'set-a-fire-jesus-culture-kim-walker-smith';
