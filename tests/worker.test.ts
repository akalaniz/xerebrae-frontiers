import { it, expect, vi, afterEach } from 'vitest';
import worker from '../worker/index';
const env = {
  ALLOWED_ORIGINS: 'https://example.github.io',
  RATE_LIMITER: { limit: async () => ({ success: true }) },
};
const req = (path = '/api/refresh?topic=precision', origin = 'https://example.github.io') =>
  new Request('https://worker.example' + path, { headers: { Origin: origin } });
afterEach(() => vi.unstubAllGlobals());
it('rejects arbitrary proxies, unknown topics, origins and write requests', async () => {
  const ctx = { waitUntil: () => {} };
  expect(
    (await worker.fetch(req('/api/refresh?topic=precision&url=https://evil.test'), env, ctx))
      .status,
  ).toBe(400);
  expect((await worker.fetch(req('/api/refresh?topic=bad'), env, ctx)).status).toBe(400);
  expect((await worker.fetch(req(undefined, 'https://evil.test'), env, ctx)).status).toBe(403);
  expect((await worker.fetch(new Request(req(), { method: 'POST' }), env, ctx)).status).toBe(405);
});
it('fails closed on rate limit', async () => {
  const response = await worker.fetch(
    req(),
    { ...env, RATE_LIMITER: { limit: async () => ({ success: false }) } },
    { waitUntil: () => {} },
  );
  expect(response.status).toBe(429);
  expect(response.headers.get('Retry-After')).toBe('60');
});
it('cached failed checks honor a future upstream retry time', async () => {
  const now = Date.now();
  vi.stubGlobal('caches', {
    default: {
      match: async () =>
        new Response(
          JSON.stringify({
            topic: 'precision',
            checkedAt: new Date(now - 700000).toISOString(),
            reports: [],
            checks: [
              {
                sourceId: 'inspire-api',
                checkedAt: new Date(now - 700000).toISOString(),
                lastSuccess: null,
                ok: false,
                error: 'HTTP 429',
                count: 0,
                retryAt: new Date(now + 3600000).toISOString(),
              },
            ],
            cached: false,
            cacheAgeSeconds: 0,
          }),
        ),
    },
  });
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  const response = await worker.fetch(req(), env, { waitUntil: () => {} });
  expect(response.status).toBe(200);
  expect((await response.json()).cached).toBe(true);
  expect(fetcher).not.toHaveBeenCalled();
});
