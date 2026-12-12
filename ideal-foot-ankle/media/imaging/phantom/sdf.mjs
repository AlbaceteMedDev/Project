/* Signed-distance primitives, small vector and rigid-transform helpers, and deterministic noise
 * for the imaging phantom. No dependencies; runs in Node and in the browser.
 *
 * Units: foot length L = 1 (260 mm). Axes as media/scan/foot-sdf.mjs: x medial (+) / lateral (-),
 * y up from the floor, z from the back of the heel (0) to the tip of the big toe (1).
 *
 * Every primitive is a small class with d(x, y, z) -> signed distance (negative inside) and
 * box = [minX, minY, minZ, maxX, maxY, maxZ], a conservative bounding box. Distances are exact
 * for spheres, planes and boxes, and first-order approximations elsewhere, which is what the
 * phantom needs: correct sign everywhere, near-correct distance within a few millimetres.
 */

export const L_MM = 260;
export const MM = 1 / L_MM;

/* ---------- smooth booleans (same polynomial blend as the skin model) ---------- */

export const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const smax = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
};
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/* ---------- vectors (allocation is fine: used at build time) ---------- */

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** Point at distance s from p along unit direction u. */
export const along = (p, u, s) => [p[0] + u[0] * s, p[1] + u[1] * s, p[2] + u[2] * s];

/** Orthonormal frame with u along `dir` and v as close as possible to `upHint`; w = u x v. */
export function frame(dir, upHint = [0, 1, 0]) {
  const u = norm(dir);
  let v = sub(upHint, scale(u, dot(upHint, u)));
  if (len(v) < 1e-6) v = sub([1, 0, 0], scale(u, u[0]));
  v = norm(v);
  const w = cross(u, v);
  return { u, v, w };
}

/* ---------- rotations and rigid transforms ---------- */
// A rigid transform is { R: [9] row-major, t: [3] }, mapping p -> R p + t.

export const IDENTITY = Object.freeze({ R: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] });

/** Rotation matrix about unit-normalised `axis` by `deg` degrees (right-hand rule). */
export function axisAngle(axis, deg) {
  const [x, y, z] = norm(axis);
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const C = 1 - c;
  return [
    c + x * x * C, x * y * C - z * s, x * z * C + y * s,
    y * x * C + z * s, c + y * y * C, y * z * C - x * s,
    z * x * C - y * s, z * y * C + x * s, c + z * z * C,
  ];
}
export const matVec = (R, p) => [
  R[0] * p[0] + R[1] * p[1] + R[2] * p[2],
  R[3] * p[0] + R[4] * p[1] + R[5] * p[2],
  R[6] * p[0] + R[7] * p[1] + R[8] * p[2],
];
export function matMul(A, B) {
  const o = new Array(9);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  return o;
}
export const transpose = (R) => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
export const xform = (T, p) => add(matVec(T.R, p), T.t);
/** a then b: p -> b(a(p)). */
export const compose = (b, a) => ({ R: matMul(b.R, a.R), t: add(matVec(b.R, a.t), b.t) });
export function invert(T) {
  const Rt = transpose(T.R);
  return { R: Rt, t: scale(matVec(Rt, T.t), -1) };
}
/** Rotation by R about pivot c, then translation d. */
export function rotateAbout(R, c, d = [0, 0, 0]) {
  return { R, t: add(sub(c, matVec(R, c)), d) };
}
export const isIdentity = (T) =>
  T.t[0] === 0 && T.t[1] === 0 && T.t[2] === 0 && T.R[0] === 1 && T.R[4] === 1 && T.R[8] === 1 && T.R[1] === 0 && T.R[2] === 0 && T.R[3] === 0 && T.R[5] === 0 && T.R[6] === 0 && T.R[7] === 0;

/* ---------- primitives ---------- */

function boxAround(c, r) {
  return [c[0] - r, c[1] - r, c[2] - r, c[0] + r, c[1] + r, c[2] + r];
}
function boxUnion(a, b) {
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])];
}
export { boxUnion };

export class Sphere {
  constructor(c, r) {
    this.cx = c[0]; this.cy = c[1]; this.cz = c[2]; this.r = r;
    this.box = boxAround(c, r);
  }
  d(x, y, z) {
    const dx = x - this.cx, dy = y - this.cy, dz = z - this.cz;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - this.r;
  }
}

/** Ellipsoid with radii r = [ru, rv, rw] along frame axes F = {u, v, w} (default world x, y, z). */
export class Ellipsoid {
  constructor(c, r, F = null) {
    this.cx = c[0]; this.cy = c[1]; this.cz = c[2];
    this.a = r[0]; this.b = r[1]; this.c = r[2];
    const f = F || { u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] };
    this.ux = f.u[0]; this.uy = f.u[1]; this.uz = f.u[2];
    this.vx = f.v[0]; this.vy = f.v[1]; this.vz = f.v[2];
    this.wx = f.w[0]; this.wy = f.w[1]; this.wz = f.w[2];
    this.box = boxAround(c, Math.max(r[0], r[1], r[2]));
    this.rmin = Math.min(r[0], r[1], r[2]);
  }
  d(x, y, z) {
    const px = x - this.cx, py = y - this.cy, pz = z - this.cz;
    const lx = (px * this.ux + py * this.uy + pz * this.uz) / this.a;
    const ly = (px * this.vx + py * this.vy + pz * this.vz) / this.b;
    const lz = (px * this.wx + py * this.wy + pz * this.wz) / this.c;
    const k0 = Math.sqrt(lx * lx + ly * ly + lz * lz);
    const x2 = lx / this.a, y2 = ly / this.b, z2 = lz / this.c;
    const k1 = Math.sqrt(x2 * x2 + y2 * y2 + z2 * z2);
    return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -this.rmin;
  }
}

