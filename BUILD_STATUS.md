# Xerebrae build status

## 2026-12-06 — cosmic-ray COM comparison complete
Replaced the landing lab-energy plot with a linear centre-of-mass comparison: achieved LHC 13.6 TeV, proposed FCC-hh 85 TeV / early-to-mid-2070s scenario, and proton-equivalent Amaterasu 677 TeV / Oh-My-God 775 TeV. The latter are about 50–57 times LHC energy, not 750 times. Linked cosmic-page explanation now leads with fixed-target kinematics, quantitative ratios, A=56 composition alternatives, separately transformed statistical/systematic bounds, proposal uncertainty and collider/parton limitations. Original event measurements preserved. Four primary references reviewed; registry 171, existing 11 transport failures unchanged.
Lint, 44 unit tests, source validation and production TypeScript/build passed. All 8 browser tests passed; after final axis/scroll-hint and section-order refinements, both COM and production-route E2E tests passed again. Axe A/AA: zero violations on the new guide. Inspected panel/guide screenshots at 1440/1920/390; corrected mobile axis overlap and made screenshot checks wait for KaTeX rendering. Artifacts: artifacts/screenshots/com-{panel,guide}-{1440,1920,390}.png. In-app briefing refreshed; loopback services remain running. Existing bundle-size warning remains (642 kB entry / 154 kB gzip); Lighthouse not rerun. Nothing published.

## 2026-12-06 — W-mass coverage visible on the briefing
Renamed the precision-card footer link to “Compare muon g−2 & W-boson mass” so its broader destination is explicit. Lint, 39 unit tests, production typecheck/build and production-route/layout E2E passed. A focused browser check verified the link and destination at 1440/1920/390; inspected precision-link screenshots at all three sizes. Refreshed the local browser to the briefing. Scientific data and review dates unchanged; previous full-suite/audit results remain dated evidence. Local services remain running; nothing published.

## 2026-12-06 — telescope facts and PTA explanation complete
Reviewed all 28 telescope entries and the PTA facility. Instrument-specific, individually cited specifications replace generic aperture/exposure/launch placeholders. Dates distinguish launch, first light, operations, retirement and future plans. Rubin survey operations and Swift retirement are reflected in filters. 167 sources; 32 reviewed facility stages, 35 still pending outside this telescope/PTA pass. Eleven earlier transport failures remain visible; new web-reviewed references are not represented as a new automated transport audit.
Added /#/pta, linked from the overview and GW page: method, contrasting PTA evidence, 2026 noise reanalysis, candidate versus confirmed sources, interactive HD curve and eight-step derivation including the azimuthal/polar sky integrals. Standard normalization uses delta_ab for pulsar identity; minimum 82.48 degrees. Scientific/unit checks: 39 passed, including independent full-sky quadrature and all KaTeX expressions. Lint, data check and production typecheck/build passed. All 7 production E2E tests passed, including real refresh/cache, offline reload, hostile-data handling, PTA links/controls/equations and telescope lifecycle filters. Axe: zero A/AA violations on the PTA page and expanded telescope roster. Visually inspected desktop/mobile screenshots and the live in-app PTA derivation. Local preview and worker remain running. Existing >500 kB bundle warning remains (631 kB entry / 151 kB gzip); Lighthouse was not rerun. Nothing published.

## 2026-12-06 — GW mass, orbital stage and frequency
The overview explicitly shows fGW,ISCO(obs) ≈ 4.4 kHz M☉/[(1+z)M] and labels its Schwarzschild ISCO approximation. Removed the unrelated LISA arm-length KPI from this frequency panel. Added the GW-page mass-frequency guide: fixed separation versus fixed compactness, source-frame total mass/redshift, calculated 60/10⁶/10⁹ M☉ examples, and nanohertz PTA inspirals long before coalescence. Review recorded in pending-review.json; two new references bring the registry to 106 (11 existing failures). Earlier 104-source transport audit remains historical. New explanatory sources reviewed 2026-12-06; earlier measurement review dates unchanged.
Lint, 33 unit tests, data check, TypeScript/build and production-route/layout E2E passed. Final six screenshots inspected: artifacts/screenshots/gw-scaling-{1440,1920,390}.png and gw-explanation-{1440,1920,390}.png. Fixed compact figure sizing and mobile table wrapping. Local browser refreshed to the GW page; local preview/worker remain running.

## 2026-12-06 — readable equation and residual scale
Promoted aμ = (gμ − 2)/2 to an 18 px definition line. Both muon plots now label residuals relative to SM 2025 in 10⁻⁹ units: ticks −3 through +1, row values +0.375, +0.385, 0.000, −2.230. This is a unit conversion, not a change to values, error bars, physical range or significance. Increased compact axis-caption size and tightened spacing. Lint, 33 unit tests, production typecheck/build and production route/layout E2E passed. Final screenshots inspected at 1440/1920/390: artifacts/screenshots/muon-scale-*.png. Refreshed the local browser; scientific review dates unchanged.

