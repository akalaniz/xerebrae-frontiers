# Xerebrae publication

Published with the owner's authorization on 2026-12-07.

- Website: https://akalaniz.github.io/xerebrae-frontiers/
- Source: https://github.com/akalaniz/xerebrae-frontiers
- Initial successful deployment: https://github.com/akalaniz/xerebrae-frontiers/actions/runs/47783807722

## GitHub Pages

The repository is public, main tracks origin/main, and Pages uses GitHub Actions. PUBLISH_APPROVED=true is set as a repository Actions variable. The base path is /xerebrae-frontiers/. The repository homepage points to the website.

The workflow runs on main pushes, manual dispatch and the existing daily schedule at 11:23 UTC. It restores the previous validated published snapshot, collects source reports, performs clean install/type/lint/format/provenance/unit/browser checks, audits dependencies, builds and scans assets, then deploys. The deploy job alone receives pages:write and id-token:write. VITE_REPOSITORY_URL is populated from the repository context.

To publish subsequent authorized changes, commit and push main. To refresh source reports manually, open Actions → Scientific snapshot and Pages → Run workflow. Do not put tokens in browser code or VITE variables. Git Credential Manager handles local Git authentication; project files contain no credentials.

## Published refresh behavior

The site uses its existing GitHub-only snapshot mode. All five source adapters succeeded in the initial published collector: IceCube 100, GWOSC 40, NASA telescopes 4, NASA upcoming 0, INSPIRE 3 returned. Zero matches describe limited source coverage.

Browser refresh directly queries NASA and INSPIRE through their supported CORS endpoints. Cosmic/GW refresh reloads the most recently published snapshot; those topics receive new source data through the scheduled/manual workflow. The UI explicitly identifies snapshot mode. A visitor never needs the owner's local server.

The first CI attempt encountered a GWOSC timeout; the next run passed all 9 browser tests and deployed. The refresh integration test was subsequently improved to validate actual structured source outcomes, explicit failure messages, retention of last-good records and cached responses. Source availability is logged separately from application correctness.

## Optional Cloudflare worker

No Cloudflare worker or paid service has been provisioned. A future separately authorized worker deployment can enable on-demand server-side queries for every topic. Configure wrangler.jsonc with the approved account/name, exact Pages origin and RATE_LIMITER binding, deploy with Wrangler, verify every adapter and set repository variable REFRESH_API_BASE to the returned public HTTPS origin. No token belongs in that variable.

## Verification and recovery

See TEST_RESULTS.md and BUILD_STATUS.md for actual test evidence and remaining limits. Public HTTPS routes, project-path assets, desktop/mobile layouts, event filters, direct refresh/snapshot fallback and offline reload were checked. Screenshots: artifacts/screenshots/public-briefing-{1440,1920,390}.png. Machine-readable verification: artifacts/audits/public-release.json.

The local dashboard remains available through Open Xerebrae.cmd. Stop Xerebrae.cmd only stops launcher-owned local processes. Local and public installations have separate browser caches.