/** Round cone (tapered capsule) from a (radius ra) to b (radius rb). Exact. */
export class RoundCone {
  constructor(a, b, ra, rb) {
    this.ax = a[0]; this.ay = a[1]; this.az = a[2];
    const ba = sub(b, a);
    this.bx = ba[0]; this.by = ba[1]; this.bz = ba[2];
    this.l2 = dot(ba, ba);
    this.rr = ra - rb;
    this.a2 = this.l2 - this.rr * this.rr;
    this.il2 = 1 / this.l2;
    this.ra = ra; this.rb = rb;
    this.box = boxUnion(boxAround(a, ra), boxAround(b, rb));
  }
  d(x, y, z) {
    const px = x - this.ax, py = y - this.ay, pz = z - this.az;
    const pdb = px * this.bx + py * this.by + pz * this.bz;
    const y0 = pdb;
    const z0 = y0 - this.l2;
    const qx = px * this.l2 - this.bx * y0, qy = py * this.l2 - this.by * y0, qz = pz * this.l2 - this.bz * y0;
    const x2 = qx * qx + qy * qy + qz * qz;
    const y2 = y0 * y0 * this.l2;
    const z2 = z0 * z0 * this.l2;
    const k = Math.sign(this.rr) * this.rr * this.rr * x2;
    if (Math.sign(z0) * this.a2 * z2 > k) return Math.sqrt(x2 + z2) * this.il2 - this.rb;
    if (Math.sign(y0) * this.a2 * y2 < k) return Math.sqrt(x2 + y2) * this.il2 - this.ra;
    return (Math.sqrt(x2 * this.a2 * this.il2) + y0 * this.rr) * this.il2 - this.ra;
  }
}

/** Elliptic tapered capsule along a->b. Cross-section radii (rv, rw) on axes v (closest to `up`) and
 * w = u x v, varying linearly from (rv0, rw0) at a to (rv1, rw1) at b; the ends are rounded. */
export class ECapsule {
  constructor(a, b, up, rv0, rw0, rv1, rw1) {
    const F = frame(sub(b, a), up);
    this.ax = a[0]; this.ay = a[1]; this.az = a[2];
    this.ux = F.u[0]; this.uy = F.u[1]; this.uz = F.u[2];
    this.vx = F.v[0]; this.vy = F.v[1]; this.vz = F.v[2];
    this.wx = F.w[0]; this.wy = F.w[1]; this.wz = F.w[2];
    this.len = len(sub(b, a));
    this.rv0 = rv0; this.rw0 = rw0; this.rv1 = rv1; this.rw1 = rw1;
    const m = Math.max(rv0, rw0, rv1, rw1);
    this.box = boxUnion(boxAround(a, m), boxAround(b, m));
  }
  d(x, y, z) {
    const px = x - this.ax, py = y - this.ay, pz = z - this.az;
    const s = px * this.ux + py * this.uy + pz * this.uz;
    const pv = px * this.vx + py * this.vy + pz * this.vz;
    const pw = px * this.wx + py * this.wy + pz * this.wz;
    let t = s / this.len;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const rv = this.rv0 + (this.rv1 - this.rv0) * t;
    const rw = this.rw0 + (this.rw1 - this.rw0) * t;
    const ds = s - t * this.len;
    const rm = rv < rw ? rv : rw;
    // the ellipsoid estimate k0 (k0 - 1) / k1: the same surface as the scaled radius (k0 = 1), but
    // a true distance along every axis (the scaled radius (k0 - 1) rm read a point 15 mm beside a
    // flat 12 mm band as 2.5 mm away, which made the skin drape far out round the heel cord)
    const qv = pv / rv, qw = pw / rw, qs = ds / rm;
    const k0 = Math.sqrt(qv * qv + qw * qw + qs * qs);
    const k1 = Math.sqrt((qv / rv) * (qv / rv) + (qw / rw) * (qw / rw) + (qs / rm) * (qs / rm));
    if (k1 < 1e-12) return -rm;
    return k0 < 1 ? (k0 - 1) * rm : (k0 * (k0 - 1)) / k1;
  }
  /** As d, with a true distance well outside (for fields offset from the structure: the skin's
   * drapes and holds). The ellipsoid estimate still reads a point beside and a little in front of a
   * flat band as several times nearer than it is; from twice the radius out it eases into the
   * distance to the cross-section's ellipse (a few Newton steps) and past the end to the cap. */
  dist(x, y, z) {
    const px = x - this.ax, py = y - this.ay, pz = z - this.az;
    const s = px * this.ux + py * this.uy + pz * this.uz;
    const pv = px * this.vx + py * this.vy + pz * this.vz;
    const pw = px * this.wx + py * this.wy + pz * this.wz;
    let t = s / this.len;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const rv = this.rv0 + (this.rv1 - this.rv0) * t;
    const rw = this.rw0 + (this.rw1 - this.rw0) * t;
    const ds = s - t * this.len;
    const rm = rv < rw ? rv : rw;
    const qv = pv / rv, qw = pw / rw, qs = ds / rm;
    const k0 = Math.sqrt(qv * qv + qw * qw + qs * qs);
    // (a section rounder than 2:1 reads true enough already)
    if (k0 < 1.3 || (rv < rw ? rw < 2 * rv : rv < 2 * rw)) {
      const k1 = Math.sqrt((qv / rv) * (qv / rv) + (qw / rw) * (qw / rw) + (qs / rm) * (qs / rm));
      if (k1 < 1e-12) return -rm;
      return k0 < 1 ? (k0 - 1) * rm : (k0 * (k0 - 1)) / k1;
    }
    const near = (k0 * (k0 - 1)) / Math.sqrt((qv / rv) * (qv / rv) + (qw / rw) * (qw / rw) + (qs / rm) * (qs / rm));
    // distance to the ellipse (rv, rw) in the cross-section, first quadrant by symmetry
    const a = rv, b = rw, X = Math.abs(pv), Y = Math.abs(pw);
    let tx = X / a, ty = Y / b;
    const t0 = Math.sqrt(tx * tx + ty * ty) || 1;
    tx /= t0; ty /= t0;
    for (let i = 0; i < 3; i++) {
      const ex = ((a * a - b * b) * tx * tx * tx) / a, ey = ((b * b - a * a) * ty * ty * ty) / b;
      const rx = a * tx - ex, ry = b * ty - ey, qx = X - ex, qy = Y - ey;
      const r = Math.sqrt(rx * rx + ry * ry), q = Math.sqrt(qx * qx + qy * qy) || 1e-12;
      tx = Math.min(1, Math.max(0, ((qx * r) / q + ex) / a));
      ty = Math.min(1, Math.max(0, ((qy * r) / q + ey) / b));
      const tl = Math.sqrt(tx * tx + ty * ty) || 1;
      tx /= tl; ty /= tl;
    }
    const nx = a * tx - X, ny = b * ty - Y;
    const inE = (X / a) * (X / a) + (Y / b) * (Y / b) < 1;
    const dE = inE ? 0 : Math.sqrt(nx * nx + ny * ny);
    const dA = Math.max(Math.abs(ds) - rm, 0);
    const far = Math.sqrt(dE * dE + dA * dA);
    const w = k0 >= 2.2 ? 1 : ((k0 - 1.3) / 0.9) ** 2 * (3 - 2 * ((k0 - 1.3) / 0.9));
    return near + (far - near) * w;
  }
}

