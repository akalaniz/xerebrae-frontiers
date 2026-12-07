# Release evidence

## GitHub Pages publication — 2026-12-07
Published https://akalaniz.github.io/xerebrae-frontiers/ from akalaniz/xerebrae-frontiers, with owner authorization. Successful workflow 47783807722 performed clean npm ci, client/worker typechecks, lint, format, provenance, 44 unit tests, npm audit (zero vulnerabilities), production build, asset scan and all 9 E2E tests. First run 47783600821 failed only its external GWOSC availability assertion after timeout; the succeeding run retrieved all five adapters successfully.
Public-site QA passed seven route/reload checks, 110 events at >=50 EeV, both energy sorts, direct NASA/INSPIRE requests, cosmic/GW snapshot reload, offline recovery and 1440/1920/390 page widths. Zero page errors, failed same-origin assets or loopback requests. Visually inspected public-briefing screenshots at all three sizes. Evidence: artifacts/audits/public-release.json. No public Cloudflare worker exists; per-topic browser behavior is explicitly recorded in that artifact. No new Lighthouse audit.
The live integration test now checks actual structured source outcomes, explicit error text, retained last-good source records and unchanged cached checks. Its focused local rerun passed, with all five live sources available; typecheck/lint passed. This distinguishes upstream availability from application correctness without fabricating successful retrievals.

## Event threshold and sorting — 2026-12-06
- Initial browser reproduction confirmed correct numerical filtering: >=100 EeV returns 38 cosmic rays; >=50 returns 110; no primary threshold returns 111, including the 46 EeV entry. Descending order starts Oh-My-God (320), Amaterasu (244), then Auger (166). The unchanged top-14 subset, hard-coded chart marker and retained table scroll made the controls misleading.
- Added tests/e2e/event-filters.spec.ts covering inclusive thresholds, complete ascending/descending order, switching from date sort, table scroll reset, threshold-aware chart captions and neutrino isolation/disabled primary threshold.
- Prettier, ESLint, 44 unit tests and production TypeScript/build passed. Full Playwright suite: 9 passed. Inspected artifacts/screenshots/event-filters-{1440,1920,390}.png; table follows controls and optional chart disclosure; mobile table scrolls horizontally.
- Confirmed the refreshed local browser shows 110 records, >=50 EeV, highest energy first, range 50–320 EeV. No scientific data or review dates changed. Existing bundle warning: entry 649.00 kB / 155.77 kB gzip. No new Lighthouse, dedicated register Axe audit or source-transport audit.

## Lorentz terminology clarification — 2026-12-06
Lint, production TypeScript/build, 44 unit tests and production-route E2E passed. Reused focused GZK QA to validate links, layout, rendered math and Axe A/AA at 1440/1920/390; all passed. Inspected refreshed gzk-guide screenshots at all three sizes; confirmed the definition in the live browser. No new tests, full-suite run or Lighthouse audit for this wording-only change. Existing bundle warning: entry 647.69 kB / 155.36 kB gzip. Scientific values and review dates unchanged.

## GZK paper connection — 2026-12-06
Lint, production TypeScript/build, 44 unit tests, provenance (174 references) and production-route/layout E2E passed. Focused browser QA checked the GZK toolbar jump, exact arXiv v2 link, rendered equation and responsive overflow at 1440/1920/390; Axe A/AA had zero violations at all three sizes. The first standalone Axe invocation required browser.newContext(); fixed the helper and reran successfully. Inspected gzk-guide-{1440,1920,390}.png under artifacts/screenshots and confirmed the live in-app section. No full-suite or Lighthouse rerun for this scoped content/link change; prior results remain historical. Existing bundle warning: 646.80 kB entry / 155.10 kB gzip. Nothing published.

## Cosmic-ray COM comparison — 2026-12-06
- Lint, 44 unit tests, data check and production TypeScript/build passed. Source registry 171; prior 11 transport failures remain separately recorded.
- Five new physics tests cover an independent four-momentum invariant, EeV/TeV conversion and LHC ratios, iron-primary scaling, asymmetric bounds and invalid input. Initial Windows module-name collision fixed by renaming the UI module CosmicCollision.tsx.
- Full 8-test production browser suite passed. After final axis-label/mobile-scroll-hint and section-order edits, the COM and production-route tests passed again (2/2). New test verifies reference links, quantities, three viewports and rendered KaTeX. Axe WCAG A/AA on the new guide: zero violations.
- Inspected com-panel and com-guide screenshots at 1440/1920/390 in artifacts/screenshots. Corrected axis-label crowding; wide equation/table have keyboard-focusable horizontal scrolling on mobile. Live in-app briefing refreshed to show the comparison.
- Existing bundle-size warning: entry 641.72 kB / 153.65 kB gzip. Lighthouse and a fresh network-transport audit were not rerun. Local preview/worker remain running; no publication.

