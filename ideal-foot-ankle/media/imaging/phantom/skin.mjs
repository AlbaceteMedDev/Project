/* Imaging phantom: the skin surface.
 *
 * A copy of media/scan/foot-sdf.mjs (the scan renderer's foot), owned by the phantom from here on;
 * the scan renderer will switch to this file later. Refinements for anatomy go here and are listed:
 *   - the leg above the ankle is 15% wider side to side (legSx 0.9 -> 1.04, about 66 mm): the tibia
 *     and fibula span about 55 mm 4 cm above the joint, under thin subcutaneous cover;
 *   - the lesser toes are 3 to 4.5 mm longer (2nd to 5th) so the phalanges, at their anatomical
 *     lengths, keep a pulp in front of the distal tuft;
 *   - the dorsum over the first metatarsal head and the base of the big toe is 1 to 1.5 mm higher,
 *     and the base of the big toe 0.8 mm more lateral (cover over the head, the proximal phalanx
 *     and the extensor hallucis longus tendon).
 *
 * Exports keep the original names (footSDF, footNormal, FOOT, BOUNDS, zoneOf, ZONE_IDS) and add
 * skinSDF as the phantom's name for the same function.
 *
 * Units: foot length = 1. Axes: x = medial (+, big-toe side) / lateral (-), y = up from the
 * floor, z = heel (0) to tip of the big toe (1). Right-handed.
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
    { a: [0.02, 0.205, 0.39], b: [0.122, 0.076, 0.715], ra: 0.105, rb: 0.07 },
    { a: [0.01, 0.2, 0.395], b: [0.05, 0.066, 0.745], ra: 0.1, rb: 0.062 },
    { a: [-0.012, 0.18, 0.39], b: [-0.016, 0.06, 0.735], ra: 0.095, rb: 0.057 },
    { a: [-0.04, 0.145, 0.37], b: [-0.078, 0.054, 0.705], ra: 0.09, rb: 0.052 },
    { a: [-0.058, 0.095, 0.33], b: [-0.136, 0.05, 0.655], ra: 0.092, rb: 0.05 },
  ],
  // the fat pad under each metatarsal head: it carries the weight of the forefoot, so it sinks
  // just below the floor and flattens into the contact area of the ball of the foot
  ballPads: [
    { c: [0.12, 0.022, 0.728], r: [0.048, 0.032, 0.056] },
    { c: [0.05, 0.022, 0.756], r: [0.042, 0.032, 0.054] },
    { c: [-0.016, 0.023, 0.746], r: [0.04, 0.032, 0.052] },
    { c: [-0.076, 0.024, 0.716], r: [0.038, 0.032, 0.05] },
    { c: [-0.132, 0.025, 0.666], r: [0.036, 0.032, 0.048] },
  ],
  // toes, hallux first: knuckle, middle joint, tip, three radii. The lesser toes rise a little to
  // the middle joint and come down to a pad that rests on the floor, as in quiet standing.
  // (phantom: the hallux tip capsule and pulp pad end about 5 mm beyond the tuft of the distal
  // phalanx, in a rounded pulp that is highest in front of the bone, so the trimmed dorsum and the
  // plantar pulp meet in one rounded tip; the scan model's longer pad left a plantar fin there)
  toes: [
    { p: [[0.123, 0.065, 0.765], [0.124, 0.06, 0.86], [0.121, 0.05, 0.928]], r: [0.05, 0.048, 0.043], pad: { c: [0.12, 0.034, 0.926], r: [0.052, 0.04, 0.042] }, nail: { c: [0.121, 0.0965, 0.95], r: [0.034, 0.008, 0.033] } },
    { p: [[0.046, 0.05, 0.79], [0.046, 0.06, 0.8737], [0.046, 0.034, 0.9494]], r: [0.035, 0.0335, 0.0345], pad: { c: [0.046, 0.024, 0.9434], r: [0.031, 0.027, 0.036] }, nail: { c: [0.046, 0.0645, 0.9584], r: [0.02, 0.006, 0.02] } },
    { p: [[-0.017, 0.048, 0.78], [-0.017, 0.058, 0.8518], [-0.017, 0.033, 0.9155]], r: [0.034, 0.0325, 0.0335], pad: { c: [-0.017, 0.024, 0.9095], r: [0.03, 0.026, 0.035] }, nail: { c: [-0.017, 0.0625, 0.9245], r: [0.019, 0.006, 0.019] } },
    { p: [[-0.078, 0.046, 0.75], [-0.078, 0.055, 0.8167], [-0.078, 0.032, 0.8773]], r: [0.033, 0.0315, 0.0325], pad: { c: [-0.078, 0.023, 0.8713], r: [0.029, 0.025, 0.033] }, nail: { c: [-0.078, 0.0605, 0.8863], r: [0.018, 0.006, 0.018] } },
    { p: [[-0.137, 0.044, 0.7], [-0.137, 0.051, 0.7597], [-0.136, 0.03, 0.8134]], r: [0.032, 0.0305, 0.0315], pad: { c: [-0.136, 0.022, 0.8074], r: [0.027, 0.024, 0.031] }, nail: { c: [-0.136, 0.0575, 0.8214], r: [0.017, 0.006, 0.016] } },
  ],
  // the webs between the toes on the sole: the skin of the ball runs on under the first half of
  // each toe, so from below the toes part only at the crease where the toe pads begin
  web: [[0.122, 0.034, 0.79], [0.046, 0.03, 0.808], [-0.017, 0.03, 0.798], [-0.078, 0.029, 0.768], [-0.137, 0.028, 0.718]],
  webR: 0.026,
  instep: { c: [0.018, 0.2, 0.47], r: [0.1, 0.078, 0.13] },
  leg: [
    { a: [0, 0.22, 0.238], b: [0, 0.47, 0.232], ra: 0.132, rb: 0.116 },
    { a: [0, 0.47, 0.232], b: [0, 1.1, 0.196], ra: 0.116, rb: 0.172 },
  ],
  legSx: 1.04,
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
  if (z > 0.55 && y < 0.1) {
    let pads = 1e3;
    for (const P of F.ballPads) pads = Math.min(pads, ell(x, y, z, P.c, P.r));
    d = smin(d, pads, 0.03);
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
    let web = 1e3;
    for (let i = 0; i + 1 < F.web.length; i++) web = Math.min(web, cap(x, y, z, F.web[i], F.web[i + 1], F.webR, F.webR));
    toes = smin(toes, web, 0.02);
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
