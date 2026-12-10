/* Radiograph simulator: digitally reconstructed radiographs (DRR) from the label volume.
 *
 * Point source at 100 cm source-to-image distance; each detector pixel integrates linear
 * attenuation along the ray from the source (trilinear sampling of an attenuation volume built
 * from the labels with partial-volume mixing and a trabecular texture in cancellous bone). The
 * detector adds scatter, quantum noise, a log response, digital-radiography style processing
 * (large-kernel range compression and mild unsharp masking) and a film-like characteristic
 * curve. Overlapping bones add, joint spaces read as dark gaps.
 *
 * Approximation: the phantom ends a little above the ankle. The leg above it is its top cross-section
 * extruded upwards (constant girth, no calf muscle), ending in a soft fade at a per-view
 * height: past the field edge on the ankle and lateral views, lower on the foot views whose
 * angled rays would otherwise cross the whole leg, and just above the plafond on the seated
 * medial oblique, where the bent knee carries the leg out of the beam (see `leg` in VIEWS).
 *
 * Display conventions: every view is shown as seen from the tube, as on a standard film. Right
 * foot: dorsoplantar, medial oblique and calcaneal axial with the toes (the front of the foot) up
 * and the hallux / medial side on the viewer's left; ankle AP and mortise as if facing the patient
 * (medial malleolus on the viewer's right); laterals are mediolateral projections with anterior to
 * the viewer's left; the sesamoid axial is seen from the toes, dorsal up, medial on the viewer's right.
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { extrusionTop } from './slices.mjs';
import {
  XRAY_MU, MM, L_MM, lut, v3, rotate, blur, blurXY, clamp, smoothstep, mulberry32, gaussian, hashSeed, trabecular,
} from './common.mjs';

const DEG = Math.PI / 180;
export const SID_MM = 1000;

/** Find a landmark by any of several candidate names (substring match), else the fallback. */
export function landmark(phantom, names, fallback) {
  const L = phantom.landmarks || {};
  for (const n of names) if (L[n]) return L[n];
  const keys = Object.keys(L);
  for (const n of names) {
    const re = new RegExp(n.replace(/[-_ ]/g, '.?'), 'i');
    const k = keys.find((kk) => re.test(kk));
    if (k) return L[k];
  }
  return fallback;
}

/** The radiographic views (spec 3.3). Each returns a projection geometry for the phantom.
 * `fit` lists landmarks whose projected bounding box is centred in the field (the collimated
 * field is moved, the central ray is not), `fitAxes` limits the centring to u and/or v. */
/** Detector look of the ankle views (and the Harris axial, whose rays also cross the leg). */
const ANKLE_LOOK = { bandComp: 0.6, d0: 3.1, width: 1.8, levelMax: 3.6, levelTau: 3.0, compA: 2.2 };

