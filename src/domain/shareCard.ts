/** Styles for shareable verse images, in Abide's palette. */
export interface CardTheme {
  id: string;
  name: string;
  background: string;
  text: string;
  muted: string;
  accent: string;
}

export const CARD_THEMES: CardTheme[] = [
  { id: 'linen', name: 'Linen', background: '#F7F3EF', text: '#3D3833', muted: '#6F665F', accent: '#A9BCA3' },
  { id: 'sage', name: 'Sage', background: '#D7E2D2', text: '#2F3A2C', muted: '#4F6149', accent: '#5F7559' },
  { id: 'blush', name: 'Blush', background: '#E7C9C2', text: '#3D2F2B', muted: '#6B5049', accent: '#A4524A' },
  { id: 'lavender', name: 'Lavender', background: '#E9E3F0', text: '#352F40', muted: '#5E5470', accent: '#6B6080' },
  { id: 'evening', name: 'Evening', background: '#3D3833', text: '#F7F3EF', muted: '#D8CEC4', accent: '#A9BCA3' },
];

/** Smaller type for longer passages, so every verse fits the card. */
export function verseFontSize(text: string): number {
  const n = text.length;
  if (n <= 110) return 28;
  if (n <= 180) return 24;
  if (n <= 260) return 21;
  if (n <= 360) return 18;
  if (n <= 480) return 16;
  return 14;
}
