/* Checks of the phantom skeleton against the anatomy targets (spec section 7).
 *
 *   node media/imaging/phantom/check-bones.mjs [--h 0.002] [--out <dir>] [--quick]
 *
 * Prints a table and writes <out>/report.json (default out: <scratchpad>/imaging/out/bones/).
 * Exits non-zero when a check fails. Measures, on the analytic phantom (no volume bake):
 *   - body count and names
 *   - per bone: length (axis for long bones, principal axis otherwise), volume, worst soft-tissue
 *     margin to the skin
 *   - minimum gap of every neighbouring pair (flag < 0.005 L and > 0.02 L) and any contact
 *     between bones that are not neighbours
 *   - lateral: calcaneal inclination, Boehler's angle, first-metatarsal declination, talus-first
 *     metatarsal angle; dorsoplantar: hallux valgus angle, intermetatarsal angle 1-2
 *   - metatarsal head positions and the parabola, malleolar tips, heel and ball pads
 *   - relations: calcaneus length, ankle centre from the heel, navicular high point, cuneiforms,
 *     metatarsal lengths and thickness, phalanx lengths
 *   - the four state examples (hallux valgus 30 deg, PIP flexion 60 deg, 4 mm shift, one screw)
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makePhantom, BONE_IDS, BONE_INFO, NEIGHBOURS, MM, JOINT_INFO } from './index.mjs';
import { skinSDF } from './skin.mjs';
import { EXAMPLES } from './examples.mjs';

const args = process.argv.slice(2);
const arg = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : d;
};
const H = Number(arg('h', 0.002));
const OUT = arg('out', '/tmp/claude-0/s/884931219025/scratchpad/imaging/out/bones');
mkdirSync(OUT, { recursive: true });

const L = 1;
const mm = (v) => v / MM;
const r2 = (v, k = 4) => (v == null ? null : Number(v.toFixed(k)));
const deg = (r) => (r * 180) / Math.PI;
const failures = [];
const warnings = [];
const check = (ok, what) => {
  if (!ok) failures.push(what);
  return ok;
};

const t0 = Date.now();
const ph = makePhantom({});
const Lm = ph.landmarks;
const boxes = ph.bones.map((b) => b.box);

/* ---------- sample every bone on a grid ---------- */
function sampleBone(i, h = H) {
  const f = ph.sdf[BONE_IDS[i]];
  const b = boxes[i];
  const pts = [];
  for (let x = b[0] + h / 2; x < b[3]; x += h)
    for (let y = b[1] + h / 2; y < b[4]; y += h)
      for (let z = b[2] + h / 2; z < b[5]; z += h) {
        if (f(x, y, z) < 0) pts.push(x, y, z);
      }
  return new Float64Array(pts);
}

function pca(P) {
  const n = P.length / 3;
  const m = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) m[k] += P[i * 3 + k] / n;
  const C = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const d = [P[i * 3] - m[0], P[i * 3 + 1] - m[1], P[i * 3 + 2] - m[2]];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a * 3 + b] += (d[a] * d[b]) / n;
  }
  // power iteration for the main axis
  let v = [0.3, 0.2, 1];
  for (let it = 0; it < 60; it++) {
    const w = [C[0] * v[0] + C[1] * v[1] + C[2] * v[2], C[3] * v[0] + C[4] * v[1] + C[5] * v[2], C[6] * v[0] + C[7] * v[1] + C[8] * v[2]];
    const l = Math.hypot(...w);
    v = w.map((q) => q / l);
  }
  return { mean: m, axis: v };
}

function extentAlong(P, u) {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < P.length; i += 3) {
    const s = P[i] * u[0] + P[i + 1] * u[1] + P[i + 2] * u[2];
    if (s < lo) lo = s;
    if (s > hi) hi = s;
  }
  return hi - lo + H;
}

console.log(`sampling ${BONE_IDS.length} bones at h = ${H} L ...`);
const samples = BONE_IDS.map((_, i) => sampleBone(i));
const perBone = BONE_IDS.map((id, i) => {
  const P = samples[i];
  const n = P.length / 3;
  const info = BONE_INFO[i];
  const { mean, axis } = pca(P);
  let u = axis;
  if (info.axis) {
    const a = info.axis.a, b = info.axis.b;
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(...d);
    u = d.map((q) => q / l);
  }
  const length = extentAlong(P, u);
  let margin = Infinity, at = null;
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < P.length; k += 3) {
    const m = -skinSDF(P[k], P[k + 1], P[k + 2]);
    if (m < margin) {
      margin = m;
      at = [P[k], P[k + 1], P[k + 2]];
    }
    for (let c = 0; c < 3; c++) {
      if (P[k + c] < lo[c]) lo[c] = P[k + c];
      if (P[k + c] > hi[c]) hi[c] = P[k + c];
    }
  }
  return { id, name: info.name, n, volume: n * H ** 3, length, centroid: mean, margin, marginAt: at, lo, hi };
});

