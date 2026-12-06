import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch();
const states = [];
for (const route of ['precision', 'cosmic', 'gw', 'telescopes', 'sources']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto('http://127.0.0.1:4173/xerebrae-frontiers/#/' + route);
  await page.locator('h1').waitFor();
  if (route === 'precision') await page.locator('.katex').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'artifacts/screenshots/' + route + '-viewport.png' });
  states.push({
    route,
    brand: await page.locator('.brand').boundingBox(),
    scroll: await page.evaluate(() => ({
      x: scrollX,
      width: document.documentElement.scrollWidth,
    })),
  });
  await page.screenshot({ path: 'artifacts/screenshots/' + route + '.png', fullPage: true });
  await page.close();
}
await writeFile('artifacts/detail-layout.json', JSON.stringify(states, null, 2));
await browser.close();
