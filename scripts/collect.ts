import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { collectTopic } from '../shared/adapters';
import { Snapshot, topics, mergeReports } from '../shared/schema';
const path = new URL('../public/data/snapshot.json', import.meta.url);
await mkdir(new URL('../public/data/', import.meta.url), { recursive: true });
let previous: Snapshot = { schemaVersion: 1, checkedAt: null, reports: [], checks: [] };
try {
  previous = Snapshot.parse(JSON.parse(await readFile(path, 'utf8')));
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
}
let reports = previous.reports;
const checks = [];
for (let i = 0; i < topics.length; i += 2) {
  const results = await Promise.all(
    topics
      .slice(i, i + 2)
      .map((t) => collectTopic(t, previous.reports, undefined, undefined, previous.checks)),
  );
  for (const r of results) {
    reports = mergeReports(reports, r.reports);
    for (const c of r.checks) {
      const old = previous.checks.find((x) => x.sourceId === c.sourceId);
      checks.push({ ...c, lastSuccess: c.ok ? c.lastSuccess : (old?.lastSuccess ?? null) });
    }
    console.log(JSON.stringify({ topic: r.topic, checks: r.checks, items: r.reports.length }));
  }
}
const next = Snapshot.parse({
  schemaVersion: 1,
  checkedAt: new Date().toISOString(),
  reports,
  checks,
});
await writeFile(
  new URL('../public/data/snapshot.next.json', import.meta.url),
  JSON.stringify(next, null, 2),
);
await rename(new URL('../public/data/snapshot.next.json', import.meta.url), path);

await writeFile(
  new URL('../data/pending-reports.json', import.meta.url),
  JSON.stringify(
    {
      generatedAt: next.checkedAt,
      policy:
        'Unreviewed metadata only. Human scientific review is required before changing stages, values or significance.',
      reports: next.reports.map((r) => ({
        id: r.id,
        sourceId: r.sourceId,
        title: r.title,
        url: r.url,
        retrievedAt: r.retrievedAt,
        reviewStatus: r.reviewStatus,
      })),
    },
    null,
    2,
  ),
);

await writeFile(
  new URL('../public/data/pending-reports.json', import.meta.url),
  await readFile(new URL('../data/pending-reports.json', import.meta.url), 'utf8'),
);
