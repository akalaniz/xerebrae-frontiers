import { Snapshot, mergeReports } from '../shared/schema';
export const snapshotKey =
  typeof location === 'undefined' || location.hostname === '127.0.0.1'
    ? 'xerebrae-evidence-v1'
    : 'xerebrae-weekly-v1';
export function restoreBrowserSnapshot(seed: unknown): Snapshot {
  const initial = Snapshot.parse(seed);
  try {
    const cached = Snapshot.parse(JSON.parse(localStorage.getItem(snapshotKey) ?? 'null'));
    const checks = new Map(initial.checks.map((c) => [c.sourceId, c]));
    for (const c of cached.checks)
      if (c.checkedAt > (checks.get(c.sourceId)?.checkedAt ?? '')) checks.set(c.sourceId, c);
    return {
      ...initial,
      checkedAt: [initial.checkedAt, cached.checkedAt].filter(Boolean).sort().at(-1) ?? null,
      reports: mergeReports(initial.reports, cached.reports),
      checks: [...checks.values()],
    };
  } catch {
    return initial;
  }
}