/** Oriented rounded box: half extents h = [hu, hv, hw] on frame F, edge radius `round`.
 * `taper` widens w dorsally (+) or plantarly (-): hw' = hw (1 + taper * clamp(v / hv)). */
export class Box {
  constructor(c, F, h, round = 0, taper = 0) {
    this.cx = c[0]; this.cy = c[1]; this.cz = c[2];
    this.ux = F.u[0]; this.uy = F.u[1]; this.uz = F.u[2];
    this.vx = F.v[0]; this.vy = F.v[1]; this.vz = F.v[2];
    this.wx = F.w[0]; this.wy = F.w[1]; this.wz = F.w[2];
    this.hu = h[0] - round; this.hv = h[1] - round; this.hw = h[2] - round;
    this.hv0 = h[1];
    this.round = round;
    this.taper = taper;
    this.box = boxAround(c, Math.hypot(h[0], h[1], h[2] * (1 + Math.abs(taper))));
  }
  d(x, y, z) {
    const px = x - this.cx, py = y - this.cy, pz = z - this.cz;
    const lu = px * this.ux + py * this.uy + pz * this.uz;
    const lv = px * this.vx + py * this.vy + pz * this.vz;
    const lw = px * this.wx + py * this.wy + pz * this.wz;
    let hw = this.hw;
    if (this.taper !== 0) {
      let k = lv / this.hv0;
      k = k < -1 ? -1 : k > 1 ? 1 : k;
      hw = (this.hw + this.round) * (1 + this.taper * k) - this.round;
      if (hw < 0.0005) hw = 0.0005;
    }
    const qx = Math.abs(lu) - this.hu, qy = Math.abs(lv) - this.hv, qz = Math.abs(lw) - hw;
    const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, oz = qz > 0 ? qz : 0;
    const inside = Math.min(Math.max(qx, qy, qz), 0);
    return Math.sqrt(ox * ox + oy * oy + oz * oz) + inside - this.round;
  }
}

/** Capped cylinder: centre c, unit axis a, radius r, half length h. */
export class Cylinder {
  constructor(c, axis, r, h) {
    const a = norm(axis);
    this.cx = c[0]; this.cy = c[1]; this.cz = c[2];
    this.ax = a[0]; this.ay = a[1]; this.az = a[2];
    this.r = r; this.h = h;
    this.box = boxAround(c, Math.hypot(r, h));
  }
  d(x, y, z) {
    const px = x - this.cx, py = y - this.cy, pz = z - this.cz;
    const s = px * this.ax + py * this.ay + pz * this.az;
    const qx = px - this.ax * s, qy = py - this.ay * s, qz = pz - this.az * s;
    const dr = Math.sqrt(qx * qx + qy * qy + qz * qz) - this.r;
    const dh = Math.abs(s) - this.h;
    const ox = dr > 0 ? dr : 0, oh = dh > 0 ? dh : 0;
    return Math.sqrt(ox * ox + oh * oh) + Math.min(Math.max(dr, dh), 0);
  }
}

/** Half-space: negative on the side opposite the unit normal n. */
export class Plane {
  constructor(p, n) {
    const u = norm(n);
    this.nx = u[0]; this.ny = u[1]; this.nz = u[2];
    this.k = -dot(u, p);
    this.box = [-1e3, -1e3, -1e3, 1e3, 1e3, 1e3];
  }
  d(x, y, z) {
    return x * this.nx + y * this.ny + z * this.nz + this.k;
  }
}

/* ---------- deterministic noise ---------- */

function hash3(i, j, k, seed) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return ((h & 0xffff) / 32767.5) - 1;
}

/** Cellular (Worley) noise: the gap F2 - F1 between the two nearest feature points, in cell units
 * (0 on a wall between two cells, about 0.5 in a cell's middle). Deterministic for a given seed. */
export function worleyGap(x, y, z, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let d1 = 9, d2 = 9;
  for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = xi + i, cy = yi + j, cz = zi + k;
    const dx = cx + 0.5 + 0.45 * hash3(cx, cy, cz, seed) - x;
    const dy = cy + 0.5 + 0.45 * hash3(cx, cy, cz, seed + 1) - y;
    const dz = cz + 0.5 + 0.45 * hash3(cx, cy, cz, seed + 2) - z;
    const d = dx * dx + dy * dy + dz * dz;
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return Math.sqrt(d2) - Math.sqrt(d1);
}

