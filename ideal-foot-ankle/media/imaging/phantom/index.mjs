/* The imaging phantom: one synthetic right foot and distal leg, as signed distance functions.
 *
 *   import { makePhantom, TISSUES } from './phantom/index.mjs';
 *   const ph = makePhantom({});            // normal anatomy
 *   ph.tissueAt(x, y, z)                   // -> tissue id (TISSUES.cortical, ...)
 *   ph.query(x, y, z, out)                 // -> tissue id; out = { tissue, bone, tex, structure }
 *                                          // set out.h to the sampling step to band-limit tex
 *   ph.sdf.calcaneus(x, y, z)              // signed distance to a structure (negative inside)
 *   ph.landmarks['medialMalleolusTip']     // [x, y, z]
 *   ph.structures                          // [{ id, name, tissue, group }]
 *   ph.bounds                              // { min: [x, y, z], max: [x, y, z] }
 *
 * Units: foot length L = 1 = 260 mm (export MM = 1/260). Axes: x medial (+) / lateral (-),
 * y up from the floor (floor y = 0), z from the back of the heel (0) to the hallux tip (1).
 *
 * State (normal is {}): see bones.mjs makeSkeleton for bones, toes, cuts and resections.
 *   hardware: [{ kind: 'screw' | 'wire' | 'pin', from: [x,y,z] | landmark, to: [x,y,z] | landmark,
 *     diameterMm (screw default 3.5, wire 1.6), headDiameterMm (screw default 6), headLengthMm
 *     (default 2.5), pitchMm (default 1.25, screws only), threadLengthMm (default: whole shaft) }]
 *     Positions are world (posed) coordinates; `from` is the head end.
 *   lesions: [{ tissue: 'marrowEdema' | ... | id, primitive: 'sphere' | 'ellipsoid' | 'capsule' |
 *     'box', params }]. Where a lesion applies: bone-only tissues (marrowEdema, fractureLine) replace
 *     bone inside their region; osteophyte, callus add bone; soft-tissue lesions replace soft tissue
 *     but never bone, cartilage or metal.
 *
 * Soft tissues other than skin, dermis, subcutaneous fat and a provisional plantar fat pad are not
 * modelled yet; their tissue ids exist so simulators can be written against them now.
 */

import { skinSDF } from './skin.mjs';
import { makeSkeleton, BONE_IDS, BONE_INFO, JOINT_INFO, NEIGHBOURS } from './bones.mjs';
import { TISSUES, TISSUE_LIST, TISSUE_NAMES, TISSUE_PRECEDENCE } from './tissues.mjs';
import { MM, L_MM, Sphere, Ellipsoid, RoundCone, Box, add, sub, scale, norm, len, dot, smoothstep } from './sdf.mjs';

export { TISSUES, TISSUE_LIST, TISSUE_NAMES, TISSUE_PRECEDENCE, MM, L_MM, BONE_IDS, BONE_INFO, JOINT_INFO, NEIGHBOURS };

/** Region the phantom occupies: the foot and the distal leg up to 0.58 L above the floor. */
export const BOUNDS = Object.freeze({ min: [-0.27, -0.005, -0.06], max: [0.25, 0.58, 1.06] });

/* ---------- hardware ---------- */

