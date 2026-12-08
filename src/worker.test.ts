import { describe, expect, it } from 'vitest';
import worker, { resolveRedirectTarget } from './worker';

describe('legacy textbook.realmusictheory.com 301 redirect worker', () => {
  it('redirects matching public ?book= queries to https://playablebook.com/<book-slug>/', async () => {
    const cases: Array<[string, string]> = [
      ['https://textbook.realmusictheory.com/?book=Applied%20Counterpoint', 'https://playablebook.com/applied-counterpoint/'],
      ['https://textbook.realmusictheory.com/?book=Elementary+Counterpoint', 'https://playablebook.com/elementary-counterpoint/'],
      ['https://textbook.realmusictheory.com/?book=Creative%20Orchestration', 'https://playablebook.com/mckay-creative-orchestration/'],
      ['https://textbook.realmusictheory.com/?book=Modulation', 'https://playablebook.com/reger-modulation/'],
      ['https://textbook.realmusictheory.com/?book=Gradus%20ad%20Parnassum', 'https://playablebook.com/fux-counterpoint/'],
      ['https://textbook.realmusictheory.com/?book=Theory%20of%20Harmony', 'https://playablebook.com/schoenberg-harmony/'],
    ];

    for (const [from, to] of cases) {
      expect(resolveRedirectTarget(from)).toBe(to);
      const res = await worker.fetch(new Request(from));
      expect(res.status).toBe(301);
      expect(res.headers.get('Location')).toBe(to);
    }
  });

  it('redirects non-public legacy books and bare root to https://playablebook.com/ with 301', async () => {
    const fallbacks = [
      'https://textbook.realmusictheory.com/',
      'https://textbook.realmusictheory.com/?book=Structural%20Functions%20Of%20Harmony',
      'https://textbook.realmusictheory.com/?book=Contemporary%20Harmony',
      'https://textbook.realmusictheory.com/?book=Twentieth%20Century%20Harmony',
      'https://textbook.realmusictheory.com/?book=Fundamentals%20Of%20Musical%20Composition',
      'https://textbook.realmusictheory.com/?book=Jazz%20Piano%20The%20Left%20Hand',
      'https://textbook.realmusictheory.com/some-old-path',
    ];

    for (const from of fallbacks) {
      const res = await worker.fetch(new Request(from));
      expect(res.status).toBe(301);
      expect(res.headers.get('Location')).toBe('https://playablebook.com/');
    }
  });

  it('preserves utm_* parameters while stripping ?book=', () => {
    expect(
      resolveRedirectTarget('https://textbook.realmusictheory.com/?book=Modulation&utm_source=gsc'),
    ).toBe('https://playablebook.com/reger-modulation/?utm_source=gsc');
  });

  it('serves /robots.txt with 200 Allow: / so search engines crawl and follow redirects', async () => {
    const res = await worker.fetch(new Request('https://textbook.realmusictheory.com/robots.txt'));
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('Allow: /');
  });
});