## 2026-12-06 — muon card clarified
The landing card explicitly names the muon anomalous magnetic moment and defines aμ. It separates Fermilab measurement precision (127 ppb) from the world-average comparison with WP2025 (0.60σ). Plot labels identify measurements versus theory; the offset is now the WP2025 central value. Underlying scientific values and review dates are unchanged. Lint, 33 unit tests, production build and the production-route/layout E2E test passed. New 1440/1920/390 screenshots inspected; current in-app browser refreshed.

Checkpoint: 2026-12-06 America/Denver. Scientific baseline reviewed 2026-12-05; transport timestamps use UTC. Dedicated folder: C:/Users/AlexA/OneDrive/Desktop/xerebrae-frontiers. Governing specification read in full. Kurzweil unchanged.

## Local release — stages 1–4 complete
React/TypeScript/Vite, local fonts, original quantitative SVGs, lazy KaTeX, six hash routes and four reusable project skills. Precision leads the 2×2 briefing. Nine evidence dossiers distinguish all requested dimensions. Real Auger CSV: 109 records, 36 >=100 EeV. Historical cosmic rays and neutrino energies/populations remain separate.
67 facility records: 10 reviewed lifecycle stages, 57 explicitly Unknown. 104 source references: 93 successful retrievals, 11 visible failures. Exact muon/W/EDM/MEG II values have primary citations. Unknowns are intentional coverage limits, not fabricated values.
Five real shared adapters, collector, bounded worker, ten-minute edge cache, retry-time handling, browser last-good persistence and offline service worker. Direct NASA/INSPIRE CORS fallback tested. Latest collector at 2026-12-06T06:53:46Z: all five succeeded; returned 100 IceCube items, 40 GWOSC events, 4 telescope reports, 0 upcoming-space matches, 3 precision matches. Zero matches is limited feed coverage.
Daily/manual workflow restores the last published validated snapshot before collection. No public deployment exists. Review queue: data/pending-reports.json (also public/data/pending-reports.json); decisions: data/pending-review.json.

## Validation
Clean npm ci, client/worker typechecks, lint, formatting, data/provenance check, 33 unit tests, production build and 5 E2E tests passed. Six-page Axe audit: zero A/AA violations. npm audit: zero known vulnerabilities. Generated-asset secret-pattern scan: no matches. All runtime notices included.
Screenshots visually inspected at 1440×900, 1920×1080 and 390×844 plus all detail pages. No page overflow, clipped desktop click-throughs or normal-render console errors.
Lighthouse official presets: desktop 100/100/100/100; mobile 87/100/100/100 (performance/accessibility/best-practices/SEO). Mobile TBT 520 ms and Vite's entry-size warning remain optimization opportunities. See TEST_RESULTS.md for dates, assumptions and limits.
Four skill frontmatter/procedural checks passed. Built-in Python skill validator was unavailable because PyYAML is absent; its success is not claimed.

## Running local demonstration
Production dashboard: http://127.0.0.1:4173/xerebrae-frontiers/
Refresh worker: http://127.0.0.1:8787 (requests require an allowed Origin).
Open Xerebrae.cmd / Stop Xerebrae.cmd use scripts/local-launcher.mjs and manage only recorded project processes. No Windows execution-policy changes. PIDs, creation times and logs are in ignored .runtime. Temporary development server 5173 was stopped. Leave the handed-off preview and worker running.
Use npm run dev plus npm run worker:dev for development. Do not stop unrelated Node, Adobe or Codex processes.

## Stage 5 — ready for authorization, not published
Local Git repository on main; release commit recorded in git log. No remote, public repository, Pages site or Cloudflare service created. Connected GitHub account: akalaniz; read-only check of akalaniz/xerebrae-frontiers returned 404. gh absent from PATH.
Proposed destination: akalaniz/xerebrae-frontiers, GitHub Pages; owner authorization still required. Cloudflare account/authentication/cost approval and public worker verification are separate remaining gates. Never infer publication approval from local completion.
Pinned least-privilege workflow and exact setup steps are in DEPLOYMENT.md. Public integration and scheduled CI are untested.

## Resume instructions
Read this file, AGENTS.md, the governing specification, README.md and TEST_RESULTS.md. Launch the local demonstration; inspect git status before changes. Normal review workflow is .agents/skills/scientific-source-review/SKILL.md. Automatic reports cannot edit reviewed central values or lifecycle stages.
Scientific backlog is in ROADMAP.md: review unknown stages individually, select CKM covariance/input sets, expand remaining precision numbers and collaboration feeds, then consider a dedicated alert/retraction adapter.
One-time implementation scripts are archived under ignored artifacts/build-notes; do not rerun them. Supported scripts remain under scripts/. Do not publish until the user expressly authorizes the concrete destination.
