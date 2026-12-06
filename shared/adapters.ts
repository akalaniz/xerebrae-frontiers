import { XMLParser } from 'fast-xml-parser';
import { z } from 'zod';
import { Report, Refresh, mergeReports, retryAt, type Topic, type Snapshot } from './schema';
export const adapters = [
  {
    id: 'icecube-feed',
    topic: 'cosmic',
    url: 'https://icecube.wisc.edu/feed/',
    hosts: ['icecube.wisc.edu'],
    parser: 'rss',
    filter: '',
  },
  {
    id: 'gwosc-api',
    topic: 'gw',
    url: 'https://gwosc.org/eventapi/json/GWTC/',
    hosts: ['gwosc.org'],
    parser: 'gwosc',
    filter: '',
  },
  {
    id: 'nasa-feed',
    topic: 'telescopes',
    url: 'https://www.nasa.gov/centers-and-facilities/goddard/feed/',
    hosts: ['www.nasa.gov', 'science.nasa.gov'],
    parser: 'rss',
    filter: 'webb|hubble|telescope|roman|euclid|observatory|chandra|spherex',
  },
  {
    id: 'nasa-upcoming',
    topic: 'upcoming-space',
    url: 'https://www.nasa.gov/centers-and-facilities/goddard/feed/',
    hosts: ['www.nasa.gov', 'science.nasa.gov'],
    parser: 'rss',
    filter: 'habitable worlds|hwo|plato|ariel|athena|future.*telescope|upcoming.*telescope',
  },
  {
    id: 'inspire-api',
    topic: 'precision',
    url: 'https://inspirehep.net/api/literature?q=muon%20g-2%20or%20W%20boson%20mass%20or%20lepton%20flavor%20violation&sort=mostrecent&size=12&fields=titles,dois,arxiv_eprints,earliest_date,document_type,publication_info',
    hosts: ['inspirehep.net'],
    parser: 'inspire',
    filter: '',
  },
] as const;
export type Adapter = (typeof adapters)[number];
export function allowed(url: string, hosts: readonly string[]) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !u.username && !u.password && hosts.includes(u.hostname);
  } catch {
    return false;
  }
}
export class UpstreamError extends Error {
  retryAfter: string | null;
  constructor(message: string, retryAfter: string | null = null) {
    super(message);
    this.retryAfter = retryAfter;
  }
}
export async function boundedFetch(
  url: string,
  hosts: readonly string[],
  fetcher: typeof fetch = fetch,
  limit = 2_000_000,
) {
  let target = url;
  const signal = AbortSignal.timeout(18000);
  for (let redirect = 0; redirect < 4; redirect++) {
    if (!allowed(target, hosts)) throw new UpstreamError('Blocked upstream host');
    const r = await fetcher(target, {
      redirect: 'manual',
      signal,
      headers: { Accept: 'application/json, application/rss+xml, text/xml;q=0.9' },
    });
    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get('location');
      if (!loc) throw new UpstreamError('Missing redirect');
      target = new URL(loc, target).href;
      continue;
    }
    if (!r.ok) throw new UpstreamError('HTTP ' + r.status, r.headers.get('retry-after'));
    if (Number(r.headers.get('content-length')) > limit)
      throw new UpstreamError('Response too large');
    const reader = r.body?.getReader();
    if (!reader) throw new UpstreamError('Empty response');
    let size = 0;
    const chunks: Uint8Array[] = [];
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > limit) {
          await reader.cancel();
          throw new UpstreamError('Response too large');
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const c of chunks) {
      bytes.set(c, offset);
      offset += c.length;
    }
    return new TextDecoder().decode(bytes);
  }
  throw new UpstreamError('Too many redirects');
}
function date(v: unknown) {
  if (typeof v !== 'string' || !v) return null;
  const n = Date.parse(v);
  return Number.isFinite(n) ? new Date(n).toISOString() : null;
}
function plain(v: unknown) {
  return String(v ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 600);
}
const Rss = z
  .object({
    title: z.union([z.string(), z.number()]),
    link: z.string(),
    pubDate: z.string().optional(),
  })
  .passthrough();
const Gw = z
  .object({ commonName: z.string(), version: z.number(), GPS: z.number(), jsonurl: z.string() })
  .passthrough();
