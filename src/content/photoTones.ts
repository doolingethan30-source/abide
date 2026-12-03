/**
 * The colours of each background photo (generated from assets/photos/pNN.jpg,
 * in the same order as BACKGROUNDS). For each band of the screen (top, middle,
 * bottom) it keeps the darkest and lightest patch, so Abide can soften each
 * photo only as much as it needs for words to stay readable.
 * Regenerate with the photo-meta script whenever the photos change.
 */
import type { PhotoTone } from '@/theme/outdoor';

export const PHOTO_TONES: PhotoTone[] = [];
