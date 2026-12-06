import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const results = [];
for (const [route, label] of [
  ['precision', 'Refresh precision results'],
  ['telescopes', 'Refresh telescope news'],
  ['cosmic', 'Refresh cosmic messengers'],
]) {
  await page.goto('http://localhost:4173/xerebrae-frontiers/#/' + route);
  await page.getByRole('button', { name: label, exact: true }).click();
  await page.waitForFunction(
    () => !document.querySelector('.refresh-results')?.textContent?.includes('Checking '),
  );
  results.push({ route, result: await page.locator('.refresh-results').innerText() });
}
await writeFile('artifacts/audits/direct-fallback.json', JSON.stringify(results, null, 2));
console.log(results);
await browser.close();
