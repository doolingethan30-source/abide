import { addDays, ISODate } from '../src/domain/dates';
import {
  ALL_ENCOURAGEMENT_TEXT, dailyEncouragement, ENTRIES, recentLogged, seedFrom, THEMES,
} from '../src/domain/dailyEncouragement';
import {
  CONDITION_GUIDES, CONDITION_OPTIONS, conditionInsight, conditionLogOptions, isConditionId,
} from '../src/domain/conditions';
import { Feature, FREE_FEATURES_SUMMARY, hasAccess, PREMIUM_BENEFITS, PREMIUM_FEATURES } from '../src/domain/features';
import { ALL_SYMPTOM_OPTIONS, DayLog, MORE_BODY_OPTIONS, MOOD_OPTIONS } from '../src/domain/logOptions';
import { buildSchedule, DEFAULT_NOTIFICATION_SETTINGS } from '../src/domain/notifications';
import { dueDateFromLastPeriod } from '../src/domain/pregnancy';
import { RESOURCES } from '../src/domain/resources';
import { PASSAGES } from '../src/domain/scripture/references';
import { verseOfTheDay } from '../src/domain/scripture/match';
import { getSymptomGuide } from '../src/domain/symptomGuide';

const DOSES = /\d+\s?(mg|ml|mcg|tablets?|capsules?|pills?)\b/i;
const log = (date: ISODate, extra: Partial<DayLog> = {}): DayLog => ({
  date, flow: null, symptoms: [], moods: [], soul: {}, soulChips: [], ...extra,
});
const days = (start: ISODate, n: number) => Array.from({ length: n }, (_, i) => addDays(start, i));

const MORE_BODY_IDS = new Set<string>(MORE_BODY_OPTIONS.map((o) => o.id)); // light log options, no written acknowledgement

describe('daily encouragement content', () => {
  it('has an encouragement for every symptom and mood she can log, in every stage and condition', () => {
    const ids = [
      ...ALL_SYMPTOM_OPTIONS.filter((o) => !MORE_BODY_IDS.has(o.id)).map((o) => o.id),
      ...MOOD_OPTIONS.map((o) => o.id),
      ...conditionLogOptions(['endometriosis', 'pcos']).map((o) => o.id),
    ];
    for (const id of ids) expect(ENTRIES[id]).toBeDefined();
  });

  it('gives each symptom at least three acknowledgements and a valid theme', () => {
    for (const [id, e] of Object.entries(ENTRIES)) {
      expect(e.acks.length).toBeGreaterThanOrEqual(3);
      expect(new Set(e.acks).size).toBe(e.acks.length);
      expect(THEMES[e.theme]).toBeDefined();
      expect(id.length).toBeGreaterThan(1);
    }
  });

  it('fills every theme with truths, real verses, tips, prayers and journaling prompts', () => {
    for (const t of Object.values(THEMES)) {
      expect(t.truths.length).toBeGreaterThanOrEqual(8);
      expect(t.verses.length).toBeGreaterThanOrEqual(7);
      expect(t.tips.length).toBeGreaterThanOrEqual(3);
      expect(t.prayers.length).toBeGreaterThanOrEqual(6);
      expect(t.prompts.length).toBeGreaterThanOrEqual(6);
      for (const v of t.verses) expect(PASSAGES).toHaveProperty(v);
      expect(new Set(t.truths).size).toBe(t.truths.length);
      expect(new Set(t.verses).size).toBe(t.verses.length);
    }
  });

  it('never gives medicine doses', () => {
    for (const line of ALL_ENCOURAGEMENT_TEXT) expect(DOSES.test(line)).toBe(false);
  });
});

