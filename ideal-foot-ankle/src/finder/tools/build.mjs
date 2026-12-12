#!/usr/bin/env node
/*
 * Builds the finder's geometry from the same two models that drew its pictures.
 *
 *   node src/finder/tools/build.mjs
 *
 * Writes:
 *   src/finder/geometry.generated.ts   zone outlines for each view, in the 2000 x 2000 pixel space of
 *                                      the finder bases (src/data/media.ts), and the sole's outline
 *   src/finder/foot-points.bin         the point cloud the live foot draws (10 bytes a point)
 *   src/finder/pressure.generated.ts   the pressure field as GLSL, and the sole zones, for the live print
 *
 * Sole view: the pressure model (media/relief/foot.js). Every pixel inside the sole outline takes the
 * zone of the nearest zone ellipse; toenails count as toes, because nails do not show from below.
 * Inner, back and top views: the scan model (media/scan/foot-sdf.mjs), ray-marched with parallel rays
 * through each pixel, exactly as the stills were drawn; each hit takes zoneOf() at that point.
 *
 * The zones drawn on each view are the ones its picture lists in src/data/media.ts.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { footSDF, footNormal, zoneOf, ZONE_IDS } from '../../../media/scan/foot-sdf.mjs';
import { soleSdf, glslField, ZONES as SOLE_ZONES, BODY, TOES, PEAKS, BASE, EDGE, SOLE, RELIEF_K } from '../../../media/relief/foot.js';
import { isolines, simplify, smooth, ringArea } from '../contour.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..');

const SIZE = 2000;
const PX = 1400;

/* The framing of each base, as in src/data/media.ts. */
const VIEWS = {
  sole: { step: 4, zones: ['toes', 'big-toe-joint', 'ball', 'arch', 'heel'] },
  inner: { step: 5, zones: ['toes', 'big-toe-joint', 'arch', 'heel', 'ankle', 'top'] },
  back: { step: 5, zones: ['heel', 'ankle', 'achilles'] },
  top: { step: 5, zones: ['toes', 'toenails', 'big-toe-joint', 'top', 'ankle'] },
};

/* model point for the centre of pixel (px, py) */
const toModel = {
  sole: (px, py) => ({ x: (px - SIZE / 2) / PX, y: 0.5 - (py - SIZE / 2) / PX }),
  inner: (px, py) => ({ z: 0.5 - (px - SIZE / 2) / PX, y: 0.33 - (py - SIZE / 2) / PX }),
  back: (px, py) => ({ x: -(px - SIZE / 2) / PX, y: 0.33 - (py - SIZE / 2) / PX }),
  top: (px, py) => ({ x: -(px - SIZE / 2) / PX, z: 0.5 - (py - SIZE / 2) / PX }),
};

/* ---------- sampling ---------- */

function soleZoneAt(x, y) {
  if (soleSdf(x, y) > 0) return null;
  let best = null;
  let bestScore = Infinity;
  for (const id of Object.keys(SOLE_ZONES)) {
    const e = SOLE_ZONES[id].e;
    const c = Math.cos(e[4]);
    const s = Math.sin(e[4]);
    const dx = x - e[0];
    const dy = y - e[1];
    const qx = c * dx + s * dy;
    const qy = -s * dx + c * dy;
    const score = Math.hypot(qx / e[2], qy / e[3]);
    if (score < bestScore) {
      best = id;
      bestScore = score;
    }
  }
  if (best === 'toenails') best = 'toes';
  return best;
}

