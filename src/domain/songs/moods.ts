export const SONG_MOODS = [
  { id: 'anxious', label: 'Anxious' },
  { id: 'heavy', label: 'Heavy or sad' },
  { id: 'weary', label: 'Weary' },
  { id: 'self_critical', label: 'Self-critical or insecure' },
  { id: 'energetic', label: 'Energetic' },
  { id: 'grateful', label: 'Grateful' },
  { id: 'spiritual_attack', label: 'Under spiritual attack' },
] as const;

export type SongMood = (typeof SONG_MOODS)[number]['id'];

export function isSongMood(value: string): value is SongMood {
  return SONG_MOODS.some((m) => m.id === value);
}

export function songMoodLabel(mood: SongMood): string {
  return SONG_MOODS.find((m) => m.id === mood)!.label;
}

/** Which song mood best fits what she logged today (null if nothing fits). */
export function songMoodFromLog(log: { moods: string[]; symptoms: string[]; soulChips: string[] }): SongMood | null {
  const { moods, symptoms, soulChips } = log;
  if (soulChips.includes('spiritual_attack')) return 'spiritual_attack';
  if (moods.includes('anxious') || moods.includes('overwhelmed')) return 'anxious';
  if (moods.includes('self_critical') || moods.includes('insecure')) return 'self_critical';
  if (moods.includes('sad') || moods.includes('tearful')) return 'heavy';
  if (moods.includes('low_energy') || soulChips.includes('weary') || symptoms.includes('fatigue')) return 'weary';
  if (moods.includes('grateful') || soulChips.includes('grateful') || soulChips.includes('joyful')) return 'grateful';
  if (moods.includes('energetic') || moods.includes('happy')) return 'energetic';
  return null;
}
