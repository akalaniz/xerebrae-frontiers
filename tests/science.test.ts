import { describe, it, expect } from 'vitest';
import { eV, pull, interval, mergeReports, isStale, Report, Snapshot } from '../shared/schema';
import { allowed, boundedFetch, parse, adapters, collectTopic } from '../shared/adapters';
import curated from '../data/curated.json';
import auger from '../public/data/auger.json';
const now = '2026-12-05T12:00:00Z';
const news = (overrides: Partial<Report> = {}): Report => ({
  id: 'one',
  title: 'A result',
  url: 'https://icecube.wisc.edu/result/',
  sourceId: 'icecube-feed',
  topic: 'cosmic',
  publishedAt: '2026-12-01',
  eventAt: null,
  retrievedAt: now,
  reviewStatus: 'unreviewed',
  revision: null,
  kind: 'news',
  retracted: false,
  ...overrides,
});
const rss = (title = 'Neutrino result', link = 'https://icecube.wisc.edu/result/') =>
  '<rss><channel><item><title><![CDATA[' +
  title +
  ']]></title><link>' +
  link +
  '</link><pubDate>Tue, 01 Dec 2026 12:00:00 GMT</pubDate></item></channel></rss>';
describe('scientific arithmetic', () => {
  it('keeps PeV and EeV distinct', () => {
    expect(eV(100, 'EeV')).toBe(1e20);
    expect(eV(220, 'PeV')).toBe(2.2e17);
    expect(eV(0.22, 'EeV')).toBe(eV(220, 'PeV'));
  });
  it('uses nominal threshold rather than uncertainty tail', () => {
    expect(auger.events.filter((e) => e.energy >= 100)).toHaveLength(36);
    expect(auger.events).toHaveLength(109);
  });
  it('preserves asymmetric systematics', () =>
    expect(interval(244, 76, 51)).toEqual({ low: 168, high: 295 }));
  it('does not turn missing intervals into zero', () =>
    expect(interval(244, null, 51)).toEqual({ low: null, high: 295 }));
  it('computes muon pull only with explicit independence', () => {
    expect(pull(116592071.5, 116592033, 14.5, 62, true)).toBeCloseTo(0.6046, 3);
    expect(pull(1, 2, 1, 1, false)).toBeNull();
    expect(pull(1, 2, null, 1, true)).toBeNull();
  });
  it('retains FNAL and world average separately', () => {
    expect(curated.muon[0].uncertainty).toBe(14.8);
    expect(curated.muon[1].uncertainty).toBe(14.5);
  });
  it('labels old source checks stale', () => {
    expect(isStale('2020-01-01', Date.parse(now))).toBe(true);
    expect(isStale(null)).toBe(true);
  });
});
describe('normalization and provenance', () => {
  it('deduplicates canonical URL and carries revisions', () => {
    const old = news(),
      revised = news({ url: old.url + '?utm_source=feed', revision: 'v2', title: 'Revised' });
    expect(mergeReports([old], [revised])).toHaveLength(1);
    expect(mergeReports([old], [revised])[0].revision).toBe('v2');
  });
  it('keeps scientific review separate and rejects unsafe links', () => {
    expect(Report.safeParse(news({ url: 'javascript:alert(1)' })).success).toBe(false);
    expect(Report.safeParse({ ...news(), reviewStatus: 'reviewed' }).success).toBe(false);
  });
  it('sorts publication time without substituting event time', () => {
    const a = news({
      id: 'a',
      url: 'https://icecube.wisc.edu/a',
      publishedAt: null,
      eventAt: '2026-12-04',
    });
    const b = news({ id: 'b', url: 'https://icecube.wisc.edu/b', publishedAt: '2026-12-01' });
    expect(mergeReports([a], [b])[0].id).toBe('b');
  });
  it('retains explicit retraction flags', () =>
    expect(mergeReports([news()], [news({ retracted: true })])[0].retracted).toBe(true));
  it('strips markup without executing it', () => {
    const r = parse(adapters[0], rss('<img src=x onerror=alert(1)>Neutrino'), now);
    expect(r[0].title).toBe('Neutrino');
  });
  it('rejects malformed feeds', () =>
    expect(() => parse(adapters[0], '<html>not rss</html>', now)).toThrow());
  it('rejects invalid catalog records', () =>
    expect(() => parse(adapters[1], '{"events":{"a":{"GPS":"wrong"}}}', now)).toThrow());
  it('keeps empty topic matches empty', () =>
    expect(parse(adapters[3], rss('Spacewalk', 'https://www.nasa.gov/story'), now)).toHaveLength(
      0,
    ));
  it('adds a genuinely new record', () =>
    expect(
      mergeReports([news()], [news({ id: 'two', url: 'https://icecube.wisc.edu/two' })]),
    ).toHaveLength(2));
  it('filters future publication dates', () =>
    expect(parse(adapters[0], rss().replace('01 Dec 2026', '01 Dec 2099'), now)).toHaveLength(0));
});
describe('bounded transport and last-good recovery', () => {
  it('requires exact HTTPS hosts', () => {
    expect(allowed('https://icecube.wisc.edu.evil.test/x', adapters[0].hosts)).toBe(false);
    expect(allowed('http://icecube.wisc.edu', adapters[0].hosts)).toBe(false);
  });
  it('validates redirects before following', async () => {
    let calls = 0;
    const f = (async () => {
      calls++;
      return new Response(null, { status: 302, headers: { location: 'https://evil.test/' } });
    }) as typeof fetch;
    await expect(boundedFetch(adapters[0].url, adapters[0].hosts, f)).rejects.toThrow('Blocked');
    expect(calls).toBe(1);
  });
  it('bounds streamed bytes', async () => {
    const f = (async () => new Response('123456')) as typeof fetch;
    await expect(boundedFetch(adapters[0].url, adapters[0].hosts, f, 3)).rejects.toThrow(
      'too large',
    );
  });
  it('reports 429 Retry-After without retry loops', async () => {
    const f = (async () =>
      new Response('', { status: 429, headers: { 'Retry-After': '120' } })) as typeof fetch;
    const r = await collectTopic('cosmic', [news()], f, () => now);
    expect(r.checks[0].error).toContain('Retry-After 120');
    expect(r.checks[0].lastSuccess).toBeNull();
    expect(r.reports).toHaveLength(1);
  });
  it('preserves last good on outage', async () => {
    const f = (async () => {
      throw new Error('offline');
    }) as typeof fetch;
    const r = await collectTopic('cosmic', [news()], f, () => now);
    expect(r.reports[0]).toEqual(news());
    expect(r.checks[0].ok).toBe(false);
  });
  it('preserves old records on invalid upstream', async () => {
    const f = (async () => new Response('<html>oops</html>')) as typeof fetch;
    const r = await collectTopic('cosmic', [news()], f, () => now);
    expect(r.reports).toHaveLength(1);
    expect(r.checks[0].ok).toBe(false);
  });
  it('validates current snapshot schema', () =>
    expect(
      Snapshot.safeParse({ schemaVersion: 1, checkedAt: null, reports: [], checks: [] }).success,
    ).toBe(true));
});