class Screw {
  constructor(from, to, o) {
    const ax = sub(to, from);
    this.L = len(ax);
    const u = norm(ax);
    this.fx = from[0]; this.fy = from[1]; this.fz = from[2];
    this.ux = u[0]; this.uy = u[1]; this.uz = u[2];
    this.rMajor = (o.diameterMm / 2) * MM;
    this.rCore = this.rMajor * (o.kind === 'screw' ? 0.68 : 1);
    this.threaded = o.kind === 'screw';
    this.pitch = (o.pitchMm ?? 1.25) * MM;
    this.threadStart = this.L - (o.threadLengthMm ? o.threadLengthMm * MM : this.L);
    this.rHead = o.kind === 'screw' ? ((o.headDiameterMm ?? 6) / 2) * MM : 0;
    this.hHead = o.kind === 'screw' ? (o.headLengthMm ?? 2.5) * MM : 0;
    this.tip = this.rMajor * (o.kind === 'screw' ? 1.2 : 2.5);
    const m = Math.max(this.rHead, this.rMajor) + 0.002;
    this.box = [
      Math.min(from[0], to[0]) - m - this.hHead, Math.min(from[1], to[1]) - m - this.hHead, Math.min(from[2], to[2]) - m - this.hHead,
      Math.max(from[0], to[0]) + m + this.hHead, Math.max(from[1], to[1]) + m + this.hHead, Math.max(from[2], to[2]) + m + this.hHead,
    ];
  }
  d(x, y, z) {
    const px = x - this.fx, py = y - this.fy, pz = z - this.fz;
    const s = px * this.ux + py * this.uy + pz * this.uz;
    const qx = px - this.ux * s, qy = py - this.uy * s, qz = pz - this.uz * s;
    const rho = Math.sqrt(qx * qx + qy * qy + qz * qz);
    let r = this.rMajor;
    if (this.threaded && s > this.threadStart) {
      const ph = (s / this.pitch) % 1;
      const tri = ph < 0.5 ? ph * 2 : 2 - ph * 2;
      r = this.rCore + (this.rMajor - this.rCore) * (1 - tri);
    }
    if (s > this.L - this.tip) r *= Math.max(0.15, (this.L - s) / this.tip);
    let d = Math.max(rho - r, -s, s - this.L);
    if (this.rHead > 0) {
      const dh = Math.max(rho - this.rHead, s, -s - this.hHead);
      if (dh < d) d = dh;
    }
    return d;
  }
}

/* ---------- lesions ---------- */

const BONE_TISSUES = new Set([TISSUES.cortical, TISSUES.cancellous, TISSUES.marrow]);
const BONE_ONLY = new Set([TISSUES.marrowEdema, TISSUES.fractureLine]);
const ADDS_BONE = new Set([TISSUES.osteophyte, TISSUES.callusMature, TISSUES.callusImmature]);

function lesionPrimitive(L, landmarks) {
  const p = L.params || {};
  const pt = (v) => (typeof v === 'string' ? landmarks[v] : v);
  const r = (k) => p[k] ?? (p[`${k}Mm`] !== undefined ? (Array.isArray(p[`${k}Mm`]) ? scale(p[`${k}Mm`], MM) : p[`${k}Mm`] * MM) : undefined);
  switch (L.primitive) {
    case 'sphere': return new Sphere(pt(p.c), r('r'));
    case 'ellipsoid': return new Ellipsoid(pt(p.c), r('r'), p.frame || null);
    case 'capsule': return new RoundCone(pt(p.a), pt(p.b), r('ra') ?? r('r'), r('rb') ?? r('r'));
    case 'box': return new Box(pt(p.c), p.frame || { u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] }, r('h'), r('round') || 0);
    default: throw new Error(`unknown lesion primitive ${L.primitive}`);
  }
}

/* ---------- soft-tissue placeholders (until the soft-tissue layer lands) ---------- */

/** Dermis thickness: 1.7 mm; 4 mm on the weight-bearing heel and ball. */
/** Skin thickness: thick (about 4 mm) under the heel and the ball, thin elsewhere; smooth between. */
function dermis(x, y, z) {
  const sole = smoothstep(0.024, 0.006, y);
  const zone = Math.max(smoothstep(0.28, 0.2, z), smoothstep(0.58, 0.64, z) * smoothstep(0.86, 0.78, z));
  return (1.7 + 2.3 * sole * zone) * MM;
}
/** The septated fat pads: a rounded cushion under and around the calcaneal tuberosity, and a band
 * under the metatarsal heads that follows their oblique line. */
const BALL_A = [0.122, 0.735], BALL_B = [-0.14, 0.668];
function isFatPad(x, y, z) {
  if (z < 0.3) {
    const qx = (x + 0.005) / 0.08, qy = (y - 0.018) / 0.06, qz = (z - 0.11) / 0.135;
    if (qx * qx + qy * qy + qz * qz < 1) return true;
  }
  if (z > 0.55 && z < 0.85 && y < 0.05) {
    const ex = BALL_B[0] - BALL_A[0], ez = BALL_B[1] - BALL_A[1];
    let t = ((x - BALL_A[0]) * ex + (z - BALL_A[1]) * ez) / (ex * ex + ez * ez);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = x - (BALL_A[0] + ex * t), dz = z - (BALL_A[1] + ez * t);
    const qh = Math.sqrt(dx * dx + dz * dz) / 0.05, qy = (y - 0.006) / 0.034;
    if (qh * qh + qy * qy < 1) return true;
  }
  return false;
}