/* ---------- neighbour gaps and collisions ---------- */
const NOT_NEIGHBOURS = new Set(['cuneiformIntermediate|metatarsal3', 'cuboid|metatarsal3', 'metatarsal3|cuboid', 'metatarsal3|cuneiformIntermediate']);
const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const neighbourSet = new Set(NEIGHBOURS.map(([a, b]) => pairKey(a, b)).filter((k) => !NOT_NEIGHBOURS.has(k)));

/** Gap between two bone surfaces, Euclidean and independent of how exact the distance functions
 * are: surface points of each bone (midpoints of sign changes on a fine grid, in the cells where
 * both bones are near) and the least distance between the two point sets. Overlap gives a negative
 * value (minus the depth of the deepest shared point). */
function pairGap(ia, ib, h = 0.0008) {
  const A = boxes[ia], B = boxes[ib];
  const lo = [Math.max(A[0], B[0]) - 0.01, Math.max(A[1], B[1]) - 0.01, Math.max(A[2], B[2]) - 0.01];
  const hi = [Math.min(A[3], B[3]) + 0.01, Math.min(A[4], B[4]) + 0.01, Math.min(A[5], B[5]) + 0.01];
  if (lo[0] > hi[0] || lo[1] > hi[1] || lo[2] > hi[2]) return { gap: Infinity };
  const fa = ph.sdf[BONE_IDS[ia]], fb = ph.sdf[BONE_IDS[ib]];
  const hc = 0.004;
  const sa = [], sb = [];
  let overlap = 0, overlapAt = null;
  const n = Math.round(hc / h);
  const va = new Float64Array((n + 2) ** 3), vb = new Float64Array((n + 2) ** 3);
  const id = (i, j, k) => (i * (n + 2) + j) * (n + 2) + k;
  for (let x = lo[0]; x <= hi[0]; x += hc)
    for (let y = lo[1]; y <= hi[1]; y += hc)
      for (let z = lo[2]; z <= hi[2]; z += hc) {
        const cx = x + hc / 2, cy = y + hc / 2, cz = z + hc / 2;
        if (fa(cx, cy, cz) > 0.026 || fb(cx, cy, cz) > 0.026) continue;
        for (let i = 0; i < n + 2; i++)
          for (let j = 0; j < n + 2; j++)
            for (let k = 0; k < n + 2; k++) {
              const px = x + (i - 0.5) * h, py = y + (j - 0.5) * h, pz = z + (k - 0.5) * h;
              const a = fa(px, py, pz), b = fb(px, py, pz);
              va[id(i, j, k)] = a;
              vb[id(i, j, k)] = b;
              if (a < 0 && b < 0 && i > 0 && j > 0 && k > 0 && i <= n && j <= n && k <= n) {
                const dpt = Math.min(-a, -b);
                if (dpt > overlap) { overlap = dpt; overlapAt = [px, py, pz]; }
              }
            }
        for (let i = 1; i <= n; i++)
          for (let j = 1; j <= n; j++)
            for (let k = 1; k <= n; k++) {
              const px = x + (i - 0.5) * h, py = y + (j - 0.5) * h, pz = z + (k - 0.5) * h;
              for (const [V, out] of [[va, sa], [vb, sb]]) {
                const v0 = V[id(i, j, k)];
                for (const [di, dj, dk] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
                  const v1 = V[id(i + di, j + dj, k + dk)];
                  if ((v0 < 0) !== (v1 < 0)) {
                    const t = v0 / (v0 - v1);
                    out.push(px + di * h * t, py + dj * h * t, pz + dk * h * t);
                  }
                }
              }
            }
      }
  if (overlap > 0) return { gap: -overlap, at: overlapAt };
  if (!sa.length || !sb.length) return { gap: Infinity };
  // spatial hash of B's surface points
  const cell = 0.004;
  const key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
  const grid = new Map();
  for (let q = 0; q < sb.length; q += 3) {
    const k = key(sb[q], sb[q + 1], sb[q + 2]);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(q);
  }
  let best = Infinity, at = null;
  const R = 8; // search radius in cells (0.032 L)
  for (let p = 0; p < sa.length; p += 3) {
    const gx = Math.floor(sa[p] / cell), gy = Math.floor(sa[p + 1] / cell), gz = Math.floor(sa[p + 2] / cell);
    const rr = Math.min(R, Math.ceil(best / cell) + 1);
    for (let dx = -rr; dx <= rr; dx++)
      for (let dy = -rr; dy <= rr; dy++)
        for (let dz = -rr; dz <= rr; dz++) {
          const L2 = grid.get(`${gx + dx},${gy + dy},${gz + dz}`);
          if (!L2) continue;
          for (const q of L2) {
            const d = Math.hypot(sa[p] - sb[q], sa[p + 1] - sb[q + 1], sa[p + 2] - sb[q + 2]);
            if (d < best) { best = d; at = [(sa[p] + sb[q]) / 2, (sa[p + 1] + sb[q + 1]) / 2, (sa[p + 2] + sb[q + 2]) / 2]; }
          }
        }
  }
  return { gap: best, at };
}

