/**
 * Distances between a point and the three offices. Safe to import from a browser script: it reads
 * only src/data/practice.ts. The coordinates there are approximate centre points, so every distance
 * printed from them is rounded and called approximate.
 */
import { milesBetween, offices, type Office } from '../../data/practice';

/** Distances are straight-line and approximate; the copy always says so. */
export const DISTANCE_NOTE = 'Straight-line distance, rounded. The trip by road or transit is longer.';

/** "under 1 mile", "about 1 mile", "about 4 miles". */
export function formatMiles(miles: number): string {
  if (miles < 0.75) return 'under 1 mile';
  const rounded = Math.round(miles);
  return `about ${rounded} ${rounded === 1 ? 'mile' : 'miles'}`;
}

export interface Ranked {
  office: Office;
  miles: number;
}

/** The three offices from nearest to farthest from a point. Ties keep the order of practice.ts. */
export function rankOffices(point: { lat: number; lng: number }): Ranked[] {
  return offices
    .map((office, index) => ({ office, miles: milesBetween(point, office), index }))
    .sort((a, b) => a.miles - b.miles || a.index - b.index)
    .map(({ office, miles }) => ({ office, miles }));
}