/** Trilinear value noise in [-1, 1], deterministic for a given integer seed. */
export function vnoise(x, y, z, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const a = hash3(xi, yi, zi, seed), b = hash3(xi + 1, yi, zi, seed);
  const c = hash3(xi, yi + 1, zi, seed), d = hash3(xi + 1, yi + 1, zi, seed);
  const e = hash3(xi, yi, zi + 1, seed), f = hash3(xi + 1, yi, zi + 1, seed);
  const g = hash3(xi, yi + 1, zi + 1, seed), h = hash3(xi + 1, yi + 1, zi + 1, seed);
  const x0 = a + (b - a) * u, x1 = c + (d - c) * u, x2 = e + (f - e) * u, x3 = g + (h - g) * u;
  const y0 = x0 + (x1 - x0) * v, y1 = x2 + (x3 - x2) * v;
  return y0 + (y1 - y0) * w;
}

/** Fractal value noise, `oct` octaves, in about [-1, 1]. */
export function fbm(x, y, z, oct = 3, seed = 0) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise(x * f, y * f, z * f, seed + i * 17);
    n += a;
    a *= 0.5;
    f *= 2.03;
  }
  return s / n;
}

/** Small deterministic PRNG (mulberry32) for anything that needs random draws. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- lofted bodies ---------- */

/** Catmull-Rom interpolation of station values (non-uniform t, clamped ends). */
function crInterp(ts, vs, t) {
  const n = ts.length;
  if (t <= ts[0]) return vs[0];
  if (t >= ts[n - 1]) return vs[n - 1];
  let i = 0;
  while (i < n - 2 && t > ts[i + 1]) i++;
  const f = (t - ts[i]) / (ts[i + 1] - ts[i]);
  const p0 = vs[i > 0 ? i - 1 : i], p1 = vs[i], p2 = vs[i + 1], p3 = vs[i + 2 < n ? i + 2 : i + 1];
  const f2 = f * f, f3 = f2 * f;
  return 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f2 + (-p0 + 3 * p1 - 3 * p2 + p3) * f3);
}

/**
 * Loft along a -> b: superelliptic cross-sections whose half-height rv (along v, closest to `up`),
 * half-width rw (along w = u x v), centre offsets cv, cw, exponent n (2 ellipse .. 4 rounded
 * rectangle) and taper (w widens with +v when > 0) are interpolated between stations
 * [{ t: 0..1, rv, rw, cv, cw, n, taper }]. The ends are rounded caps, of axial radius opts.capA /
 * opts.capB (default: the smaller section radius at that end).
 */
export class Loft {
  constructor(a, b, up, stations, opts = {}) {
    const F = frame(sub(b, a), up);
    this.capA = opts.capA ?? 0; // axial radius of the end caps (0: the smaller section radius)
    this.capB = opts.capB ?? 0;
    this.ax = a[0]; this.ay = a[1]; this.az = a[2];
    this.ux = F.u[0]; this.uy = F.u[1]; this.uz = F.u[2];
    this.vx = F.v[0]; this.vy = F.v[1]; this.vz = F.v[2];
    this.wx = F.w[0]; this.wy = F.w[1]; this.wz = F.w[2];
    this.len = len(sub(b, a));
    const st = stations.map((s) => ({ t: s.t, rv: s.rv, rw: s.rw, cv: s.cv || 0, cw: s.cw || 0, n: s.n || 2, taper: s.taper || 0 }));
    this.ts = st.map((s) => s.t);
    this.rv = st.map((s) => s.rv); this.rw = st.map((s) => s.rw);
    this.cv = st.map((s) => s.cv); this.cw = st.map((s) => s.cw);
    this.n = st.map((s) => s.n); this.tp = st.map((s) => s.taper);
    let m = 0;
    for (const s of st) m = Math.max(m, s.rv + Math.abs(s.cv), (s.rw + Math.abs(s.cw)) * (1 + Math.abs(s.taper)));
    m = Math.max(m, this.capA, this.capB);
    this.box = boxUnion(boxAround(a, m), boxAround(b, m));
    this.frame = F;
  }
  /** Local point at axial fraction t with offsets (v, w). */
  at(t, v = 0, w = 0) {
    return [
      this.ax + this.ux * t * this.len + this.vx * v + this.wx * w,
      this.ay + this.uy * t * this.len + this.vy * v + this.wy * w,
      this.az + this.uz * t * this.len + this.vz * v + this.wz * w,
    ];
  }
  d(x, y, z) {
    const px = x - this.ax, py = y - this.ay, pz = z - this.az;
    const s = px * this.ux + py * this.uy + pz * this.uz;
    let t = s / this.len;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ds = s - t * this.len;
    const rv = crInterp(this.ts, this.rv, t), rw0 = crInterp(this.ts, this.rw, t);
    const cv = crInterp(this.ts, this.cv, t), cw = crInterp(this.ts, this.cw, t);
    const n = crInterp(this.ts, this.n, t), tp = crInterp(this.ts, this.tp, t);
    const pv = px * this.vx + py * this.vy + pz * this.vz - cv;
    const pw = px * this.wx + py * this.wy + pz * this.wz - cw;
    let qv = pv / rv;
    const k = qv < -1 ? -1 : qv > 1 ? 1 : qv;
    const rw = rw0 * (1 + tp * k);
    const av = Math.abs(qv), aw = Math.abs(pw / rw);
    const e = n === 2 ? Math.sqrt(av * av + aw * aw) : Math.pow(Math.pow(av, n) + Math.pow(aw, n), 1 / n);
    let rm = rv < rw ? rv : rw;
    if (ds === 0) return (e - 1) * rm;
    const c = ds < 0 ? this.capA || rm : this.capB || rm;
    const q = ds / c;
    // the distance scale goes over from the section radius to the cap radius as the point leaves
    // the end plane, so the value (not only its sign) is continuous there and blends stay smooth
    if (c < rm) {
      const aq = q < 0 ? -q : q;
      rm += (c - rm) * (aq < 1 ? aq : 1);
    }
    return (Math.sqrt(e * e + q * q) - 1) * rm;
  }
}