console.log('measuring gaps ...');
const gaps = [];
for (const k of neighbourSet) {
  const [a, b] = k.split('|');
  const ia = BONE_IDS.indexOf(a), ib = BONE_IDS.indexOf(b);
  const g = pairGap(ia, ib);
  const ok = g.gap >= 0.005 && g.gap <= 0.02;
  gaps.push({ a, b, gap: g.gap, gapMm: mm(g.gap), at: g.at, ok });
  check(ok, `gap ${a}-${b} = ${g.gap.toFixed(4)} L (${mm(g.gap).toFixed(1)} mm), want 0.005-0.02 L`);
}
const collisions = [];
for (let i = 0; i < BONE_IDS.length; i++)
  for (let j = i + 1; j < BONE_IDS.length; j++) {
    const k = pairKey(BONE_IDS[i], BONE_IDS[j]);
    if (neighbourSet.has(k)) continue;
    const A = boxes[i], B = boxes[j];
    if (A[0] > B[3] || B[0] > A[3] || A[1] > B[4] || B[1] > A[4] || A[2] > B[5] || B[2] > A[5]) continue;
    const g = pairGap(i, j, 0.001);
    if (g.gap < 0.004) {
      collisions.push({ a: BONE_IDS[i], b: BONE_IDS[j], gap: g.gap, at: g.at });
      check(false, `non-neighbours ${BONE_IDS[i]} and ${BONE_IDS[j]} are ${g.gap.toFixed(4)} L apart (< 0.004)`);
    }
  }

/* ---------- angles ---------- */
const proj = {
  lat: (p) => [p[2], p[1]], // lateral: z right, y up
  dp: (p) => [p[2], p[0]], // dorsoplantar: z up, x
};
const ang2 = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
/** Angle between two projected lines, signed, degrees. */
function lineAngle(p1, p2, q1, q2, view) {
  const P = proj[view];
  let d = deg(ang2(P(q1), P(q2)) - ang2(P(p1), P(p2)));
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

function calcanealInclination(P) {
  // lower hull of the lateral silhouette (z, y), tangent across the middle of the bone
  const bins = new Map();
  for (let k = 0; k < P.length; k += 3) {
    const z = Math.round(P[k + 2] / H), y = P[k + 1];
    if (!bins.has(z) || bins.get(z) > y) bins.set(z, y);
  }
  const pts = [...bins.entries()].map(([z, y]) => [z * H, y]).sort((a, b) => a[0] - b[0]);
  const hull = [];
  for (const p of pts) {
    while (hull.length >= 2) {
      const [a, b] = [hull[hull.length - 2], hull[hull.length - 1]];
      if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) hull.pop();
      else break;
    }
    hull.push(p);
  }
  const zMid = (pts[0][0] + pts[pts.length - 1][0]) / 2;
  for (let i = 0; i < hull.length - 1; i++) {
    if (hull[i][0] <= zMid && hull[i + 1][0] >= zMid) {
      return { deg: deg(Math.atan2(hull[i + 1][1] - hull[i][1], hull[i + 1][0] - hull[i][0])), from: hull[i], to: hull[i + 1] };
    }
  }
  return { deg: NaN };
}

