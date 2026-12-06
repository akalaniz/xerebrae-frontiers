---
name: release-qa
description: release qa for the Xerebrae physics dashboard.
---

Validate a local Xerebrae release or an authorized publication. Read BUILD_STATUS.md and the governing acceptance gates. Run npm ci, typecheck, lint, unit tests, production build and Playwright on /xerebrae-frontiers/ at desktop/mobile. Inspect screenshots and console errors; exercise navigation, filters, every refresh scope and offline recovery. Scan dist for secrets, run npm audit, retain licenses and source provenance. Record actual metrics only. Before publication obtain owner approval of destination after demonstrating locally. Never infer approval from a working build. Verify HTTPS assets and live adapters after authorized deployment; otherwise state local-only and untested integrations.
