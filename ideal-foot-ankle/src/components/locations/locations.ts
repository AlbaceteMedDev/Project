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
 * The picture at the top of each area page, and how it sits. Every one is a lifestyle picture of
 * everyday movement, never presented as the area, an office or a patient. No two of the practice's
 * location pages share a top picture or an arrangement (see the list below), and none repeats a service
 * page's top (those open with their explainer diagram).
 *
 *   stage   the picture fills a dark stage behind the head and the distance list (needs a `large` picture;
 *           on phones it stands above the words instead of behind them)
 *   start   a tall picture at the start of the row, the head beside it
 *   panel   the head alone; the picture is the end column of the dark distance panel
 *   split   the picture runs to the edge of the window at the start, the head beside it (needs `large`)
 *   band    a wide band under the head
 *
 * The other location pages, for the record: /locations/ has its picture at the end of the head row;
 * the three office pages put their abstract still at the end (Astoria), at the start (Floral Park) and
 * behind the words (Manhattan) of a dark head.
 */
export type AreaLayout = 'stage' | 'start' | 'panel' | 'split' | 'band';

export interface AreaTop {
  lifestyle: string;
  layout: AreaLayout;
  /** The crop where the picture has a box of its own (not used by 'stage'). */
  aspect: '3:2' | '4:5' | '21:9';
}

export const areaTops: Record<AreaId, AreaTop> = {
  'glen-oaks': { lifestyle: 'park-walk-couple', layout: 'stage', aspect: '3:2' },
  'jackson-heights': { lifestyle: 'chef-on-shift', layout: 'start', aspect: '4:5' },
  woodside: { lifestyle: 'winter-boots', layout: 'panel', aspect: '4:5' },
  'valley-stream': { lifestyle: 'road-race', layout: 'split', aspect: '4:5' },
  bellerose: { lifestyle: 'promenade-dawn-wide', layout: 'band', aspect: '21:9' },
};

/** The top picture of /locations/. */
export const locationsTop = { lifestyle: 'subway-stairs', aspect: '3:2' } as const;

/** Directions: the visitor's own maps app, with the address filled in. Nothing loads on our pages. */
export const DIRECTIONS_NOTE = 'Directions open your own maps app with the address filled in. No map loads on this site.';
