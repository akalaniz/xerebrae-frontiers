import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url);
const sources = JSON.parse(await readFile(new URL('data/sources.json', root), 'utf8'));
await mkdir(new URL('artifacts/source-checks/', root), { recursive: true });
await mkdir(new URL('public/data/', root), { recursive: true });
const evidence: unknown[] = [];
for (let i = 0; i < sources.length; i += 4) {
  await Promise.all(
    sources
      .slice(i, i + 4)
      .map(
        async (s: {
          id: string;
          url: string;
          retrievedAt: string | null;
          verificationDate: string | null;
          failure: string | null;
        }) => {
          try {
            const r = await fetch(s.url, { signal: AbortSignal.timeout(15000) });
            if (!r.ok) throw new Error('HTTP ' + r.status);
            const b = await r.arrayBuffer();
            const now = new Date().toISOString();
            s.retrievedAt = now;
            s.verificationDate = now;
            s.failure = null;
            evidence.push({
              id: s.id,
              status: r.status,
              url: r.url,
              bytes: b.byteLength,
              sha256: createHash('sha256').update(Buffer.from(b)).digest('hex'),
              retrievedAt: now,
            });
          } catch (e) {
            s.failure = e instanceof Error ? e.message : 'Failed';
            evidence.push({ id: s.id, error: s.failure });
          }
        },
      ),
  );
}
await writeFile(new URL('data/sources.json', root), JSON.stringify(sources, null, 2));
await writeFile(
  new URL('artifacts/source-checks/links.json', root),
  JSON.stringify(evidence, null, 2),
);
const r = await fetch('https://opendata.auger.org/catalog/list/auger_catalogSD.csv', {
  signal: AbortSignal.timeout(20000),
});
if (!r.ok) throw new Error('Auger ' + r.status);
const csv = await r.text();
await writeFile(new URL('data/auger_catalogSD.csv', root), csv);
const [header, ...lines] = csv.trim().split(/\r?\n/);
if (header !== 'id,utctime,energy,denergy,theta,phi,ra,dec,risetime,drisetime,multiplicity')
  throw new Error('Unexpected CSV columns');
const events = lines.map((l) => {
  const c = l.split(',');
  const energy = Number(c[2]);
  if (!Number.isFinite(energy) || energy <= 0) throw new Error('Invalid energy');
  return {
    id: c[0],
    name: c[0],
    observatory: 'Pierre Auger',
    kind: 'cosmic-ray',
    eventAt: new Date(Number(c[1]) * 1000).toISOString(),
    publishedAt: null,
    energy,
    statMinus: null,
    statPlus: null,
    sysMinus: null,
    sysPlus: null,
    total: Number(c[3]),
    unit: 'EeV',
    source: 'auger-catalog',
    note: 'CSV denergy: reconstruction uncertainty; statistical/systematic split and shared energy-scale error not imported.',
  };
});
await writeFile(
  new URL('public/data/auger.json', root),
  JSON.stringify(
    {
      retrievedAt: new Date().toISOString(),
      sourceUrl: r.url,
      sha256: createHash('sha256').update(csv).digest('hex'),
      count: events.length,
      events,
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify({
    checked: sources.length,
    successful: sources.filter((s: { failure: string | null }) => !s.failure).length,
    failed: sources
      .filter((s: { failure: string | null }) => s.failure)
      .map((s: { id: string; failure: string }) => ({ id: s.id, error: s.failure })),
    augerEvents: events.length,
    above100: events.filter((e) => e.energy >= 100).length,
  }),
);
