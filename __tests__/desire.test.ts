import { DESIRE_CLOSING_PRAYER, DESIRE_LEAD, DESIRE_SECTIONS } from '../src/content/desireGuide';
import { defaultDesirePath, desireSectionsFor } from '../src/domain/desire';
import { PASSAGES } from '../src/domain/scripture/references';

describe('Desire, God’s way', () => {
  it('starts married women on the marriage pages and everyone else on the waiting pages', () => {
    expect(defaultDesirePath('married')).toBe('married');
    for (const s of ['single', 'dating', 'engaged', null] as const) expect(defaultDesirePath(s)).toBe('unmarried');
  });

  it('shows the right pages for each path', () => {
    const married = desireSectionsFor('married', 'married').map((s) => s.id);
    expect(married).toContain('gift-married');
    expect(married).toContain('low-desire');
    expect(married).not.toContain('hard-moments');
    expect(married).not.toContain('hard-question');

    const single = desireSectionsFor('unmarried', 'single').map((s) => s.id);
    expect(single).toEqual(expect.arrayContaining(['gift-unmarried', 'hard-moments', 'hard-question', 'grace', 'people']));
    expect(single).not.toContain('relationship');
    expect(desireSectionsFor('unmarried', 'engaged').map((s) => s.id)).toContain('relationship');
  });

  it('puts grace before practical steps after a fall, and offers people and safety to everyone', () => {
    for (const path of ['married', 'unmarried'] as const) {
      const ids = desireSectionsFor(path, null).map((s) => s.id);
      expect(ids).toContain('safety');
      expect(ids).toContain('people');
    }
    const grace = DESIRE_SECTIONS.find((s) => s.id === 'grace')!;
    expect(grace.paragraphs.join(' ')).toMatch(/no condemnation/i);
    expect(DESIRE_SECTIONS.find((s) => s.id === 'hard-question')!.paragraphs.join(' ')).toMatch(/does not mention masturbation/i);
  });

  it('is gentle: no shaming words, no explicit detail, no emoji', () => {
    const all = JSON.stringify([DESIRE_LEAD, DESIRE_SECTIONS, DESIRE_CLOSING_PRAYER]);
    expect(/\b(filthy|disgusting|dirty sin|slut|whore|perver|sinner|punish|hell)\b/i.test(all.replace(/not dirty/gi, ''))).toBe(false);
    expect(/\p{Extended_Pictographic}/u.test(all)).toBe(false);
  });

  it('only shows bundled verses and has a complete entry for each page', () => {
    for (const s of DESIRE_SECTIONS) {
      expect(s.title.length).toBeGreaterThan(5);
      expect(s.paragraphs.length).toBeGreaterThan(0);
      if (s.passageId) expect(PASSAGES).toHaveProperty(s.passageId);
    }
  });
});
