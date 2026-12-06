import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFile, mkdir } from 'node:fs/promises';
await mkdir('artifacts/audits', { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const results = [];
for (const route of ['overview', 'precision', 'cosmic', 'gw', 'telescopes', 'sources']) {
  await page.goto('http://127.0.0.1:4173/xerebrae-frontiers/#/' + route);
  await page.locator('h1').waitFor();
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  results.push({
    route,
    violations: r.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      nodes: v.nodes.map((n) => n.target),
    })),
  });
}
await writeFile('artifacts/audits/accessibility.json', JSON.stringify(results, null, 2));
console.log(JSON.stringify(results));
await browser.close();
