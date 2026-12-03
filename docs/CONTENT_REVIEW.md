# Content review before release

Abide gives health education and relationship guidance. The wording was
written carefully against widely published public-health guidance and
Christian counselling principles, but it has **not** been reviewed by a
professional. Please arrange these reviews before launch.

## 1. Health content — a doctor or registered nurse

Files: `src/domain/symptomGuide.ts`, `src/domain/cycleCopy.ts`,
`src/domain/encouragement.ts`, `src/domain/relationship.ts` (the
cycle-and-desire paragraphs).

Ask them to confirm, for each of the 18 guides:

- the phase explanations are accurate and not over-stated;
- "other causes" are reasonable and nothing important is missing;
- self-care suggestions are safe for the general adult population;
- the "see a doctor" and "get help straight away" lists are right for South
  Africa (and any other country you launch in);
- no wording could be read as a diagnosis or as dosing advice.

Automated tests already check that every guide has causes, self-care, a
verse, a prayer and when-to-see-a-doctor items, that no doses appear, and
that pain, headache, dizziness and low-mood guides include urgent signs.

## 1b. Pregnancy, after birth and menopause — a midwife and a doctor

Files: `src/domain/pregnancy.ts`, `src/domain/postpartum.ts`,
`src/domain/menopause.ts`, `src/domain/symptomGuideStages.ts`,
`src/domain/partnerAdvice.ts` (the husband's "watch for" lists),
`app/(app)/checkin.tsx`, `app/(app)/loss.tsx`.

These were written from public NHS, WHO and Menopause Society guidance and
the STRAW+10 staging criteria, **not** reviewed by a clinician. Ask them to
confirm:

- the week-by-week baby and body notes (weeks 4–42) and the South African
  fruit-and-veg sizes;
- the pregnancy warning signs and when to call 112;
- the after-birth urgent signs, the baby-blues / postnatal-depression wording,
  and the rule that prompts "talk to your clinic" (7+ low-mood days in 14,
  after day 14);
- the menopause ages (45–55, average 51) and how Abide reads signs from her
  logs;
- the pregnancy-loss page is gentle and accurate;
- that nothing reads as a diagnosis.

## 1c. Endometriosis and PCOS — a gynaecologist or GP

File: `src/domain/conditions.ts` and the condition guides at the end of
`src/domain/symptomGuideStages.ts`. Based on the WHO fact sheets. Ask them to
check the descriptions, "see your doctor" and urgent lists, and the questions
to ask a doctor, and that the pain/cycle records are useful in a consultation.

## 1d. Wellness resources

File: `src/domain/resources.ts` (8 reads). Ask the doctor and a pastor to read
"Hormones", "Anxiety before your period" (PMDD), "Nourish, don’t punish"
(eating-disorder wording) and "Pain, faith and lament".

## 2. Faith and relationship content — your pastor or a Christian counsellor

Files: `src/domain/relationship.ts`, `src/domain/devotionals.ts`,
`src/domain/symptomGuide.ts` (prayers), `src/domain/notifications.ts`.

Ask them to check:

- every stage is affirmed (single women are never treated as incomplete);
- boundaries and intimacy are handled with grace and without shame;
- married intimacy is described modestly and mutually;
- the safety note on control and abuse points to real help;
- the humour in reminders is kind and suits your audience;
- the husband guidance (`src/domain/partnerAdvice.ts`) is servant-hearted
  and never controlling;
- the "Steady my heart" truths and breath prayers (`src/domain/steady.ts`);
- the daily encouragement banks (`src/domain/dailyEncouragement.ts`): about
  150 acknowledgements and, per theme, truths, prayers and journaling
  prompts. Check they are theologically sound, never promise healing, and
  never imply that pain or illness is a punishment.

## 2b. Bible reading plans — your pastor

File: `src/domain/readingPlans.ts` (7 plans, 41 days). Ask them to check each
reflection, question and prayer, especially "Strength in the hard days"
(suffering and lament), "When you're waiting" (infertility and longing) and
"New mum".

## 3. Mental-health wording — a counsellor

The care check-in, the "sad", "anxious", "overwhelmed" and "self-critical"
guides, "Steady my heart", the after-birth check-up (including "I'm having
thoughts that scare me"), and the helpline numbers. Re-check helpline numbers before every
release.