export const VIEWS = {
  'foot-dp': {
    label: 'Foot, dorsoplantar (AP), weight-bearing, 15° cranial tube angle',
    region: 'foot', fieldMm: [150, 290], pixelMm: 0.25,
    // rays angled 15° towards the heel cross the leg over a long path: the leg fades out over the
    // 14 mm just above the plafond (as if collimated to the foot), so its shadow over
    // the hindfoot has no edge and nothing of it ends behind the heel; the hindfoot overlap keeps
    // most of its local contrast (strong large-scale compression), so the talar head, the
    // calcaneocuboid joint and the outlines of the talus and calcaneus read through it; the range
    // compression works on a 12 mm scale, so the talus-calcaneus overlap (about 25 mm across) is
    // held below the shoulder of the curve as a grey with its internal outlines, not a white plateau
    // (the fade is low and short: rays reaching the detector behind the heel climb forward through
    // the back of the ankle, so a leg kept higher would lay a box of heel-cord and Kager shadow
    // behind the heel; collimated to the foot, only the malleoli tips overlap the talus); the field
    // is collimated a few millimetres behind the heel skin (detector z), as in practice, so the heel
    // cord and the back of the ankle, which the tilted rays carry behind the heel, stay out of it
    leg: { top: 0.315, fadeMm: 14 }, collimate: { n: [0, 0, 1], min: -0.06, edgeMm: 2 }, look: { bandComp: 0.8, levelMax: 3.4, levelTau: 3.0, detail: 1.0, unsharp: 0.18, rangeMm: 12, compA: 2.6 },
    fit: ['calcanealTuberosityPosterior', 'phalanxDistal1.tip', 'phalanxDistal2.tip', 'phalanxDistal5.tip', 'metatarsalHead5', 'metatarsalHead1', 'fifthMetatarsalStyloid', 'medialMalleolusTip'],
    geometry(P) {
      const target = landmark(P, ['metatarsalBase2', 'joint.tmt2', 'metatarsal-2-base'], [0.03, 0.15, 0.47]);
      const dir = v3.norm([0, -Math.cos(15 * DEG), -Math.sin(15 * DEG)]);
      // seen from the tube, toes up: the hallux (medial, +x) on the viewer's left
      return floorDetector(target, dir, { u: [-1, 0, 0], v: [0, 0, -1], center: null });
    },
  },
  'foot-lat': {
    label: 'Foot, lateral, weight-bearing (mediolateral)',
    region: 'foot', fieldMm: [330, 210], pixelMm: 0.275, leg: { top: 0.95, fadeMm: 40 }, look: { softDetail: 1.6, softClamp: 0.11, unsharp: 0.2 },
    fit: ['calcanealTuberosityPosterior', 'phalanxDistal1.tip', 'phalanxDistal2.tip', 'medialCalcanealTubercle'],
    fitAxes: 'u',
    geometry(P) {
      const target = landmark(P, ['joint.naviculocuneiform', 'navicularTuberosity'], [0.0, 0.13, 0.45]);
      // the floor sits ~20 mm above the lower edge of the field
      const g = wallDetector(target, [-1, 0, 0], { u: [0, 0, -1], v: [0, -1, 0], plane: -0.24, centerUV: null });
      g.detCenter = [g.detCenter[0], (210 / 2 - 20) * MM, g.detCenter[2]];
      return g;
    },
  },
  'foot-obl': {
    label: 'Foot, medial oblique 35°',
    // taken seated with the knee bent, so the leg rises behind the heel rather than across the
    // beam: the standing phantom's leg is faded out from just above the plafond (no tibial shaft
    // projected sideways over the hindfoot); as on the DP, the range compression on a 12 mm scale
    // keeps the talus-calcaneus overlap a grey with its outlines, not a white oval
    region: 'foot', fieldMm: [140, 290], pixelMm: 0.25, leg: { top: 0.4, fadeMm: 30 }, look: { bandComp: 0.8, levelMax: 3.4, levelTau: 3.0, detail: 1.0, unsharp: 0.18, rangeMm: 12, compA: 2.6 },
    fit: ['calcanealTuberosityPosterior', 'phalanxDistal1.tip', 'phalanxDistal2.tip', 'phalanxDistal5.tip', 'metatarsalHead1', 'metatarsalHead5', 'fifthMetatarsalStyloid', 'medialCalcanealTubercle'],
    geometry(P) {
      const target = landmark(P, ['joint.cuneocuboid', 'cuboidTuberosity'], [-0.02, 0.12, 0.45]);
      const th = 35 * DEG;
      // the foot is turned medially 35° on the cassette: the beam sees it from dorsolateral
      const dir = v3.norm([Math.sin(th), -Math.cos(th), 0]);
      // seen from the tube, toes up: the medial border on the viewer's left
      const u = v3.norm([-Math.cos(th), -Math.sin(th), 0]);
      // detector behind the whole foot (the medial forefoot lies up to 0.19 L past the target)
      return obliqueDetector(target, dir, u, [0, 0, -1], 0.3, null);
    },
  },
  'ankle-ap': {
    label: 'Ankle, AP, weight-bearing',
    // the ankle views are shown at a lower level than the foot views (the distal tibia and the
    // overlap of the fibula would otherwise burn out): toe of the curve moved up, a wider curve
    region: 'ankle', fieldMm: [160, 190], pixelMm: 0.2, leg: { top: 1.0, fadeMm: 30 }, look: ANKLE_LOOK,
    geometry(P) {
      const target = ankleCentre(P);
      const g = wallDetector(target, [0, 0, -1], { u: [1, 0, 0], v: [0, -1, 0], plane: -0.06, centerUV: null });
      g.detCenter = [g.detCenter[0], target[1] + 48 * MM, g.detCenter[2]];
      return g;
    },
  },
  'ankle-mortise': {
    label: 'Ankle, mortise (internal rotation until the intermalleolar line is parallel to the detector)',
    region: 'ankle', fieldMm: [160, 190], pixelMm: 0.2, leg: { top: 1.0, fadeMm: 30 }, look: ANKLE_LOOK,
    geometry(P) {
      const target = ankleCentre(P);
      const ang = VIEWS['ankle-mortise'].angle(P);
      const dir = rotate([0, 0, -1], [0, 1, 0], -ang * DEG);
      const u = rotate([1, 0, 0], [0, 1, 0], -ang * DEG);
      const g = obliqueDetector(target, v3.norm(dir), v3.norm(u), [0, -1, 0], 0.3, null);
      g.detCenter = [g.detCenter[0], target[1] + 48 * MM, g.detCenter[2]];
      return g;
    },
    angle(P) {
      const mm = landmark(P, ['medialMalleolusTip', 'medial-malleolus'], [0.075, 0.23, 0.27]);
      const lm = landmark(P, ['lateralMalleolusTip', 'lateral-malleolus'], [-0.075, 0.2, 0.235]);
      return clamp(Math.atan2(mm[2] - lm[2], mm[0] - lm[0]) / DEG, 8, 20);
    },
  },
  'ankle-lat': {
    label: 'Ankle, lateral (mediolateral)',
    region: 'ankle', fieldMm: [200, 200], pixelMm: 0.2, leg: { top: 1.0, fadeMm: 30 }, look: { levelMax: 3.4, levelTau: 2.9, softDetail: 2.5, softClamp: 0.13, unsharp: 0.24 },
    fit: ['calcanealTuberosityPosterior', 'talarHead', 'joint.calcaneocuboid', 'navicularTuberosity'],
    fitAxes: 'u',
    geometry(P) {
      const target = ankleCentre(P);
      const g = wallDetector(target, [-1, 0, 0], { u: [0, 0, -1], v: [0, -1, 0], plane: -0.24, centerUV: null });
      g.detCenter = [g.detCenter[0], target[1] + 25 * MM, g.detCenter[2]];
      return g;
    },
  },
  'sesamoid-axial': {
    label: 'Forefoot, sesamoid axial (tangential to the metatarsal heads)',
    region: 'forefoot', fieldMm: [130, 80], pixelMm: 0.15, look: { aaMm: [0, 0.38] },
    fit: ['metatarsalHead1', 'metatarsalHead5', 'sesamoidMedial', 'metatarsalHeadPlantar1', 'metatarsalHeadPlantar5'],
    geometry(P) {
      const head1 = landmark(P, ['metatarsalHead1', 'metatarsal-1-head'], [0.115, 0.05, 0.71]);
      // the toes are dorsiflexed and the beam runs from the toes towards the heel almost along the
      // floor (rising 2°): about 19° to the first metatarsal (which declines about 21°), tangential
      // to the plantar surface of the heads and the sesamoid facets, so the sesamoids show in their
      // grooves either side of the crista with the joint line between them and the head, and the
      // shafts climb away behind the heads instead of being seen end-on through them
      const rise = 2 * DEG;
      const dir = v3.norm([0, Math.sin(rise), -Math.cos(rise)]);
      const target = [0.0, 14 * MM, head1[2]];
      // seen from the toes (the tube side): image up = dorsal, medial on the viewer's right
      const g = obliqueDetector(target, dir, [1, 0, 0], v3.norm(v3.cross(dir, [1, 0, 0])), 0.3, null);
      // the toes are dorsiflexed out of the beam and the heel is lifted in the real projection:
      // integrate a slab from 70 mm behind the first head (ramped over 30 mm, so the shafts fade out
      // with no cut edge and neither the bases nor the tarsus overlap) to just short of each
      // metatarsophalangeal joint (a distal limit that follows the metatarsal parabola, ramped over
      // 3 mm, so no phalanx lies over the heads)
      const heads = [1, 2, 3, 4, 5].map((k) => landmark(P, [`metatarsalHead${k}`], null)).filter(Boolean);
      const RB = [10.4, 7.6, 7.3, 7.1, 6.8];
      const maxPts = heads.map((h, k) => [h[0], h[2] + (RB[k] - 1.5) * MM]).sort((a, b) => a[0] - b[0]);
      const zMax = maxPts.length ? Math.max(...maxPts.map((q) => q[1])) : head1[2] + 9 * MM;
      g.slab = { n: [0, 0, 1], min: head1[2] - 70 * MM, max: zMax, ramp: 30 * MM, rampMax: 3 * MM, maxPts };
      return g;
    },
  },
  'calcaneal-axial': {
    label: 'Hindfoot, calcaneal axial (Harris), weight-bearing, 45°',
    region: 'hindfoot', fieldMm: [110, 160], pixelMm: 0.15, leg: { top: 0.42, fadeMm: 30 }, look: { ...ANKLE_LOOK, bandComp: 0.6 },
    fit: ['calcanealTuberosityLower', 'calcanealTuberosityPosterior', 'sustentaculumTali', 'peronealTubercle', 'joint.subtalarPosterior', 'medialCalcanealTubercle'],
    geometry(P) {
      const a = landmark(P, ['calcanealTuberosityMiddle'], [-0.005, 0.05, 0.03]);
      const b = landmark(P, ['joint.subtalarPosterior', 'sustentaculumTali'], [0.0, 0.12, 0.17]);
      const target = v3.mul(v3.add(a, b), 0.5);
      const dir = v3.norm([0, -Math.sin(45 * DEG), Math.cos(45 * DEG)]);
      // seen from the tube behind the heel, front of the foot up: medial on the viewer's left
      return floorDetector(target, dir, { u: [-1, 0, 0], v: [0, 0, -1], center: null });
    },
  },
};