/** Superellipsoid with radii r = [ru, rv, rw] on frame F and exponent n (2 = ellipsoid). */
export class SuperEllipsoid {
  constructor(c, r, n = 3, F = null) {
    this.cx = c[0]; this.cy = c[1]; this.cz = c[2];
    this.a = r[0]; this.b = r[1]; this.c = r[2];
    this.n = n;
    const f = F || { u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] };
    this.ux = f.u[0]; this.uy = f.u[1]; this.uz = f.u[2];
    this.vx = f.v[0]; this.vy = f.v[1]; this.vz = f.v[2];
    this.wx = f.w[0]; this.wy = f.w[1]; this.wz = f.w[2];
    this.rm = Math.min(r[0], r[1], r[2]);
    this.box = boxAround(c, Math.hypot(r[0], r[1], r[2]));
  }
  d(x, y, z) {
    const px = x - this.cx, py = y - this.cy, pz = z - this.cz;
    const lx = Math.abs((px * this.ux + py * this.uy + pz * this.uz) / this.a);
    const ly = Math.abs((px * this.vx + py * this.vy + pz * this.vz) / this.b);
    const lz = Math.abs((px * this.wx + py * this.wy + pz * this.wz) / this.c);
    const n = this.n;
    const e = Math.pow(Math.pow(lx, n) + Math.pow(ly, n) + Math.pow(lz, n), 1 / n);
    return (e - 1) * this.rm;
  }
}

/* ---------- silhouettes and hulls (bones drawn as their radiographic outlines) ---------- */

/** Uniform Catmull-Rom point on p1..p2 with neighbours p0, p3. */
function cr2(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
}

/**
 * Closed smooth outline in a plane: a Catmull-Rom spline through the control points, sampled into
 * a polyline (`per` samples per span). d(a, b) is the exact signed distance to that polyline
 * (negative inside), in the units of the points.
 */
export class Outline {
  constructor(pts, per = 6) {
    const n = pts.length;
    const P = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let k = 0; k < per; k++) P.push(cr2(p0, p1, p2, p3, k / per));
    }
    const m = P.length;
    this.n = m;
    this.ax = new Float64Array(m); this.ay = new Float64Array(m);
    this.ex = new Float64Array(m); this.ey = new Float64Array(m); this.ie = new Float64Array(m);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < m; i++) {
      const a = P[i], b = P[(i + 1) % m];
      this.ax[i] = a[0]; this.ay[i] = a[1];
      this.ex[i] = b[0] - a[0]; this.ey[i] = b[1] - a[1];
      const l2 = this.ex[i] * this.ex[i] + this.ey[i] * this.ey[i];
      this.ie[i] = l2 > 0 ? 1 / l2 : 0;
      x0 = Math.min(x0, a[0]); y0 = Math.min(y0, a[1]); x1 = Math.max(x1, a[0]); y1 = Math.max(y1, a[1]);
    }
    this.bb = [x0, y0, x1, y1];
    this.points = P;
  }

  /**
   * Chords of the outline along lines of constant coordinate `ax` (0: lines a = const, chords in b;
   * 1: lines b = const, chords in a), tabulated every `c` mm. Returns a lookup (q, r) -> [r0, r1],
   * the chord on the line through q that holds r (or the nearest one).
   */
  chords(ax, c = 0.25) {
    const P = this.points, m = P.length;
    const q0 = this.bb[ax] - c, q1 = this.bb[ax + 2] + c;
    const n = Math.ceil((q1 - q0) / c) + 1;
    const rows = new Array(n);
    const o = 1 - ax;
    for (let i = 0; i < n; i++) {
      const q = q0 + i * c + 1e-7;
      const xs = [];
      for (let j = 0; j < m; j++) {
        const A = P[j], B = P[(j + 1) % m];
        if ((A[ax] > q) !== (B[ax] > q)) xs.push(A[o] + ((q - A[ax]) / (B[ax] - A[ax])) * (B[o] - A[o]));
      }
      xs.sort((x, y) => x - y);
      rows[i] = xs;
    }
    const out = [0, 0];
    const pick = (xs, r) => {
      let best = -1, bd = Infinity;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const dd = r < xs[k] ? xs[k] - r : r > xs[k + 1] ? r - xs[k + 1] : 0;
        if (dd < bd) { bd = dd; best = k; }
      }
      return best;
    };
    return (q, r) => {
      let f = (q - q0) / c;
      f = f < 0 ? 0 : f > n - 1.001 ? n - 1.001 : f;
      const i = f | 0, t = f - i;
      const A = rows[i], B = rows[i + 1];
      // past the last row with a chord the chord shrinks to its midpoint, so the chord (and the
      // section built on it) goes to nothing at the outline's extreme instead of stopping short
      const shrink = (lo, hi, f) => { const m = (lo + hi) / 2, h = ((hi - lo) / 2) * f; out[0] = m - h; out[1] = m + h; return out; };
      const ka = pick(A, r);
      if (ka < 0) { const kb = pick(B, r); if (kb < 0) return null; return shrink(B[kb], B[kb + 1], t); }
      const kb = pick(B, r);
      if (kb < 0) return shrink(A[ka], A[ka + 1], 1 - t);
      if (A.length !== B.length) { out[0] = A[ka]; out[1] = A[ka + 1]; return out; }
      out[0] = A[ka] + (B[kb] - A[ka]) * t;
      out[1] = A[ka + 1] + (B[kb + 1] - A[ka + 1]) * t;
      return out;
    };
  }

  /** Signed distance at (a, b) with its unit gradient in this.gx, this.gy (no far-field shortcut). */
  dg(a, b) {
    let best = Infinity, inside = false, bx = 0, by = 0;
    const n = this.n, AX = this.ax, AY = this.ay, EX = this.ex, EY = this.ey, IE = this.ie;
    for (let i = 0; i < n; i++) {
      const px = a - AX[i], py = b - AY[i];
      let t = (px * EX[i] + py * EY[i]) * IE[i];
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = px - EX[i] * t, dy = py - EY[i] * t;
      const q = dx * dx + dy * dy;
      if (q < best) { best = q; bx = dx; by = dy; }
      const ya = AY[i], yb = ya + EY[i];
      if ((ya > b) !== (yb > b)) {
        const xc = AX[i] + ((b - ya) / (yb - ya)) * EX[i];
        if (a < xc) inside = !inside;
      }
    }
    const r = Math.sqrt(best);
    const s = r > 1e-12 ? (inside ? -1 : 1) / r : 0;
    this.gx = bx * s; this.gy = by * s;
    return inside ? -r : r;
  }

  d(a, b) {
    const bb = this.bb;
    // far outside: the distance to the box is a good enough (lower) bound with the right sign;
    // from 3 to 6 mm outside the box the exact distance eases into it, so the field has no step
    // where the shortcut takes over (fields offset well away from a bone read it there)
    const ox = a < bb[0] ? bb[0] - a : a > bb[2] ? a - bb[2] : 0;
    const oy = b < bb[1] ? bb[1] - b : b > bb[3] ? b - bb[3] : 0;
    const om = ox > oy ? ox : oy;
    if (om > 6) return Math.sqrt(ox * ox + oy * oy);
    let best = Infinity, inside = false;
    const n = this.n, AX = this.ax, AY = this.ay, EX = this.ex, EY = this.ey, IE = this.ie;
    for (let i = 0; i < n; i++) {
      const px = a - AX[i], py = b - AY[i];
      let t = (px * EX[i] + py * EY[i]) * IE[i];
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = px - EX[i] * t, dy = py - EY[i] * t;
      const q = dx * dx + dy * dy;
      if (q < best) best = q;
      // crossing number
      const ya = AY[i], yb = ya + EY[i];
      if ((ya > b) !== (yb > b)) {
        const xc = AX[i] + ((b - ya) / (yb - ya)) * EX[i];
        if (a < xc) inside = !inside;
      }
    }
    const r = Math.sqrt(best);
    if (om > 3) {
      const t = (om - 3) / 3, e = t * t * (3 - 2 * t);
      return r + (Math.sqrt(ox * ox + oy * oy) - r) * e;
    }
    return inside ? -r : r;
  }
}

