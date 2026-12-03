import { BUNDLED, BUNDLED_ORDER, canChooseTranslation, parseScriptureConfig, translationFor } from '../src/data/scripture';
import { PASSAGES } from '../src/domain/scripture/references';

jest.mock('@/lib/supabase', () => ({ supabase: () => ({}), requireUserId: async () => 'u' }));

describe('bundled public-domain translations', () => {
  it('include every passage Abide uses, in all four translations', () => {
    for (const t of BUNDLED_ORDER) {
      for (const id of Object.keys(PASSAGES)) {
        const p = BUNDLED[t].passages[id];
        expect(p?.text.length).toBeGreaterThan(10);
        expect(p.ref).toBe(PASSAGES[id as keyof typeof PASSAGES].display);
      }
    }
  });

  it('are tidy: no psalm titles, Selah, brackets or unbalanced quotation marks', () => {
    for (const t of BUNDLED_ORDER) {
      for (const [id, p] of Object.entries(BUNDLED[t].passages)) {
        expect(p.text).not.toMatch(/Selah|choirmaster|Chief Musician|^A (Psalm|Song|song) |^Of David\.|[[\]{}¶]/);
        expect((p.text.match(/“/g) ?? []).length).toBe((p.text.match(/”/g) ?? []).length);
        expect(p.text[0]).toMatch(/[A-Z“‘"]/);
        expect(id).toBeTruthy();
      }
    }
  });

  it('has the expected wording for well-known verses', () => {
    expect(BUNDLED.BSB.passages.ps_23_1_3.text).toMatch(/^The LORD is my shepherd; I shall not want\./);
    expect(BUNDLED.ASV.passages.ps_23_1_3.text).toMatch(/^Jehovah is my shepherd; I shall not want\./);
    expect(BUNDLED.BBE.passages.ps_23_1_3.text).toMatch(/^The Lord takes care of me as his sheep/);
    expect(BUNDLED.WEB.passages.ps_23_1_3.text).toMatch(/^Yahweh is my shepherd/);
    expect(BUNDLED.ASV.passages.matt_11_28.text).toBe('Come unto me, all ye that labor and are heavy laden, and I will give you rest.');
  });
});

describe('choosing a translation', () => {
  const none = parseScriptureConfig(null);
  const licensed = parseScriptureConfig({ translations: ['MSG', 'NIV', 'BSB', 'XYZ'], free: 'MSG' });

  it('starts everyone on the Berean Standard Bible', () => {
    expect(none).toEqual({ translations: ['BSB', 'WEB', 'ASV', 'BBE'], free: null });
    expect(translationFor(false, null, none)).toBe('BSB');
    expect(translationFor(true, undefined, none)).toBe('BSB');
  });

  it('gives free users the Berean Standard Bible, and Premium users any of the four', () => {
    for (const t of BUNDLED_ORDER) {
      expect(canChooseTranslation(t, true, none)).toBe(true);
      expect(translationFor(true, t, none)).toBe(t);
      expect(canChooseTranslation(t, false, none)).toBe(t === 'BSB');
      expect(translationFor(false, t, none)).toBe('BSB');
    }
  });

  it('keeps licensed translations for Premium, unless one is set as free', () => {
    expect(licensed.translations).toEqual(['BSB', 'WEB', 'ASV', 'BBE', 'MSG', 'NIV']);
    // Once licences are live: Premium unlocks them, and one may be set free.
    expect(canChooseTranslation('NIV', false, licensed, true)).toBe(false);
    expect(canChooseTranslation('NIV', true, licensed, true)).toBe(true);
    expect(canChooseTranslation('MSG', false, licensed, true)).toBe(true);
  });

  it('keeps licensed translations hidden for everyone until licences are signed', () => {
    for (const t of ['NIV', 'MSG', 'ESV', 'NLT', 'TPT'] as const) {
      expect(canChooseTranslation(t, true, licensed)).toBe(false);
      expect(canChooseTranslation(t, false, licensed)).toBe(false);
    }
    expect(translationFor(true, 'NIV', licensed)).toBe('BSB');
    expect(translationFor(false, 'MSG', licensed)).toBe('BSB');
  });

  it('falls back to the default when a translation isn’t licensed yet', () => {
    expect(translationFor(true, 'ESV', licensed)).toBe('BSB');
    expect(parseScriptureConfig({ translations: ['NIV'], free: 'MSG' }).free).toBeNull();
  });
});