function boehler(P) {
  // highest points of: the tuberosity (z < 0.12), the posterior facet (0.14..0.25), the anterior process (> 0.29)
  // (the anterior-process search is limited to the lateral half, so the sustentaculum does not count)
  const top = (z0, z1, xMax = 1) => {
    let best = null;
    for (let k = 0; k < P.length; k += 3) if (P[k + 2] > z0 && P[k + 2] < z1 && P[k] < xMax && (!best || P[k + 1] > best[1])) best = [P[k + 2], P[k + 1]];
    return best;
  };
  const tub = top(0, 0.075), fac = top(0.14, 0.25), ant = top(0.29, 0.4, 0.0);
  const a1 = Math.atan2(fac[1] - tub[1], fac[0] - tub[0]);
  const a2 = Math.atan2(fac[1] - ant[1], ant[0] - fac[0]);
  return { deg: deg(a1 + a2), tub, fac, ant };
}

const iCal = BONE_IDS.indexOf('calcaneus');
const angles = {};
angles.calcanealInclination = calcanealInclination(samples[iCal]);
angles.boehler = boehler(samples[iCal]);
angles.m1Declination = -lineAngle([0, 0, 0], [0, 0, 1], Lm.metatarsalBase1, Lm.metatarsalHead1, 'lat');
angles.talusM1Lateral = lineAngle(Lm['talus.axisNeck'], Lm['talus.axisHead'], Lm['metatarsal1.axisProximal'], Lm['metatarsal1.axisDistal'], 'lat');
// dorsoplantar: positive = distal segment deviates laterally (-x) relative to the proximal one
const dpDev = (p1, p2, q1, q2) => -lineAngle([p1[0], 0, p1[2]], [p2[0], 0, p2[2]], [q1[0], 0, q1[2]], [q2[0], 0, q2[2]], 'dp');
function hva(L) {
  return dpDev(L['metatarsal1.axisProximal'], L['metatarsal1.axisDistal'], L['phalanxProximal1.axisProximal'], L['phalanxProximal1.axisDistal']);
}
function ima(L) {
  return dpDev(L['metatarsal1.axisProximal'], L['metatarsal1.axisDistal'], L['metatarsal2.axisProximal'], L['metatarsal2.axisDistal']);
}
angles.hva = hva(Lm);
angles.ima12 = ima(Lm);

check(angles.calcanealInclination.deg >= 18 && angles.calcanealInclination.deg <= 30, `calcaneal inclination ${angles.calcanealInclination.deg.toFixed(1)} deg, want 18-30`);
check(angles.boehler.deg >= 20 && angles.boehler.deg <= 40, `Boehler angle ${angles.boehler.deg.toFixed(1)} deg, want 20-40`);
check(angles.m1Declination >= 18 && angles.m1Declination <= 25, `M1 declination ${angles.m1Declination.toFixed(1)} deg, want 18-25`);
check(Math.abs(angles.talusM1Lateral) <= 6, `talus-M1 lateral ${angles.talusM1Lateral.toFixed(1)} deg, want within 6`);
check(angles.hva > 0 && angles.hva < 12, `HVA ${angles.hva.toFixed(1)} deg, want < 12`);
check(angles.ima12 > 0 && angles.ima12 < 9, `IMA 1-2 ${angles.ima12.toFixed(1)} deg, want < 9`);

/* ---------- positions, pads, relations ---------- */
const heads = [1, 2, 3, 4, 5].map((k) => ({ ray: k, head: Lm[`metatarsalHead${k}`], base: Lm[`metatarsalBase${k}`] }));
const hz = heads.map((h) => h.head[2]);
check(hz[1] >= hz[0] && hz[1] - hz[0] < 0.03, `head 2 (z ${hz[1].toFixed(3)}) should be level with or ahead of head 1 (z ${hz[0].toFixed(3)}) by < 0.03 L`);
check(hz[1] > hz[2] && hz[2] > hz[3] && hz[3] > hz[4], 'heads 3, 4, 5 should each lie farther back');

const mal = { medial: Lm.medialMalleolusTip, lateral: Lm.lateralMalleolusTip };
const malDrop = mal.medial[1] - mal.lateral[1];
check(malDrop >= 0.03 && malDrop <= 0.05, `lateral malleolus ${malDrop.toFixed(3)} L below the medial, want 0.03-0.05`);
check(mal.lateral[2] < mal.medial[2], 'lateral malleolus should end farther back than the medial');

