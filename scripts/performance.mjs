import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import * as chromeLauncher from 'chrome-launcher';
import { chromium } from '@playwright/test';
import { writeFile, mkdir } from 'node:fs/promises';
await mkdir('artifacts/audits', { recursive: true });
const chrome = await chromeLauncher.launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ['--headless'],
});
try {
  for (const mode of ['desktop', 'mobile']) {
    const result = await lighthouse(
      'http://127.0.0.1:4173/xerebrae-frontiers/',
      {
        port: chrome.port,
        output: ['html', 'json'],
        logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      },
      mode === 'desktop' ? desktopConfig : undefined,
    );
    if (!result) throw Error('No Lighthouse result');
    await writeFile('artifacts/audits/lighthouse-' + mode + '.html', result.report[0]);
    await writeFile('artifacts/audits/lighthouse-' + mode + '.json', result.report[1]);
    console.log(
      mode,
      JSON.stringify({
        scores: Object.fromEntries(
          Object.entries(result.lhr.categories).map(([k, v]) => [k, v.score]),
        ),
        metrics: Object.fromEntries(
          [
            'first-contentful-paint',
            'largest-contentful-paint',
            'total-blocking-time',
            'cumulative-layout-shift',
            'speed-index',
          ].map((k) => [k, result.lhr.audits[k].displayValue]),
        ),
      }),
    );
  }
} finally {
  await chrome.kill();
}
