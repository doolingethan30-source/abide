import { addDays, ISODate } from '../src/domain/dates';
import type { Period } from '../src/domain/cycle';
import { lifeStageFrom, showsCyclePredictions, stageNudge } from '../src/domain/lifeStage';
import {
  ALL_SYMPTOM_OPTIONS, DayLog, MENOPAUSE_SYMPTOM_OPTIONS, POSTPARTUM_SYMPTOM_OPTIONS, PREGNANCY_SYMPTOM_OPTIONS,
  SYMPTOM_OPTIONS, symptomOptionsFor,
} from '../src/domain/logOptions';
import { menopauseOutlook, transitionSigns, MENOPAUSE_SEASON } from '../src/domain/menopause';
import {
  ALL_MESSAGES, ALL_PARTNER_MESSAGES, buildPartnerSchedule, buildSchedule, DEFAULT_NOTIFICATION_SETTINGS, PRIVATE_WORDS,
} from '../src/domain/notifications';
import { cycleNow, partnerAdvice, SharedView, sharedSummary } from '../src/domain/partnerAdvice';
import {
  checkInFromLog, hasCheckedIn, postpartumDay, postpartumGuide, postpartumWellbeing,
} from '../src/domain/postpartum';
import {
  dueDateFromLastPeriod, PREGNANCY_WEEKS, pregnancyProgress, weekGuide, weekLabel, weeklyVerse, daysToGoLabel,
} from '../src/domain/pregnancy';
import { PASSAGES } from '../src/domain/scripture/references';
import { STEADY_BANKS, steadyForToday } from '../src/domain/steady';
import { getSymptomGuide, SYMPTOM_GUIDES } from '../src/domain/symptomGuide';

const blank = (date: ISODate, extra: Partial<DayLog> = {}): DayLog => ({
  date, flow: null, symptoms: [], moods: [], soul: {}, soulChips: [], ...extra,
});

describe('pregnancy maths', () => {
  it('estimates the due date 280 days after the last period', () => {
    expect(dueDateFromLastPeriod('2026-01-01')).toBe('2026-10-08');
  });

  it('counts weeks, days and trimesters from the due date', () => {
    const due = dueDateFromLastPeriod('2026-01-01');
    expect(pregnancyProgress(due, '2026-01-01')).toMatchObject({ week: 0, day: 0, trimester: 1, daysToGo: 280 });
    const p = pregnancyProgress(due, addDays('2026-01-01', 7 * 20 + 3));
    expect(p).toMatchObject({ week: 20, day: 3, trimester: 2, overdue: false });
    expect(weekLabel(p)).toBe('20 weeks, 3 days');
    expect(pregnancyProgress(due, addDays('2026-01-01', 7 * 13 + 6)).trimester).toBe(1);
    expect(pregnancyProgress(due, addDays('2026-01-01', 7 * 14)).trimester).toBe(2);
    expect(pregnancyProgress(due, addDays('2026-01-01', 7 * 28)).trimester).toBe(3);
  });

  it('handles the due date and going past it', () => {
    const due = '2026-10-08';
    expect(daysToGoLabel(pregnancyProgress(due, due))).toBe('Your due date is today');
    const late = pregnancyProgress(due, addDays(due, 3));
    expect(late.overdue).toBe(true);
    expect(daysToGoLabel(late)).toBe('3 days past your due date');
    expect(pregnancyProgress(due, addDays(due, 40)).outOfRange).toBe(true);
    expect(pregnancyProgress(due, addDays(due, -300)).outOfRange).toBe(true);
  });

  it('has a guide for every week from 4 to 42 with real verses', () => {
    for (let w = 4; w <= 42; w++) {
      const g = weekGuide(w);
      expect(g.week).toBe(w);
      expect(g.size.length).toBeGreaterThan(2);
      expect(g.baby.length).toBeGreaterThan(10);
      expect(g.body.length).toBeGreaterThan(10);
      expect(g.heart.length).toBeGreaterThan(10);
      expect(PASSAGES).toHaveProperty(weeklyVerse(w));
    }
    expect(weekGuide(1).week).toBe(4);
    expect(weekGuide(50).week).toBe(42);
    expect(new Set(PREGNANCY_WEEKS.map((w) => w.week)).size).toBe(PREGNANCY_WEEKS.length);
  });
});

