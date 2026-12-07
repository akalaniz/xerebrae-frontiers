import { test, expect } from '@playwright/test';
import { Refresh, Snapshot, topics } from '../../shared/schema';
import { snapshotKey } from '../../src/cache';
test('production routes, links, keyboard and viewport layout', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('At the edge');
    await expect(page.locator('.brief-panel')).toHaveCount(4);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    if (width > 1000) {
      const bottom = await page
        .locator('.brief-panel')
        .last()
        .evaluate((e) => e.getBoundingClientRect().bottom);
      expect(bottom).toBeLessThanOrEqual(height);
      for (const panel of await page.locator('.brief-panel').all()) {
        const bounds = await panel.boundingBox();
        const link = await panel.locator('.panel-bottom>a').boundingBox();
        expect(link!.y + link!.height).toBeLessThanOrEqual(bounds!.y + bounds!.height + 1);
      }
    }
    for (const name of [
      'Precision Physics',
      'Cosmic Messengers',
      'Gravitational Waves',
      'Telescopes',
      'Sources & Methodology',
    ]) {
      await page.getByRole('navigation').getByRole('link', { name, exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  }
  await page.goto('./#/precision');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Precision Physics');
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Cosmic Messengers', exact: true })
    .click();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Precision Physics');
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cosmic Messengers');
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  expect(errors).toEqual([]);
  const links = await page
    .locator('a[href^="https:"]')
    .evaluateAll((es) => es.map((e) => (e as HTMLAnchorElement).href));
  expect(links.length).toBeGreaterThan(5);
});
test('scientific filters, expansions and distinct messenger energies', async ({ page }) => {
  await page.goto('./#/cosmic');
  await expect(page.locator('#event-register')).toContainText('38 matching public records');
  await page.getByLabel('Primary threshold').selectOption('0');
  await expect(page.locator('#event-register')).toContainText('111 matching public records');
  await page.getByLabel('Messenger', { exact: true }).selectOption('neutrino');
  await expect(page.locator('#event-register')).toContainText('0.22 EeV');
  await page.getByLabel('Search', { exact: true }).fill('nonexistent');
  await expect(page.getByText('No events match these filters.')).toBeVisible();
  await page.goto('./#/precision');
  await page.getByLabel('Observable / experiment').fill('CDF');
  await expect(page.locator('.dossier')).toHaveCount(1);
  await page.locator('.dossier summary').click();
  for (const label of [
    'Experimental measurement',
    'Standard Model prediction',
    'Experimental uncertainties',
    'Theoretical uncertainties',
    'Statistical significance',
    'Competing measurements',
    'Revised theory / analysis',
    'Independent confirmation',
    'Experiments that can resolve it',
  ])
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  await page.goto('./#/telescopes');
  await expect(page.locator('.featured-missions .facility')).toHaveCount(3);
  await page.getByRole('button', { name: 'Show more current telescopes', exact: false }).click();
  await expect(page.locator('.featured-missions .facility')).toHaveCount(3);
  await page.getByRole('button', { name: 'Upcoming space telescopes', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Update upcoming space telescopes' }),
  ).toBeVisible();
  await page.locator('#upcoming-space').getByLabel('Roster filter').selectOption('Ground');
  await expect(page.locator('#upcoming-space .facility')).toHaveCount(4);
});
test('real refresh reports source outcomes, retains evidence and caches responses', async ({
  page,
}, testInfo) => {
  await page.goto('./');
  const seed = Snapshot.parse(
    await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), snapshotKey),
  );
  const pending = topics.map((topic) =>
    page.waitForResponse((r) => r.url().endsWith('/api/refresh?topic=' + topic)),
  );
  await page.getByRole('button', { name: 'Refresh all', exact: false }).click();
  const responses = await Promise.all(pending);
  const results = await Promise.all(
    responses.map(async (r) => {
      expect(r.status()).toBe(200);
      return Refresh.parse(await r.json());
    }),
  );
  await expect(page.getByRole('button', { name: 'Refresh all', exact: false })).toBeEnabled({
    timeout: 45000,
  });
  expect(results.map((r) => r.topic)).toEqual([...topics]);
  expect(results.flatMap((r) => r.checks.map((c) => c.sourceId)).sort()).toEqual(
    ['icecube-feed', 'gwosc-api', 'nasa-feed', 'nasa-upcoming', 'inspire-api'].sort(),
  );
  // Source availability is recorded independently of application correctness.
  // Failed sources must remain explicit and cannot erase last-good evidence.
  for (const result of results) {
    for (const check of result.checks) {
      if (!check.ok) expect(check.error).toBeTruthy();
      await expect(page.locator('.refresh-results')).toContainText(
        check.sourceId + ': ' + (check.ok ? 'OK' : check.error),
      );
      if (!check.ok) {
        const retained = Snapshot.parse(
          await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), snapshotKey),
        );
        for (const previous of seed.reports.filter((r) => r.sourceId === check.sourceId))
          expect(
            retained.reports.some((r) => r.id === previous.id && r.sourceId === previous.sourceId),
          ).toBe(true);
      }
    }
  }
  await testInfo.attach('live-source-outcomes', {
    body: JSON.stringify(
      results.map((r) => ({ topic: r.topic, checks: r.checks })),
      null,
      2,
    ),
    contentType: 'application/json',
  });
  console.log('Live source outcomes:', JSON.stringify(results.flatMap((r) => r.checks)));
  await page.goto('./#/precision');
  const cachedResponse = page.waitForResponse((r) =>
    r.url().endsWith('/api/refresh?topic=precision'),
  );
  await page.getByRole('button', { name: 'Refresh precision results' }).click();
  const cached = Refresh.parse(await (await cachedResponse).json());
  expect(cached.cached).toBe(true);
  expect(cached.checks).toEqual(results.find((r) => r.topic === 'precision')!.checks);
  await expect(page.locator('.refresh-results')).toContainText('cached');
});
test('outage and hostile content preserve reviewed science', async ({ page }) => {
  await page.route('**/api/refresh?topic=precision', (r) => r.abort('failed'));
  await page.goto('./#/precision');
  await page.getByRole('button', { name: 'Refresh precision results' }).click();
  await expect(page.locator('.refresh-results')).toContainText('retained last-good snapshot');
  await expect(page.locator('.dossier').first()).toContainText('116592070.5');
  await page.unroute('**/api/refresh?topic=precision');
  await page.route('**/api/refresh?topic=precision', (r) =>
    r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        topic: 'precision',
        checkedAt: new Date().toISOString(),
        cached: false,
        cacheAgeSeconds: 0,
        checks: [],
        reports: [
          {
            id: 'test-xss',
            title: '<img src=x onerror=alert(1)> malicious markup',
            url: 'https://inspirehep.net/literature/1',
            sourceId: 'inspire-api',
            topic: 'precision',
            publishedAt: new Date().toISOString(),
            eventAt: null,
            retrievedAt: new Date().toISOString(),
            reviewStatus: 'unreviewed',
            revision: null,
            kind: 'publication',
            retracted: false,
          },
        ],
      }),
    }),
  );
  await page.getByRole('button', { name: 'Refresh precision results' }).click();
  await expect(page.locator('.news-list')).toContainText('<img src=x onerror=alert(1)>');
  expect(await page.locator('.news-list img').count()).toBe(0);
});
test('offline reload retains the bundled dashboard', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('At the edge');
  await expect(page.getByText('OFFLINE / BUNDLED EVIDENCE', { exact: false })).toBeVisible();
  await context.setOffline(false);
});