function ankleCentre(P) {
  const a = landmark(P, ['joint.ankle', 'talarDomeTop', 'ankle-joint-centre'], null);
  if (a) return a;
  return [0.0, 0.27, 0.25];
}

/** Move the detector centre in its plane so the projected bounding box of `names` is centred. */
function fitField(P, g, view, pixelMm) {
  if (!view.fit) return g;
  const pts = view.fit.map((n) => landmark(P, [n], null)).filter(Boolean);
  if (pts.length < 2) return g;
  const pr = projector(g, view.fieldMm, pixelMm);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of pts) {
    const [x, y] = pr.project(p);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const axes = view.fitAxes || 'uv';
  const du = axes.includes('u') ? ((x0 + x1) / 2 - (pr.w / 2 - 0.5)) * pixelMm * MM : 0;
  const dv = axes.includes('v') ? ((y0 + y1) / 2 - (pr.h / 2 - 0.5)) * pixelMm * MM : 0;
  return { ...g, detCenter: v3.add(g.detCenter, v3.add(v3.mul(pr.U, du), v3.mul(pr.V, dv))) };
}

/** Detector on the floor (cassette under the foot), central ray through target along dir. */
function floorDetector(target, dir, { u, v, center }) {
  const yDet = -0.004;
  const t = (target[1] - yDet) / -dir[1];
  const hit = v3.add(target, v3.mul(dir, t));
  const sid = SID_MM / L_MM;
  const source = v3.sub(hit, v3.mul(dir, sid));
  const c = center ? [center[0], yDet, center[1]] : hit;
  return { source, detCenter: c, detU: u, detV: v, detN: [0, 1, 0], dir };
}

