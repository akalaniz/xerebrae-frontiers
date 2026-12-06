# Deployment — prepared, not authorized or performed

The demonstrated local site is the reviewable release. Do not publish until the owner approves the exact GitHub account/repository and Cloudflare destination. No public URL exists yet.

## Account and destination checks
Git is installed; `gh` was absent from PATH at inspection. No local remote existed. The connected GitHub account is akalaniz; a read-only check of akalaniz/xerebrae-frontiers returned 404. This is a proposed destination, not an existing published site. If needed the owner can install GitHub CLI using `winget install --id GitHub.cli --exact`, reopen the terminal, then run:
```powershell
gh auth login
gh auth status
git remote -v
```
Inspect the authenticated account and any existing remote before proceeding. Never overwrite a remote or force push. Proposed new repository name: `xerebrae-frontiers`. Reconfirm the CLI account matches akalaniz before creating that approved destination.

Only after approval:
```powershell
gh repo create xerebrae-frontiers --public --source=. --remote=origin --push
```
Review staged files first. Publish only this dedicated project, never the Kurzweil workspace. The initial local commit contains the source and public scientific evidence; node_modules, dist, .env, runtime logs and test-run output are excluded.

## Pages
In the approved repository: **Settings → Pages → Build and deployment → Source → GitHub Actions**. In **Settings → Secrets and variables → Actions → Variables**, set:
- `PUBLISH_APPROVED=true` only after authorization.
- `REFRESH_API_BASE=https://<approved-worker-host>` after worker deployment; public endpoint only.

The workflow uses pinned official actions, Node 24, `npm ci`, collection, static/unit/E2E checks and artifact deployment. Only the deploy job has `pages:write` and `id-token:write`; default is `contents:read`. The build sets `VITE_REPOSITORY_URL` from GitHub's repository context. This enables source-correction and authenticated Actions links.

Owner manual refresh: repository **Actions → Scientific snapshot and Pages → Run workflow**. CLI after authentication:
```powershell
gh workflow run pages.yml
gh run list --workflow pages.yml
```
Never put a GitHub token or workflow-dispatch secret in the browser. GitHub schedules can be delayed or disabled according to repository/account policy; displayed last-success dates remain the evidence.

The base path assumes repository name xerebrae-frontiers. Changing the repository name requires changing Vite base and re-running production-base-path tests. Discover the actual public URL from the deploy job output, not a presumed username.

## Cloudflare Worker
No worker or paid service has been provisioned. After approval of account, cost and destination:
```powershell
npx wrangler login
npx wrangler whoami
```
Edit `wrangler.jsonc`:
- choose the approved worker `name`;
- set `vars.ALLOWED_ORIGINS` to the exact Pages origin (scheme + host, no path; retain loopback origins only if desired);
- retain the required `RATE_LIMITER` binding and choose an account-appropriate namespace ID.
Then:
```powershell
npm run worker:check
npm run worker:deploy
```
Use Wrangler's returned HTTPS address as REFRESH_API_BASE. Do not add secrets to VITE variables. Build-time frontend setting is `VITE_REFRESH_API_BASE`, not a token.

As checked against Cloudflare documentation on 2026-12-05, Workers Free allows 100,000 requests/day with 10 ms CPU per invocation. The paid plan has a $5/month minimum with included usage and overages. Parsing large feeds may exceed free CPU; local timing does not establish deployed CPU usage. Obtain approval before any paid plan. Rate limiting is approximate per location and is not a hard global spending cap. No guarantee of zero hosting cost is made.

## Release gate after authorized deployment
Verify actual HTTPS page and worker response; all assets under project base; route reload/back-forward; desktop/mobile layout; every topic's live request and source outcome; cache and 429 handling; no browser secret or CORS failure. A zero-match success is not evidence of complete topic coverage. Record CI run, deployment URL and source checks in BUILD_STATUS. The deployment is incomplete until the public worker and at least one real adapter per topic have been exercised.

References checked during implementation: [GitHub custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [workflow dispatch API](https://docs.github.com/en/rest/actions/workflows), [Cloudflare rate limiting binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/), [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/).
