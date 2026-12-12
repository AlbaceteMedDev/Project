/**
 * The finder's four views of the foot, and how each zone maps onto them.
 *
 * Pages and the browser both import this file, so it holds plain data only.
 */
import type { ZoneId } from '../data/zones';
import type { FinderView } from './geometry.generated';

export type { FinderView };

/** The view switch, in the order the buttons appear. */
export const finderViews: readonly { id: FinderView; label: string }[] = [
  { id: 'sole', label: 'Sole' },
  { id: 'inner', label: 'Inner side' },
  { id: 'back', label: 'Back' },
  { id: 'top', label: 'Top' },
];

export const finderViewIds = finderViews.map((v) => v.id);

/**
 * The view each zone opens on when it is chosen from the list. Skin has no shape of its own: it lights
 * the outline of whatever the view shows.
 */
export const zoneHome: Record<ZoneId, FinderView> = {
  toes: 'top',
  toenails: 'top',
  'big-toe-joint': 'inner',
  ball: 'sole',
  arch: 'inner',
  heel: 'sole',
  ankle: 'inner',
  achilles: 'back',
  top: 'top',
  skin: 'sole',
};

/**
 * The part of each 2000 x 2000 base the finder shows: the central 1500 px square. Every view uses the
 * same crop, so the foot keeps one scale as the views change.
 */
export const CROP = { x: 250, y: 250, size: 1500 } as const;
export const BASE_SIZE = 2000;

/**
 * The live foot's camera for each view: [azimuth, elevation] in degrees around the point at the
 * centre of every base, (x 0, y 0.33, z 0.5) in scan units. Azimuth 90 looks from the inner side,
 * 180 from behind; elevation 90 looks straight down. The sole picture is a plan of the print seen
 * through the plate, so it shares the top camera.
 */
export const viewCamera: Record<FinderView, readonly [number, number]> = {
  sole: [180, 90],
  inner: [90, 0],
  back: [180, 0],
  top: [180, 90],
};

export const CAMERA_PIVOT = [0, 0.33, 0.5] as const;
/** Base pixels per model unit (src/data/media.ts). */
export const PX_PER_UNIT = 1400;
