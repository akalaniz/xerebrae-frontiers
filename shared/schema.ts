import { z } from 'zod';
export const topics = ['cosmic', 'gw', 'telescopes', 'upcoming-space', 'precision'] as const;
export const Topic = z.enum(topics);
export type Topic = z.infer<typeof Topic>;
export const SafeUrl = z
  .string()
  .url()
  .refine((v) => {
    const u = new URL(v);
    return u.protocol === 'https:' && !u.username && !u.password;
  }, 'HTTPS only');
export const Report = z.object({
  id: z.string(),
  title: z.string().max(600),
  url: SafeUrl,
  sourceId: z.string(),
  topic: Topic,
  publishedAt: z.string().nullable(),
  eventAt: z.string().nullable(),
  retrievedAt: z.string(),
  reviewStatus: z.literal('unreviewed'),
  revision: z.string().nullable(),
  kind: z.enum(['publication', 'catalog-event', 'news']),
  retracted: z.boolean().default(false),
  doi: z.string().optional(),
  arxiv: z.string().optional(),
  publicationStatus: z.enum(['preprint', 'journal-linked', 'unknown']).optional(),
  alternateUrls: z.array(SafeUrl).optional(),
});
export type Report = z.infer<typeof Report>;
export const Check = z.object({
  sourceId: z.string(),
  checkedAt: z.string(),
  lastSuccess: z.string().nullable(),
  ok: z.boolean(),
  error: z.string().nullable(),
  count: z.number().int().nonnegative(),
  retryAt: z.string().nullable().optional(),
});
export const Snapshot = z.object({
  schemaVersion: z.literal(1),
  checkedAt: z.string().nullable(),
  reports: z.array(Report),
  checks: z.array(Check),
});
export type Snapshot = z.infer<typeof Snapshot>;
export const Refresh = z.object({
  topic: Topic,
  checkedAt: z.string(),
  reports: z.array(Report),
  checks: z.array(Check),
  cached: z.boolean(),
  cacheAgeSeconds: z.number().nonnegative(),
});
export type Refresh = z.infer<typeof Refresh>;
export function canonical(url: string) {
  const u = new URL(url);
  u.hash = '';
  for (const k of [...u.searchParams.keys()]) if (k.startsWith('utm_')) u.searchParams.delete(k);
  return u.href.replace(/\/$/, '');
}
export function reportKey(r: Report) {
  if (r.doi) return 'doi:' + r.doi.toLowerCase().replace(/^https:\/\/doi.org\//, '');
  if (r.arxiv) return 'arxiv:' + r.arxiv.replace(/v\d+$/, '');
  if (r.kind === 'catalog-event') return 'event:' + r.id.replace(/-v\d+$/i, '');
  return canonical(r.url);
}
function identities(r: Report) {
  return [
    reportKey(r),
    'source:' + r.sourceId + ':' + r.id,
    canonical(r.url),
    ...(r.alternateUrls ?? []).map(canonical),
    ...(r.arxiv ? ['arxiv:' + r.arxiv.replace(/v\d+$/, '')] : []),
  ];
}
export function mergeReports(previous: Report[], incoming: Report[]) {
  const groups: { record: Report; keys: Set<string> }[] = [];
  for (const r of [...previous, ...incoming]) {
    const keys = new Set(identities(r));
    const matching = groups.filter((g) => [...keys].some((k) => g.keys.has(k)));
    let record = r;
    for (const g of matching) {
      const old = g.record;
      const preferOld =
        r.kind === 'catalog-event' && Number(r.revision) !== Number(old.revision)
          ? Number(r.revision) < Number(old.revision)
          : r.retrievedAt < old.retrievedAt;
      const chosen = preferOld ? old : record;
      const urls = [
        ...new Set([
          ...(old.alternateUrls ?? []),
          old.url,
          ...(record.alternateUrls ?? []),
          record.url,
        ]),
      ].filter((u) => u !== chosen.url);
      record = {
        ...chosen,
        doi: chosen.doi ?? old.doi ?? r.doi,
        arxiv: chosen.arxiv ?? old.arxiv ?? r.arxiv,
        ...(urls.length ? { alternateUrls: urls } : {}),
      };
      for (const k of g.keys) keys.add(k);
      groups.splice(groups.indexOf(g), 1);
    }
    groups.push({ record, keys });
  }
  return groups
    .map((g) => g.record)
    .sort(
      (a, b) =>
        (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '') ||
        (b.eventAt ?? '').localeCompare(a.eventAt ?? '') ||
        a.id.localeCompare(b.id),
    );
}

export function retryAt(value: string | null, now: string) {
  if (!value) return null;
  const seconds = Number(value);
  const target = Number.isFinite(seconds)
    ? Date.parse(now) + Math.max(0, seconds) * 1000
    : Date.parse(value);
  return Number.isFinite(target) ? new Date(Math.max(Date.parse(now), target)).toISOString() : null;
}

export function eV(value: number, unit: 'EeV' | 'PeV') {
  return value * (unit === 'EeV' ? 1e18 : 1e15);
}
export function pull(
  a: number,
  b: number,
  sa: number | null,
  sb: number | null,
  independent: boolean,
) {
  if (!independent || sa === null || sb === null || sa < 0 || sb < 0 || sa * sa + sb * sb === 0)
    return null;
  return (a - b) / Math.hypot(sa, sb);
}
export function interval(value: number, minus: number | null, plus: number | null) {
  return { low: minus === null ? null : value - minus, high: plus === null ? null : value + plus };
}
export function isStale(date: string | null, now = Date.now(), days = 7) {
  return date === null || now - Date.parse(date) > days * 86400000;
}