## Precision link scope — 2026-12-06
Lint, 39 unit tests, production TypeScript/build and production-route/layout E2E passed. Focused browser check clicked “Compare muon g−2 & W-boson mass” and confirmed the precision destination contains W-mass evidence at 1440/1920/390. Inspected artifacts/screenshots/precision-link-{1440,1920,390}.png; link fits. Confirmed the refreshed in-app briefing. No new full-suite, Axe or Lighthouse run for this label-only change; earlier results below remain historical. Existing bundle warning unchanged.

## Telescope records and PTA derivation — 2026-12-06
- ESLint, client TypeScript/production build and provenance checks passed: 167 source IDs, all facility fact references resolve, 35 unreviewed facility stages remain outside this pass, 11 previously recorded transport failures retained.
- 39 unit tests passed. New tests independently integrate tensor antenna responses over the full sky at six separations and match the HD formula to four decimal places; verify auto/cross limits, 90 degrees, analytic minimum and valid angle input; render all displayed equations with strict KaTeX; validate per-fact references and achieved-versus-future dates.
- All 7 production Playwright tests passed after fixes: original five regression tests plus PTA route/reload/back navigation, angle slider keyboard input, normalization changes, eight derivation steps, telescope stage filters and source-backed fields. Both desktop sizes (1440x900 and 1920x1080) and mobile 390x844 passed without page overflow.
- Axe WCAG A/AA audits: zero violations on the new PTA page and expanded telescope roster. Fixed an ambiguous normalization label and nested mobile equation scroll region. Long equations scroll in keyboard-focusable outer regions; theoretical plots are explicitly labelled.
- Fixed rounded minimum from 82.46 to 82.48 degrees after the analytic-value test exposed the discrepancy. Full-sky quadrature passed independently. Fixed an offscreen skip-link screenshot artifact without removing keyboard access.
- Inspected final screenshots under artifacts/screenshots: pta-curve, pta-intro, pta-integral, pta-logarithm and telescope-facts, at 1440/1920/390. The local in-app tab was refreshed and the full derivation displayed.
- Source review includes all 28 telescopes and the PTA facility; new sources were read through web research. This is not a rerun of the older automated transport audit. No new Lighthouse, dependency audit or deployment run is claimed. Existing entry-bundle warning remains: approximately 631 kB / 151 kB gzip.

## GW mass-frequency clarification — 2026-12-06
Lint, 33 unit tests, data-reference/schema validation (106 sources; 11 retained failures), TypeScript/production build and production routes/keyboard/viewport E2E passed. After compact figure and table refinements, build, layout E2E and lint passed again. Independently checked 4400/M: 73.333 Hz, 0.0044 Hz, 0.0000044 Hz for 60, 10⁶, 10⁹ solar masses, respectively; 2/(10 nHz) = 6.3376 years. Examples are explicitly calculated, not observations.
Inspected six final gw-scaling/gw-explanation screenshots at 1440, 1920 and 390 px; no clipped explanation table or desktop overview link. Mobile frequency plot keeps its labeled horizontal scroll. The updated explanation was confirmed in the current in-app browser. No additional Lighthouse/Axe/full live-adapter suite rerun; earlier baseline results below remain dated evidence. Existing bundle-size warning remains.

## Muon equation and scale — 2026-12-06
ESLint, 33 unit tests, TypeScript/production build and production routes/keyboard/viewport E2E passed. After the final spacing adjustment, build and layout E2E passed again. Inspected final muon-scale-1440.png, muon-scale-1920.png and muon-scale-390.png under artifacts/screenshots; desktop labels fit and mobile figure remains explicitly horizontally scrollable. Confirmed the updated open local browser. Existing bundle-size warning remains. Other full-suite, Axe and Lighthouse results below were not rerun for this correction.

## Muon-card correction — 2026-12-06
ESLint, all 33 unit tests, production build and the production routes/links/keyboard/viewport E2E test passed after the correction. Visually inspected `artifacts/screenshots/muon-clarified-{1440,1920,390}.png` and the refreshed in-app browser. Desktop card text and links fit; mobile retains the labeled horizontally scrollable figure. Scientific values/review dates are unchanged. Previous full-suite, accessibility and Lighthouse results below are baseline results, not reruns for this copy/plot-label correction.

Validated 2026-12-05–06 America/Denver. The final checks ran on 2026-12-06. Scientific baseline review remains dated 2026-12-05; opening the app does not advance it.

