import { chromium } from '@playwright/test';
for (const route of ['gw', 'sources']) {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto('http://127.0.0.1:4173/xerebrae-frontiers/#/' + route);
  await page.locator('h1').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    for (const e of document.querySelectorAll('*')) if (e.scrollLeft) e.scrollLeft = 0;
    return new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  await page.screenshot({ path: 'artifacts/screenshots/' + route + '-final.png' });
  await browser.close();
}