function skinBelow(x, z) {
  for (let y = -0.01; y < 0.3; y += 0.0005) if (skinSDF(x, y, z) < 0) return y;
  return NaN;
}
function skinBehind(x, y) {
  for (let z = -0.06; z < 0.3; z += 0.0005) if (skinSDF(x, y, z) < 0) return z;
  return NaN;
}
const pc = perBone[iCal];
// lowest point of the calcaneus and posterior-most point
let low = null, back = null;
{
  const P = samples[iCal];
  for (let k = 0; k < P.length; k += 3) {
    if (!low || P[k + 1] < low[1]) low = [P[k], P[k + 1], P[k + 2]];
    if (!back || P[k + 2] < back[2]) back = [P[k], P[k + 1], P[k + 2]];
  }
}
const heelPad = { under: low[1] - H / 2 - skinBelow(low[0], low[2]), behind: back[2] - H / 2 - skinBehind(back[0], back[1]), low, back };
check(heelPad.under >= 0.05 && heelPad.under <= 0.08, `heel pad under the tuberosity ${heelPad.under.toFixed(3)} L, want 0.05-0.08`);
check(heelPad.behind >= 0.02 && heelPad.behind <= 0.035, `heel pad behind the tuberosity ${heelPad.behind.toFixed(3)} L, want 0.02-0.035`);

const ballPad = heads.map(({ ray, head }) => {
  const i = BONE_IDS.indexOf(`metatarsal${ray}`);
  const P = samples[i];
  let best = null;
  for (let k = 0; k < P.length; k += 3) {
    const dz = P[k + 2] - head[2], dx = P[k] - head[0];
    if (dz * dz + dx * dx > 0.03 * 0.03) continue;
    if (!best || P[k + 1] < best[1]) best = [P[k], P[k + 1], P[k + 2]];
  }
  const pad = best[1] - H / 2 - skinBelow(best[0], best[2]);
  check(pad >= 0.03 && pad <= 0.05, `soft tissue under metatarsal head ${ray}: ${pad.toFixed(3)} L, want 0.03-0.05`);
  return { ray, pad, padMm: mm(pad), at: best };
});
const sesPad = ['sesamoidMedial', 'sesamoidLateral'].map((id) => {
  const b = perBone[BONE_IDS.indexOf(id)];
  const P = samples[BONE_IDS.indexOf(id)];
  let best = null;
  for (let k = 0; k < P.length; k += 3) if (!best || P[k + 1] < best[1]) best = [P[k], P[k + 1], P[k + 2]];
  return { id, pad: best[1] - H / 2 - skinBelow(best[0], best[2]) };
});