## Production and engineering
- Windows, Node 24.16.0, npm 11.13.0; lockfile installation `npm ci` passed (334 audited packages).
- TypeScript client and worker checks, ESLint, Prettier format check, source-reference/data schema validation and production build passed.
- 33 deterministic unit tests passed: units/thresholds, asymmetric and missing uncertainties, valid significance assumptions, source/date semantics, canonical/DOI/arXiv/event deduplication, revisions, retractions, malformed records, unsafe URLs/redirects, response bounds, HTTP 429, persisted cooldown, last-good recovery and worker route/origin/rate controls.
- Five Playwright production E2E tests passed on `/xerebrae-frontiers/`: all routes/back-forward/keyboard/layout; scientific filters and expansions; actual all-topic refresh/cache; outage and hostile-title rendering; offline reload.
- No page JavaScript or normal-render console errors in the final capture; no page horizontal overflow at 1440×900, 1920×1080 or 390×844.
- Both desktop overview rows and every panel's click-through fit inside the viewport. Final panel bottoms: 893.7 px at 1440×900 and 1012.3 px at 1920×1080.
- npm audit: zero known vulnerabilities (including high/critical). Recognizable token/private-key scan found no matches in dist; it does not prove absence of every secret format.
- Runtime dependency/font license notices and manifest included. One package omitted its MIT file from npm; its upstream repository notice was retrieved and committed, with provenance.
- Four project skills pass explicit frontmatter/procedural checks. The bundled Python quick_validate could not run because PyYAML is absent; its success is not claimed.
- Launcher stop/start verified against recorded process IDs, creation times and command lines. A PowerShell JSON datetime comparison issue was corrected. npm ci initially encountered a locked QA binary; stopping this project's process trees resolved it. No unrelated process was stopped. Windows PowerShell script-file policy blocked the original shortcut; it was replaced with a Node launcher, without changing execution policy. The final Node stop/start cycle was exercised.

## Scientific and live-source checks
All 104 source references resolve internally; 93 registered URLs have successful retrieval evidence and 11 failures remain visible. A retrieved page is not a reviewed claim. The initial 87-URL transport log is historical; the final registry and source-check summary reflect subsequent repairs/additions.

| Topic | Actual adapter result in final collection |
|---|---|
| Cosmic | IceCube RSS: 100 metadata items retrieved; research-relevant titles selected for display |
| GW | GWOSC: 40 recent published catalog events |
| Telescopes | NASA Goddard feed: 4 matching reports |
| Upcoming space | NASA Goddard feed: successful query, 0 matching reports in its finite window |
| Precision | INSPIRE: 3 matching reports; 12 retained historical reports after deduplication |

Collector timestamp: 2026-12-06T06:53:46Z. Real local worker queries also passed the E2E test. These are returned record counts, not new discoveries or complete literature counts.

Browser-only fallback was exercised with no configured worker: INSPIRE returned 3, NASA returned 4; cosmic correctly reloaded the static snapshot and reported that no live search was performed. Failed refresh preserves curated measurements. Automatic metadata cannot promote scientific status.

Actual Auger source CSV imports 109 events, 36 with central reconstructed energy >=100 EeV. Historical Fly’s Eye and Amaterasu bring the default cosmic-ray selection to 38. The neutrino view preserves a separate 0.22 EeV estimate and conditional 90% interval, not a Gaussian cosmic-ray energy error.

## Accessibility, visual and performance evidence
Axe-core WCAG 2 A/AA and WCAG 2.1 AA scan: zero violations on all six pages. Keyboard skip-link/focus, tab navigation and reduced-motion styling are implemented; automated checks are not a comprehensive assistive-technology audit.

Actual PNGs were opened and visually inspected: both desktop briefings, mobile briefing, precision comparisons, cosmic register, GW bands/roster, telescope cards and sources page. Screenshot review found clipped links and mobile grid overflow; both were fixed and regression-tested. Detail captures use fresh pages to avoid a Chromium full-page capture/compositing artifact.

Lighthouse 13.7.0, official desktop and mobile presets, loopback production preview; captured 2026-12-06 06:51 UTC during release QA, before final source formatting/license packaging:

| Metric | Desktop | Mobile |
|---|---:|---:|
| Performance | 100 | 87 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| FCP / LCP | 0.4 s / 0.4 s | 1.0 s / 1.0 s |
| Total blocking time | 10 ms | 520 ms |
| Cumulative layout shift | 0.006 | 0 |
| Speed index | 0.8 s | 1.2 s |

Scores are local laboratory measurements, not production field metrics. An earlier contended run used mobile throttling for the desktop label; it was discarded and rerun with the official desktop config. Mobile script blocking and Vite's >500 kB entry-chunk warning remain documented optimization opportunities; KaTeX and direct adapters are already split into separate chunks.

Artifacts: `artifacts/screenshots/`, `artifacts/audits/accessibility.json`, `artifacts/audits/npm-audit.json`, `artifacts/audits/direct-fallback.json`, `artifacts/browser-errors.json`. Full Lighthouse HTML/JSON and detailed Playwright output remain local and ignored by Git; compact audit evidence and screenshots are retained in the repository.

## Untested or limited
- GitHub Actions/Pages deployment and public Cloudflare execution have not run. Public CORS, deployed CPU limits/cost, regional caching/rate behavior and actual HTTPS integration require authorized deployment checks.
- 35 of 67 facility lifecycle stages remain explicitly unreviewed outside the telescope/PTA pass. Telescope specifications use instrument-appropriate quantities; no universal exposure or sensitivity scalar is implied. Other numerical precision limits and detector exposures still need individual review.
- No full transient-alert/retraction stream is ingested; official streams are linked separately.
- Scientific coverage is a reviewed baseline plus unreviewed feed discovery, not an exhaustive current literature review.
