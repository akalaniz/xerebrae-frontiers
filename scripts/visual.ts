import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('artifacts/screenshots', { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors: string[] = [];
const page = await browser.newPage();
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
for (const [width, height] of [
  [1440, 900],
  [1920, 1080],
  [390, 844],
]) {
  await page.setViewportSize({ width, height });
  await page.goto('http://127.0.0.1:4173/xerebrae-frontiers/');
  await page.locator('h1').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: 'artifacts/screenshots/briefing-' + width + '.png',
    fullPage: true,
  });
  await page.screenshot({ path: 'artifacts/screenshots/viewport-' + width + '.png' });
  console.log(
    JSON.stringify({
      width,
      overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      panels: await page.locator('.brief-panel').evaluateAll((es) =>
        es.map((e) => ({
          bottom: e.getBoundingClientRect().bottom,
          height: e.getBoundingClientRect().height,
        })),
      ),
    }),
  );
}
await page.setViewportSize({ width: 1440, height: 1000 });
for (const route of ['precision', 'cosmic', 'gw', 'telescopes', 'sources']) {
  await page.goto('http://127.0.0.1:4173/xerebrae-frontiers/#/' + route);
  await page.locator('h1').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'artifacts/screenshots/' + route + '.png', fullPage: true });
  await page.screenshot({ path: 'artifacts/screenshots/' + route + '-viewport.png' });
}
await writeFile('artifacts/browser-errors.json', JSON.stringify(errors));
console.log({ errors });
await browser.close();