/* march one parallel ray; returns the zone id and whether it hit */
const LEG_TOP = 0.8; // the stills fade the leg out above this
const ZONE_TOP = 0.62; // no zone reaches higher up the leg than this (the Achilles tendon stops here)
const zoneAtPoint = (x, y, z, n) => (y > ZONE_TOP ? 0 : zoneOf(x, y, z, n));
function march(view, m) {
  let p;
  let dir;
  let far;
  if (view === 'inner') {
    p = [0.4, m.y, m.z];
    dir = [-1, 0, 0];
    far = 0.8;
  } else if (view === 'back') {
    p = [m.x, m.y, -0.2];
    dir = [0, 0, 1];
    far = 1.4;
  } else {
    // top: the leg is cut at y = 0.42; a ray that starts inside the leg has hit the cut face
    p = [m.x, 0.42, m.z];
    dir = [0, -1, 0];
    far = 0.5;
    if (footSDF(p[0], p[1], p[2]) < 0) return { zone: ZONE_IDS[zoneAtPoint(p[0], p[1], p[2], [0, 1, 0])] };
  }
  if (view !== 'top' && (m.y > LEG_TOP || m.y < -0.01)) return null;
  let t = 0;
  for (let i = 0; i < 400 && t < far; i++) {
    const x = p[0] + dir[0] * t;
    const y = p[1] + dir[1] * t;
    const z = p[2] + dir[2] * t;
    const d = footSDF(x, y, z);
    if (d < 0.0004) {
      if (y < -0.005) return null;
      const n = footNormal(x, y, z);
      return { zone: ZONE_IDS[zoneAtPoint(x, y, z, n)] };
    }
    t += Math.max(d * 0.85, 0.0004);
  }
  return null;
}

function sample(view) {
  const { step } = VIEWS[view];
  const w = Math.round(SIZE / step);
  const h = w;
  const zoneGrid = new Array(w * h).fill(null);
  const inside = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const m = toModel[view]((i + 0.5) * step, (j + 0.5) * step);
      if (view === 'sole') {
        const z = soleZoneAt(m.x, m.y);
        if (z) {
          zoneGrid[j * w + i] = z;
          inside[j * w + i] = 1;
        }
      } else {
        const hit = march(view, m);
        if (hit) {
          zoneGrid[j * w + i] = hit.zone;
          inside[j * w + i] = 1;
        }
      }
    }
  }
  return { w, h, step, zoneGrid, inside };
}

/* ---------- outlines ---------- */

function blur(mask, w, h, r) {
  const tmp = new Float32Array(w * h);
  const outF = new Float32Array(w * h);
  const n = 2 * r + 1;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let s = 0;
      for (let k = -r; k <= r; k++) {
        const ii = Math.min(w - 1, Math.max(0, i + k));
        s += mask[j * w + ii];
      }
      tmp[j * w + i] = s / n;
    }
  }
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let s = 0;
      for (let k = -r; k <= r; k++) {
        const jj = Math.min(h - 1, Math.max(0, j + k));
        s += tmp[jj * w + i];
      }
      outF[j * w + i] = s / n;
    }
  }
  return outF;
}

function outline(mask, w, h, step, { minArea, blurR = 1, tol = 0.45, passes = 2 }) {
  const field = blur(mask, w, h, blurR);
  const all = isolines(field, w, h, 0.5);
  // drop specks and slivers: anything under minArea, or under an eighth of the largest piece
  const largest = Math.max(0, ...all.map((r) => Math.abs(ringArea(r))));
  const rings = all
    .filter((r) => Math.abs(ringArea(r)) * step * step >= minArea && Math.abs(ringArea(r)) >= largest / 8)
    .map((r) => smooth(simplify(r, tol), passes))
    .map((r) => r.map(([x, y]) => [(x + 0.5) * step, (y + 0.5) * step]));
  return rings;
}

const fmt = (n) => String(Math.round(n));
const pathOf = (rings) =>
  rings.map((r) => `M${r.map((p) => `${fmt(p[0])} ${fmt(p[1])}`).join('L')}Z`).join('');

/* A point well inside a mask: the sample farthest from its edge (chessboard distance transform). */
function innerPoint(mask, w, h, step) {
  const d = new Float32Array(w * h);
  const INF = 1e9;
  for (let k = 0; k < w * h; k++) d[k] = mask[k] ? INF : 0;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (!d[k]) continue;
      const up = j > 0 ? d[k - w] : 0;
      const left = i > 0 ? d[k - 1] : 0;
      d[k] = Math.min(d[k], up + 1, left + 1);
    }
  let best = -1;
  let bi = 0;
  for (let j = h - 1; j >= 0; j--)
    for (let i = w - 1; i >= 0; i--) {
      const k = j * w + i;
      if (!d[k]) continue;
      const down = j < h - 1 ? d[k + w] : 0;
      const right = i < w - 1 ? d[k + 1] : 0;
      d[k] = Math.min(d[k], down + 1, right + 1);
      if (d[k] > best) {
        best = d[k];
        bi = k;
      }
    }
  return [Math.round(((bi % w) + 0.5) * step), Math.round((Math.floor(bi / w) + 0.5) * step)];
}

