/**
 * Photos. Leave a list empty and Abide shows its illustrations and soft glows.
 *
 * BACKGROUNDS are full-screen backdrops behind every screen. They are softened
 * automatically (a gentle wash of the page colour over them) so text stays
 * easy to read. Empty for now: Abide uses its soft glows instead. To use photos,
 * drop them in assets/photos/ (portrait, about 1080 x 1920, under 300 KB),
 * list them here, and regenerate photoTones.ts with scripts/photo-meta.py.
 *
 * PHOTOS are single images for a food (`food:<kind>`) or an exercise
 * (`move:<id>`). Only use photos you own or are licensed to use.
 */
import type { ImageSourcePropType } from 'react-native';
import type { PhotoTone } from '@/theme/outdoor';
import { PHOTO_TONES } from './photoTones';

export const BACKGROUNDS: ImageSourcePropType[] = [];

export const PHOTOS: Record<string, ImageSourcePropType> = {};

export interface Backdrop {
  source: ImageSourcePropType;
  tone: PhotoTone;
}

/** The day's photo: the same on every screen, a new one each day, like a different walk. */
export function backgroundFor(day: string): Backdrop | null {
  if (BACKGROUNDS.length === 0) return null;
  let h = 0;
  const s = `walk|${day}`;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const i = h % BACKGROUNDS.length;
  return { source: BACKGROUNDS[i], tone: PHOTO_TONES[i] };
}


/**
 * Branches cut out of her own photos (the sky made see-through), which hang
 * over the top of the screen in front of the page, like looking up from under
 * the trees. One a day, with the day's photo.
 */
export interface Foliage {
  source: ImageSourcePropType;
  /** 'right': a tree reaching in from the right; 'top': a canopy across the top */
  place: 'right' | 'top';
  /** width / height of the cutout */
  aspect: number;
}

export const FOLIAGE: Foliage[] = [];

export function foliageFor(day: string): Foliage | null {
  if (FOLIAGE.length === 0) return null;
  let h = 7;
  for (let i = 0; i < day.length; i++) h = (h * 33 + day.charCodeAt(i)) >>> 0;
  return FOLIAGE[h % FOLIAGE.length];
}
