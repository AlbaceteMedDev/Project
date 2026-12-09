/* Imaging phantom: the skin surface.
 *
 * Started as a copy of media/scan/foot-sdf.mjs (the scan renderer's foot) and owned by the phantom
 * from here on; the scan renderer will switch to this file later. Refinements for anatomy go here.
 * Exports keep the original names (footSDF, footNormal, FOOT, BOUNDS, zoneOf, ZONE_IDS) and add
 * skinSDF as the phantom's name for the same function.
 *
 * Refinements so far: the toes follow the phalanges of the skeleton (the lesser toes reach their
 * pulps 4-5 mm beyond the distal phalanges, the hallux sits lower over a lower proximal phalanx), and
 * the leg above the ankle is a little wider and centred over the tibia and fibula.
 */

const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
};

/* Ellipsoid, first-order corrected distance. */
function ell(px, py, pz, c, r) {
  const x = (px - c[0]) / r[0];
  const y = (py - c[1]) / r[1];
  const z = (pz - c[2]) / r[2];
  const k0 = Math.sqrt(x * x + y * y + z * z);
  const x2 = x / r[0];
  const y2 = y / r[1];
  const z2 = z / r[2];
  const k1 = Math.sqrt(x2 * x2 + y2 * y2 + z2 * z2);
  return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(r[0], r[1], r[2]);
}

/* Tapered capsule from a (radius ra) to b (radius rb). sx squeezes the cross-section in x. */
function cap(px, py, pz, a, b, ra, rb, sx = 1) {
  const qx = (px - a[0]) / sx;
  const qy = py - a[1];
  const qz = pz - a[2];
  const bx = (b[0] - a[0]) / sx;
  const by = b[1] - a[1];
  const bz = b[2] - a[2];
  let h = (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz);
  h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = qx - bx * h;
  const dy = qy - by * h;
  const dz = qz - bz * h;
  return (Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * h)) * Math.min(1, sx);
}

/* ---------- landmarks ---------- */

export const FOOT = {
  heel: { c: [-0.008, 0.115, 0.13], r: [0.122, 0.13, 0.132] },
  tarsal: { c: [0.004, 0.18, 0.3], r: [0.12, 0.16, 0.16] },
  fill: { c: [-0.012, 0.065, 0.45], r: [0.135, 0.08, 0.22] },
  // five metatarsal rays: tarsal end, head, radii
  rays: [
    { a: [0.02, 0.205, 0.39], b: [0.122, 0.07, 0.715], ra: 0.105, rb: 0.07 },
    { a: [0.01, 0.2, 0.395], b: [0.05, 0.066, 0.745], ra: 0.1, rb: 0.062 },
    { a: [-0.012, 0.18, 0.39], b: [-0.016, 0.06, 0.735], ra: 0.095, rb: 0.057 },
    { a: [-0.04, 0.145, 0.37], b: [-0.078, 0.054, 0.705], ra: 0.09, rb: 0.052 },
    { a: [-0.058, 0.095, 0.33], b: [-0.136, 0.05, 0.655], ra: 0.092, rb: 0.05 },
  ],
  // toes, hallux first: knuckle, middle joint, tip, three radii
  toes: [
    { p: [[0.124, 0.07, 0.77], [0.122, 0.058, 0.872], [0.122, 0.046, 0.964]], r: [0.05, 0.046, 0.036], pad: { c: [0.12, 0.042, 0.945], r: [0.05, 0.038, 0.055] }, nail: { c: [0.122, 0.079, 0.958], r: [0.031, 0.007, 0.033] } },
    { p: [[0.046, 0.054, 0.79], [0.046, 0.045, 0.871], [0.046, 0.022, 0.965]], r: [0.035, 0.0305, 0.024], nail: { c: [0.046, 0.044, 0.959], r: [0.018, 0.0055, 0.018] } },
    { p: [[-0.017, 0.05, 0.78], [-0.021, 0.044, 0.855], [-0.024, 0.021, 0.945]], r: [0.034, 0.03, 0.024], nail: { c: [-0.024, 0.043, 0.939], r: [0.017, 0.0055, 0.017] } },
    { p: [[-0.078, 0.052, 0.75], [-0.086, 0.041, 0.823], [-0.092, 0.02, 0.908]], r: [0.033, 0.0295, 0.024], nail: { c: [-0.092, 0.042, 0.902], r: [0.016, 0.005, 0.016] } },
    { p: [[-0.137, 0.046, 0.7], [-0.142, 0.038, 0.773], [-0.148, 0.019, 0.851]], r: [0.032, 0.029, 0.024], nail: { c: [-0.148, 0.041, 0.845], r: [0.015, 0.005, 0.014] } },
  ],
  instep: { c: [0.018, 0.2, 0.47], r: [0.1, 0.078, 0.13] },
  leg: [
    { a: [-0.008, 0.22, 0.238], b: [-0.008, 0.47, 0.232], ra: 0.132, rb: 0.116 },
    { a: [-0.008, 0.47, 0.232], b: [-0.008, 1.1, 0.196], ra: 0.116, rb: 0.172 },
  ],
  legSx: 0.96,
  achilles: { a: [-0.004, 0.14, 0.066], b: [0, 1.1, 0.1], ra: 0.04, rb: 0.05 },
  malMed: { c: [0.104, 0.305, 0.262], r: 0.05 },
  malLat: { c: [-0.112, 0.262, 0.222], r: 0.05 },
  arch: { c: [0.21, -0.02, 0.45], r: [0.195, 0.112, 0.185] },
};

