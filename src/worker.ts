export const PLAYABLE_BOOKS_ORIGIN = 'https://playablebook.com';

// Public editions on playablebook.com, keyed by normalized title or slug.
// Non-public books from the legacy Music Ed player fall back to the public bookshelf root.
const PUBLIC_BOOK_SLUGS: Record<string, string> = {
  'applied counterpoint': 'applied-counterpoint',
  'counterpoint applied': 'applied-counterpoint',
  'elementary counterpoint': 'elementary-counterpoint',
  'exercises in elementary counterpoint': 'elementary-counterpoint',
  'creative orchestration': 'mckay-creative-orchestration',
  'mckay creative orchestration': 'mckay-creative-orchestration',
  'modulation': 'reger-modulation',
  'supplement to the theory of modulation': 'reger-modulation',
  'reger modulation': 'reger-modulation',
  'gradus ad parnassum': 'fux-counterpoint',
  'fux counterpoint': 'fux-counterpoint',
  'counterpoint for beginners': 'kitson-counterpoint',
  'kitson counterpoint': 'kitson-counterpoint',
  'analysis of j s bach s forty eight fugues': 'prout-bach-48',
  'prout bach 48': 'prout-bach-48',
  'treatise on harmony': 'rameau',
  'rameau': 'rameau',
  'practical manual of harmony': 'rimsky-harmony',
  'rimsky harmony': 'rimsky-harmony',
  'guide to the practical study of harmony': 'tchaikovsky-harmony',
  'tchaikovsky harmony': 'tchaikovsky-harmony',
  'partimenti': 'fenaroli-partimenti',
  'fenaroli partimenti': 'fenaroli-partimenti',
  'harmonic analysis': 'cutter-harmonic-analysis',
  'cutter harmonic analysis': 'cutter-harmonic-analysis',
  'theory of harmony': 'schoenberg-harmony',
  'harmonielehre': 'schoenberg-harmony',
  'schoenberg harmony': 'schoenberg-harmony',
  'principles of orchestration': 'rimsky-orchestration',
  'rimsky orchestration': 'rimsky-orchestration',
  'orchestration': 'forsyth-orchestration',
  'forsyth orchestration': 'forsyth-orchestration',
  'choral orchestration': 'forsyth-choral-orchestration',
  'forsyth choral orchestration': 'forsyth-choral-orchestration',
  'treatise on instrumentation': 'berlioz-instrumentation',
  'berlioz instrumentation': 'berlioz-instrumentation',
  'arrival': 'arrival',
  'complete method for rhythmical articulation': 'bona-rhythm',
  'bona rhythm': 'bona-rhythm',
  'the virtuoso pianist': 'hanon',
  'hanon': 'hanon',
  'standard graded course of studies grade i': 'mathews-graded-1',
  'mathews graded 1': 'mathews-graded-1',
  'lessons in music form': 'goetschius-music-form',
  'goetschius music form': 'goetschius-music-form',
};

export function normalizeBookKey(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function resolveRedirectTarget(requestUrl: string): string {
  const url = new URL(requestUrl);
  const rawBook = url.searchParams.get('book');
  const slug = rawBook ? PUBLIC_BOOK_SLUGS[normalizeBookKey(rawBook)] : undefined;
  const target = new URL(slug ? `/${slug}/` : '/', PLAYABLE_BOOKS_ORIGIN);
  for (const [k, v] of url.searchParams) {
    if (k.toLowerCase().startsWith('utm_')) {
      target.searchParams.set(k, v);
    }
  }
  return target.toString();
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    // Keep /robots.txt readable directly so crawlers always follow 301 redirects on / and /?book=*.
    if (url.pathname === '/robots.txt') {
      return new Response('User-agent: *\nAllow: /\n', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }
    return Response.redirect(resolveRedirectTarget(request.url), 301);
  },
};
