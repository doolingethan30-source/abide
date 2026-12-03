import { DEVOTIONALS, devotionalFor } from '../src/domain/devotionals';
import { buildEncouragement, consecutiveLowMoodDays, isHardLog, needsRestNudge, shouldShowCareCheck } from '../src/domain/encouragement';
import { hasAccess } from '../src/domain/features';
import { DAILY_ROTATION, PASSAGES } from '../src/domain/scripture/references';
import { matchVerse, verseOfTheDay } from '../src/domain/scripture/match';

const empty = { moods: [] as string[], symptoms: [] as string[], soul: {}, soulChips: [] as string[] };

describe('scripture', () => {
  it('only rotates through known passages, and changes day to day', () => {
    for (const id of DAILY_ROTATION) expect(PASSAGES).toHaveProperty(id);
    expect(verseOfTheDay('2026-10-21')).not.toBe(verseOfTheDay('2026-10-22'));
    expect(verseOfTheDay('2026-10-21')).toBe(verseOfTheDay('2026-10-21'));
  });

  it('matches the verses named in the brief', () => {
    expect(matchVerse({ ...empty, moods: ['anxious'] }, null).passageId).toBe('phil_4_6_7');
    expect(matchVerse({ ...empty, soul: { closeness: 1 } }, null)).toMatchObject({
      passageId: 'jas_4_8', line: 'Feeling far isn’t the same as being far.',
    });
    expect(matchVerse({ ...empty, soulChips: ['spiritual_attack'] }, null).passageId).toBe('eph_6_10_11');
    expect(matchVerse({ ...empty, soulChips: ['weary'] }, null).passageId).toBe('matt_11_28');
    expect(matchVerse({ ...empty, moods: ['self_critical'] }, null).passageId).toBe('ps_139_14');
    expect(matchVerse({ ...empty, symptoms: ['cramps'] }, null).passageId).toBe('cor2_12_9');
  });

  it('puts the most tender need first', () => {
    expect(matchVerse({ ...empty, moods: ['anxious', 'happy'], soulChips: ['spiritual_attack'] }, null).passageId).toBe('eph_6_10_11');
  });

  it('falls back to the cycle phase', () => {
    expect(matchVerse(empty, 'follicular').passageId).toBe('lam_3_22_23');
    expect(matchVerse(empty, null).passageId).toBe('john_15_4_5');
  });
});

describe('devotionals', () => {
  it('has seven readings for each phase and rotates daily', () => {
    for (const phase of ['menstrual', 'follicular', 'ovulation', 'luteal'] as const) {
      expect(DEVOTIONALS.filter((d) => d.phase === phase)).toHaveLength(7);
      expect(devotionalFor(phase, 1).id).not.toBe(devotionalFor(phase, 2).id);
      expect(devotionalFor(phase, 1).id).toBe(devotionalFor(phase, 8).id);
    }
    for (const d of DEVOTIONALS) expect(PASSAGES).toHaveProperty(d.passageId);
  });
});

describe('encouragement', () => {
  it('recognises hard logs', () => {
    expect(isHardLog({ ...empty, symptoms: ['cramps'] })).toBe(true);
    expect(isHardLog({ ...empty, moods: ['low_energy'] })).toBe(true);
    expect(isHardLog({ ...empty, moods: ['self_critical'] })).toBe(true);
    expect(isHardLog({ ...empty, moods: ['happy'] })).toBe(false);
    expect(needsRestNudge({ ...empty, symptoms: ['fatigue'] })).toBe(true);
    expect(needsRestNudge(null)).toBe(false);
  });

  it('reflects what she logged', () => {
    const e = buildEncouragement({ ...empty, symptoms: ['cramps'], moods: ['self_critical'] });
    expect(e.headline).toBe('Hey, it’s okay.');
    expect(e.message).toContain('Your body is hurting today');
    expect(e.message).toContain('You don’t have to earn rest.');
    expect(e.showSabbath).toBe(true);
    expect(e.painVerse).toBe('cor2_12_9');
    expect(e.identityVerse).toBe('ps_139_14');
    expect(e.affirmations.length).toBeGreaterThan(0);
  });

  it('suggests a care check-in after three consecutive low-mood days', () => {
    const logs = [
      { date: '2026-10-19', moods: ['sad'] },
      { date: '2026-10-20', moods: ['anxious'] },
      { date: '2026-10-21', moods: ['tearful'] },
    ];
    expect(consecutiveLowMoodDays(logs, '2026-10-21')).toBe(3);
    expect(shouldShowCareCheck(logs, '2026-10-21')).toBe(true);
    // A missing day breaks the run
    expect(shouldShowCareCheck(logs.filter((l) => l.date !== '2026-10-20'), '2026-10-21')).toBe(false);
  });
});

describe('features', () => {
  it('never paywalls tracking and learning', () => {
    for (const f of ['calendar', 'daily_log', 'predictions', 'symptom_guides', 'pin_lock', 'cycle_education'] as const) {
      expect(hasAccess(f, false)).toBe(true);
    }
    expect(hasAccess('worship_songs', false)).toBe(false);
    expect(hasAccess('worship_songs', true)).toBe(true);
  });
});