/** Detector on a vertical wall plane (x = plane for laterals, z = plane for AP). */
function wallDetector(target, dir, { u, v, plane, centerUV, centerY }) {
  const axis = Math.abs(dir[0]) > 0.5 ? 0 : 2;
  const t = (plane - target[axis]) / dir[axis];
  const hit = v3.add(target, v3.mul(dir, t));
  const sid = SID_MM / L_MM;
  const source = v3.sub(hit, v3.mul(dir, sid));
  let c = hit;
  if (centerUV) c = axis === 0 ? [plane, centerUV[1], centerUV[0]] : [centerUV[0], centerUV[1], plane];
  else if (centerY != null) c = axis === 0 ? [plane, Math.max(hit[1], centerY), hit[2]] : [hit[0], Math.max(hit[1], centerY), plane];
  const n = [0, 0, 0];
  n[axis] = -Math.sign(dir[axis]);
  return { source, detCenter: c, detU: u, detV: v, detN: n, dir };
}

/** Detector perpendicular to the central ray, at distance `behind` (model units) past target. */
function obliqueDetector(target, dir, u, v, behind, center2 = null, centerY = null) {
  const hit = v3.add(target, v3.mul(dir, behind));
  const sid = SID_MM / L_MM;
  const source = v3.sub(hit, v3.mul(dir, sid));
  const n = v3.mul(dir, -1);
  let c = hit;
  if (center2) {
    // shift the field centre along v so the foot fits: centre given as [along u (model), along -v (z)]
    const d = v3.sub([center2[0], hit[1], center2[1]], hit);
    c = v3.add(hit, v3.add(v3.mul(u, v3.dot(d, u)), v3.mul(v, v3.dot(d, v))));
  }
  if (centerY != null && c[1] < centerY) c = [c[0], centerY, c[2]];
  return { source, detCenter: c, detU: v3.norm(u), detV: v3.norm(v), detN: n, dir };
}

/** Pixel layout and projection functions for a view geometry. */
export function projector(g, fieldMm, pixelMm) {
  const w = Math.round(fieldMm[0] / pixelMm), h = Math.round(fieldMm[1] / pixelMm);
  const pm = pixelMm / L_MM;
  // make detU/detV orthogonal to the detector normal
  const N = v3.norm(g.detN);
  let U = v3.norm(v3.sub(g.detU, v3.mul(N, v3.dot(g.detU, N))));
  let V = v3.norm(v3.sub(g.detV, v3.mul(N, v3.dot(g.detV, N))));
  V = v3.norm(v3.sub(V, v3.mul(U, v3.dot(V, U))));
  const pixelPos = (px, py) => v3.add(g.detCenter, v3.add(v3.mul(U, (px + 0.5 - w / 2) * pm), v3.mul(V, (py + 0.5 - h / 2) * pm)));
  /** Project a model point to detector pixel coordinates (through the source). */
  const project = (p) => {
    const d = v3.sub(p, g.source);
    const denom = v3.dot(d, N);
    const t = v3.dot(v3.sub(g.detCenter, g.source), N) / denom;
    const hit = v3.add(g.source, v3.mul(d, t));
    const r = v3.sub(hit, g.detCenter);
    return [v3.dot(r, U) / pm + w / 2 - 0.5, v3.dot(r, V) / pm + h / 2 - 0.5];
  };
  const magnification = (p) => {
    const sod = v3.dot(v3.sub(p, g.source), N);
    const sid = v3.dot(v3.sub(g.detCenter, g.source), N);
    return sid / sod;
  };
  return { w, h, pixelMm, U, V, N, pixelPos, project, magnification, source: g.source, slab: g.slab || null };
}

/* ---------- attenuation volume ---------- */

