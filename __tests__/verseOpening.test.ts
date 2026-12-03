import { verseOpening } from '@/domain/verse';

describe('verseOpening', () => {
  it('keeps a short verse whole', () => {
    expect(verseOpening('Be still, and know that I am God.')).toBe('Be still, and know that I am God.');
  });
  it('shows only the first sentence of a long passage', () => {
    const t = 'In the beginning God created the heavens and the earth. Now the earth was formless and void. And God said, “Let there be light.”';
    expect(verseOpening(t)).toBe('In the beginning God created the heavens and the earth.');
  });
  it('cuts a long run-on sentence at a word, with an ellipsis', () => {
    const t = Array.from({ length: 40 }, (_, i) => `word${i}`).join(' ');
    const out = verseOpening(t);
    expect(out.endsWith('…')).toBe(true);
    expect(out.length).toBeLessThanOrEqual(97);
    expect(t.startsWith(out.slice(0, -1))).toBe(true);
    expect(t.charAt(out.length - 1)).toBe(' ');
  });
  it('stops a long sentence at a natural pause', () => {
    const t = 'Then God said, “Let Us make man in Our image, after Our likeness, to rule over the fish of the sea and the birds of the air.”';
    expect(verseOpening(t)).toBe('Then God said, “Let Us make man in Our image, after Our likeness…');
  });
  it('marks a clause ending in a semicolon as continuing', () => {
    expect(verseOpening('The Lord is my shepherd; I shall not want. He makes me lie down.')).toBe('The Lord is my shepherd…');
  });
});