const bone = (id) => perBone[BONE_IDS.indexOf(id)];
const rel = {};
rel.calcaneusLength = bone('calcaneus').hi[2] - bone('calcaneus').lo[2] + H;
check(rel.calcaneusLength >= 0.3 && rel.calcaneusLength <= 0.34, `calcaneus length ${rel.calcaneusLength.toFixed(3)} L, want 0.30-0.34`);
rel.ankleFromHeel = Lm['joint.ankle'][2] - skinBehind(0, 0.1);
check(rel.ankleFromHeel >= 0.24 && rel.ankleFromHeel <= 0.28, `ankle centre ${rel.ankleFromHeel.toFixed(3)} L from the heel, want 0.24-0.28`);
rel.largest = [...perBone].sort((a, b) => b.volume - a.volume).filter((b) => !['tibia', 'fibula'].includes(b.id))[0].id;
check(rel.largest === 'calcaneus', `largest foot bone is ${rel.largest}, want calcaneus`);
// medial arch: the navicular is its high point (plantar surface highest along the medial column)
rel.medialArchLow = Object.fromEntries(['calcaneus', 'talus', 'navicular', 'cuneiformMedial', 'metatarsal1'].map((id) => [id, bone(id).lo[1]]));
check(bone('navicular').centroid[1] > bone('cuneiformMedial').centroid[1] && bone('navicular').lo[1] > bone('cuneiformMedial').lo[1] - 0.02, 'navicular should be the high point of the medial arch');
check(bone('cuboid').centroid[1] < bone('navicular').centroid[1], 'cuboid should lie lower than the navicular');
rel.cuneiformFront = { medial: bone('cuneiformMedial').hi[2], intermediate: bone('cuneiformIntermediate').hi[2], lateral: bone('cuneiformLateral').hi[2] };
check(rel.cuneiformFront.medial > rel.cuneiformFront.lateral && rel.cuneiformFront.medial > rel.cuneiformFront.intermediate, 'medial cuneiform should reach farthest forward');
rel.cuneiformLength = { medial: bone('cuneiformMedial').length, intermediate: bone('cuneiformIntermediate').hi[2] - bone('cuneiformIntermediate').lo[2], lateral: bone('cuneiformLateral').hi[2] - bone('cuneiformLateral').lo[2] };
check(rel.cuneiformLength.intermediate < rel.cuneiformLength.lateral, 'intermediate cuneiform should be the shortest');
rel.m2Recess = rel.cuneiformFront.medial - rel.cuneiformFront.intermediate;
rel.cuneiformTop = { medial: bone('cuneiformMedial').hi[1], intermediate: bone('cuneiformIntermediate').hi[1], lateral: bone('cuneiformLateral').hi[1], cuboid: bone('cuboid').hi[1] };
check(rel.cuneiformTop.intermediate >= Math.max(rel.cuneiformTop.medial, rel.cuneiformTop.lateral, rel.cuneiformTop.cuboid) - 0.002, 'intermediate cuneiform should be the top of the transverse arch');
const metL = [1, 2, 3, 4, 5].map((k) => bone(`metatarsal${k}`).length);
const metV = [1, 2, 3, 4, 5].map((k) => bone(`metatarsal${k}`).volume / bone(`metatarsal${k}`).length);
check(metL[0] === Math.min(...metL), 'first metatarsal should be the shortest');
check(metL[1] === Math.max(...metL), 'second metatarsal should be the longest');
check(metV[0] > 1.8 * Math.max(...metV.slice(1)), 'first metatarsal should be by far the thickest');
const PH = {
  phalanxProximal1: [0.11, 0.12], phalanxDistal1: [0.08, 0.09],
  phalanxProximal2: [0.09, 0.102], phalanxProximal3: [0.085, 0.097], phalanxProximal4: [0.082, 0.093], phalanxProximal5: [0.078, 0.088],
  phalanxMiddle2: [0.04, 0.05], phalanxMiddle3: [0.036, 0.046], phalanxMiddle4: [0.033, 0.042], phalanxMiddle5: [0.029, 0.038],
  phalanxDistal2: [0.033, 0.04], phalanxDistal3: [0.031, 0.039], phalanxDistal4: [0.03, 0.038], phalanxDistal5: [0.029, 0.036],
};
for (const [id, [a, b]] of Object.entries(PH)) {
  const l = bone(id).length;
  check(l >= a - 0.002 && l <= b + 0.002, `${id} length ${l.toFixed(3)} L, want ${a}-${b}`);
}
check(BONE_IDS.length === 30, `body count ${BONE_IDS.length}, want 30`);
for (const b of perBone) check(b.margin >= 0.012, `${b.id} is ${b.margin.toFixed(4)} L inside the skin at ${b.marginAt.map((v) => v.toFixed(3)).join(',')}, want >= 0.012`);
rel.topOfModel = Math.max(...perBone.map((b) => b.hi[1]));

