import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('COM comparison, assumptions, references and responsive layout', async ({ page }) => {
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    const panel = page.locator('.cosmic-panel');
    await expect(panel).toContainText('50×');
    await expect(panel).toContainText('FCC-hh · 2070s scenario');
    await expect(panel.locator('.collision-row')).toHaveCount(4);
    await expect(panel.locator('.collision-value')).toHaveText(
      ['13.6', '85', '677', '775'].map((n) => n + ' TeV'),
    );
    await page.evaluate(() => document.fonts.ready);
    await panel.screenshot({ path: 'artifacts/screenshots/com-panel-' + width + '.png' });
    await panel.getByRole('link', { name: 'COM comparison, assumptions & events →' }).click();
    const guide = page.locator('#collision-energy');
    await expect(guide.locator('.katex')).toBeVisible();
    await expect(guide).toContainText('90.4 TeV for Amaterasu');
    await expect(guide).toContainText('103.6 TeV for Oh-My-God');
    await expect(guide).toContainText('85 TeV baseline');
    await expect(guide).toContainText('−115 / +67 TeV (sys)');
    await expect(
      guide.getByRole('link', { name: 'PDG · fixed-target kinematics', exact: false }).first(),
    ).toHaveAttribute('href', /pdg.lbl.gov/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await guide.screenshot({ path: 'artifacts/screenshots/com-guide-' + width + '.png' });
    if (width === 1440) {
      const axe = await new AxeBuilder({ page })
        .include('#collision-energy')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(axe.violations).toEqual([]);
    }
  }
});