/** Trabecular modulation volume (0..255, 128 = mean) for voxels touching cancellous bone. */
export function trabecularVolume(vol, tissues, phantom) {
  if (vol._trab) return vol._trab;
  const { labels, labels2, dims, origin, h } = vol;
  const [nx, ny, nz] = dims;
  const out = new Uint8Array(labels.length).fill(128);
  const isC = new Uint8Array(256);
  for (let i = 0; i < 256; i++) isC[i] = tissues.cls[i] === 'cancellous' || tissues.cls[i] === 'marrowedema' ? 1 : 0;
  const fn = typeof phantom.trabecular === 'function' ? phantom.trabecular : null;
  if (vol.tex) {
    // the phantom's own trabecular density, baked with the labels
    for (let i = 0; i < out.length; i++) if (isC[labels[i]] || isC[labels2[i]]) out[i] = vol.tex[i];
    vol._trab = out;
    return out;
  }
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
    const o = (k * ny + j) * nx;
    for (let i = 0; i < nx; i++) {
      if (!isC[labels[o + i]] && !isC[labels2[o + i]]) continue;
      const x = origin[0] + i * h, y = origin[1] + j * h, z = origin[2] + k * h;
      const t = fn ? fn(x, y, z) : trabecular(x, y, z);
      out[o + i] = Math.round(clamp(t, 0, 1) * 255);
    }
  }
  vol._trab = out;
  return out;
}

/** Linear attenuation volume (per cm) in a SharedArrayBuffer, with trabecular texture. */
export function muVolume(vol, tissues, phantom) {
  if (vol._mu) return vol._mu;
  const table = lut(XRAY_MU, tissues, 0.34);
  const trab = trabecularVolume(vol, tissues, phantom);
  const isC = new Float32Array(256);
  for (let i = 0; i < 256; i++) isC[i] = tissues.cls[i] === 'cancellous' || tissues.cls[i] === 'marrowedema' ? 1 : 0;
  const { labels, labels2, frac } = vol;
  const N = labels.length;
  const sab = new SharedArrayBuffer(N * 4);
  const mu = new Float32Array(sab);
  const muMarrow = 0.3, muTrab = 2.0;
  for (let i = 0; i < N; i++) {
    const l1 = labels[i];
    if (l1 === 0 && frac[i] === 0) continue;
    const f = frac[i] / 255;
    const l2 = labels2[i];
    let a = table[l1], b = table[l2];
    if (isC[l1] || isC[l2]) {
      // bone volume fraction about 0.15..0.30 following the texture, going continuously to zero
      // (marrow) where the phantom thins the trabeculae out toward a medullary canal
      const tx = trab[i] / 255;
      const bv = 0.12 * Math.min(1, tx / 0.12) + 0.18 * tx;
      const mc = muMarrow * (1 - bv) + muTrab * bv;
      if (isC[l1]) a = mc;
      if (isC[l2]) b = mc;
    }
    mu[i] = a * (1 - f) + b * f;
  }
  vol._mu = mu;
  return mu;
}

/* ---------- ray integration (parallel) ---------- */