/** Signed distance to the foot surface (negative inside). */
export function footSDF(x, y, z) {
  const F = FOOT;
  let d = ell(x, y, z, F.heel.c, F.heel.r);
  d = smin(d, ell(x, y, z, F.tarsal.c, F.tarsal.r), 0.06);
  d = smin(d, ell(x, y, z, F.fill.c, F.fill.r), 0.05);
  d = smin(d, ell(x, y, z, F.instep.c, F.instep.r), 0.05);
  for (let i = 0; i < 5; i++) {
    const R = F.rays[i];
    d = smin(d, cap(x, y, z, R.a, R.b, R.ra, R.rb), 0.045);
  }

  // leg, tendon, ankle bones
  if (y > 0.05) {
    let leg = cap(x, y, z, F.leg[0].a, F.leg[0].b, F.leg[0].ra, F.leg[0].rb, F.legSx);
    leg = Math.min(leg, cap(x, y, z, F.leg[1].a, F.leg[1].b, F.leg[1].ra, F.leg[1].rb, F.legSx));
    leg = smin(leg, cap(x, y, z, F.achilles.a, F.achilles.b, F.achilles.ra, F.achilles.rb), 0.06);
    const mm = F.malMed;
    const ml = F.malLat;
    // the ankle bones stand proud of the leg, the outer one lower and further back
    leg = smin(leg, ell(x, y, z, mm.c, [mm.r * 0.8, mm.r * 1.15, mm.r]), 0.03);
    leg = smin(leg, ell(x, y, z, ml.c, [ml.r * 0.8, ml.r * 1.3, ml.r * 0.95]), 0.03);
    d = smin(d, leg, 0.05);
  }

  // toes
  if (z > 0.58 && y < 0.2) {
    let toes = 1e3;
    for (let i = 0; i < 5; i++) {
      const T = F.toes[i];
      let t = cap(x, y, z, T.p[0], T.p[1], T.r[0], T.r[1]);
      t = smin(t, cap(x, y, z, T.p[1], T.p[2], T.r[1], T.r[2]), 0.012);
      if (T.pad) t = smin(t, ell(x, y, z, T.pad.c, T.pad.r), 0.015);
      t = smin(t, ell(x, y, z, T.nail.c, T.nail.r), 0.004);
      toes = Math.min(toes, t);
    }
    d = smin(d, toes, 0.024);
  }

  // stand on the floor, then lift the medial arch
  d = smax(d, -y, 0.014);
  d = smax(d, -ell(x, y, z, F.arch.c, F.arch.r), 0.04);
  return d;
}