const Inspire = z.object({
  id: z.union([z.string(), z.number()]),
  metadata: z
    .object({
      titles: z.array(z.object({ title: z.string() })).min(1),
      earliest_date: z.string().optional(),
      arxiv_eprints: z.array(z.object({ value: z.string() })).optional(),
      dois: z.array(z.object({ value: z.string() })).optional(),
      publication_info: z
        .array(z.object({ journal_title: z.string().optional() }).passthrough())
        .optional(),
    })
    .passthrough(),
});
export function parse(a: Adapter, text: string, now: string): Report[] {
  const common = {
    sourceId: a.id,
    topic: a.topic,
    retrievedAt: now,
    reviewStatus: 'unreviewed' as const,
    eventAt: null,
    revision: null,
    retracted: false,
  };
  let records: Report[];
  if (a.parser === 'rss') {
    const parsed = new XMLParser({ ignoreAttributes: true, processEntities: false }).parse(text);
    const raw = parsed?.rss?.channel?.item;
    if (!raw) throw new Error('RSS schema missing channel items');
    const items = Array.isArray(raw) ? raw : [raw];
    records = items
      .slice(0, 100)
      .map((i) => Rss.parse(i))
      .filter((i) => !a.filter || new RegExp(a.filter, 'i').test(String(i.title)))
      .filter((i) => allowed(i.link, a.hosts))
      .map((i) =>
        Report.parse({
          ...common,
          id: i.link,
          title: plain(i.title),
          url: i.link,
          publishedAt: date(i.pubDate),
          kind: 'news',
          retracted: /retract(ed|ion)/i.test(String(i.title)),
        }),
      );
  } else if (a.parser === 'gwosc') {
    const raw = z.object({ events: z.record(z.string(), Gw) }).parse(JSON.parse(text));
    records = Object.entries(raw.events)
      .map(([id, e]) =>
        Report.parse({
          ...common,
          id,
          title: e.commonName + ' · published GWTC event',
          url: e.jsonurl,
          publishedAt: null,
          eventAt: new Date(
            (e.GPS + 315964800 - (e.GPS >= 1167264018 ? 18 : 17)) * 1000,
          ).toISOString(),
          revision: String(e.version),
          kind: 'catalog-event',
        }),
      )
      .sort((x, y) => (y.eventAt ?? '').localeCompare(x.eventAt ?? ''))
      .slice(0, 40);
  } else {
    const raw = z.object({ hits: z.object({ hits: z.array(Inspire) }) }).parse(JSON.parse(text));
    records = raw.hits.hits
      .map((e) =>
        Report.parse({
          ...common,
          id: String(e.id),
          title: plain(e.metadata.titles[0].title),
          url: 'https://inspirehep.net/literature/' + e.id,
          publishedAt: date(e.metadata.earliest_date),
          revision: e.metadata.arxiv_eprints?.[0]?.value.match(/v\d+$/)?.[0] ?? null,
          arxiv: e.metadata.arxiv_eprints?.[0]?.value,
          doi: e.metadata.dois?.[0]?.value,
          publicationStatus: e.metadata.publication_info?.some((p) => p.journal_title)
            ? 'journal-linked'
            : e.metadata.arxiv_eprints?.length
              ? 'preprint'
              : 'unknown',
          kind: 'publication',
        }),
      )
      .filter((r) =>
        /magnetic|g.?2|anomal|lepton.*flavou?r|W.*mass|beta.*decay|electric dipole|CKM|weak mixing|neutrino.*mass/i.test(
          r.title,
        ),
      );
  }
  return records.filter(
    (r) =>
      (!r.publishedAt || Date.parse(r.publishedAt) <= Date.parse(now)) && allowed(r.url, a.hosts),
  );
}
export async function collectTopic(
  topic: Topic,
  previous: Report[] = [],
  fetcher: typeof fetch = fetch,
  clock = () => new Date().toISOString(),
  previousChecks: Snapshot['checks'] = [],
): Promise<Refresh> {
  const now = clock();
  const selected = adapters.filter((a) => a.topic === topic);
  const reports: Report[] = [];
  const checks = [];
  for (const a of selected) {
    const prior = previousChecks.find((c) => c.sourceId === a.id);
    if (prior?.retryAt && Date.parse(prior.retryAt) > Date.parse(now)) {
      checks.push(prior);
      continue;
    }
    try {
      const incoming = parse(a, await boundedFetch(a.url, a.hosts, fetcher), now);
      reports.push(...incoming);
      checks.push({
        sourceId: a.id,
        checkedAt: now,
        lastSuccess: now,
        ok: true,
        error: null,
        count: incoming.length,
      });
    } catch (e) {
      checks.push({
        sourceId: a.id,
        checkedAt: now,
        lastSuccess: null,
        ok: false,
        error:
          e instanceof UpstreamError
            ? e.message + (e.retryAfter ? ' · Retry-After ' + e.retryAfter : '')
            : e instanceof Error
              ? e.message.slice(0, 180)
              : 'Upstream failure',
        count: 0,
        retryAt: e instanceof UpstreamError ? retryAt(e.retryAfter, now) : null,
      });
    }
  }
  return Refresh.parse({
    topic,
    checkedAt: now,
    reports: mergeReports(
      previous.filter((r) => r.topic === topic),
      reports,
    ),
    checks,
    cached: false,
    cacheAgeSeconds: 0,
  });
}