describe('after birth', () => {
  const birth = '2026-10-01';

  it('counts days since birth and has guidance for the whole first year', () => {
    // The birth day is day 1.
    expect(postpartumDay(birth, birth)).toBe(1);
    expect(postpartumDay(birth, '2026-10-15')).toBe(15);
    for (let d = 0; d <= 400; d += 5) {
      const g = postpartumGuide(d);
      expect(g.title.length).toBeGreaterThan(3);
      expect(g.body.length).toBeGreaterThan(20);
    }
  });

  it('reads the daily check-in from the log', () => {
    const log = blank('2026-10-05', { extras: { postpartum: { sleep: '3to5', bleeding: 'light', feeding: 'going_well', hacked: '<script>' } } });
    expect(checkInFromLog(log)).toEqual({ sleep: '3to5', bleeding: 'light', feeding: 'going_well', hadSupport: undefined });
    expect(checkInFromLog(blank('2026-10-05', { extras: { postpartum: { bleeding: 'lots' } } }))?.bleeding).toBeUndefined();
    expect(hasCheckedIn(log)).toBe(true);
    expect(hasCheckedIn(blank('2026-10-05'))).toBe(false);
    expect(checkInFromLog(blank('2026-10-05', { extras: { postpartum: 'nonsense' } }))).toBeNull();
  });

  it('flags heavy bleeding as urgent', () => {
    const today = '2026-10-05';
    const logs = [blank(today, { extras: { postpartum: { bleeding: 'heavy' } } })];
    expect(postpartumWellbeing(logs, birth, today).level).toBe('urgent_body');
  });

  it('treats a few low days in the first two weeks as baby blues', () => {
    const today = '2026-10-06';
    const logs = [blank('2026-10-04', { moods: ['tearful'] }), blank('2026-10-05', { moods: ['anxious'] })];
    expect(postpartumWellbeing(logs, birth, today).level).toBe('baby_blues');
  });

  it('suggests talking to someone when low moods last beyond two weeks', () => {
    const today = '2026-10-30';
    const logs = Array.from({ length: 8 }, (_, i) => blank(addDays(today, -i), { moods: ['sad'] }));
    const note = postpartumWellbeing(logs, birth, today);
    expect(note.level).toBe('check_in');
    expect(note.body).toMatch(/clinic or doctor/);
    // Not a diagnosis.
    expect(note.body).not.toMatch(/you have/i);
  });

  it('is gentle when things look okay', () => {
    expect(postpartumWellbeing([blank('2026-10-30', { moods: ['joyful'] })], birth, '2026-10-30').level).toBe('okay');
  });
});

describe('menopause', () => {
  const today = '2026-10-22';

  it('explains when menopause is likely for her age', () => {
    expect(menopauseOutlook(1996, today).yearsToWindow).toBe(15);
    expect(menopauseOutlook(1996, today).headline).toMatch(/many years away/);
    expect(menopauseOutlook(1984, today).headline).toMatch(/first changes/);
    expect(menopauseOutlook(1976, today).headline).toMatch(/usual window/);
    expect(menopauseOutlook(1966, today).headline).toMatch(/reached menopause/);
    expect(menopauseOutlook(1980, today, 48).body).toMatch(/around 48/);
    expect(menopauseOutlook(1980, today, 12).body).not.toMatch(/mother/);
  });

  const period = (start: ISODate): Period => ({ start, end: addDays(start, 4), length: 5, estimated: false } as Period);

  it('confirms menopause after 12 months without a period from 45', () => {
    const s = transitionSigns([period('2025-09-01')], [], [], today, 50);
    expect(s.level).toBe('reached');
    // Not before 45: other causes need a doctor.
    expect(transitionSigns([period('2025-09-01')], [], [], today, 38).level).not.toBe('reached');
  });

  it('reads cycle swings, long gaps and symptoms as signs from 40', () => {
    const periods = [period('2026-03-01'), period('2026-05-15'), period('2026-08-20')];
    const logs = [blank('2026-10-01', { symptoms: ['hot_flushes'] }), blank('2026-10-10', { symptoms: ['night_sweats'] })];
    const s = transitionSigns(periods, [28, 40, 26, 35], logs, today, 47);
    expect(s.level).toBe('likely');
    expect(s.reasons.length).toBeGreaterThanOrEqual(2);
    expect(transitionSigns([period('2026-10-01')], [28, 28, 29], [], today, 47).level).toBe('none');
  });

  it('does not label a younger woman as perimenopausal', () => {
    const s = transitionSigns([period('2026-03-01'), period('2026-05-15')], [28, 40, 26], [], '2026-05-20', 30);
    expect(s.level).toBe('none');
    expect(s.reasons.join(' ')).toMatch(/doctor/);
  });

  it('points every encouragement to a real passage', () => {
    for (const m of MENOPAUSE_SEASON) expect(PASSAGES).toHaveProperty(m.passageId);
  });
});

