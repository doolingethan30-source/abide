import { feedbackEmail, feedbackProblem, FeedbackInput, mailtoUrl, stars } from '../src/domain/feedback';

const base: FeedbackInput = { kind: 'review', rating: 5, message: 'Love it', details: null };

describe('feedback', () => {
  it('needs a rating or words for a review, and words for a problem or idea', () => {
    expect(feedbackProblem({ ...base, rating: null, message: ' ' })).toMatch(/star rating/);
    expect(feedbackProblem({ ...base, rating: 4, message: '' })).toBeNull();
    expect(feedbackProblem({ ...base, kind: 'problem', rating: null, message: 'no' })).toMatch(/went wrong/);
    expect(feedbackProblem({ ...base, kind: 'idea', rating: null, message: 'A prayer timer please' })).toBeNull();
  });

  it('writes a clear email with the rating and only the details she allowed', () => {
    const plain = feedbackEmail(base);
    expect(plain.subject).toBe('Abide review (5/5)');
    expect(plain.body).toContain(stars(5));
    expect(plain.body).not.toContain('iOS');
    const withDetails = feedbackEmail({ ...base, kind: 'problem', rating: null, message: 'Calendar froze', details: { appVersion: '1.2.0', build: '14', system: 'iOS 26.1', device: 'iPhone' } });
    expect(withDetails.subject).toBe('Abide problem report');
    expect(withDetails.body).toContain('Abide 1.2.0 (14)');
    expect(withDetails.body).toContain('iPhone, iOS 26.1');
  });

  it('builds a mail link addressed to us with everything encoded', () => {
    const url = mailtoUrl('hello@example.com', { ...base, message: 'Great & simple?' });
    expect(url.startsWith('mailto:hello@example.com?subject=')).toBe(true);
    expect(url).toContain(encodeURIComponent('Great & simple?'));
    expect(url).not.toMatch(/ /);
  });
});

import { priceChangeNote } from '../src/domain/subscriptionCopy';
import { termsOfUse } from '../src/content/legal';

describe('price changes', () => {
  it('tells her prices may change and that she is told first, matching the Terms', () => {
    expect(priceChangeNote('ios').body).toMatch(/Apple tells you before your next renewal/);
    expect(priceChangeNote('android').body).toMatch(/Google Play/);
    expect(JSON.stringify(termsOfUse('a@b.co'))).toMatch(/change our prices in the future/);
  });
});
