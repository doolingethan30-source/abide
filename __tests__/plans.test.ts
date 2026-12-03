import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_PLAN, ENTITLEMENT_ID, formatRand, lastLaunchDay, launchPriceKeptUntil, launchPriceNote, launchPricingActive, launchPricingEnds, priceOn, perMonth, planById, planForProduct, planLine, PLANS, TRIAL_DAYS, trialTerms } from '../src/domain/plans';

describe('Premium plans', () => {
  it('has one entitlement and three plans with the agreed IDs and prices', () => {
    expect(ENTITLEMENT_ID).toBe('premium');
    expect(PLANS.map((p) => [p.productId, p.fallbackPriceZar, p.months])).toEqual([
      ['abide_premium_1m', 90, 1],
      ['abide_premium_6m', 400, 6],
      ['abide_premium_12m', 750, 12],
    ]);
    expect(TRIAL_DAYS).toBe(7);
    expect(DEFAULT_PLAN).toBe('yearly');
  });

  it('shows the monthly equivalent and the best-value label', () => {
    expect(formatRand(perMonth(400, 6))).toBe('R66.67');
    expect(formatRand(perMonth(750, 12))).toBe('R62.50');
    expect(planLine(planById('yearly'), 'R750')).toBe('R750 a year · Best value');
    expect(planLine(planById('sixMonth'), 'R400')).toBe('R400 for 6 months');
    expect(planLine(planById('monthly'), 'R90')).toBe('R90 a month');
  });

  it('writes the trial terms for the selected plan', () => {
    expect(trialTerms(planById('yearly'), 'R750')).toBe('Try free for 7 days. Then R750 a year. Cancel anytime before your trial ends.');
    expect(trialTerms(planById('monthly'), 'R90')).toBe('Try free for 7 days. Then R90 a month. Cancel anytime before your trial ends.');
  });

  it('recognises Google Play and App Store product IDs, and not old ones', () => {
    expect(planForProduct('abide_premium_12m:yearly')?.id).toBe('yearly');
    expect(planForProduct('abide_premium_1m')?.id).toBe('monthly');
    expect(planForProduct('abide_premium:monthly-099')).toBeNull();
    expect(planForProduct(null)).toBeNull();
  });
});

describe('no old pricing anywhere in the app', () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(name)) files.push(p);
    }
  };
  walk(join(__dirname, '..', 'app'));
  walk(join(__dirname, '..', 'src'));

  it('never mentions Standard tiers, loyalty pricing or old prices', () => {
    for (const f of files) {
      const text = readFileSync(f, 'utf8').replace(/Standard (Bible|Version)/g, '');
      const banned = /\bStandard\b/.test(text) || /\bR(75|850|99|74)\b/.test(text) || /loyalty (pric|ladder|step)|price goes down|lower price is ready/i.test(text);
      expect([f, banned]).toEqual([f, false]);
    }
  });
});

describe('nothing unfinished shown to App Review', () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(name)) files.push(p);
    }
  };
  walk(join(__dirname, '..', 'app'));
  walk(join(__dirname, '..', 'src'));

  it('has no "coming soon" or placeholder text', () => {
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      expect([f, /coming soon|lorem ipsum|under construction/i.test(text)]).toEqual([f, false]);
    }
  });
});

describe('legal documents', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { privacyPolicy, termsOfUse } = require('../src/content/legal');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { hasPlaceholders } = require('../src/content/company');
  const text = (d: { blocks: object[] }) => JSON.stringify(d.blocks);

  it('covers what POPIA, Apple and Google require', () => {
    const p = text(privacyPolicy(''));
    for (const must of ['Information Officer', 'special personal information', 'section 72', 'Information Regulator', 'Delete my account', 'RevenueCat', 'Supabase', '30 days', 'aged 16 and older', 'parent or legal guardian', 'partner sharing is switched off']) {
      expect([must, p.includes(must)]).toEqual([must, true]);
    }
    const t = text(termsOfUse(''));
    for (const must of ['16 or older', 'Partner sharing is for adults', 'Registration number', 'third-party beneficiaries', 'Automatic renewal', 'cooling-off', 'Consumer Protection Act', 'R90 a month']) {
      expect([must, t.includes(must)]).toEqual([must, true]);
    }
  });

  it('has every company detail filled in before release', () => {
    const missing = hasPlaceholders(text(privacyPolicy('')) + text(termsOfUse('')));
    // Fails until the «…» details in src/content/company.ts are filled in.
    expect(missing).toBe(false);
  });
});

