# Architecture

## Scientific record
`data/curated.json` contains reviewed comparisons and interpretations; `data/facilities.json` contains mission/detector records. `data/sources.json` records exact URLs, publisher domain, parser, access cadence, rights notes and separate publication/update/retrieval/review fields. HTTP success never promotes a stage or claim. The legacy field `verificationDate` denotes transport verification only; `reviewedAt` denotes scientific review. Scientific evidence is linked in every dossier.

`data/auger_catalogSD.csv` is the actual retrieved public catalogue. `public/data/auger.json` preserves retrieval timestamp, source URL and hash. CSV reconstruction errors are not relabeled as statistical errors. The display threshold uses central energy, not uncertainty tails. KM3's 90% conditional energy interval remains in its interpretation text rather than being treated as a Gaussian error bar.

## Client
React + strict TypeScript + Vite, hash navigation and project base `/xerebrae-frontiers/`. No root-relative asset paths. Local Latin font subsets, original accessible SVG figures and lazy-loaded KaTeX. Runtime Zod validation protects snapshots, refresh payloads and imported event records. All upstream strings render as React text; only trusted curated KaTeX with `trust:false` uses HTML output.

Reviewed values are separate from unreviewed reports. Dates remain explicit; unknown errors never become zero. Pulls require explicit independence and selected errors. Neither incompatible HVP evaluations nor correlated experimental averages are combined.

Browser localStorage contains only public validated scientific metadata. Quota/permission errors fall back to memory. The production service worker precaches hashed assets and data, retains the current cache, and ignores Vary for same-origin static asset lookups. Network-first static snapshot reload falls back to cache. Offline does not imply a live source check.

## Shared update core
`shared/adapters.ts`: fixed RSS (IceCube/NASA), GWOSC JSON and INSPIRE JSON adapters. Exact HTTPS hosts, redirect revalidation, 18-second timeout, 2 MB response limit, no credentials. Upstream content is data. Publication dates in the future are rejected. GW events use event time, not fabricated publication dates; the current GW sample is capped at 40. NASA queries use a finite Goddard feed window; zero is a valid result.

`shared/schema.ts`: canonical URL/DOI/arXiv/event identity, revision retention, explicit retractions and stable sorting. Alternate links are retained on merged records. Publication status distinguishes preprints, journal-linked metadata and unknown; it is not a scientific endorsement. A feed can only detect retractions it actually supplies; the full transient alert stream is not ingested.

Refresh All runs at most two topic requests concurrently. Buttons show request progress, source outcomes, cache age and new/updated counts. Failures retain old data. Without a worker, NASA/INSPIRE direct CORS queries are attempted, with ten-minute browser cooldown; unsupported/failed topics reload a static snapshot and identify the limitation.

## Worker
Cloudflare Worker exposes GET `/api/refresh?topic=...` and `/api/status`. No arbitrary URLs. Origins are exact configured values. CORS is not authentication. Cloudflare rate limiting is required (30 requests/60 seconds per IP per location, approximate). Edge caching is ten minutes; a longer upstream Retry-After extends the query cooldown while the cache entry persists. Cache eviction, regional isolation and the 24-hour cache retention limit mean this is not a global durable quota guarantee. No telemetry binding is configured.

No public worker has been deployed. Live Cloudflare CPU-budget behavior, global abuse/cost behavior, account quotas and deployed CORS require post-approval verification. Local Miniflare is not a substitute for those checks.

## Scheduled collection and durable recovery
The GitHub workflow runs daily at 11:23 UTC and by owner dispatch. It validates and atomically writes a new snapshot; failed sources retain previous reports and last-success times. Before collection it downloads the previous published snapshot from the configured Pages base URL, validates/bounds it and merges it with the committed seed. Thus successful published results survive disposable runners without granting bot repository-write permissions. If restoration is unavailable, the committed seed remains; the log states fallback. A failed deployment cannot supersede the prior published snapshot.

The collector emits `data/pending-reports.json` for review. Human decisions belong in `data/pending-review.json`; no automated workflow changes central values or lifecycle stages.

## Boundaries
No accounts, credentials in frontend, analytics, personal-data ingestion, LLM service, database, commercial API or automated external messaging. All local listeners bind loopback. Public deployment requires explicit authorization and separate account configuration.