/**
 * A bone drawn as its outlines in three orthogonal views (the visual hull of the silhouettes),
 * with edges rounded by a smooth intersection of radius k. Coordinates of the outlines are in mm in
 * the frame (o, U, V, W): `side` in (U, V), `top` in (U, W), `front` in (W, V). Any one may be
 * omitted. o is in L units; U, V, W are orthonormal (W need not be U x V).
 */
export class Hull {
  constructor({ o, U, V, W, side, top, front, k = 3, round = null, profiles = null, mmPerL = 260 }) {
    this.o = o; this.U = norm(U); this.V = norm(V); this.W = norm(W);
    this.side = side ? new Outline(side) : null;
    this.top = top ? new Outline(top) : null;
    this.front = front ? new Outline(front) : null;
    this.k = k;
    // round = { axis, p }: give the bone rounded cross-sections. Across the long axis ('u', 'v' or 'w')
    // the section is a superellipse (exponent p; 2 = ellipse) spanning the chords of the two
    // outlines that contain that axis, so those two silhouettes stay exact and the section is no
    // longer the rectangle of a plain visual hull.
    this.round = round && round.p ? round : null;
    // profiles = [{ at, pts }] (round axis 'u' only): instead of the superellipse, the section across
    // u is a drawn outline in coordinates normalised to the two chords (pts [w, v], each -1..1),
    // interpolated between the stations `at` (mm along u). The section takes the bone's real
    // cross-sectional shape (a flat lateral wall, a concave medial wall, a sloping facet) while the
    // side and top silhouettes stay exact.
    this.prof = null;
    if (profiles && profiles.length) {
      if (!this.round || this.round.axis !== 'u') throw new Error('Hull profiles need round axis u');
      this.prof = profiles.map((q) => ({ at: q.at, o: new Outline(q.pts, 8) })).sort((a, b) => a.at - b.at);
    }
    if (this.round) {
      const ax = this.round.axis;
      if (!this.side || !this.top || !this.front) throw new Error('Hull round needs all three outlines');
      // [outline, coordinate of the axis within it (0 or 1)] for the two outlines containing the axis
      const pairs = { u: [[this.side, 0], [this.top, 0]], v: [[this.side, 1], [this.front, 1]], w: [[this.top, 1], [this.front, 0]] }[ax];
      if (!pairs) throw new Error(`Hull round axis ${ax}`);
      this.ch = pairs.map(([o, i]) => ({ f: o.chords(i), i }));
    }
    this.s = mmPerL;
    // bounds: the box of the outlines in the local frame
    const lo = [-Infinity, -Infinity, -Infinity], hi = [Infinity, Infinity, Infinity];
    const lim = (ax, a0, a1) => { lo[ax] = Math.max(lo[ax], a0); hi[ax] = Math.min(hi[ax], a1); };
    if (this.side) { lim(0, this.side.bb[0], this.side.bb[2]); lim(1, this.side.bb[1], this.side.bb[3]); }
    if (this.top) { lim(0, this.top.bb[0], this.top.bb[2]); lim(2, this.top.bb[1], this.top.bb[3]); }
    if (this.front) { lim(2, this.front.bb[0], this.front.bb[2]); lim(1, this.front.bb[1], this.front.bb[3]); }
    for (let i = 0; i < 3; i++) if (!Number.isFinite(lo[i]) || !Number.isFinite(hi[i])) throw new Error('Hull needs two outlines covering every axis');
    let box = null;
    for (let i = 0; i < 8; i++) {
      const lu = (i & 1 ? hi[0] : lo[0]) / mmPerL, lv = (i & 2 ? hi[1] : lo[1]) / mmPerL, lw = (i & 4 ? hi[2] : lo[2]) / mmPerL;
      const p = add(o, add(add(scale(this.U, lu), scale(this.V, lv)), scale(this.W, lw)));
      box = box ? boxUnion(box, [p[0], p[1], p[2], p[0], p[1], p[2]]) : [p[0], p[1], p[2], p[0], p[1], p[2]];
    }
    this.box = box;
    this.lo = lo; this.hi = hi;
  }
  /** Local mm coordinates of a world point. */
  local(x, y, z) {
    const px = x - this.o[0], py = y - this.o[1], pz = z - this.o[2];
    const s = this.s, U = this.U, V = this.V, W = this.W;
    return [(px * U[0] + py * U[1] + pz * U[2]) * s, (px * V[0] + py * V[1] + pz * V[2]) * s, (px * W[0] + py * W[1] + pz * W[2]) * s];
  }
  d(x, y, z) {
    const px = x - this.o[0], py = y - this.o[1], pz = z - this.o[2];
    const s = this.s, U = this.U, V = this.V, W = this.W;
    const u = (px * U[0] + py * U[1] + pz * U[2]) * s;
    const v = (px * V[0] + py * V[1] + pz * V[2]) * s;
    const w = (px * W[0] + py * W[1] + pz * W[2]) * s;
    let d = -Infinity;
    const k = this.k;
    // the visual hull: the smooth intersection of the silhouettes' extrusions
    if (this.side) d = this.side.d(u, v);
    if (this.top) { const e = this.top.d(u, w); d = d === -Infinity ? e : smax(d, e, k); }
    if (this.front) { const e = this.front.d(w, v); d = d === -Infinity ? e : smax(d, e, k); }
    if (this.round) {
      // well outside the visual hull the rounded section has faded out (below): its distance is
      // the value, a lower bound of the bone's, continuous at any distance (fields offset from a
      // bone, such as the skin envelopes, read it there)
      if (d > 2 * k) return d / s;
      // local coordinates as (along the axis, across) for each of the two outlines
      const ax = this.round.axis, p = this.round.p;
      const L = { u, v, w };
      const across = ax === 'u' ? ['v', 'w'] : ax === 'v' ? ['u', 'w'] : ['u', 'v'];
      let S = 0, G = 0;
      const nn = [0, 0], ll = [0, 0], sn = [0, 0];
      for (let j = 0; j < 2; j++) {
        const c = this.ch[j].f(L[ax], L[across[j]]);
        if (!c) return d / s;
        const len = c[1] - c[0];
        if (len <= 1e-6) return d / s;
        const sg = (2 * L[across[j]] - c[0] - c[1]) / len;
        const n = Math.abs(sg);
        nn[j] = n; ll[j] = len; sn[j] = sg;
        S += n ** p;
      }
      let de;
      if (this.prof) {
        // the drawn section: blend the two nearest stations' distances (and gradients)
        const P = this.prof, uu = L.u;
        let i = 0;
        while (i < P.length - 1 && P[i + 1].at <= uu) i++;
        const A = P[i], B = P[Math.min(i + 1, P.length - 1)];
        const t = B.at > A.at ? Math.min(1, Math.max(0, (uu - A.at) / (B.at - A.at))) : 0;
        const ts = t * t * (3 - 2 * t);
        // across[0] = 'v' (side chord), across[1] = 'w' (top chord); profile points are [w, v]
        let dn = A.o.dg(sn[1], sn[0]), gx = A.o.gx, gy = A.o.gy;
        if (ts > 0 && B !== A) {
          const db = B.o.dg(sn[1], sn[0]);
          dn += (db - dn) * ts; gx += (B.o.gx - gx) * ts; gy += (B.o.gy - gy) * ts;
        }
        const gw = gx * (2 / ll[1]), gv = gy * (2 / ll[0]);
        G = Math.sqrt(gw * gw + gv * gv);
        de = G > 1e-9 ? dn / G : d;
      } else {
        const f = S ** (1 / p);
        for (let j = 0; j < 2; j++) {
          const gj = (f / S) * nn[j] ** (p - 1) * (2 / ll[j]);
          G += gj * gj;
        }
        G = Math.sqrt(G);
        de = G > 1e-9 ? (f - 1) / G : d;
      }
      if (G > 1e-9) {
        // where the rounded section cuts inside the silhouettes, blend it in with a fillet that
        // fades to nothing as de approaches d: a plain smax applied only when de > d jumped by
        // k / 8 at de = d, leaving a step of about half a millimetre along the line where the
        // section meets a silhouette (seen as a step in the plantar cortex of the calcaneus)
        if (de > d) {
          const t = (de - d) / (k * 0.5);
          const r = t >= 1 ? de : de + (1 - t) * (1 - t) * t * k * 0.125;
          // the section estimate is only good near the bone: it fades out well outside the
          // silhouettes and where a chord shrinks to nothing (at the ends of the axis, where the
          // section's centre jumps), so the field is continuous at any distance
          const W = (d > 0.5 * k ? 1 - smoothstep(0.5 * k, 2 * k, d) : 1) * smoothstep(0, 2, Math.min(ll[0], ll[1]));
          d += W * (r - d);
        }
      }
      return d / s;
    }
    return d / s;
  }
}