describe('daily encouragement freshness', () => {
  const ids = Object.keys(ENTRIES);

  it('is never the same as yesterday, for any symptom, across a whole year', () => {
    for (const id of ids) {
      let prev = dailyEncouragement({ symptoms: [id], moods: [] }, '2026-01-01', 0);
      for (const d of days('2026-01-02', 365)) {
        const cur = dailyEncouragement({ symptoms: [id], moods: [] }, d, 0);
        expect(cur.acknowledgement).not.toBe(prev.acknowledgement);
        expect(cur.truth).not.toBe(prev.truth);
        expect(cur.passageId).not.toBe(prev.passageId);
        expect(cur.prayer).not.toBe(prev.prayer);
        expect(cur.prompt).not.toBe(prev.prompt);
        prev = cur;
      }
    }
  });

  it('doesn’t repeat the same combination for at least two months', () => {
    for (const id of ids) {
      const seen = new Set<string>();
      for (const d of days('2026-03-01', 63)) {
        const e = dailyEncouragement({ symptoms: [id], moods: [] }, d, 7);
        const key = `${e.acknowledgement}|${e.truth}|${e.passageId}`;
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      }
    }
  });

  it('stays relevant: the message speaks to what she logged', () => {
    const e = dailyEncouragement({ symptoms: ['cramps'], moods: [] }, '2026-10-22');
    expect(e.focusId).toBe('cramps');
    expect(e.theme).toBe('pain');
    expect(ENTRIES.cramps.acks).toContain(e.acknowledgement);
    expect(THEMES.pain.truths).toContain(e.truth);
    expect(getSymptomGuide('cramps')!.selfCare).toContain(e.tip);
    expect(e.title).toMatch(/cramps/);
  });

  it('moves between several logged symptoms day by day, hard moods first', () => {
    const logged = { symptoms: ['cramps', 'bloating'], moods: ['anxious', 'happy'] };
    const foci = new Set(days('2026-10-01', 8).map((d) => dailyEncouragement(logged, d).focusId));
    expect(foci).toEqual(new Set(['anxious', 'cramps', 'bloating', 'happy']));
  });

  it('gives a general word when nothing is logged, and ignores unknown ids', () => {
    expect(dailyEncouragement(null, '2026-10-22').theme).toBe('general');
    expect(dailyEncouragement({ symptoms: ['made_up'], moods: [] }, '2026-10-22').focusId).toBeNull();
  });

  it('never shows the same verse as the verse of the day', () => {
    for (const d of days('2026-01-01', 365)) {
      const vod = verseOfTheDay(d);
      for (const id of ['cramps', 'anxious', 'sad', 'happy']) {
        expect(dailyEncouragement({ symptoms: [id], moods: [] }, d).passageId).not.toBe(vod);
      }
    }
  });

  it('varies between users', () => {
    expect(seedFrom(null)).toBe(0);
    expect(seedFrom('user-a')).not.toBe(seedFrom('user-b'));
    const a = dailyEncouragement({ symptoms: ['cramps'], moods: [] }, '2026-10-22', seedFrom('user-a'));
    const b = dailyEncouragement({ symptoms: ['cramps'], moods: [] }, '2026-10-22', seedFrom('user-b'));
    expect(`${a.truth}${a.passageId}`).not.toBe(`${b.truth}${b.passageId}`);
  });

  it('uses today’s log, or yesterday’s if today is empty', () => {
    const today = '2026-10-22';
    const y = log('2026-10-21', { symptoms: ['headache'] });
    expect(recentLogged([y], log(today, { moods: ['sad'] }), today)?.moods).toEqual(['sad']);
    expect(recentLogged([y], log(today), today)?.symptoms).toEqual(['headache']);
    expect(recentLogged([], null, today)).toBeNull();
  });
});

describe('free and premium', () => {
  it('keeps tracking and learning free, permanently', () => {
    const free: Feature[] = ['calendar', 'daily_log', 'predictions', 'period_reminders', 'pin_lock', 'eat_by_phase', 'move_today', 'symptom_guides',
      'cycle_education', 'learn_articles', 'resources', 'stage_info', 'condition_info', 'your_space', 'condition_summaries'];
    for (const f of free) expect(hasAccess(f, false)).toBe(true);
  });

  it('puts everything else in Premium', () => {
    const premium: Feature[] = ['daily_verse', 'translations', 'encouragement', 'tailored_prayers', 'journal_prompts', 'prayer_requests',
      'devotionals', 'reading_plans', 'worship_songs', 'saved_verses', 'steady', 'life_stages', 'relationship',
      'partner_sharing', 'insights', 'custom_themes', 'personal_reminders', 'daily_messages', 'eat_by_feeling', 'move_library', 'tips',
      'weekly_articles', 'myth_quiz', 'discover_cubes', 'late_period_note', 'outdoor_mode', 'move_eat_nudges', 'billing_reminders'];
    for (const f of premium) {
      expect(hasAccess(f, false)).toBe(false);
      expect(hasAccess(f, true)).toBe(true);
    }
    expect(PREMIUM_FEATURES.size).toBe(premium.length);
  });

  it('describes both tiers', () => {
    expect(FREE_FEATURES_SUMMARY.join(' ')).toMatch(/safety/i);
    expect(FREE_FEATURES_SUMMARY.join(' ')).toMatch(/PCOS/);
    expect(PREMIUM_BENEFITS.map((b) => b.title).join(' ')).toMatch(/themes/i);
  });

  it('sends everyone the period heads-up; the daily message and life-stage check-ins need Premium', () => {
    const on = { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: true, days: [0, 1, 2, 3, 4, 5, 6], nudges: false };
    const free = buildSchedule(on, null, '2026-10-22', 0, 21, null, false);
    expect(free.length).toBe(0);
    const paid = buildSchedule(on, null, '2026-10-22', 0, 21, null, true);
    expect(paid.length).toBe(21);
    for (const r of paid) expect(r.category).toBe('daily');
  });

  it('keeps life-stage reminders with Premium personalisation', () => {
    const on = { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: true, days: [0, 1, 2, 3, 4, 5, 6], categories: { ...DEFAULT_NOTIFICATION_SETTINGS.categories, season: true } };
    const due = dueDateFromLastPeriod('2026-06-01');
    const paid = buildSchedule(on, null, '2026-10-22', 0, 14, { stage: 'pregnancy', dueDate: due, birthDate: null }, true);
    expect(paid.some((r) => r.category === 'season')).toBe(true);
    const free = buildSchedule(on, null, '2026-10-22', 0, 14, { stage: 'pregnancy', dueDate: due, birthDate: null }, false);
    expect(free.some((r) => r.category === 'season')).toBe(false);
  });
});
