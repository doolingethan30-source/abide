import { ageGroup, ageOn, guardianProblem, isAdult, stageForAge } from '../src/domain/age';
import { addDays } from '../src/domain/dates';

describe('age rules', () => {
  const today = '2026-11-09';

  it('counts birthdays from the day itself', () => {
    expect(ageOn('2013-11-09', today)).toBe(13);
    expect(ageOn('2013-11-10', today)).toBe(12);
    expect(ageOn('2008-11-09', today)).toBe(18);
    expect(ageOn('2008-11-10', today)).toBe(17);
    expect(ageOn('2004-02-29', '2026-02-28')).toBe(21);
  });

  it('groups under 16, teens and adults', () => {
    expect(ageGroup('2010-11-10', today)).toBe('under16');
    expect(ageGroup('2013-11-09', today)).toBe('under16');
    expect(ageGroup('2010-11-09', today)).toBe('teen');
    expect(ageGroup('2008-11-10', today)).toBe('teen');
    expect(ageGroup('2008-11-09', today)).toBe('adult');
  });

  it('treats an unknown age as not yet an adult', () => {
    expect(isAdult(null, today)).toBe(false);
    expect(isAdult('1990-01-01', today)).toBe(true);
    expect(isAdult(addDays('2008-11-09', 1), today)).toBe(false);
  });

  it('needs a real parent or guardian permission', () => {
    const ok = { name: 'Ruth Mokoena', email: 'ruth@example.com', relationship: 'parent' as const, agreed: true };
    expect(guardianProblem(ok)).toBeNull();
    expect(guardianProblem({ ...ok, name: 'R' })).toMatch(/name/);
    expect(guardianProblem({ ...ok, email: 'ruth' })).toMatch(/email/);
    expect(guardianProblem({ ...ok, agreed: false })).toMatch(/tick/);
  });

  it('keeps marriage guidance for adults', () => {
    expect(stageForAge('married', '2010-01-01', today)).toBe('dating');
    expect(stageForAge('engaged', '2010-01-01', today)).toBe('dating');
    expect(stageForAge('single', '2010-01-01', today)).toBe('single');
    expect(stageForAge('married', '1990-01-01', today)).toBe('married');
  });
});
