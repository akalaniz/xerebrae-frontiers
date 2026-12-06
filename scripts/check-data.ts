import { readFile } from 'node:fs/promises';
import { Snapshot } from '../shared/schema';
import { Auger, EventSchema } from '../src/data';
const read = async (p: string) => JSON.parse(await readFile(p, 'utf8'));
const sources = await read('data/sources.json');
const ids = new Set(sources.map((s: { id: string }) => s.id));
if (ids.size !== sources.length) throw Error('Duplicate source IDs');
const curated = await read('data/curated.json'),
  facilities = await read('data/facilities.json');
const refs: string[] = [
  ...curated.dossiers.flatMap((d: { sources: string[] }) => d.sources),
  ...curated.events.map((e: { source: string }) => e.source),
  ...curated.neutrinoContext.map((e: { source: string }) => e.source),
  ...facilities.flatMap((f: { source: string; facts: { source: string }[] }) => [
    f.source,
    ...f.facts.map((fact) => fact.source),
  ]),
  ...(await read('data/pending-review.json')).decisions.flatMap(
    (d: { sourceRefs?: string[] }) => d.sourceRefs ?? [],
  ),
];
for (const ref of refs) if (!ids.has(ref)) throw Error('Missing source ' + ref);
for (const e of curated.events) EventSchema.parse(e);
Auger.parse(await read('public/data/auger.json'));
Snapshot.parse(await read('public/data/snapshot.json'));
console.log({
  sources: sources.length,
  facilities: facilities.length,
  dossiers: curated.dossiers.length,
  unknownStages: facilities.filter((f: { stage: string }) => f.stage === 'Unknown').length,
  failedSources: sources.filter((s: { failure: string | null }) => s.failure).length,
  provenance: 'All source references resolve; runtime schemas pass.',
});
