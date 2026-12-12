/* Fat compartments, fibrous septa and bursae; the subcutaneous thickness map and the deep fascia.
 *
 * - Subcutaneous fat is the default soft tissue (soft.mjs); subQ() gives its thickness (mm) used for
 *   the depth of the crural fascia and retinacula and for deep(), which keeps muscle fill under them.
 * - Septated fat pads (heel, forefoot, submetatarsal cushions, digital pulps) are fatPad tissue with
 *   fibrous septa (cellular pattern, seeded and deterministic): in the heel a superficial layer of
 *   small chambers over deep vertical macrochambers (5-8 mm), each wall about 0.35 mm.
 * - Kager's fat pad fills the triangle between the Achilles tendon, flexor hallucis longus and the
 *   calcaneus, with its three parts; the retrocalcaneal bursa lies between the tendon and the
 *   posterosuperior calcaneus (physiologic: under 1 mm thick); intermetatarsal bursae lie dorsal to
 *   the deep transverse metatarsal ligaments in spaces 1-4.
 */

import { MM, Ellipsoid, frame, smoothstep, add, vnoise } from './sdf.mjs';
import { TISSUES } from './tissues.mjs';

const lm = (name, off) => (off ? [name, off] : name);

/* ---------- cellular septa ---------- */

function hash3(i, j, k, s) {
  let h = (i * 374761393 + j * 668265263 + k * 2147483647 + s * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
/** F2 - F1 of a jittered cell pattern at (x, y, z) in cell units. */
function cellEdge(x, y, z, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let f1 = 1e9, f2 = 1e9;
  for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const a = xi + i, b = yi + j, c = zi + k;
    const px = a + 0.15 + 0.7 * hash3(a, b, c, seed), py = b + 0.15 + 0.7 * hash3(a, b, c, seed + 1), pz = c + 0.15 + 0.7 * hash3(a, b, c, seed + 2);
    const d = Math.sqrt((px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2);
    if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
  }
  return f2 - f1;
}

/** Subcutaneous fat thickness (mm) at a point (mm coordinates). */
export function subQmm(xm, ym, zm) {
  // leg: thicker behind, thin over the anteromedial tibia
  if (ym > 70) {
    const back = smoothstep(40, 15, zm);
    const side = smoothstep(12, 22, Math.abs(xm));
    const medial = smoothstep(5, 25, xm) * smoothstep(40, 60, zm);
    return 3.0 + back * (2.6 * side - 0.5 * (1 - side)) - 1.0 * medial;
  }
  if (ym > 40) return 2.8 + 1.2 * smoothstep(30, 10, zm);
  return 2.6;
}

export function buildFat(A, ctx) {
  const { skinMemo, landmarks } = ctx;
  const P = (a) => A.p(a);

  /* ---------- the deep fascia: sheets under the subcutaneous fat (retinacula and crural fascia) ---------- */
  ctx.sheet = (id, o) => {
    const thick = (o.thickMm ?? 0.8);
    let box, maskD;
    if (o.mask) {
      const a = P(o.mask.a), b = P(o.mask.b);
      const r = (o.mask.heightMm / 2) * MM;
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L2 = dx * dx + dy * dy + dz * dz;
      maskD = (x, y, z) => {
        let t = ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - a[0] - dx * t, qy = y - a[1] - dy * t, qz = z - a[2] - dz * t;
        return Math.sqrt(qx * qx + qy * qy + qz * qz) - r;
      };
      const m = r + 0.004;
      box = [Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.min(a[2], b[2]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m, Math.max(a[2], b[2]) + m];
    } else {
      const y0 = P(o.sleeve.yMinLm)[1];
      maskD = (x, y) => y0 - y;
      box = [-0.27, y0, -0.06, 0.25, 0.58, 1.06];
    }
    const maxDepth = (o.maxDepthMm ?? 99) * MM;
    return A.custom(id, {
      ...o,
      d: (x, y, z) => {
        const md = maskD(x, y, z);
        if (md > 0.004) return md;
        const s = skinMemo(x, y, z);
        const depth = -s;
        const target = Math.min(maxDepth, (subQmm(x / MM, y / MM, z / MM) + thick / 2) * MM);
        return Math.max(Math.abs(depth - target) - (thick / 2) * MM, md);
      },
      box,
    });
  };
  /** True where a point lies under the deep fascia (muscle may fill there). */
  ctx.deep = (x, y, z, depth) => depth > (subQmm(x / MM, y / MM, z / MM) + 0.8) * MM;

  /* ---------- septated pads ---------- */
  const SEPTUM = TISSUES.septum, PAD = TISSUES.fatPad;
  const septa = (cellMm, stretchY, wallMm, seed, superficialMm = 0, smallCellMm = 0) => (x, y, z) => {
    let c = cellMm;
    if (superficialMm > 0) {
      const depth = -skinMemo(x, y, z) / MM;
      if (depth < superficialMm) c = smallCellMm;
    }
    const s = 1 / (c * MM);
    // the cell coordinates are warped by a smooth noise of about the cell size (and a weaker one
    // of a third of it), so the septa curve and wander (the U-shaped and whorled compartments of
    // the heel pad), not straight polygon walls; and a septum seen in one plane is often
    // incomplete, so about a sixth of the wall area is left open
    let X = x * s, Y = (y * s) / stretchY, Z = z * s;
    const q = 1.05, f = 0.36, q2 = 0.36, f2 = 1.15;
    const wx = q * vnoise(X * f, Y * f, Z * f, seed + 101) + q2 * vnoise(X * f2, Y * f2, Z * f2, seed + 201);
    const wy = q * vnoise(X * f + 3.7, Y * f, Z * f, seed + 102) + q2 * vnoise(X * f2 + 3.7, Y * f2, Z * f2, seed + 202);
    const wz = q * vnoise(X * f, Y * f + 5.1, Z * f, seed + 103) + q2 * vnoise(X * f2, Y * f2 + 5.1, Z * f2, seed + 203);
    X += wx; Y += wy; Z += wz;
    const e = cellEdge(X, Y, Z, seed + (c === cellMm ? 0 : 17));
    if (e * c >= wallMm) return PAD;
    return vnoise(X * 0.8, Y * 0.8 + 1.3, Z * 0.8, seed + 301) < -0.42 ? PAD : SEPTUM;
  };
  const pad = (id, name, o) => A.custom(id, { name, tissue: 'fatPad', group: 'fat', system: 'fat', layer: 2, ...o });
  const ell = (c, rMm, F) => new Ellipsoid(c, rMm.map((v) => v * MM), F || null);

  const heelC = P({ mix: ['medialCalcanealTubercle', 'lateralCalcanealTubercle', 0.5], off: [0, -5, 14] });
  pad('heel-fat-pad', 'Heel fat pad (septated)', { pieces: [ell(heelC, [27, 12, 36])], sub: septa(6.5, 1.5, 0.38, 11, 3.0, 2.2) });
  const ffC = P({ mix: ['metatarsalHeadPlantar1', 'metatarsalHeadPlantar5', 0.45], off: [0, -6, -4] });
  const ffF = frame([0.95, 0, 0.3], [0, 1, 0]);
  pad('forefoot-plantar-fat-pad', 'Forefoot plantar fat pad (septated)', { pieces: [ell(ffC, [42, 7, 20], ffF)], sub: septa(4.5, 1.3, 0.32, 23) });
  for (let n = 1; n <= 5; n++) {
    const c = P(n === 1 ? { mix: ['sesamoidMedial', 'sesamoidLateral', 0.5], off: [0, -5.5, 2] } : lm(`metatarsalHeadPlantar${n}`, [0, -4.5, 1]));
    pad(`submetatarsal-fat-cushion-${n}`, `Submetatarsal fat cushion ${n}`, { pieces: [ell(c, n === 1 ? [9, 3.6, 10] : [6, 3.4, 9])], sub: septa(3.5, 1.2, 0.3, 31 + n) });
  }
  for (let n = 1; n <= 5; n++) {
    const c = P(lm(`phalanxDistal${n}.tip`, n === 1 ? [0, -3.5, -4] : [0, -2.5, -2.5]));
    pad(`digital-pulp-${n}`, `Digital pulp ${n}`, { pieces: [ell(c, n === 1 ? [11, 7, 13] : [6, 5, 8])], sub: septa(2.6, 1.0, 0.25, 41 + n) });
  }

  /* ---------- Kager's fat pad and the retrocalcaneal bursa ---------- */
  const kag = (id, name, c, r, F) => A.custom(id, { name, tissue: 'fat', group: 'fat', system: 'fat', layer: 3, pieces: [ell(P(c), r, F)] });
  // (together a triangle about 20 mm deep at its base on the calcaneus, narrowing to its apex about
  // 6 cm up between the heel cord and flexor hallucis longus)
  kag('kagers-fat-pad-achilles-part', "Kager's fat pad, Achilles part", lm('calcanealPosterosuperior', [3, 30, 7.8]), [11, 30, 4.2]);
  kag('kagers-fat-pad-fhl-part', "Kager's fat pad, FHL part", lm('calcanealPosterosuperior', [4, 33, 15.2]), [13, 29, 6.6]);
  kag('kagers-fat-pad-bursal-wedge', "Kager's fat pad, retrocalcaneal (bursal) wedge", lm('calcanealPosterosuperior', [3.5, 8, 4.5]), [6.5, 7.5, 2.6]);
  A.sac('retrocalcaneal-bursa', {
    name: 'Retrocalcaneal bursa', tissue: 'bursa', group: 'bursa', system: 'bursa', layer: 3,
    // on the upper third of the posterior tuberosity (y 34-44 mm), about 1 mm thick, 12 wide, along
    // the sloping bone surface
    at: lm('calcanealTuberosityUpper', [3, -3, -1.0]), rMm: [6, 4.8, 0.5], u: [1, 0, 0], up: [0, 0.984, 0.177],
  });
  for (let n = 1; n <= 4; n++) {
    A.sac(`intermetatarsal-bursa-${n}`, {
      name: `Intermetatarsal bursa ${n}`, tissue: 'bursa', group: 'bursa', system: 'bursa', layer: 4,
      at: { mix: [`metatarsalHead${n}`, `metatarsalHead${n + 1}`, 0.5], off: [0, -1.5, n === 1 ? 0 : 4] }, rMm: [1.0, 2.6, 4.5], u: [1, 0, 0], up: [0, 1, 0],
    });
  }
  void landmarks; void add;
}
