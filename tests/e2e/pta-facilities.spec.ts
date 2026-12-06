import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('PTA links, curve controls, derivation and responsive layout', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await page.getByRole('link', { name: 'Nanohertz pulsar timing ↗', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pulsar Timing Arrays');
  await page.getByLabel('Pulsar separation').fill('180');
  await expect(page.locator('.angle-control output')).toContainText('0.250');
  await page.getByLabel('Normalization', { exact: true }).selectOption('two-thirds');
  await expect(page.locator('.angle-control output')).toContainText('0.167');
  await page.getByLabel('Normalization', { exact: true }).selectOption('unit');
  await page.getByLabel('Pulsar separation').fill('0');
  await expect(page.locator('.angle-control output')).toContainText('0.500');
  await page.getByLabel('Pulsar separation').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByLabel('Pulsar separation')).toHaveValue('0.5');
  await page.getByLabel('Pulsar separation').fill('90');
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.katex-error')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page
      .locator('#pta-correlation')
      .screenshot({ path: 'artifacts/screenshots/pta-curve-' + width + '.png' });
    await page.getByRole('button', { name: 'Full derivation ↓', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Deriving the Hellings–Downs curve' }),
    ).toBeVisible();
    await expect(page.locator('.derivation-step')).toHaveCount(8);
    await page
      .locator('.derivation-step')
      .nth(4)
      .screenshot({ path: 'artifacts/screenshots/pta-integral-' + width + '.png' });
    await page
      .locator('.derivation-step')
      .nth(5)
      .screenshot({ path: 'artifacts/screenshots/pta-logarithm-' + width + '.png' });
    await page
      .locator('.pta-intro')
      .screenshot({ path: 'artifacts/screenshots/pta-intro-' + width + '.png' });
  }
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pulsar Timing Arrays');
  await page.getByRole('link', { name: '← Gravitational Waves', exact: true }).click();
  await page.getByRole('link', { name: 'What is a PTA? →', exact: true }).click();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gravitational Waves');
  expect(errors).toEqual([]);
});

test('telescope facts, lifecycle filters and expanded cards', async ({ page }) => {
  await page.goto('./#/telescopes');
  const grid = page.locator('.facility-grid').last();
  await page.getByRole('button', { name: 'Show more current telescopes', exact: false }).click();
  await expect(grid.locator('.facility')).toHaveCount(26);
  await page.getByLabel('Roster filter').selectOption('Historical');
  await expect(grid.locator('.facility')).toHaveCount(2);
  await expect(grid).toContainText('Swift');
  await page.getByLabel('Roster filter').selectOption('All');
  await page.getByRole('button', { name: 'Show fewer facilities', exact: false }).click();
  await grid
    .locator('details')
    .evaluateAll((es) => es.forEach((e) => ((e as HTMLDetailsElement).open = true)));
  await expect(grid.locator('[data-facility="hubble"]')).toContainText('24 Apr 1990');
  await expect(grid.locator('[data-facility="webb"]')).toContainText('25 Dec 2021');
  await expect(grid.locator('[data-facility="rubin"]')).toContainText('29 Jun 2026');
  await expect(grid.locator('[data-facility="chandra"]')).toContainText('400 cm² at 5 keV');
  await expect(grid).not.toContainText('Not imported');
  await expect(grid).not.toContainText('Unknown');
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await grid.screenshot({ path: 'artifacts/screenshots/telescope-facts-' + width + '.png' });
  }
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(audit.violations).toEqual([]);
});
