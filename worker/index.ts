import { collectTopic } from '../shared/adapters';
import { Topic, Refresh } from '../shared/schema';
interface Env {
  ALLOWED_ORIGINS: string;
  RATE_LIMITER: { limit: (o: { key: string }) => Promise<{ success: boolean }> };
}
interface Context {
  waitUntil: (p: Promise<unknown>) => void;
}
export default {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') ?? '';
    const origins = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim());
    const local = origin === 'http://127.0.0.1:5173' || origin === 'http://127.0.0.1:4173';
    const permitted = origins.includes(origin) || local;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Vary: 'Origin',
      'Cache-Control': 'no-store',
    };
    if (permitted) headers['Access-Control-Allow-Origin'] = origin;
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers });
    if (!permitted) return json({ error: 'Origin not permitted' }, 403);
    if (request.method === 'OPTIONS')
      return new Response(null, {
        status: 204,
        headers: { ...headers, 'Access-Control-Allow-Methods': 'GET' },
      });
    if (request.method !== 'GET') return json({ error: 'Method not permitted' }, 405);
    if (url.pathname === '/api/status')
      return json({ mode: 'live', cooldownSeconds: 600, topics: Topic.options });
    if (url.pathname !== '/api/refresh' || [...url.searchParams.keys()].some((k) => k !== 'topic'))
      return json({ error: 'Fixed topic routes only' }, 400);
    const parsed = Topic.safeParse(url.searchParams.get('topic'));
    if (!parsed.success) return json({ error: 'Unknown topic' }, 400);
    if (!env.RATE_LIMITER) return json({ error: 'Abuse protection is not configured' }, 503);
    const limit = await env.RATE_LIMITER.limit({
      key: request.headers.get('CF-Connecting-IP') ?? 'local',
    });
    if (!limit.success)
      return new Response(JSON.stringify({ error: 'Rate limit; retry later' }), {
        status: 429,
        headers: { ...headers, 'Retry-After': '60' },
      });
    const cache = (caches as unknown as { default: Cache }).default;
    const key = new Request(url.origin + '/cached/' + parsed.data);
    const cached = await cache.match(key);
    let old: Refresh | null = null;
    if (cached) {
      old = Refresh.parse(await cached.json());
      const age = (Date.now() - Date.parse(old.checkedAt)) / 1000;
      const cooldown = Math.max(
        600,
        ...old.checks.map((c) =>
          c.retryAt ? (Date.parse(c.retryAt) - Date.parse(old!.checkedAt)) / 1000 : 0,
        ),
      );
      if (age < cooldown) return json({ ...old, cached: true, cacheAgeSeconds: Math.max(0, age) });
    }
    const result = await collectTopic(parsed.data, old?.reports ?? []);
    result.checks = result.checks.map((c) => ({
      ...c,
      lastSuccess: c.ok
        ? c.lastSuccess
        : (old?.checks.find((x) => x.sourceId === c.sourceId)?.lastSuccess ?? null),
    }));
    ctx.waitUntil(
      cache.put(
        key,
        new Response(JSON.stringify(result), {
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public,max-age=86400' },
        }),
      ),
    );
    return json(result);
  },
};
