import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45000,
  use: { baseURL: 'http://127.0.0.1:4173/xerebrae-frontiers/', headless: true },
  workers: 1,
  reporter: [['list'], ['json', { outputFile: 'artifacts/playwright/results.json' }]],
  webServer: {
    command: 'npm run preview',
    url: 'http://127.0.0.1:4173/xerebrae-frontiers/',
    reuseExistingServer: true,
    timeout: 30000,
  },
});
