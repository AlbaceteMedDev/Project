/**
 * Shared helpers for the locations package: office stills, distances and the area pages' pictures.
 *
 * Facts (addresses, numbers, coordinates) come only from src/data/practice.ts. The coordinates there are
 * approximate centre points, so every distance printed from them is rounded and called approximate.
 */
import { areas, milesBetween, type Office } from '../../data/practice';
import { getMedia, type MediaId, type MediaPicture } from '../../data/media';

export { DISTANCE_NOTE, formatMiles, rankOffices, type Ranked } from './distance';

export type Area = (typeof areas)[number];
export type AreaId = Area['id'];

/**
 * One abstract still per office, never a picture of the office itself. Each differs from the other two
 * in subject and scale: a single column of light (mid), three ring fields (wide), a contour field (close).
 */
const officeStillIds: Record<Office['id'], MediaId> = {
  astoria: 'abstract-office-1',
  'floral-park': 'abstract-office-2',
  manhattan: 'abstract-office-3',
};

/** The line printed beside every office still. */
export const STILL_NOTE = 'Illustration.';

export function officeStill(office: Office): MediaPicture {
  return getMedia(officeStillIds[office.id]);
}

/** The areas with a page, nearest first, from an office. */
export function areasNear(office: Office): { area: Area; miles: number }[] {
  return areas.map((area) => ({ area, miles: milesBetween(area, office) })).sort((a, b) => a.miles - b.miles);
}

export function areaById(id: string): Area {
  const area = areas.find((a) => a.id === id);
  if (!area) throw new Error(`Unknown area: ${id}`);
  return area;
}

/**
 * The picture at the top of each area page, and how it sits beside the page head. Every one is a
 * lifestyle picture of everyday walking, never presented as the area, an office or a patient. No two
 * location pages share a top picture, and none repeats a service page's top picture.
 *   end / start   the picture beside the head, at the end or the start of the row (stacked on phones)
 *   band          a wide band under the head
 */
export interface AreaTop {
  lifestyle: string;
  layout: 'end' | 'start' | 'band';
  aspect: '3:2' | '4:5' | '21:9';
}

export const areaTops: Record<AreaId, AreaTop> = {
  'glen-oaks': { lifestyle: 'dog-walk', layout: 'end', aspect: '3:2' },
  'jackson-heights': { lifestyle: 'chef-on-shift', layout: 'start', aspect: '4:5' },
  woodside: { lifestyle: 'winter-boots', layout: 'end', aspect: '4:5' },
  'valley-stream': { lifestyle: 'gardener', layout: 'start', aspect: '3:2' },
  bellerose: { lifestyle: 'promenade-dawn-wide', layout: 'band', aspect: '21:9' },
};

/** The top picture of /locations/. */
export const locationsTop = { lifestyle: 'subway-stairs', aspect: '3:2' } as const;

/** Directions: the visitor's own maps app, with the address filled in. Nothing loads on our pages. */
export const DIRECTIONS_NOTE = 'Directions open your own maps app with the address filled in. No map loads on this site.';
