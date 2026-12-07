# Xerebrae / Frontiers of Physics

A published scientific intelligence dashboard for professional physicists.

**[Open Xerebrae](https://akalaniz.github.io/xerebrae-frontiers/)** · [GitHub source](https://github.com/akalaniz/xerebrae-frontiers)

The public site works without the owner's computer. Read [BUILD_STATUS.md](BUILD_STATUS.md) for the current checkpoint and [Xerebrae_Frontiers_Codex.md](Xerebrae_Frontiers_Codex.md) for the governing specification.

## Open locally
Double-click **Open Xerebrae.cmd**. The production dashboard opens at http://127.0.0.1:4173/xerebrae-frontiers/ with the refresh worker at 127.0.0.1:8787. Use **Stop Xerebrae.cmd** to stop only launcher-owned services. Node 24 and npm are required. No account is needed locally. The shortcuts use a Node launcher; Windows execution policy is not changed.

Development and validation:
```powershell
npm ci
npm run dev
# In a second terminal:
npm run worker:dev
# Production:
npm run build
npm run preview
# Checks:
npm run typecheck
npm run worker:check
npm run lint
npm test
npm run test:e2e
npm run security:check
npm audit --audit-level=high
```
The development URL uses port 5173. Install test Chromium once with `npx playwright install chromium`. Test servers and browser subprocesses need normal sandbox escalation in this Codex Windows environment. Do not disable system security.

## Scientific coverage
- Precision physics leads the four-panel briefing. Nine dossiers separate measurement, SM prediction, experimental/theory errors, significance, competitors, revised theory, independent confirmation and future tests. Muon WP2020 is historical; WP2025 and final FNAL/world values are distinct. W measurements are not naively averaged. Electron EDM and MEG II are limits, not detections.
- Cosmic Messengers imports the actual Auger CSV: 109 records in this retrieved release, 36 meeting the nominal ≥100 EeV threshold. Historical Fly’s Eye and Amaterasu are separate. KM3 inferred neutrino energy, deposited PeV energies, TXS association, NGC1068 population evidence and the Glashow resonance remain distinct.
- Gravitational Waves shows published GWOSC events, representative frequency bands and a sourced detector roster. The linked /#/pta page explains pulsar timing, compares detection evidence, offers an interactive Hellings–Downs curve and derives it through the full sky integral. Official transient/retraction streams are linked separately; they are not ingested as confirmed events.
- Telescopes features Hubble, Webb and HWO, with current/upcoming/historical filters. Roman commissioning and planned first images are not described as achieved science operations.
- All 28 telescope entries and the PTA facility have reviewed stages and individually cited facts. Across the 67-facility roster, 35 stages outside that pass remain pending. A universal aperture/exposure scalar is not imposed on incompatible instruments; design targets and uncommitted milestones are explicit.

## Refresh and evidence
`npm run collect` queries the same fixed adapters used by the worker. The committed snapshot survives failures. Browser refresh merges validated metadata without editing curated values or lifecycle stages. Browser storage retains last-good reports; production service-worker caching supports offline reload after the first successful load.

NASA and INSPIRE have direct public CORS fallback; unsupported groups reload the published snapshot with an explicit status. The worker has exact host allowlists, bounded bytes/time/redirects, fixed topics, ten-minute per-topic caching, upstream retry-time handling and rate limiting. It is not a general proxy. See [ARCHITECTURE.md](ARCHITECTURE.md).

To review an update, use `.agents/skills/scientific-source-review/SKILL.md`, inspect `data/pending-reports.json`, and record accepted claim changes and rationale in `data/pending-review.json`. Retrieval and scientific review dates are independent. Publication metadata is not proof of peer review.

## Evidence and release
[TEST_RESULTS.md](TEST_RESULTS.md) records actual checks. Screenshots and audits are in `artifacts/`. Local fonts and original quantitative SVGs avoid remote visual dependencies. Third-party notices are in `licenses/`; the build generates `dist/asset-credits.json`.

Published on GitHub Pages with owner authorization on 2026-12-07. [DEPLOYMENT.md](DEPLOYMENT.md) describes deployment, the daily/manual collector and the current snapshot/direct-CORS refresh mode. No Cloudflare service has been provisioned. No original Kurzweil files, database or personal inputs are part of this project.
