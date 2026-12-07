import { test, expect } from '@playwright/test';
test('event thresholds, energy sorting and visible results stay synchronized', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#/cosmic');
  await page.getByRole('button', { name: 'Extreme-event catalog ↓' }).click();
  const register = page.locator('#event-register');
  const table = register.getByRole('region', { name: 'Filtered event results' });
  const threshold = register.getByLabel('Primary threshold', { exact: true });
  const sort = register.getByLabel('Sort', { exact: true });
  const energies = () =>
    table
      .locator('tbody tr')
      .evaluateAll((rs) => rs.map((r) => parseFloat(r.querySelector('td.numeric')!.textContent!)));
  await expect(table.locator('tbody tr')).toHaveCount(38);
  await threshold.selectOption('50');
  await expect(table.locator('tbody tr')).toHaveCount(110);
  let values = await energies();
  expect(Math.min(...values)).toBe(50);
  expect(values.every((v) => v >= 50)).toBe(true);
  await expect(register.getByRole('status')).toContainText('range 50–320 EeV');

  await sort.selectOption('date');
  await expect(table.locator('tbody tr').first()).toContainText('Amaterasu');
  await table.evaluate((e) => {
    e.scrollTop = e.scrollHeight;
  });
  await sort.selectOption('energy');
  await expect(table.locator('tbody tr').first()).toContainText('Oh-My-God');
  expect(await table.evaluate((e) => e.scrollTop)).toBe(0);
  values = await energies();
  expect(values).toEqual([...values].sort((a, b) => b - a));
  await sort.selectOption('energy-asc');
  values = await energies();
  expect(values).toEqual([...values].sort((a, b) => a - b));
  expect(values[0]).toBe(50);

  await register.locator('.event-plot > summary').click();
  await expect(register.locator('figcaption')).toContainText('selected threshold 50 EeV');
  await threshold.selectOption('100');
  await expect(table.locator('tbody tr')).toHaveCount(38);
  expect(Math.min(...(await energies()))).toBe(100);
  await expect(register.locator('figcaption')).toContainText('selected threshold 100 EeV');
  await threshold.selectOption('0');
  await expect(table.locator('tbody tr')).toHaveCount(111);
  expect(Math.min(...(await energies()))).toBe(46);
  await expect(register.locator('figcaption')).toContainText('no primary threshold applied');
  await register.getByLabel('Messenger', { exact: true }).selectOption('neutrino');
  await expect(threshold).toBeDisabled();
  await expect(table.locator('tbody tr')).toHaveCount(1);
  await expect(register.getByRole('status')).toContainText('primary threshold not applied');

  await register.getByLabel('Messenger', { exact: true }).selectOption('cosmic-ray');
  await threshold.selectOption('50');
  await sort.selectOption('energy');
  await register.locator('.event-plot > summary').click();
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.getByRole('button', { name: 'Extreme-event catalog ↓' }).click();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await register.screenshot({ path: 'artifacts/screenshots/event-filters-' + width + '.png' });
  }
});