function integrateRows(job) {
  const { mu, dims, origin, h, w, rows, src, det, U, V, pm, slab, bbMin, bbMax, jTop, legEnd, legFade, col } = job;
  const [nx, ny, nz] = dims;
  const sxy = nx * ny;
  const out = new Float32Array(w * (rows[1] - rows[0]));
  const step = 0.6; // voxels
  const cmPerVoxel = (h * L_MM) / 10;
  for (let py = rows[0]; py < rows[1]; py++) {
    for (let px = 0; px < w; px++) {
      const a = (px + 0.5 - w / 2) * pm, b = (py + 0.5 - job.h2) * pm;
      const D = [det[0] + U[0] * a + V[0] * b, det[1] + U[1] * a + V[1] * b, det[2] + U[2] * a + V[2] * b];
      // ray in voxel space
      const ox = (src[0] - origin[0]) / h, oy = (src[1] - origin[1]) / h, oz = (src[2] - origin[2]) / h;
      let dx = (D[0] - src[0]) / h, dy = (D[1] - src[1]) / h, dz = (D[2] - src[2]) / h;
      const len = Math.hypot(dx, dy, dz);
      dx /= len; dy /= len; dz /= len;
      // clip to occupied box (the whole ray past the source: a detector plane that cut through
      // the foot would otherwise drop the tissue beyond it)
      let t0 = 0, t1 = Infinity;
      const o3 = [ox, oy, oz], d3 = [dx, dy, dz];
      let ok = true;
      for (let ax = 0; ax < 3 && ok; ax++) {
        if (Math.abs(d3[ax]) < 1e-12) { if (o3[ax] < bbMin[ax] || o3[ax] > bbMax[ax]) ok = false; continue; }
        let ta = (bbMin[ax] - o3[ax]) / d3[ax], tb = (bbMax[ax] - o3[ax]) / d3[ax];
        if (ta > tb) { const t = ta; ta = tb; tb = t; }
        if (ta > t0) t0 = ta;
        if (tb < t1) t1 = tb;
        if (t0 >= t1) ok = false;
      }
      let s0 = 0, ds = 0;
      const ramp = slab && slab.ramp ? slab.ramp : 0;
      // the far end may have its own (shorter) ramp, and its limit may vary with x (maxPts: [x, max]
      // pairs in model units, linearly interpolated, sorted by x)
      const rampMax = slab && slab.rampMax ? slab.rampMax : ramp;
      const maxPts = slab && slab.maxPts && slab.maxPts.length ? slab.maxPts : null;
      if (ok && slab) {
        // slab along a model-space normal: s = (p - 0) . n in model units, optionally with soft ends
        const sn = slab.n;
        s0 = (origin[0] + ox * h) * sn[0] + (origin[1] + oy * h) * sn[1] + (origin[2] + oz * h) * sn[2];
        ds = (dx * sn[0] + dy * sn[1] + dz * sn[2]) * h;
        if (Math.abs(ds) > 1e-12) {
          let ta = (slab.min - ramp - s0) / ds, tb = (slab.max + rampMax - s0) / ds;
          if (ta > tb) { const t = ta; ta = tb; tb = t; }
          if (ta > t0) t0 = ta;
          if (tb < t1) t1 = tb;
          if (t0 >= t1) ok = false;
        }
      }
      let sum = 0;
      if (ok) {
        // deterministic sub-step jitter breaks up stepping artefacts
        let hsh = Math.imul(px + 1, 73856093) ^ Math.imul(py + 1, 19349663);
        hsh = Math.imul(hsh ^ (hsh >>> 13), 1274126177);
        const jit = ((hsh >>> 0) / 4294967296) * step;
        for (let t = t0 + jit; t < t1; t += step) {
          const fx = ox + dx * t, fz = oz + dz * t;
          let fy = oy + dy * t;
          let wt = 1;
          // the leg fades out over legFade below legEnd (inside the phantom too, on views whose
          // patient position would carry the leg out of the beam); above the baked top the top
          // cross-section is extruded
          if (fy > legEnd - legFade) wt = fy >= legEnd ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * (fy - legEnd + legFade) / legFade);
          if (ramp > 0) {
            const s = s0 + ds * t;
            let mx = slab.max;
            if (maxPts) {
              const xm = origin[0] + fx * h;
              if (xm <= maxPts[0][0]) mx = maxPts[0][1];
              else if (xm >= maxPts[maxPts.length - 1][0]) mx = maxPts[maxPts.length - 1][1];
              else for (let q = 1; q < maxPts.length; q++) if (xm <= maxPts[q][0]) { const f = (xm - maxPts[q - 1][0]) / (maxPts[q][0] - maxPts[q - 1][0]); mx = maxPts[q - 1][1] + f * (maxPts[q][1] - maxPts[q - 1][1]); break; }
            }
            const e0 = (s - slab.min + ramp) / (2 * ramp), e1 = (mx + rampMax - s) / (2 * rampMax);
            const e = Math.min(e0, e1);
            if (e < 1) wt *= e <= 0 ? 0 : e * e * (3 - 2 * e);
          }
          if (fy > jTop) fy = jTop;
          const i = fx | 0, j = fy | 0, k = fz | 0;
          if (i < 0 || j < 0 || k < 0 || i >= nx - 1 || j >= ny - 1 || k >= nz - 1) continue;
          const ax = fx - i, ay = fy - j, az = fz - k;
          const o = k * sxy + j * nx + i;
          const c00 = mu[o] + (mu[o + 1] - mu[o]) * ax;
          const c10 = mu[o + nx] + (mu[o + nx + 1] - mu[o + nx]) * ax;
          const c01 = mu[o + sxy] + (mu[o + sxy + 1] - mu[o + sxy]) * ax;
          const c11 = mu[o + sxy + nx] + (mu[o + sxy + nx + 1] - mu[o + sxy + nx]) * ax;
          const c0 = c00 + (c10 - c00) * ay, c1 = c01 + (c11 - c01) * ay;
          sum += wt * (c0 + (c1 - c0) * az);
        }
      }
      let cw = 1;
      if (col) {
        // collimation: beyond the field edge on the detector (a model-space half-plane) no primary
        // beam arrives; the edge has a narrow penumbra
        const q = Math.min(1, Math.max(0, ((D[0] * col.n[0] + D[1] * col.n[1] + D[2] * col.n[2]) - col.min) / col.edge + 0.5));
        cw = q * q * (3 - 2 * q);
      }
      out[(py - rows[0]) * w + px] = sum * step * cmPerVoxel * cw;
    }
  }
  return out;
}

if (!isMainThread && workerData && workerData.drr) {
  const job = workerData.drr;
  job.mu = new Float32Array(job.muSab);
  const out = integrateRows(job);
  parentPort.postMessage(out, [out.buffer]);
}