describe('life stage', () => {
  it('falls back to cycle tracking when dates are missing', () => {
    expect(lifeStageFrom('pregnancy', null, null).stage).toBe('cycle');
    expect(lifeStageFrom('postpartum', null, '2026-10-01').stage).toBe('postpartum');
    expect(lifeStageFrom('menopause', null, null).stage).toBe('menopause');
    expect(lifeStageFrom('ttc', null, null).stage).toBe('cycle');
  });

  it('hides cycle predictions during pregnancy and after birth', () => {
    expect(showsCyclePredictions({ stage: 'pregnancy', dueDate: '2027-01-01', birthDate: null })).toBe(false);
    expect(showsCyclePredictions({ stage: 'postpartum', dueDate: null, birthDate: '2026-10-01' })).toBe(false);
    expect(showsCyclePredictions({ stage: 'menopause', dueDate: null, birthDate: null })).toBe(true);
  });

  it('nudges her to the next stage when it’s time', () => {
    expect(stageNudge({ stage: 'pregnancy', dueDate: '2026-10-01', birthDate: null }, '2026-10-22')).toMatch(/baby arrived/);
    expect(stageNudge({ stage: 'pregnancy', dueDate: '2026-12-01', birthDate: null }, '2026-10-22')).toBeNull();
  });

  it('shows stage symptoms without losing anything already logged', () => {
    expect(symptomOptionsFor('pregnancy', []).map((o) => o.id)).toContain('preg_nausea');
    const pp = symptomOptionsFor('postpartum', ['cramps']).map((o) => o.id);
    expect(pp).toContain('pp_wound_pain');
    expect(pp).toContain('cramps');
    expect(symptomOptionsFor('cycle', ['made_up']).map((o) => o.id)).not.toContain('made_up');
  });

  it('has a guide for every symptom she can log in any stage', () => {
    for (const list of [SYMPTOM_OPTIONS, PREGNANCY_SYMPTOM_OPTIONS, POSTPARTUM_SYMPTOM_OPTIONS, MENOPAUSE_SYMPTOM_OPTIONS]) {
      for (const o of list) expect(getSymptomGuide(o.id)).toBeTruthy();
    }
    expect(new Set(ALL_SYMPTOM_OPTIONS.map((o) => o.id)).size).toBe(ALL_SYMPTOM_OPTIONS.length);
    expect(new Set(SYMPTOM_GUIDES.map((g) => g.id)).size).toBe(SYMPTOM_GUIDES.length);
  });
});

describe('steady my heart', () => {
  it('gives every feeling validation, breathing words, a real verse and a next step', () => {
    expect(STEADY_BANKS.length).toBeGreaterThanOrEqual(5);
    for (const f of STEADY_BANKS.map((b) => steadyForToday(b.id, '2026-11-02', 0)!)) {
      expect(f.validate.length).toBeGreaterThan(20);
      expect(f.breatheIn.length).toBeGreaterThan(2);
      expect(f.breatheOut.length).toBeGreaterThan(2);
      expect(PASSAGES).toHaveProperty(f.passageId);
      expect(f.step.length).toBeGreaterThan(10);
    }
  });
});