const geometry = {};
const report = [];
for (const view of Object.keys(VIEWS)) {
  const t0 = performance.now();
  const s = sample(view);
  const zones = {};
  const anchors = {};
  for (const id of VIEWS[view].zones) {
    const mask = new Uint8Array(s.w * s.h);
    let count = 0;
    for (let k = 0; k < mask.length; k++) {
      if (s.zoneGrid[k] === id) {
        mask[k] = 1;
        count++;
      }
    }
    const rings = outline(mask, s.w, s.h, s.step, { minArea: 2400 });
    if (!rings.length) {
      report.push(`${view}/${id}: nothing to draw`);
      continue;
    }
    zones[id] = pathOf(rings);
    anchors[id] = innerPoint(mask, s.w, s.h, s.step);
    report.push(`${view}/${id}: ${Math.round(count * s.step * s.step)} px2, ${rings.length} ring(s)`);
  }
  const silhouette = pathOf(outline(s.inside, s.w, s.h, s.step, { minArea: 20000, blurR: 1, tol: 0.4 }));
  geometry[view] = { zones, anchors, silhouette };
  report.push(`${view}: ${Math.round(performance.now() - t0)} ms`);
}

const header = `/* Generated by src/finder/tools/build.mjs from media/relief/foot.js and media/scan/foot-sdf.mjs.
 * Do not edit by hand: run the tool again. */
`;
const ts = `${header}
import type { ZoneId } from '../data/zones';

export type FinderView = 'sole' | 'inner' | 'back' | 'top';

export interface ViewGeometry {
  /** SVG path data of each zone that shows in this view. */
  zones: Partial<Record<ZoneId, string>>;
  /** A point well inside each zone, in base pixels. */
  anchors: Partial<Record<ZoneId, [number, number]>>;
  /** The outline of everything the view shows of the foot. */
  silhouette: string;
}

/** Zone outlines, in the 2000 x 2000 pixel space of the finder bases (src/data/media.ts). */
export const geometry: Record<FinderView, ViewGeometry> = ${JSON.stringify(geometry, null, 2)};
`;
writeFileSync(join(out, 'geometry.generated.ts'), ts);
console.log(report.join('\n'));

/* ---------- the pressure field for the live print ---------- */
{
  const order = ['toes', 'big-toe-joint', 'ball', 'arch', 'heel'];
  const ellipses = order.map((id) => SOLE_ZONES[id].e);
  // toenails sit at the tips of the toes; on the sole they count as toes
  ellipses.push(SOLE_ZONES.toenails.e);
  const pressureTs = `${header}
/** The sole zones the live print can light, in the order of SOLE_ELLIPSES (the last is the toenails, counted as toes). */
export const SOLE_ZONES = ${JSON.stringify(order)} as const;
/** [cx, cy, rx, ry, rotation] in relief units (media/relief/foot.js). */
export const SOLE_ELLIPSES: readonly (readonly [number, number, number, number, number])[] = ${JSON.stringify(ellipses)};
/** footSdf, soleSdf, footPressure(p, weights) and relief(p), as GLSL (glslField in media/relief/foot.js). */
export const PRESSURE_GLSL = ${JSON.stringify(glslField())};

/** The pressure model's constants (media/relief/foot.js), for the arch explorer (src/finder/arch.ts). */
export const RELIEF = ${JSON.stringify({ BODY, TOES, PEAKS, BASE, EDGE, SOLE, RELIEF_K })} as const;
`;
  writeFileSync(join(out, 'pressure.generated.ts'), pressureTs);
}

