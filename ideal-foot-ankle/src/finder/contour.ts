/**
 * Contours from a sampled field, for the finder's zone outlines and the arch explorer's print.
 *
 * Shared by the build tool (src/finder/tools/build.mjs, run in Node) and by pages and the browser
 * (src/finder/arch.ts), so it holds plain functions with no DOM and no Node imports.
 *
 *   isolines(field, w, h, level)   closed rings where the field crosses `level` (marching squares with
 *                                  linear interpolation; the grid is treated as padded with -Infinity,
 *                                  so every ring closes)
 *   simplify(ring, tolerance)      Douglas-Peucker on a closed ring
 *   smooth(ring, passes)           Chaikin corner cutting on a closed ring
 *   ringsToPath(rings, digits)     SVG path data, one closed subpath per ring
 */

export type Point = [number, number];
export type Ring = Point[];

/**
 * Closed rings where `field` crosses `level`. `field` is row-major, `w` samples across and `h`
 * down; ring points are in sample units (x across, y down). Values above `level` are inside.
 */
export function isolines(field: ArrayLike<number>, w: number, h: number, level: number): Ring[] {
  // Pad by one sample on every side so contours that touch the edge still close.
  const W = w + 2;
  const H = h + 2;
  const v = (i: number, j: number): number => {
    const x = i - 1;
    const y = j - 1;
    if (x < 0 || y < 0 || x >= w || y >= h) return -Infinity;
    return field[y * w + x]! - level;
  };
  // Edge ids: horizontal edge from (i, j) to (i + 1, j) is 2 * (j * W + i); vertical edge from
  // (i, j) to (i, j + 1) is 2 * (j * W + i) + 1.
  const hEdge = (i: number, j: number) => 2 * (j * W + i);
  const vEdge = (i: number, j: number) => 2 * (j * W + i) + 1;
  const point = new Map<number, Point>();
  const cross = (a: number, b: number) => {
    if (a === -Infinity) return 0.999;
    if (b === -Infinity) return 0.001;
    return a / (a - b);
  };
  const edgePoint = (id: number): Point => {
    const cached = point.get(id);
    if (cached) return cached;
    const cell = id >> 1;
    const i = cell % W;
    const j = (cell - i) / W;
    let p: Point;
    if ((id & 1) === 0) p = [i - 1 + cross(v(i, j), v(i + 1, j)), j - 1];
    else p = [i - 1, j - 1 + cross(v(i, j), v(i, j + 1))];
    point.set(id, p);
    return p;
  };

  // Each segment runs from one edge to another, oriented so the inside is on the left.
  const next = new Map<number, number>();
  const add = (from: number, to: number) => next.set(from, to);
  for (let j = 0; j < H - 1; j++) {
    for (let i = 0; i < W - 1; i++) {
      const a = v(i, j) > 0 ? 1 : 0; // top left
      const b = v(i + 1, j) > 0 ? 1 : 0; // top right
      const c = v(i + 1, j + 1) > 0 ? 1 : 0; // bottom right
      const d = v(i, j + 1) > 0 ? 1 : 0; // bottom left
      const code = (a << 3) | (b << 2) | (c << 1) | d;
      if (code === 0 || code === 15) continue;
      const top = hEdge(i, j);
      const bottom = hEdge(i, j + 1);
      const left = vEdge(i, j);
      const right = vEdge(i + 1, j);
      const centre = (v(i, j) + v(i + 1, j) + v(i + 1, j + 1) + v(i, j + 1)) / 4 > 0;
      switch (code) {
        case 1: add(bottom, left); break;
        case 2: add(right, bottom); break;
        case 3: add(right, left); break;
        case 4: add(top, right); break;
        case 5: if (centre) { add(top, left); add(bottom, right); } else { add(top, right); add(bottom, left); } break;
        case 6: add(top, bottom); break;
        case 7: add(top, left); break;
        case 8: add(left, top); break;
        case 9: add(bottom, top); break;
        case 10: if (centre) { add(left, bottom); add(right, top); } else { add(left, top); add(right, bottom); } break;
        case 11: add(right, top); break;
        case 12: add(left, right); break;
        case 13: add(bottom, right); break;
        case 14: add(left, bottom); break;
      }
    }
  }

  const rings: Ring[] = [];
  const seen = new Set<number>();
  for (const start of next.keys()) {
    if (seen.has(start)) continue;
    const ring: Ring = [];
    let id: number | undefined = start;
    while (id !== undefined && !seen.has(id)) {
      seen.add(id);
      ring.push(edgePoint(id));
      id = next.get(id);
    }
    if (ring.length >= 3) rings.push(ring);
  }
  return rings;
}

/** Twice the signed area of a ring (positive: clockwise in a y-down frame). */
export function ringArea(ring: Ring): number {
  let a = 0;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i]!;
    const q = ring[(i + 1) % ring.length]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

function perpendicular(p: Point, a: Point, b: Point): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  return Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
}

function dp(points: Point[], tolerance: number): Point[] {
  if (points.length < 3) return points;
  let index = 0;
  let max = 0;
  const first = points[0]!;
  const last = points[points.length - 1]!;
  for (let i = 1; i < points.length - 1; i++) {
    const d = perpendicular(points[i]!, first, last);
    if (d > max) {
      max = d;
      index = i;
    }
  }
  if (max <= tolerance) return [first, last];
  const left = dp(points.slice(0, index + 1), tolerance);
  const right = dp(points.slice(index), tolerance);
  return [...left.slice(0, -1), ...right];
}

/** Douglas-Peucker on a closed ring: split at the point farthest from the first, simplify both halves. */
export function simplify(ring: Ring, tolerance: number): Ring {
  if (ring.length < 8) return ring;
  const first = ring[0]!;
  let far = 0;
  let farD = -1;
  for (let i = 1; i < ring.length; i++) {
    const d = Math.hypot(ring[i]![0] - first[0], ring[i]![1] - first[1]);
    if (d > farD) {
      farD = d;
      far = i;
    }
  }
  const a = dp(ring.slice(0, far + 1), tolerance);
  const b = dp([...ring.slice(far), first], tolerance);
  return [...a.slice(0, -1), ...b.slice(0, -1)];
}

/** Chaikin corner cutting on a closed ring. */
export function smooth(ring: Ring, passes = 2): Ring {
  let out = ring;
  for (let k = 0; k < passes; k++) {
    const next: Ring = [];
    for (let i = 0; i < out.length; i++) {
      const p = out[i]!;
      const q = out[(i + 1) % out.length]!;
      next.push([0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]]);
      next.push([0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]]);
    }
    out = next;
  }
  return out;
}

/** SVG path data for closed rings. */
export function ringsToPath(rings: Ring[], digits = 0): string {
  const f = (n: number) => {
    const s = n.toFixed(digits);
    return s === '-0' ? '0' : s;
  };
  return rings
    .filter((r) => r.length >= 3)
    .map((r) => `M${r.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`)
    .join('');
}
