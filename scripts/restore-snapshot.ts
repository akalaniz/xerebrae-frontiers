import { readFile, writeFile } from 'node:fs/promises';
import { Snapshot, mergeReports } from '../shared/schema';
import { boundedFetch } from '../shared/adapters';
const base = process.env.PAGES_BASE_URL;
if (!base) {
  if (process.env.REQUIRE_SNAPSHOT === 'true') throw Error('Missing snapshot origin');
  console.log('No published endpoint; using version-controlled seed.');
  process.exit(0);
}
const u = new URL(base);
if (u.protocol !== 'https:' || !u.hostname.endsWith('.github.io'))
  throw new Error('Only approved github.io Pages origins supported');
try {
  const data = Snapshot.parse(
    JSON.parse(
      await boundedFetch(
        base.replace(/\/$/, '') + '/data/snapshot.json',
        [u.hostname],
        fetch,
        2_000_000,
      ),
    ),
  );
  const file = new URL('../public/data/snapshot.json', import.meta.url);
  const seed = Snapshot.parse(JSON.parse(await readFile(file, 'utf8')));
  await writeFile(
    file,
    JSON.stringify({ ...data, reports: mergeReports(seed.reports, data.reports) }, null, 2),
  );
  console.log('Restored validated last-good published snapshot.');
} catch (e) {
  if (process.env.REQUIRE_SNAPSHOT === 'true') throw e;
  console.log(
    'Published snapshot unavailable; retaining committed seed. ' +
      (e instanceof Error ? e.message : 'Failure'),
  );
}
