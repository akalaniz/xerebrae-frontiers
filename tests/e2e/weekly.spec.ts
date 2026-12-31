import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });
test('all public controls fetch one same-origin weekly snapshot and no live endpoints', async ({
  page,
  baseURL,
}, info) => {
  const origin = 'https://example.test';
  const url = origin + '/xerebrae-frontiers/';
  const requests: string[] = [];
  let fail = false;
  await page.route('**/*', async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    if (['xhr', 'fetch'].includes(req.resourceType()) || u.origin !== origin)
      requests.push(req.url());
    if (u.origin !== origin) return route.abort();
    if (fail && u.pathname.endsWith('/snapshot.json')) return route.fulfill({ status: 503 });
    const response = await route.fetch({ url: new URL(u.pathname, baseURL).href });
    await route.fulfill({ response });
  });
  await page.goto(url);
  await expect(page.locator('.healthbar')).toContainText('WEEKLY SNAPSHOT');
  for (const [route, name] of [
    ['overview', 'Refresh all'],
    ['precision', 'Refresh precision results'],
    ['cosmic', 'Refresh cosmic messengers'],
    ['gw', 'Refresh gravitational waves'],
    ['telescopes', 'Refresh telescope news'],
    ['telescopes', 'Update upcoming space telescopes'],
  ]) {
    await page.goto(url + '#/' + route);
    if (name.startsWith('Update'))
      await page.getByRole('button', { name: 'Upcoming space telescopes' }).click();
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('.refresh-all')).toBeEnabled();
    await expect(page.locator('.refresh-results')).toContainText('Weekly data loaded');
    expect(requests.splice(0)).toEqual([url + 'data/snapshot.json']);
    if (route === 'overview')
      await page.screenshot({
        path: info.outputPath('weekly.png'),
        clip: { x: 0, y: 0, width: 1250, height: 340 },
      });
  }
  fail = true;
  await page.locator('.refresh-all').click();
  await expect(page.locator('.refresh-results')).toContainText('Kept the current data');
  expect(requests).toEqual([url + 'data/snapshot.json']);
});