/* ---------- point cloud for the live foot ---------- */
if (!process.argv.includes('--no-points')) {
  const t0 = performance.now();
  const BOX = { min: [-0.27, -0.01, -0.06], max: [0.25, 0.82, 1.06] };
  const SPACING = 0.022;
  const CELL = 0.0052;
  const TOP = 0.8;
  const pts = [];
  const push = (x, y, z, kind) => {
    if (y > TOP || y < -0.001) return;
    const n = footNormal(x, y, z);
    pts.push([x, y, z, n[0], n[1], n[2], zoneAtPoint(x, y, z, n), kind]);
  };
  const nx = Math.ceil((BOX.max[0] - BOX.min[0]) / CELL);
  const ny = Math.ceil(BOX.max[1] / CELL);
  for (let k = Math.ceil(-0.04 / SPACING); k * SPACING < 1.04; k++) {
    const z = k * SPACING;
    const row = new Float32Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) row[j * (nx + 1) + i] = footSDF(BOX.min[0] + i * CELL, j * CELL, z);
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const a = row[j * (nx + 1) + i];
        const b = row[j * (nx + 1) + i + 1];
        const c = row[(j + 1) * (nx + 1) + i + 1];
        const d = row[(j + 1) * (nx + 1) + i];
        const cross = [];
        const x0 = BOX.min[0] + i * CELL;
        const y0 = j * CELL;
        if (a < 0 !== b < 0) cross.push([x0 + (a / (a - b)) * CELL, y0]);
        if (b < 0 !== c < 0) cross.push([x0 + CELL, y0 + (b / (b - c)) * CELL]);
        if (d < 0 !== c < 0) cross.push([x0 + (d / (d - c)) * CELL, y0 + CELL]);
        if (a < 0 !== d < 0) cross.push([x0, y0 + (a / (a - d)) * CELL]);
        if (cross.length >= 2) {
          let sx = 0;
          let sy = 0;
          for (const p of cross) {
            sx += p[0];
            sy += p[1];
          }
          push(sx / cross.length, sy / cross.length, z, 0);
        }
      }
    }
  }
  const lines = pts.length;
  let seed = 20240607;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const MIN_D = 0.0125;
  const grid = new Map();
  const farEnough = (x, y, z) => {
    const gx = Math.floor(x / MIN_D);
    const gy = Math.floor(y / MIN_D);
    const gz = Math.floor(z / MIN_D);
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++)
        for (let c = -1; c <= 1; c++) {
          const cell = grid.get(`${gx + a},${gy + b},${gz + c}`);
          if (!cell) continue;
          for (const p of cell) if ((p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2 < MIN_D * MIN_D) return false;
        }
    return true;
  };
  for (let t = 0; t < 2600000; t++) {
    let x = BOX.min[0] + rnd() * (BOX.max[0] - BOX.min[0]);
    let y = rnd() * TOP;
    let z = BOX.min[2] + rnd() * (BOX.max[2] - BOX.min[2]);
    let d = footSDF(x, y, z);
    if (Math.abs(d) > 0.008) continue;
    for (let it = 0; it < 3; it++) {
      const n = footNormal(x, y, z);
      x -= n[0] * d;
      y -= n[1] * d;
      z -= n[2] * d;
      d = footSDF(x, y, z);
    }
    if (Math.abs(d) > 0.0006 || y < 0) continue;
    if (!farEnough(x, y, z)) continue;
    const key = `${Math.floor(x / MIN_D)},${Math.floor(y / MIN_D)},${Math.floor(z / MIN_D)}`;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push([x, y, z]);
    push(x, y, z, 1);
  }
  const buf = Buffer.alloc(pts.length * 10);
  const q = (v, a) => Math.max(0, Math.min(65535, Math.round(((v - BOX.min[a]) / (BOX.max[a] - BOX.min[a])) * 65535)));
  pts.forEach((p, i) => {
    const o = i * 10;
    buf.writeUInt16LE(q(p[0], 0), o);
    buf.writeUInt16LE(q(p[1], 1), o + 2);
    buf.writeUInt16LE(q(p[2], 2), o + 4);
    buf.writeInt8(Math.round(p[3] * 127), o + 6);
    buf.writeInt8(Math.round(p[4] * 127), o + 7);
    buf.writeInt8(Math.round(p[5] * 127), o + 8);
    buf.writeUInt8(p[6] | (p[7] << 4), o + 9);
  });
  writeFileSync(join(out, 'foot-points.bin'), buf);
  console.log(`points ${pts.length} (slices ${lines}, fill ${pts.length - lines}), ${buf.length} bytes, ${Math.round(performance.now() - t0)} ms`);
}