describe('privacy explained', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { privacyPolicy } = require('../src/content/legal');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { CARDS, questions, HERO } = require('../src/content/privacyExplained');
  const policy = JSON.stringify(privacyPolicy('').blocks);
  const short = JSON.stringify([HERO, CARDS, questions('x@example.com')]);

  it('only makes promises the full Privacy Policy also makes', () => {
    for (const [inShort, inPolicy] of [
      ['never sell', 'don’t sell'],
      ['encrypted', 'encrypted'],
      ['within 30 days', 'within 30 days'],
      ['within 7 days', 'within 7 days'],
      ['Supabase', 'Supabase'],
      ['RevenueCat', 'RevenueCat'],
      ['Information Regulator', 'Information Regulator'],
      ['Delete my account', 'Delete my account'],
    ]) {
      expect([inShort, short.includes(inShort)]).toEqual([inShort, true]);
      expect([inPolicy, policy.includes(inPolicy)]).toEqual([inPolicy, true]);
    }
    expect(short).not.toMatch(/ISO|certified|million/i);
  });
});

describe('who publishes Abide', () => {
  it('says clearly that Elora publishes Abide and is responsible', () => {
    const { privacyPolicy, termsOfUse } = require('../src/content/legal');
    for (const doc of [privacyPolicy('a@b.co'), termsOfUse('a@b.co')]) {
      const text = JSON.stringify(doc);
      expect(text).toMatch(/published on the App Store and Google Play by Elora Consulting \(Pty\) Ltd/);
      expect(text).toMatch(/4 Rush Street, Albertynshof, Kimberley/);
      expect(text).not.toMatch(/Ethan Dooling/);
      expect(text).toMatch(/responsible for it and for your personal information/);
    }
  });
});

describe('launch pricing', () => {
  const [m, s, y] = PLANS;
  it('starts at the launch prices and rises to R100, R550 and R1020', () => {
    expect([m, s, y].map((p) => p.fallbackPriceZar)).toEqual([90, 400, 750]);
    expect([m, s, y].map((p) => p.standardPriceZar)).toEqual([100, 550, 1020]);
  });
  it('keeps launch prices for two weeks after the launch date', () => {
    expect(launchPricingEnds('2026-12-01')).toBe('2026-12-15');
    expect(lastLaunchDay('2026-12-01')).toBe('2026-12-14');
    expect(priceOn(m, '2026-12-14', '2026-12-01')).toBe(90);
    expect(priceOn(m, '2026-12-15', '2026-12-01')).toBe(100);
    expect(priceOn(s, '2026-12-15', '2026-12-01')).toBe(550);
    expect(priceOn(y, '2026-12-15', '2026-12-01')).toBe(1020);
  });
  it('lets anyone who joined in the two weeks keep the launch price for 12 months', () => {
    expect(launchPriceKeptUntil('2026-12-10T09:00:00Z', '2027-06-01', '2026-12-01')).toBe('2027-12-10');
    expect(launchPriceKeptUntil('2026-12-10', '2027-12-10', '2026-12-01')).toBeNull();
    expect(launchPriceKeptUntil('2026-12-15', '2027-01-01', '2026-12-01')).toBeNull();
    expect(launchPriceKeptUntil(null, '2027-01-01', '2026-12-01')).toBeNull();
  });
  it('shows a launch note with the last day once the date is set, and none after', () => {
    expect(launchPricingActive('2030-01-01', null)).toBe(true);
    expect(launchPriceNote('2026-12-01', null)).toMatch(/first 2 weeks after launch/);
    expect(launchPriceNote('2026-12-01', null)).toMatch(/R100 a month, R550 for 6 months, R1020 a year/);
    expect(launchPriceNote('2026-12-03', '2026-12-01')).toMatch(/Join by 14 December 2026 and keep your price for a year/);
    expect(launchPriceNote('2026-12-15', '2026-12-01')).toBeNull();
  });
});