/* ---------- the phantom ---------- */

/**
 * @param {object} state normal anatomy is {}
 */
export function makePhantom(state = {}) {
  const S = state || {};
  const skel = makeSkeleton(S);
  const landmarks = skel.landmarks;

  const hardware = (S.hardware || []).map((h) => {
    const kind = h.kind || 'screw';
    const from = typeof h.from === 'string' ? landmarks[h.from] : h.from;
    const to = typeof h.to === 'string' ? landmarks[h.to] : h.to;
    return new Screw(from, to, { ...h, kind, diameterMm: h.diameterMm ?? (kind === 'screw' ? 3.5 : 1.6) });
  });
  const lesions = (S.lesions || []).map((L) => ({
    tissue: typeof L.tissue === 'string' ? TISSUES[L.tissue] : L.tissue,
    prim: lesionPrimitive(L, landmarks),
  }));

  const scratch = { tissue: 0, bone: -1, tex: 0, depth: 0, structure: null };

  /**
   * Full query: returns the tissue id and fills `out` with { tissue, bone (index into BONE_IDS or
   * -1), tex (cancellous trabecular density 0..1), structure (id or null) }.
   */
  function query(x, y, z, out = scratch) {
    // metal first
    for (let i = 0; i < hardware.length; i++) {
      const H = hardware[i];
      const b = H.box;
      if (x < b[0] || x > b[3] || y < b[1] || y > b[4] || z < b[2] || z > b[5]) continue;
      if (H.d(x, y, z) < 0) {
        out.tissue = TISSUES.metal;
        out.bone = -1;
        out.tex = 0;
        out.structure = `hardware${i}`;
        return out.tissue;
      }
    }
    let t = skel.sample(x, y, z, out);
    out.structure = out.bone >= 0 ? BONE_IDS[out.bone] : null;
    if (t === 0) {
      const s = skinSDF(x, y, z);
      if (s > 0) t = TISSUES.air;
      else if (s > -dermis(x, y, z)) t = TISSUES.skin;
      else t = isFatPad(x, y, z) ? TISSUES.fatPad : TISSUES.fat;
      out.structure = t === TISSUES.air ? null : 'skin';
    }
    // lesions
    for (let i = 0; i < lesions.length; i++) {
      const L = lesions[i];
      const b = L.prim.box;
      if (x < b[0] || x > b[3] || y < b[1] || y > b[4] || z < b[2] || z > b[5]) continue;
      if (L.prim.d(x, y, z) >= 0) continue;
      const isBone = BONE_TISSUES.has(t);
      if (BONE_ONLY.has(L.tissue)) {
        if (isBone && (L.tissue !== TISSUES.marrowEdema || t !== TISSUES.cortical)) t = L.tissue;
      } else if (ADDS_BONE.has(L.tissue)) {
        if (!isBone && t !== TISSUES.metal) t = L.tissue;
      } else if (!isBone && t !== TISSUES.cartilage && t !== TISSUES.metal && t !== TISSUES.air) {
        if (TISSUE_PRECEDENCE[L.tissue] >= TISSUE_PRECEDENCE[t] || t === TISSUES.fat || t === TISSUES.fatPad) t = L.tissue;
      }
    }
    out.tissue = t;
    return t;
  }

  const tissueAt = (x, y, z) => query(x, y, z, scratch);

  const sdf = { skin: skinSDF };
  BONE_IDS.forEach((id, i) => {
    sdf[id] = (x, y, z) => skel.boneSDF(i, x, y, z);
    sdf[`${id}.articular`] = (x, y, z) => skel.outerSDF(i, x, y, z);
  });
  hardware.forEach((H, i) => {
    sdf[`hardware${i}`] = (x, y, z) => H.d(x, y, z);
  });

  const structures = [
    { id: 'skin', name: 'Skin', tissue: TISSUES.skin, group: 'skin' },
    ...BONE_INFO.map((b) => ({ id: b.id, name: b.name, tissue: TISSUES.cortical, group: 'bone', subgroup: b.group })),
    ...hardware.map((H, i) => ({ id: `hardware${i}`, name: 'Implant', tissue: TISSUES.metal, group: 'hardware' })),
  ];

  return {
    bounds: { min: [...BOUNDS.min], max: [...BOUNDS.max] },
    tissueAt,
    query,
    sdf,
    landmarks,
    structures,
    bones: skel.bones,
    state: S,
  };
}