/* ---------- state examples ---------- */
const examples = [];
if (!args.includes('--quick')) {
  const P0 = Lm;
  for (const ex of EXAMPLES) {
    const p = makePhantom(ex.state);
    const L2 = p.landmarks;
    const r = { name: ex.name };
    if (ex.expect.hva != null) {
      r.hva = hva(L2);
      r.ima12 = ima(L2);
      check(Math.abs(r.hva - ex.expect.hva) <= 1, `${ex.name}: HVA ${r.hva.toFixed(1)}, want ${ex.expect.hva}`);
    }
    if (ex.expect.pipFlex2 != null) {
      const a0 = lineAngle(P0['phalanxProximal2.axisProximal'], P0['phalanxProximal2.axisDistal'], P0['phalanxMiddle2.axisProximal'], P0['phalanxMiddle2.axisDistal'], 'lat');
      const a1 = lineAngle(L2['phalanxProximal2.axisProximal'], L2['phalanxProximal2.axisDistal'], L2['phalanxMiddle2.axisProximal'], L2['phalanxMiddle2.axisDistal'], 'lat');
      r.pipFlexion = -(a1 - a0);
      r.pipAngleRest = -a0;
      r.pipAngle = -a1;
      check(Math.abs(r.pipFlexion - ex.expect.pipFlex2) <= 1, `${ex.name}: PIP flexion ${r.pipFlexion.toFixed(1)}, want ${ex.expect.pipFlex2}`);
      // the middle phalanx base stays on the proximal head: gap check
      const i1 = BONE_IDS.indexOf('phalanxProximal2'), i2 = BONE_IDS.indexOf('phalanxMiddle2');
      const f1 = p.sdf.phalanxProximal2, f2 = p.sdf.phalanxMiddle2;
      let best = Infinity;
      const c = L2['phalanxMiddle2.base'];
      for (let x = c[0] - 0.02; x <= c[0] + 0.02; x += 0.001)
        for (let y = c[1] - 0.025; y <= c[1] + 0.025; y += 0.001)
          for (let z = c[2] - 0.025; z <= c[2] + 0.025; z += 0.001) best = Math.min(best, f1(x, y, z) + f2(x, y, z));
      r.pipGap = best;
      check(best >= 0.004 && best <= 0.012, `${ex.name}: PIP joint gap ${best.toFixed(4)} L after flexion`);
    }
    if (ex.expect.shiftMm != null) {
      const d = [0, 1, 2].map((k) => L2.metatarsalHead1[k] - P0.metatarsalHead1[k]);
      r.headShiftMm = d.map((v) => r2(mm(v), 2));
      r.lateralShiftMm = -mm(d[0]);
      check(Math.abs(r.lateralShiftMm - ex.expect.shiftMm) < 0.05, `${ex.name}: head shift ${r.lateralShiftMm.toFixed(2)} mm, want ${ex.expect.shiftMm}`);
      r.ima12 = ima(L2);
    }
    if (ex.expect.screws != null) {
      r.screws = p.structures.filter((s) => s.group === 'hardware').length;
      check(r.screws === ex.expect.screws, `${ex.name}: ${r.screws} screws, want ${ex.expect.screws}`);
      // fraction of the screw shaft inside bone
      const hw = p.sdf.hardware0;
      let inBone = 0, total = 0;
      const ex2 = EXAMPLES.find((e) => e.name === ex.name).state.hardware[0];
      for (let s = 0.05; s <= 0.95; s += 0.05) {
        const q = [0, 1, 2].map((k) => ex2.from[k] + (ex2.to[k] - ex2.from[k]) * s);
        total++;
        if (p.sdf.metatarsal1(q[0], q[1], q[2]) < 0 || hw(q[0], q[1], q[2]) < 0) {
          const out = {};
          p.query(q[0], q[1], q[2], out);
          if (out.tissue === 28) inBone++;
        }
      }
      r.screwPointsMetal = `${inBone}/${total}`;
    }
    examples.push(r);
  }
}

/* ---------- report ---------- */
const report = {
  units: 'L (foot length = 260 mm) unless noted',
  h: H,
  bodies: { count: BONE_IDS.length, names: BONE_INFO.map((b) => `${b.id}: ${b.name}`) },
  bones: perBone.map((b) => ({ id: b.id, name: b.name, length: r2(b.length), lengthMm: r2(mm(b.length), 1), volumeCm3: r2(b.volume * (260 ** 3) / 1000, 2), skinMargin: r2(b.margin), skinMarginMm: r2(mm(b.margin), 1), marginAt: b.marginAt.map((v) => r2(v)), centroid: b.centroid.map((v) => r2(v)) })),
  gaps: gaps.map((g) => ({ ...g, gap: r2(g.gap), gapMm: r2(g.gapMm, 2), at: g.at?.map((v) => r2(v)) })),
  collisions,
  angles: {
    calcanealInclinationDeg: r2(angles.calcanealInclination.deg, 1),
    boehlerDeg: r2(angles.boehler.deg, 1),
    boehlerPoints: { tuberosity: angles.boehler.tub.map((v) => r2(v)), posteriorFacet: angles.boehler.fac.map((v) => r2(v)), anteriorProcess: angles.boehler.ant.map((v) => r2(v)) },
    m1DeclinationDeg: r2(angles.m1Declination, 1),
    talusFirstMetatarsalLateralDeg: r2(angles.talusM1Lateral, 1),
    halluxValgusDeg: r2(angles.hva, 1),
    intermetatarsal12Deg: r2(angles.ima12, 1),
  },
  metatarsalHeads: heads.map((h) => ({ ray: h.ray, head: h.head.map((v) => r2(v)), base: h.base.map((v) => r2(v)) })),
  malleoli: { medialTip: mal.medial.map((v) => r2(v)), lateralTip: mal.lateral.map((v) => r2(v)), lateralBelowMedial: r2(malDrop), lateralBelowMedialMm: r2(mm(malDrop), 1), lateralBehindMedial: r2(mal.medial[2] - mal.lateral[2]) },
  pads: {
    heelUnder: r2(heelPad.under), heelUnderMm: r2(mm(heelPad.under), 1), heelBehind: r2(heelPad.behind), heelBehindMm: r2(mm(heelPad.behind), 1),
    ball: ballPad.map((b) => ({ ray: b.ray, pad: r2(b.pad), padMm: r2(b.padMm, 1) })),
    sesamoids: sesPad.map((s) => ({ id: s.id, pad: r2(s.pad), padMm: r2(mm(s.pad), 1) })),
  },
  relations: { ...rel, metatarsalLengths: metL.map((v) => r2(v)), metatarsalMeanSection: metV.map((v) => r2(v * 1e4, 2)) },
  examples,
  failures,
  ms: Date.now() - t0,
};
writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 1));

