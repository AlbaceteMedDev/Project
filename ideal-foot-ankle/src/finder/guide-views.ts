/**
 * Where each hotspot (src/data/hotspots.ts) lands on the finder bases.
 *
 * The bases are parallel projections, 2000 x 2000 px, 1400 px per foot length, with the model
 * point (x 0, y 0.33, z 0.5) at the centre (media/scan/shots.mjs FINDER, src/finder/views.ts).
 * The guide shows the central 1500 px square (CROP), so a point's place is a percentage of that.
 *
 * Model frame: a RIGHT foot, x medial positive, y up from the floor, z heel (0) to big-toe tip (1).
 * Screen directions per base, from the cameras in media/scan/shots.mjs:
 *   inner  (az 90)       screen right = -z (toes left),  screen up = +y
 *   outer  (az -90)      screen right = +z (toes right), screen up = +y
 *   back   (az 180)      screen right = -x (outer side right), screen up = +y
 *   top    (el 90)       screen right = -x, screen up = +z (toes up)
 *   sole   plan of the print seen through the plate, which shares the top camera
 *
 * Plain data and pure functions: pages and the browser both import this file.
 */
import type { HotspotView } from '../data/hotspots';
import { BASE_SIZE, CROP, PX_PER_UNIT } from './views';

export type GuideView = 'inner' | 'outer' | 'sole' | 'back' | 'top';

/** The view switch, in order. `shows` is the hotspot view each base can show. */
export const guideViews: readonly { id: GuideView; label: string; shows: HotspotView }[] = [
  { id: 'inner', label: 'Inner side', shows: 'medial' },
  { id: 'outer', label: 'Outer side', shows: 'lateral' },
  { id: 'sole', label: 'Sole', shows: 'plantar' },
  { id: 'top', label: 'Top', shows: 'dorsal' },
  { id: 'back', label: 'Back', shows: 'posterior' },
];

const PIVOT = [0, 0.33, 0.5] as const;

/** Base pixels (0..2000, origin top left) of a model point in one view. */
export function basePixel(view: GuideView, [x, y, z]: readonly [number, number, number]): [number, number] {
  const c = BASE_SIZE / 2;
  const s = PX_PER_UNIT;
  const dx = x - PIVOT[0];
  const dy = y - PIVOT[1];
  const dz = z - PIVOT[2];
  switch (view) {
    case 'inner':
      return [c - dz * s, c - dy * s];
    case 'outer':
      return [c + dz * s, c - dy * s];
    case 'back':
      return [c - dx * s, c - dy * s];
    case 'top':
    case 'sole':
      return [c - dx * s, c - dz * s];
  }
}

/** Percent position (0..100) of a model point within the cropped base the guide shows. */
export function guidePercent(view: GuideView, at: readonly [number, number, number]): [number, number] {
  const [px, py] = basePixel(view, at);
  const round = (v: number) => Math.round(v * 100) / 100;
  return [round(((px - CROP.x) / CROP.size) * 100), round(((py - CROP.y) / CROP.size) * 100)];
}
