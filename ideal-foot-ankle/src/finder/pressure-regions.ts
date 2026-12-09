/**
 * Where each pressure region (src/data/pressure-patterns.ts) sits under the sole, in the model frame
 * of src/finder/guide-views.ts: centre x and z, half-widths rx (across) and rz (along), in foot
 * lengths. Placed on the finder-sole print and checked by eye against its pads.
 */
import type { PressureRegion } from '../data/pressure-patterns';
import { basePixel } from './guide-views';
import { BASE_SIZE } from './views';
import { PX_PER_UNIT } from './views';

export const regionShape: Record<PressureRegion, { x: number; z: number; rx: number; rz: number; name: string }> = {
  heel: { x: 0, z: 0.1, rx: 0.07, rz: 0.08, name: 'the heel' },
  'midfoot-lateral': { x: -0.085, z: 0.37, rx: 0.04, rz: 0.12, name: 'the outer midfoot' },
  'midfoot-medial': { x: 0.05, z: 0.42, rx: 0.035, rz: 0.08, name: 'the inner arch' },
  met1: { x: 0.13, z: 0.72, rx: 0.045, rz: 0.045, name: 'the ball under the big toe' },
  'met2-3': { x: 0.035, z: 0.74, rx: 0.055, rz: 0.045, name: 'the middle of the ball of the foot' },
  'met4-5': { x: -0.085, z: 0.69, rx: 0.05, rz: 0.045, name: 'the outer ball of the foot' },
  hallux: { x: 0.125, z: 0.92, rx: 0.04, rz: 0.04, name: 'the big toe' },
  'lesser-toes': { x: -0.045, z: 0.865, rx: 0.095, rz: 0.035, name: 'the smaller toes' },
};

/** The 3:4 window of the finder-sole base the pressure guide shows, in base pixels. */
export const PRESS_CROP = { x: 437.5, y: 225, w: 1125, h: 1500 } as const;

/** Where the whole base sits in the window, as CSS percentages of the window. */
export function pressFrame(): { left: number; top: number; width: number; height: number } {
  const c = PRESS_CROP;
  const round = (v: number) => Math.round(v * 1000) / 1000;
  return { left: round((-c.x / c.w) * 100), top: round((-c.y / c.h) * 100), width: round((BASE_SIZE / c.w) * 100), height: round((BASE_SIZE / c.h) * 100) };
}

/** A region's glow on the window: centre and size as percentages of the window. */
export function regionBox(region: PressureRegion): { x: number; y: number; w: number; h: number } {
  const r = regionShape[region];
  const c = PRESS_CROP;
  const [px, py] = basePixel('sole', [r.x, 0, r.z]);
  const round = (v: number) => Math.round(v * 100) / 100;
  return {
    x: round(((px - c.x) / c.w) * 100),
    y: round(((py - c.y) / c.h) * 100),
    w: round(((2 * r.rx * PX_PER_UNIT) / c.w) * 100),
    h: round(((2 * r.rz * PX_PER_UNIT) / c.h) * 100),
  };
}

/** Heat colour for a drawing level, 0 to 1: azure, cyan, yellow, orange, red. */
const RAMP: [number, [number, number, number]][] = [
  [0, [40, 90, 255]],
  [0.35, [47, 211, 255]],
  [0.6, [255, 225, 77]],
  [0.8, [255, 138, 61]],
  [1, [255, 59, 59]],
];
export function heat(level: number): string {
  const l = Math.min(1, Math.max(0, level));
  for (let i = 1; i < RAMP.length; i++) {
    const [b, cb] = RAMP[i];
    const [a, ca] = RAMP[i - 1];
    if (l <= b) {
      const t = (l - a) / (b - a);
      const c = ca.map((v, k) => Math.round(v + (cb[k] - v) * t));
      return `rgb(${c[0]} ${c[1]} ${c[2]})`;
    }
  }
  return 'rgb(255 59 59)';
}