/* ---------- table ---------- */
const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);
console.log(`\n${pad('#', 3)}${pad('bone', 24)}${lpad('length L', 9)}${lpad('mm', 7)}${lpad('vol cm3', 9)}${lpad('skin L', 8)}${lpad('mm', 6)}`);
perBone.forEach((b, i) => console.log(`${pad(i + 1, 3)}${pad(b.id, 24)}${lpad(b.length.toFixed(3), 9)}${lpad(mm(b.length).toFixed(1), 7)}${lpad((b.volume * 260 ** 3 / 1000).toFixed(2), 9)}${lpad(b.margin.toFixed(3), 8)}${lpad(mm(b.margin).toFixed(1), 6)}${b.margin < 0.012 ? '  << margin' : ''}`));
console.log('\nneighbour gaps (L, mm):');
for (const g of gaps.sort((a, b) => a.gap - b.gap)) console.log(`  ${pad(`${g.a} - ${g.b}`, 48)}${lpad(g.gap.toFixed(4), 8)}${lpad(g.gapMm.toFixed(1), 6)}${g.ok ? '' : '  <<'}`);
if (collisions.length) console.log('\ncontacts between non-neighbours:', collisions.map((c) => `${c.a}-${c.b} ${c.gap.toFixed(4)}`).join(', '));
console.log('\nangles (deg):');
for (const [k, v] of Object.entries(report.angles)) console.log(`  ${pad(k, 34)}${lpad(v, 7)}`);
console.log('\nmetatarsal heads (x, y, z):');
for (const h of report.metatarsalHeads) console.log(`  ${h.ray}: ${h.head.join(', ')}`);
console.log(`\nmalleoli: medial tip ${report.malleoli.medialTip.join(', ')}; lateral tip ${report.malleoli.lateralTip.join(', ')}; lateral ${report.malleoli.lateralBelowMedial} L (${report.malleoli.lateralBelowMedialMm} mm) lower, ${report.malleoli.lateralBehindMedial} L farther back`);
console.log(`pads: heel under ${report.pads.heelUnder} L (${report.pads.heelUnderMm} mm), behind ${report.pads.heelBehind} L (${report.pads.heelBehindMm} mm); ball ${report.pads.ball.map((b) => `${b.ray}: ${b.pad} (${b.padMm} mm)`).join(', ')}; sesamoids ${report.pads.sesamoids.map((s) => `${s.pad} (${s.padMm} mm)`).join(', ')}`);
console.log(`relations: calcaneus ${rel.calcaneusLength.toFixed(3)} L, ankle centre ${rel.ankleFromHeel.toFixed(3)} L from the heel, M2 recess ${rel.m2Recess.toFixed(3)} L, top of model ${rel.topOfModel.toFixed(3)} L`);
console.log(`metatarsal lengths ${metL.map((v) => v.toFixed(3)).join(', ')}; mean sections ${metV.map((v) => (v * 1e4).toFixed(2)).join(', ')} e-4 L2`);
for (const e of examples) console.log(`example ${e.name}: ${JSON.stringify(e)}`);
console.log(`\n${failures.length ? `${failures.length} FAILED:` : 'all checks passed'}`);
for (const f of failures) console.log(`  - ${f}`);
console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s; report ${join(OUT, 'report.json')})`);
process.exit(failures.length ? 1 : 0);
