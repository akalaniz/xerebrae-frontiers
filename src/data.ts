import curated from '../data/curated.json';
import sources from '../data/sources.json';
import facilities from '../data/facilities.json';
import { z } from 'zod';
export { curated, sources, facilities };
export const EventSchema = z.object({
  id: z.string(),
  name: z.string(),
  observatory: z.string(),
  kind: z.string(),
  eventAt: z.string(),
  publishedAt: z.string().nullable(),
  energy: z.number().positive(),
  statMinus: z.number().nonnegative().nullable(),
  statPlus: z.number().nonnegative().nullable(),
  sysMinus: z.number().nonnegative().nullable(),
  sysPlus: z.number().nonnegative().nullable(),
  total: z.number().nonnegative().nullable(),
  unit: z.string(),
  source: z.string(),
  note: z.string(),
  conditionalRange: z
    .object({
      low: z.number().positive(),
      high: z.number().positive(),
      coverage: z.number(),
      meaning: z.string(),
    })
    .optional(),
});
export type CosmicEvent = z.infer<typeof EventSchema>;
export const Auger = z.object({
  retrievedAt: z.string(),
  count: z.number(),
  events: z.array(EventSchema),
});
export type Facility = (typeof facilities)[number];
export function source(id: string) {
  return sources.find((s) => s.id === id);
}
export function prettyDate(value: string | null) {
  if (!value) return 'Unknown';
  const d = new Date(value);
  return Number.isNaN(d.valueOf())
    ? value
    : d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
}
