import { it, expect, vi } from 'vitest';
import { collectTopic } from '../shared/adapters';
it('scheduled collector respects persisted upstream cooldown', async () => {
  const fetcher = vi.fn();
  const previous = {
    sourceId: 'icecube-feed',
    checkedAt: '2026-12-01T00:00:00Z',
    lastSuccess: null,
    ok: false,
    error: 'HTTP 429',
    count: 0,
    retryAt: '2026-12-08T00:00:00Z',
  };
  const result = await collectTopic('cosmic', [], fetcher, () => '2026-12-05T00:00:00Z', [
    previous,
  ]);
  expect(fetcher).not.toHaveBeenCalled();
  expect(result.checks[0].checkedAt).toBe(previous.checkedAt);
  expect(result.checks[0].ok).toBe(false);
});
