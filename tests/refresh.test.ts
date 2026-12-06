import { it, expect } from 'vitest';
import { Report, mergeReports, retryAt } from '../shared/schema';
const r = (o: Partial<Report> = {}): Report => ({
  id: 'GW250101-v1',
  title: 'Published event',
  url: 'https://gwosc.org/event/v1/',
  sourceId: 'gwosc-api',
  topic: 'gw',
  publishedAt: null,
  eventAt: '2025-01-01T00:00:00Z',
  retrievedAt: '2026-12-05T12:00:00Z',
  reviewStatus: 'unreviewed',
  revision: '1',
  kind: 'catalog-event',
  retracted: false,
  ...o,
});
it('matches catalog revisions by event identity and never downgrades', () => {
  const old = r(),
    updated = r({ id: 'GW250101-v2', url: 'https://gwosc.org/event/v2/', revision: '2' });
  const merged = mergeReports([old], [updated]);
  expect(merged).toHaveLength(1);
  expect(merged[0].revision).toBe('2');
  expect(mergeReports(merged, [{ ...old, retrievedAt: '2026-12-06T00:00:00Z' }])[0].revision).toBe(
    '2',
  );
});
it('deduplicates DOI across sources retaining source URLs', () => {
  const first = r({ kind: 'publication', doi: '10.1234/ABC' }),
    second = r({
      kind: 'publication',
      doi: '10.1234/abc',
      sourceId: 'inspire-api',
      url: 'https://inspirehep.net/literature/1',
    });
  const merged = mergeReports([first], [second]);
  expect(merged).toHaveLength(1);
  expect(merged[0].alternateUrls).toContain(first.url);
});
it('normalizes arXiv version identities', () =>
  expect(
    mergeReports(
      [r({ kind: 'publication', arxiv: '2501.01234v1' })],
      [
        r({
          kind: 'publication',
          arxiv: '2501.01234v2',
          url: 'https://arxiv.org/abs/2501.01234v2',
        }),
      ],
    ),
  ).toHaveLength(1));
it('honors numeric and HTTP-date Retry-After without inventing success', () => {
  const now = '2026-12-05T12:00:00.000Z';
  expect(retryAt('120', now)).toBe('2026-12-05T12:02:00.000Z');
  expect(retryAt('Sat, 05 Dec 2026 13:00:00 GMT', now)).toBe('2026-12-05T13:00:00.000Z');
  expect(retryAt('invalid', now)).toBeNull();
});

it('merges newly enriched DOI metadata into the same prior URL', () =>
  expect(
    mergeReports([r({ kind: 'publication' })], [r({ kind: 'publication', doi: '10.1234/a' })]),
  ).toHaveLength(1));