/** Gradient by central differences. Returns [nx, ny, nz] normalised. */
export function footNormal(x, y, z, e = 0.002) {
  const nx = footSDF(x + e, y, z) - footSDF(x - e, y, z);
  const ny = footSDF(x, y + e, z) - footSDF(x, y - e, z);
  const nz = footSDF(x, y, z + e) - footSDF(x, y, z - e);
  const l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}

/** Volume the surface lives in. */
export const BOUNDS = { min: [-0.27, -0.06, -0.08], max: [0.25, 0.9, 1.08] };

/* ---------- zones ---------- */

export const ZONE_IDS = ['other', 'toes', 'toenails', 'big-toe-joint', 'ball', 'arch', 'heel', 'ankle', 'achilles', 'top'];

/** Line across the foot where the toes begin: z as a function of x. */
function toeLine(x) {
  // through the five knuckles, medial to lateral
  const xs = [0.126, 0.046, -0.017, -0.078, -0.137];
  const zs = [0.78, 0.8, 0.79, 0.76, 0.71];
  if (x >= xs[0]) return zs[0];
  if (x <= xs[4]) return zs[4];
  for (let i = 0; i < 4; i++) {
    if (x <= xs[i] && x >= xs[i + 1]) {
      const t = (xs[i] - x) / (xs[i] - xs[i + 1]);
      return zs[i] + (zs[i + 1] - zs[i]) * t;
    }
  }
  return zs[2];
}

/** Zone index (into ZONE_IDS) of a surface point with normal n. "skin" is every point. */
export function zoneOf(x, y, z, n) {
  const tl = toeLine(x);
  if (z > tl) {
    // nail beds: upper face of the last third of each toe
    const T = FOOT.toes;
    for (let i = 0; i < 5; i++) {
      const tip = T[i].p[2];
      const r = T[i].r[2];
      const len = i === 0 ? 0.075 : 0.05;
      if (Math.abs(x - tip[0]) < r * 0.82 && z > tip[2] - len * 0.62 && z < tip[2] + r * 0.72 && n[1] > 0.55) return 2;
    }
    return 1;
  }
  // big-toe joint: around the first metatarsal head, medial and plantar and dorsal
  {
    const dx = x - 0.135;
    const dy = y - 0.06;
    const dz = z - 0.712;
    if (dx * dx + dy * dy * 0.6 + dz * dz < 0.074 * 0.074 && x > 0.062) return 3;
  }
  if (y > 0.2 && z < 0.46) {
    // back of the ankle: the tendon and the hollows beside it
    if (n[2] < -0.35 && Math.abs(x) < 0.07 && z < 0.17) return 8;
    // the ankle: a rounded band around the joint and both ankle bones
    const ay = (y - 0.31) / 0.19;
    const az = (z - 0.25) / 0.23;
    return ay * ay + az * az < 1 ? 7 : 0;
  }
  if (z < 0.275 && y < 0.2) return n[2] < -0.5 && y > 0.17 && Math.abs(x) < 0.07 ? 8 : 6;
  const plantar = n[1] < -0.25 || y < 0.03;
  if (plantar && z > tl - 0.15) return 4;
  if (z > 0.27 && z < 0.64 && (plantar || (x > 0.03 && n[0] > 0.3 && y < 0.11)) && x > -0.03) return 5;
  if (n[1] > 0.15 && z > 0.3) return 9;
  return 0;
}

/** The phantom name for the skin surface: signed distance, negative inside the body. */
export const skinSDF = footSDF;
