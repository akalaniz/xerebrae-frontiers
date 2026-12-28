import { test, expect } from '@playwright/test';
test('thorium clocks direct navigation and performance', async ({ page }, info) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const panel = page.locator('.precision-panel');
    await expect(panel.locator('.panel-bottom>a')).toContainText(
      'W-boson mass & thorium nuclear clocks',
    );
    await panel.screenshot({ path: info.outputPath('panel' + width + '.png') });
    await panel.locator('.clock-entry').click();
    const section = page.locator('#clocks');
    await expect(section).toBeInViewport();
    await expect(section.locator('h2')).toBeInViewport();
    await expect(section.locator('.clock-bar')).toHaveText([
      /3e−13/,
      /5e−14/,
      /9.5e−14/,
      /1.6e−14/,
    ]);
    await section.screenshot({ path: info.outputPath('clocks' + width + '.png') });
    await section.locator('summary').click();
    await expect(section).toContainText('photon coupling');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.reload();
    await expect(section.locator('h2')).toBeInViewport();
    await page.goto('./#/precision');
    await expect(page.locator('h1')).toBeInViewport();
  }
});