/** Line integrals (attenuation, dimensionless) for every detector pixel. */
export async function lineIntegrals(vol, mu, proj, { threads = 3 } = {}) {
  const { w, h } = proj;
  const pm = proj.pixelMm / L_MM;
  const occ = vol.occupied;
  const bbMin = occ.lo.map((v) => Math.max(0, v - 1));
  const bbMax = occ.hi.map((v, i) => Math.min(vol.dims[i] - 1.001, v + 1));
  // the leg continues above the phantom top as its top cross-section extruded upwards, ending in
  // a soft fade at the view's leg height (proj.leg, model units): past the upper field edge for
  // the ankle views, lower for the angled foot views (see VIEWS)
  const jTop = (extrusionTop(vol) - vol.origin[1]) / vol.h;
  const leg = proj.leg || { top: 0.75, fadeMm: 40 };
  const legEnd = (leg.top - vol.origin[1]) / vol.h;
  const legFade = Math.max(1, leg.fadeMm * MM / vol.h);
  bbMax[1] = Math.max(bbMax[1], legEnd);
  const col = proj.collimate ? { n: proj.collimate.n, min: proj.collimate.min, edge: proj.collimate.edgeMm * MM } : null;
  const base = {
    muSab: mu.buffer, dims: vol.dims, origin: vol.origin, h: vol.h, w, h2: h / 2,
    src: proj.source, det: proj.pixelPos(w / 2 - 0.5, h / 2 - 0.5), U: proj.U, V: proj.V, pm, slab: proj.slab, bbMin, bbMax, jTop, legEnd, legFade, col,
  };
  const n = Math.max(1, Math.min(4, threads));
  const chunk = Math.ceil(h / n);
  const parts = await Promise.all(Array.from({ length: n }, (_, t) => new Promise((resolve, reject) => {
    const rows = [t * chunk, Math.min(h, (t + 1) * chunk)];
    if (rows[0] >= rows[1]) return resolve(new Float32Array(0));
    const wk = new Worker(fileURLToPath(import.meta.url), { workerData: { drr: { ...base, rows } } });
    wk.on('message', (m) => { resolve(m); wk.terminate(); });
    wk.on('error', reject);
  })));
  const out = new Float32Array(w * h);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

/* ---------- detector and processing ---------- */

/** Convert line integrals to a processed radiograph in [0, 1]. */
export function detector(L, w, h, pixelMm, { seed = 1, draft = false, photons = 24000, look = {}, thick = null } = {}) {
  const N = w * h;
  const rand = gaussian(mulberry32(seed));
  // look.aaMm [across, up]: anisotropic anti-alias of the line integrals, for views whose rays
  // graze thin cortex almost parallel to a voxel axis (the voxel staircase would show as fine
  // stripes across the shafts)
  if (look.aaMm) L = blurXY(L, w, h, look.aaMm[0] / pixelMm, look.aaMm[1] / pixelMm);
  // transmitted intensity with scatter (broad halo)
  const T = new Float32Array(N);
  for (let i = 0; i < N; i++) T[i] = Math.exp(-L[i]);
  const scat = blur(T, w, h, 12 / pixelMm);
  const sf = look.scatter ?? 0.1;
  // log signal (proportional to attenuation) with quantum noise: sigma_D = 1 / sqrt(photons * E)
  let D = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const e = Math.max(1e-7, T[i] * (1 - sf) + scat[i] * sf);
    const sd = Math.min(0.12, 1 / Math.sqrt(photons * e));
    D[i] = -Math.log(e) + sd * rand();
  }
  D = blur(D, w, h, 0.09 / pixelMm);
  // logarithmic compression of thick and overlapping regions: pointwise, or (look.bandComp) on
  // the large-scale component only, so detail inside a dense overlap keeps part of its contrast
  const ca = look.compA ?? 3.0, cs = look.compS ?? 2.0;
  const comp = (x) => (x > ca ? ca + cs * Math.log(1 + (x - ca) / cs) : x);
  let big;
  if (look.bandComp) {
    const bigRaw = blur(D, w, h, (look.rangeMm ?? 20) / pixelMm);
    const keep = look.bandComp;
    big = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const b0 = bigRaw[i], bc = comp(b0);
      const slope = b0 > ca ? 1 / (1 + (b0 - ca) / cs) : 1;
      D[i] = bc + (D[i] - b0) * Math.pow(slope, 1 - keep);
      big[i] = bc;
    }
  } else {
    for (let i = 0; i < N; i++) D[i] = comp(D[i]);
    big = blur(D, w, h, (look.rangeMm ?? 20) / pixelMm);
  }
  const small = blur(D, w, h, 1.2 / pixelMm);
  // unsharp mask: a broad (2.5 mm) and gentle edge enhancement
  const usBlur = blur(D, w, h, (look.unsharpMm ?? 2.5) / pixelMm);
  const us = look.unsharp ?? 0.3;
  const Lmax = look.levelMax ?? 3.1, tau = look.levelTau ?? 2.6;
  const out = new Float32Array(N);
  const D0 = look.d0 ?? 2.7, W = look.width ?? 1.5, detail = look.detail ?? 1.05;
  const toe = 1 / (1 + Math.exp((D0 / W) * 2.2));
  // any tissue in the beam is lifted off the air level (screen blend, saturating at about 1 cm of
  // soft tissue), so thin soft tissue next to bone stays a grey silhouette after the large-scale
  // level is taken out
  const lift = look.softLift ?? 0.3;
  // soft-tissue equalisation (look.softDetail, given the path length through the body, thick): the
  // mean attenuation coefficient along each ray shows tissue composition independent of the
  // thickness, so fat planes (Kager's triangle, the pre-Achilles fat) stand out from tendon and
  // muscle with no halo at the skin line. Its deviation from the local mean over soft-tissue rays
  // (12 mm) is added where the ray crosses no bone, limited to +-softClamp.
  let soft = null;
  if (look.softDetail && thick) {
    const mb = new Float32Array(N), wgt = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const t = thick[i];
      if (t <= 0.05) continue;
      const m = L[i] / t;
      // rays grazing the skin (under about 2 cm of tissue) are mostly skin: left out, so the
      // skin line gets no bright rim
      const ws = (1 - smoothstep(0.42, 0.6, m)) * smoothstep(0.8, 2.5, t);
      mb[i] = m * ws; wgt[i] = ws;
    }
    const num = blur(mb, w, h, 12 / pixelMm), den = blur(wgt, w, h, 12 / pixelMm);
    const c = look.softClamp ?? 0.08;
    soft = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      if (wgt[i] <= 0 || den[i] < 1e-3) continue;
      const dv = mb[i] / wgt[i] - num[i] / den[i];
      soft[i] = look.softDetail * wgt[i] * (dv < -c ? -c : dv > c ? c : dv);
    }
    // the equalisation acts on the large shapes (fat planes, tendon bands), not on fine detail
    soft = blur(soft, w, h, (look.softBlurMm ?? 1.5) / pixelMm);
  }
  for (let i = 0; i < N; i++) {
    // the large-scale level saturates (thin parts lifted, thick overlaps held below white) and the
    // local deviation from it is amplified, as in multi-scale radiograph processing
    const bb = big[i];
    const level = Lmax * (1 - Math.exp(-bb / tau));
    let d = level + detail * (D[i] - bb);
    // the edge enhancement acts inside the body only and is limited, so the skin line gets no
    // dark halo in the air and no bright overshoot
    const m = Math.min(D[i], usBlur[i]);
    const inBody = m <= 0.08 ? 0 : m >= 0.5 ? 1 : ((m - 0.08) / 0.42) ** 2 * (3 - 2 * (m - 0.08) / 0.42);
    const e = D[i] - usBlur[i];
    d += us * inBody * (e < -0.3 ? -0.3 : e > 0.3 ? 0.3 : e);
    // film-like characteristic curve: toe, linear part, shoulder
    const x = (d - D0) / W;
    let v = 1 / (1 + Math.exp(-x * 2.2));
    // the toe of the curve keeps air black
    v = clamp((v - toe) / (1 - toe), 0, 1);
    const f = lift * (1 - Math.exp(-Math.max(0, small[i]) / 0.4));
    out[i] = 1 - (1 - v) * (1 - f);
    if (soft) out[i] = clamp(out[i] + soft[i], 0, 1);
  }
  return out;
}