/**
 * Loft with asymmetric superelliptic sections along a -> b (frame: u along a->b, v closest to `up`,
 * w = `side` direction made orthogonal; default w = u x v). Stations
 * [{ t, up, dn, wp, wn, cv, cw, n, tp }]: half-extents toward +v, -v, +w, -w (L units), centre
 * offsets, exponent (2 ellipse .. 4 rounded rectangle) and taper tp (the w extents scale by
 * 1 + tp * v / rv: > 0 wider toward +v), interpolated by Catmull-Rom. Ends are rounded
 * caps of axial radius opts.capA / opts.capB.
 */
export class Loft2 {
  constructor(a, b, up, stations, opts = {}) {
    const u = norm(sub(b, a));
    let v = sub(up, scale(u, dot(up, u)));
    v = norm(v);
    let w = opts.side ? sub(opts.side, add(scale(u, dot(opts.side, u)), scale(v, dot(opts.side, v)))) : cross(u, v);
    w = norm(w);
    this.ax = a[0]; this.ay = a[1]; this.az = a[2];
    this.ux = u[0]; this.uy = u[1]; this.uz = u[2];
    this.vx = v[0]; this.vy = v[1]; this.vz = v[2];
    this.wx = w[0]; this.wy = w[1]; this.wz = w[2];
    this.frame = { u, v, w };
    this.len = len(sub(b, a));
    this.capA = opts.capA ?? 0;
    this.capB = opts.capB ?? 0;
    const st = stations.map((s) => ({ t: s.t, up: s.up ?? s.rv, dn: s.dn ?? s.rv, wp: s.wp ?? s.rw, wn: s.wn ?? s.rw, cv: s.cv || 0, cw: s.cw || 0, n: s.n || 2, tp: s.tp || 0 }));
    this.ts = st.map((s) => s.t);
    this.TP = st.map((s) => s.tp);
    this.hasTP = st.some((s) => s.tp !== 0);
    this.UP = st.map((s) => s.up); this.DN = st.map((s) => s.dn);
    this.WP = st.map((s) => s.wp); this.WN = st.map((s) => s.wn);
    this.CV = st.map((s) => s.cv); this.CW = st.map((s) => s.cw); this.N = st.map((s) => s.n);
    let m = 0;
    for (const s of st) m = Math.max(m, s.up + Math.abs(s.cv), s.dn + Math.abs(s.cv), s.wp * (1 + Math.abs(s.tp)) + Math.abs(s.cw), s.wn * (1 + Math.abs(s.tp)) + Math.abs(s.cw));
    m = Math.max(m, this.capA, this.capB);
    this.box = boxUnion(boxAround(a, m), boxAround(b, m));
  }
  at(t, v = 0, w = 0) {
    const s = t * this.len;
    return [this.ax + this.ux * s + this.vx * v + this.wx * w, this.ay + this.uy * s + this.vy * v + this.wy * w, this.az + this.uz * s + this.vz * v + this.wz * w];
  }
  d(x, y, z) {
    const px = x - this.ax, py = y - this.ay, pz = z - this.az;
    const s = px * this.ux + py * this.uy + pz * this.uz;
    let t = s / this.len;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ds = s - t * this.len;
    const ts = this.ts;
    const cv = crInterp(ts, this.CV, t), cw = crInterp(ts, this.CW, t);
    const pv = px * this.vx + py * this.vy + pz * this.vz - cv;
    const pw = px * this.wx + py * this.wy + pz * this.wz - cw;
    const rv = pv >= 0 ? crInterp(ts, this.UP, t) : crInterp(ts, this.DN, t);
    let rw = pw >= 0 ? crInterp(ts, this.WP, t) : crInterp(ts, this.WN, t);
    if (this.hasTP) {
      // taper: the section widens toward +v (tp > 0) or toward -v (tp < 0), a trapezoid
      const q = pv / rv;
      rw *= 1 + crInterp(ts, this.TP, t) * (q < -1 ? -1 : q > 1 ? 1 : q);
    }
    const n = crInterp(ts, this.N, t);
    const av = Math.abs(pv) / rv, aw = Math.abs(pw) / rw;
    const e = n === 2 ? Math.sqrt(av * av + aw * aw) : Math.pow(Math.pow(av, n) + Math.pow(aw, n), 1 / n);
    let rm = rv < rw ? rv : rw;
    // distance scale: the radius the point is nearest to (better than the smaller one for flat sections)
    if (e > 0) {
      const fv = av / e, fw = aw / e;
      rm = (rv * fv * fv + rw * fw * fw) / (fv * fv + fw * fw + 1e-12);
    }
    if (ds === 0) return (e - 1) * rm;
    const c = ds < 0 ? this.capA || rm : this.capB || rm;
    const q = ds / c;
    let rc = rm;
    if (c < rm) {
      const aq = q < 0 ? -q : q;
      rc += (c - rm) * (aq < 1 ? aq : 1);
    }
    const dCap = (Math.sqrt(e * e + q * q) - 1) * rc;
    // radially outside the section (e > 1) the nearest surface is the rim of the end, not the cap:
    // a short cap's axial radius would otherwise shrink the distance there, leaving a thin slab of
    // underestimated distance behind the end (offset surfaces such as the toe skin cover turned it
    // into fins of skin reaching down to the floor)
    if (e <= 1 || c >= rm) return dCap;
    const dRim = Math.sqrt((e - 1) * rm * (e - 1) * rm + ds * ds);
    const w = e >= 1.6 ? 1 : (e - 1) / 0.6;
    return dCap + (dRim - dCap) * w * w * (3 - 2 * w);
  }
}