describe('partner advice', () => {
  const base: SharedView = {
    name: 'Thandi', cycleStart: null, cycleLength: null, periodLength: null, fertileShared: false,
    loggedOn: null, moods: null, symptoms: null, lifeStage: null, dueDate: null, babyBirthDate: null, updatedAt: null,
  };

  it('rolls her shared cycle forward so the phase stays current', () => {
    const now = cycleNow({ ...base, cycleStart: '2026-09-01', cycleLength: 28, periodLength: 5 }, '2026-10-01');
    expect(now?.cycleDay).toBe(3);
    expect(now?.phase).toBe('menstrual');
    expect(now?.fertileStart).toBeNull();
    const fertile = cycleNow({ ...base, cycleStart: '2026-10-01', cycleLength: 28, periodLength: 5, fertileShared: true }, '2026-10-02');
    expect(fertile?.fertileStart).toBeTruthy();
  });

  it('gives general ideas even when nothing is shared', () => {
    const a = partnerAdvice(base, '2026-10-22');
    expect(a.actions.length).toBeGreaterThanOrEqual(3);
    expect(PASSAGES).toHaveProperty(a.passageId);
    expect(sharedSummary(base)).toMatch(/hasn’t shared|not shared|nothing/i);
  });

  it('adapts to pregnancy, after birth and menopause', () => {
    const preg = partnerAdvice({ ...base, lifeStage: 'pregnancy', dueDate: '2027-02-01' }, '2026-10-22');
    expect(preg.season).toMatch(/pregnan/i);
    expect(preg.watchFor?.length).toBeGreaterThan(0);
    const pp = partnerAdvice({ ...base, lifeStage: 'postpartum', babyBirthDate: '2026-10-10' }, '2026-10-22');
    expect(pp.watchFor?.join(' ')).toMatch(/harm/);
    const meno = partnerAdvice({ ...base, lifeStage: 'menopause' }, '2026-10-22');
    expect(meno.actions.length).toBeGreaterThanOrEqual(3);
    for (const a of [preg, pp, meno]) expect(PASSAGES).toHaveProperty(a.passageId);
  });

  it('uses her shared mood when there is one', () => {
    const a = partnerAdvice({ ...base, loggedOn: '2026-10-22', moods: ['anxious'] }, '2026-10-22');
    const plain = partnerAdvice(base, '2026-10-22');
    expect(a.actions).not.toEqual(plain.actions);
  });
});

describe('stage reminders', () => {
  const on = { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: true, days: [0, 1, 2, 3, 4, 5, 6] };
  const allOn = { ...on, categories: { ...on.categories, season: true } };

  it('checks in every day after birth', () => {
    const s = buildSchedule(allOn, null, '2026-10-22', 0, 7, { stage: 'postpartum', dueDate: null, birthDate: '2026-10-10' });
    expect(s).toHaveLength(7);
    expect(s.every((r) => r.category === 'season')).toBe(true);
    expect(s.some((r) => r.category === 'period')).toBe(false);
  });

  it('sends a weekly pregnancy update on the day the week changes', () => {
    const due = dueDateFromLastPeriod('2026-06-01');
    const s = buildSchedule(allOn, null, '2026-10-22', 0, 14, { stage: 'pregnancy', dueDate: due, birthDate: null });
    const weekly = s.filter((r) => r.category === 'season');
    expect(weekly).toHaveLength(2);
    for (const r of weekly) expect(pregnancyProgress(due, r.date).day).toBe(0);
    expect(s.some((r) => r.category === 'period')).toBe(false);
  });

  it('keeps discreet reminders free of private words in every stage', () => {
    const discreet = { ...allOn, discreet: true };
    const stages = [
      { stage: 'postpartum' as const, dueDate: null, birthDate: '2026-10-10' },
      { stage: 'pregnancy' as const, dueDate: dueDateFromLastPeriod('2026-06-01'), birthDate: null },
      { stage: 'menopause' as const, dueDate: null, birthDate: null },
    ];
    for (const st of stages) {
      for (const r of buildSchedule(discreet, null, '2026-10-22', 0, 28, st)) {
        expect(PRIVATE_WORDS.test(`${r.title} ${r.body}`)).toBe(false);
      }
    }
  });

  it('never puts anything about her body on her husband’s phone', () => {
    for (const m of ALL_PARTNER_MESSAGES) expect(PRIVATE_WORDS.test(`${m.title} ${m.body}`)).toBe(false);
    const s = buildPartnerSchedule(on, '2026-10-22', 0, 7);
    expect(s).toHaveLength(7);
    expect(buildPartnerSchedule({ ...on, enabled: false }, '2026-10-22', 0)).toEqual([]);
  });

  it('keeps every message short enough for a lock screen', () => {
    for (const m of [...ALL_MESSAGES, ...ALL_PARTNER_MESSAGES]) {
      expect(m.title.length).toBeLessThanOrEqual(40);
      expect(m.body.length).toBeLessThanOrEqual(160);
    }
  });
});