/** The projector (geometry and pixel layout) of a view, without rendering it. */
export function viewProjector(phantom, viewId, { draft = false } = {}) {
  const view = VIEWS[viewId];
  const px = draft ? view.pixelMm * 1.6 : view.pixelMm;
  const pr = projector(fitField(phantom, view.geometry(phantom), view, px), view.fieldMm, px);
  pr.leg = view.leg || { top: 0.75, fadeMm: 40 };
  pr.collimate = view.collimate || null;
  return pr;
}

/**
 * Render one radiographic view. Returns { img, w, h, proj, view }.
 * @param vol label volume, @param ctx { phantom, tissues }
 */
export async function renderXray(vol, ctx, viewId, opts = {}) {
  const view = VIEWS[viewId];
  if (!view) throw new Error(`unknown x-ray view ${viewId}`);
  const proj = viewProjector(ctx.phantom, viewId, opts);
  const px = proj.pixelMm;
  const mu = muVolume(vol, ctx.tissues, ctx.phantom);
  const L = await lineIntegrals(vol, mu, proj, { threads: opts.threads ?? 3 });
  const look = { ...(view.look || {}), ...(opts.look || {}) };
  // the path length through the body (cm), for the soft-tissue equalisation
  let thick = null;
  if (look.softDetail) {
    const one = new Float32Array(new SharedArrayBuffer(mu.length * 4));
    for (let i = 0; i < mu.length; i++) one[i] = mu[i] > 0 ? 1 : 0;
    thick = await lineIntegrals(vol, one, proj, { threads: opts.threads ?? 3 });
  }
  const img = detector(L, proj.w, proj.h, px, { seed: hashSeed('xray:' + viewId + (opts.seedSalt || '')), draft: opts.draft, look, thick });
  return { img, w: proj.w, h: proj.h, proj, view, L };
}