/**
 * Tube along a Catmull-Rom path through points with radii (a groove carver or a ridge).
 * Distance to the sampled polyline minus the interpolated radius.
 */
export class Tube {
  constructor(pts, radii, per = 8) {
    const n = pts.length;
    const P = [], R = [];
    const g = (i) => pts[Math.max(0, Math.min(n - 1, i))];
    const gr = (i) => radii[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++) {
      for (let k = 0; k < per; k++) {
        const t = k / per;
        const q = [0, 1, 2].map((c) => {
          const f = (a, b, cc, d) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t * t + (-a + 3 * b - 3 * cc + d) * t * t * t);
          return f(g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c]);
        });
        P.push(q);
        R.push(gr(i) + (gr(i + 1) - gr(i)) * t);
      }
    }
    P.push(pts[n - 1]); R.push(radii[n - 1]);
    this.P = P; this.R = R;
    let box = null;
    for (let i = 0; i < P.length; i++) {
      const b = boxAround(P[i], R[i]);
      box = box ? boxUnion(box, b) : b;
    }
    this.box = box;
  }
  d(x, y, z) {
    let best = Infinity;
    const P = this.P, R = this.R;
    for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1];
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const px = x - a[0], py = y - a[1], pz = z - a[2];
      const l2 = ex * ex + ey * ey + ez * ez;
      let t = l2 > 0 ? (px * ex + py * ey + pz * ez) / l2 : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = px - ex * t, dy = py - ey * t, dz = pz - ez * t;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) - (R[i] + (R[i + 1] - R[i]) * t);
      if (d < best) best = d;
    }
    return best;
  }
}
