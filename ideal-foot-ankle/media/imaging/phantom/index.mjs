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
 *   Structure-attached lesions (soft.mjs builds them on the soft-tissue layer):
 *     { kind: 'tendinosis', structure, from, to (arc fractions 0..1 along the structure), factor }
 *     { kind: 'tear', structure, at (fraction or anchor), gapMm, fill: 'edema' | 'bursalFluid' }
 *     { kind: 'neuroma', structure, at, lengthMm, diameterMm }
 *     { kind: 'bursitis', structure (a bursa), radiiMm: [x, y, z] }
 *   Anchored primitive lesions (anchor = landmark, [landmark, [dx, dy, dz] mm], { probe }, { skin }):
 *     { kind: 'edema', at, rMm (number or [3]), replaces: 'fat' | 'soft' }
 *     { kind: 'osteophyte', at, rMm }      { kind: 'callus', at, rMm, mature }
 *     { kind: 'fracture', at, normal, extentMm, widthMm }
 *     { kind: 'scar', path: [anchors], rMm, depthMm }   { kind: 'hyperkeratosis', at, rMm, thickMm }
 *
 * Soft tissue (spec 3.1): tendons.mjs, ligaments.mjs, muscles.mjs, fat.mjs, nerves-vessels.mjs,
 * nails.mjs, on the engine in soft.mjs, with the skin refinements of skin-detail.mjs. Resolution at a
 * point: metal, then bone, cartilage and joint fluid (bones.mjs), then the skin shell (dermis), where
 * only the nail unit and lesions may replace it, then the soft structure of highest precedence
 * (tissues.mjs), then muscle fill under the deep fascia, then subcutaneous fat.
 */

import { makeSkeleton, BONE_IDS, BONE_INFO, JOINT_INFO, NEIGHBOURS } from './bones.mjs';
import { TISSUES, TISSUE_LIST, TISSUE_NAMES, TISSUE_PRECEDENCE } from './tissues.mjs';
import { MM, L_MM, Sphere, Ellipsoid, RoundCone, Box, ECapsule, add, sub, scale, norm, len, dot, frame, smin, smoothstep } from './sdf.mjs';
import { makeAnchors, makeAuthoring, compileSoft, thickenedPieces, sweepPieces, pathAt } from './soft.mjs';
import { buildTendons } from './tendons.mjs';
import { buildLigaments } from './ligaments.mjs';
import { buildMuscles } from './muscles.mjs';
import { buildFat } from './fat.mjs';
import { buildNervesVessels } from './nerves-vessels.mjs';
import { buildNails } from './nails.mjs';
import { makeSkin, dermisAt } from './skin-detail.mjs';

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
    case 'polyline': return new Polyline(p.pts, r('r'));
    default: throw new Error(`unknown lesion primitive ${L.primitive}`);
  }
}

/* ---------- lesions attached to soft structures ---------- */

function nearestT(S, p) {
  let best = 0, bd = Infinity;
  for (const q of S) {
    const d = len(sub(q.p, p));
    if (d < bd) { bd = d; best = q.t; }
  }
  return best;
}

/** Apply structure-attached lesions to the soft structure records; returns extra records. */
function structureLesions(list, lesions, anchors) {
  const extra = [];
  const byId = Object.fromEntries(list.map((d) => [d.id, d]));
  lesions.forEach((L, k) => {
    if (!L.kind || !['tendinosis', 'tear', 'neuroma', 'bursitis'].includes(L.kind)) return;
    const def = byId[L.structure];
    if (!def) throw new Error(`lesion ${L.kind}: unknown structure ${L.structure}`);
    const id = `lesion-${k}-${L.kind}`;
    const tOf = (a) => (typeof a === 'number' ? a : nearestT(def.path, anchors.resolve(a)));
    if (L.kind === 'tendinosis') {
      const t0 = tOf(L.from ?? 0.4), t1 = tOf(L.to ?? 0.6);
      const T = thickenedPieces(def.path, Math.min(t0, t1), Math.max(t0, t1), L.factor ?? 1.7);
      def.pieces = [...def.pieces, ...sweepPieces(T)];
      const core = T.map((q) => ({ ...q, r: [q.r[0] * 0.7, q.r[1] * 0.78] }));
      extra.push({ id, name: `Tendinosis of the ${def.name.toLowerCase()}`, tissue: 'tendinosis', group: 'lesion', lesionOf: def.id, pieces: sweepPieces(core), precBias: 0 });
    } else if (L.kind === 'tear') {
      const t = tOf(L.at ?? 0.5);
      const g = ((L.gapMm ?? 6) * MM) / Math.max(1e-6, def.path.length_);
      const seg = def.path.filter((q) => q.t >= t - g / 2 && q.t <= t + g / 2);
      const a = pathAt(def.path, t - g / 2), b = pathAt(def.path, t + g / 2);
      const S = [{ ...a, t: 0 }, ...seg, { ...b, t: 1 }].map((q) => ({ ...q, r: [q.r[0] * 1.5 + 0.6 * MM, q.r[1] * 1.5 + 0.6 * MM] }));
      const cut = sweepPieces(S);
      def.cuts = [...(def.cuts || []), ...cut.map((c) => ({ d: (x, y, z) => c.d(x, y, z) }))];
      const fillS = S.map((q) => ({ ...q, r: [q.r[0] / 1.5, q.r[1] / 1.5] }));
      extra.push({ id, name: `Tear gap of the ${def.name.toLowerCase()}`, tissue: L.fill || 'edema', group: 'lesion', lesionOf: def.id, pieces: sweepPieces(fillS), precBias: 30 });
    } else if (L.kind === 'neuroma') {
      const t = tOf(L.at ?? 0.6);
      const q = pathAt(def.path, t);
      const F = frame(q.u, q.up);
      const r = [((L.lengthMm ?? 10) / 2) * MM, ((L.diameterMm ?? 5) / 2) * MM, ((L.diameterMm ?? 5) / 2) * MM * (L.flatten ?? 0.8)];
      extra.push({ id, name: `Neuroma of the ${def.name.toLowerCase()}`, tissue: 'neuroma', group: 'lesion', lesionOf: def.id, pieces: [new Ellipsoid(q.p, r, F)] });
    } else if (L.kind === 'bursitis') {
      const E = def.pieces[0];
      const c = def.centre, F = def.frameF;
      const r = (L.radiiMm || def.radii.map((v, i) => (v / MM) * [1.4, 1.5, 5][i])).map((v) => v * MM);
      extra.push({ id, name: `Distended ${def.name.toLowerCase()} (bursal fluid)`, tissue: 'bursalFluid', group: 'lesion', lesionOf: def.id, pieces: [new Ellipsoid(c, r, F)] });
      void E;
    }
  });
  return extra;
}

/** Anchored primitive lesions (edema, osteophyte, callus, fracture, scar, hyperkeratosis) -> { tissue, primitive, params }. */
function anchoredLesion(L, anchors) {
  const R = (a) => anchors.resolve(a);
  const rv = (r, d) => (Array.isArray(r) ? r : [r ?? d, r ?? d, r ?? d]);
  switch (L.kind) {
    case 'edema': return { tissue: 'edema', replaces: L.replaces || 'soft', primitive: 'ellipsoid', params: { c: R(L.at), rMm: rv(L.rMm, 8), frame: L.frame } };
    case 'osteophyte': return { tissue: 'osteophyte', primitive: 'ellipsoid', params: { c: R(L.at), rMm: rv(L.rMm, 2.5), frame: L.frame } };
    case 'callus': return { tissue: L.mature ? 'callusMature' : 'callusImmature', primitive: 'ellipsoid', params: { c: R(L.at), rMm: rv(L.rMm, 6), frame: L.frame } };
    case 'fracture': {
      const n = norm(L.normal || [0, 0, 1]);
      const F = frame(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]);
      const e = (L.extentMm ?? 40) / 2;
      return { tissue: 'fractureLine', primitive: 'box', params: { c: R(L.at), hMm: [(L.widthMm ?? 0.8) / 2, e, e], frame: F } };
    }
    case 'scar': {
      const pts = L.path.map((a) => R({ skin: a, depth: (L.depthMm ?? 2.5) / 2 }));
      return { tissue: 'scar', primitive: 'polyline', params: { pts, rMm: L.rMm ?? (L.depthMm ?? 2.5) / 2 + 0.3 } };
    }
    case 'hyperkeratosis': return { tissue: 'hyperkeratosis', primitive: 'ellipsoid', skinBump: (L.thickMm ?? 1.2) * 0.6, params: { c: R({ skin: L.at, depth: 0 }), rMm: [L.rMm ?? 6, L.thickMm ?? 1.2, L.rMm ?? 6], frame: frame([1, 0, 0], [0, 1, 0]) } };
    default: return null;
  }
}

class Polyline {
  constructor(pts, r) {
    this.caps = [];
    for (let i = 0; i + 1 < pts.length; i++) this.caps.push(new RoundCone(pts[i], pts[i + 1], r, r));
    this.box = this.caps.reduce((b, c) => (b ? [Math.min(b[0], c.box[0]), Math.min(b[1], c.box[1]), Math.min(b[2], c.box[2]), Math.max(b[3], c.box[3]), Math.max(b[4], c.box[4]), Math.max(b[5], c.box[5])] : [...c.box]), null);
  }
  d(x, y, z) {
    let d = Infinity;
    for (const c of this.caps) d = Math.min(d, c.d(x, y, z));
    return d;
  }
}

/* ---------- the phantom ---------- */

/**
 * @param {object} state normal anatomy is {}
 */
/**
 * The back of the leg above the heel: a rounded mass in front of the heel cord (Kager's fat and the
 * flexor bellies) that keeps the posterior contour convex where the cord is wider than the narrow
 * back of the copied skin. Used as a skin drape (cover 0, blend 10 mm).
 */
const v3mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

function posteriorFill(ach) {
  if (!ach || !ach.path) return null;
  const pts = ach.path.filter((q) => q.p[1] > 72 * MM);
  const pieces = [];
  const rad = (q) => smoothstep(72, 100, q.p[1] / MM);
  const off = [0, 0, 8 * MM];
  for (let k = 0; k + 1 < pts.length; k += 2) {
    const a = pts[k], b = pts[Math.min(pts.length - 1, k + 2)];
    pieces.push(new ECapsule(add(a.p, off), add(b.p, off), [0, 0, 1], 10 * MM * rad(a), 16.5 * MM * rad(a), 10 * MM * rad(b), 16.5 * MM * rad(b)));
  }
  if (!pieces.length) return null;
  const box = pieces.reduce((bx, P) => (bx ? [0, 1, 2].map((i) => Math.min(bx[i], P.box[i])).concat([3, 4, 5].map((i) => Math.max(bx[i], P.box[i]))) : [...P.box]), null);
  return { sdf: (x, y, z) => { let d = 1; for (const P of pieces) d = Math.min(d, P.d(x, y, z)); return d; }, box, k: 10 };
}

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
  /* ---------- soft tissue ---------- */
  const SK0 = makeSkin({ skel });
  // anchors under the skin use the skin refined from the skeleton, plus (once the heel cord is
  // built) the rounded mass at the back of the leg, so that the subcutaneous nerves and veins there
  // follow the final contour
  let fill = null;
  let earlyDrapes = [];
  const anchorSkin = (x, y, z) => {
    let d = SK0.boneSkin(x, y, z);
    for (const D of earlyDrapes) {
      const b = D.box, k = D.k * MM, m = D.cover * MM + k;
      if (x < b[0] - m || y < b[1] - m || z < b[2] - m || x > b[3] + m || y > b[4] + m || z > b[5] + m) continue;
      d = smin(d, D.sdf(x, y, z) - D.cover * MM, k);
    }
    return d;
  };
  const anchors = makeAnchors(skel, landmarks, anchorSkin);
  let SK = null;
  const ctx = { landmarks, skinMemo: (x, y, z) => (SK ? SK.memo(x, y, z) : SK0.boneSkin(x, y, z)) };
  // tendons, nerves and vessels are kept off the bone surfaces along their course (not at their ends)
  const boneNear = skel.bones.map((b) => ({ i: b.index, box: b.box }));
  const UK = 6 * MM;
  const boneMin = (p) => {
    let d = 0.05;
    for (const B of boneNear) {
      const b = B.box, m = 0.03;
      if (p[0] < b[0] - m || p[1] < b[1] - m || p[2] < b[2] - m || p[0] > b[3] + m || p[1] > b[4] + m || p[2] > b[5] + m) continue;
      d = Math.min(d, skel.boneSDF(B.i, p[0], p[1], p[2]));
    }
    return d;
  };
  const boneU = (p) => {
    // smooth union of the nearby bones: the joint gaps are filled, so its gradient points away
    // from the bone mass
    let d = 0.05;
    for (const B of boneNear) {
      const b = B.box, m = 0.03;
      if (p[0] < b[0] - m || p[1] < b[1] - m || p[2] < b[2] - m || p[0] > b[3] + m || p[1] > b[4] + m || p[2] > b[5] + m) continue;
      d = smin(d, skel.boneSDF(B.i, p[0], p[1], p[2]), UK);
    }
    return d;
  };
  const A = makeAuthoring(anchors, { boneU, boneMin });
  buildFat(A, ctx);
  const tendonMeta = buildTendons(A);
  fill = posteriorFill(A.list.find((s) => s.id === 'calcaneal-tendon'));
  // the tendon drapes as they will shape the final skin (see below), for the anchors built later
  earlyDrapes = A.list.filter((s) => s.drape && s.pieces && s.pieces.length).map((s) => {
    const P = s.pieces.filter((q) => q.d && q.box);
    const box = P.reduce((bx, q) => (bx ? [0, 1, 2].map((i) => Math.min(bx[i], q.box[i])).concat([3, 4, 5].map((i) => Math.max(bx[i], q.box[i]))) : [...q.box]), null);
    return { sdf: (x, y, z) => { let d = 1; for (const q of P) d = Math.min(d, q.d(x, y, z)); return d; }, box, cover: s.drape, k: s.drapeK || 2.6 };
  }).filter((D) => D.box);
  if (fill) earlyDrapes.push({ ...fill, cover: 0 });
  buildLigaments(A, ctx);
  buildMuscles(A);
  buildNervesVessels(A);
  const nails = buildNails(A, skel, landmarks);
  const allLesions = S.lesions || [];
  const lesionDefs = structureLesions(A.list, allLesions, anchors);
  const soft = compileSoft([...A.list, ...lesionDefs], { bounds: BOUNDS, deep: ctx.deep });
  const drapes = soft.structs.filter((s) => s.drape).map((s) => ({ sdf: soft.structureSDF(s.index, (s.drape + (s.drapeK || 2.6) + 4) * MM), box: s.box, cover: s.drape, k: s.drapeK }));
  if (fill) drapes.push({ ...fill, cover: 0 });
  // primitive lesions (the original { tissue, primitive, params } form, or an anchored kind)
  const prims = allLesions.map((L) => (L.kind ? anchoredLesion(L, anchors) : L)).filter(Boolean);
  const bumps = prims.filter((L) => L.skinBump).map((L) => ({ c: L.params.c, r: L.params.rMm[0] * MM, h: L.skinBump * MM }));
  // behind the free part of the Achilles tendon the skin is held within 3.8 mm of the tendon (skin,
  // a thin fat layer and the paratenon; the drape alone leaves 6-7 mm under its wide blend)
  const holds = [];
  const achS = soft.structs.find((s) => s.id === 'calcaneal-tendon');
  if (achS && achS.path && achS.box) {
    const cl = achS.path.map((q) => q.p).sort((a, b) => a[1] - b[1]);
    const centre = (y) => {
      let i = 0;
      while (i + 1 < cl.length && cl[i + 1][1] < y) i++;
      const a = cl[i], b = cl[Math.min(cl.length - 1, i + 1)];
      const t = b[1] > a[1] ? Math.min(1, Math.max(0, (y - a[1]) / (b[1] - a[1]))) : 0;
      return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t];
    };
    holds.push({
      sdf: soft.structureSDF(achS.index, 10 * MM), box: achS.box, cover: 3.8, k: 2,
      w: (x, y, z) => {
        const ym = y / MM;
        if (ym < 34 || ym > 160) return 0;
        const [cx, cz] = centre(y);
        return smoothstep(34, 46, ym) * smoothstep(160, 140, ym) * smoothstep(-1 * MM, -4 * MM, z - cz) * (1 - smoothstep(5 * MM, 10 * MM, Math.abs(x - cx)));
      },
    });
  }
  // over the anterior talofibular ligament the skin is held within 5.5 mm of it (skin, a thin fat
  // layer): the ligament lies 4-6 mm under the anterolateral skin
  const atflS = soft.structs.find((s) => s.id === 'anterior-talofibular-ligament');
  if (atflS && atflS.path && atflS.box) {
    const a = atflS.path[0].p, b = atflS.path[atflS.path.length - 1].p;
    const c = v3mid(a, b);
    const ax = norm(sub(b, a)), half = len(sub(b, a)) / 2;
    const out = norm(sub([-0.71, 0, 0.7], scale(ax, dot([-0.71, 0, 0.7], ax))));
    const fibI = skel.bones.find((bn) => bn.id === 'fibula').index;
    holds.push({
      sdf: soft.structureSDF(atflS.index, 10 * MM), box: atflS.box.map((v, i) => v + (i < 3 ? -12 : 12) * MM), cover: 5.5, k: 3, max: 6,
      w: (x, y, z) => {
        const r = [x - c[0], y - c[1], z - c[2]];
        const u = dot(r, ax), o = dot(r, out);
        // from the fibula to just past the middle of the ligament (towards the talar neck the
        // extensor tendons and the extensor digitorum brevis lie over it)
        // (and never closer than 6 mm to the fibula: the malleolus keeps its cover)
        return smoothstep(6 * MM, 10 * MM, skel.boneSDF(fibI, x, y, z)) * smoothstep(-1 * MM, 2 * MM, o) * smoothstep(-half - 4 * MM, -half + 2 * MM, u) * (1 - smoothstep(0.2 * half, 0.2 * half + 6 * MM, u)) * (1 - smoothstep(7 * MM, 12 * MM, Math.abs(r[1])));
      },
    });
  }
  const SKb = makeSkin({ skel, drapes, nails, holds });
  SK = bumps.length
    ? (() => {
      const base = SKb.skin;
      const skin = (x, y, z) => {
        let d = base(x, y, z);
        for (const B of bumps) {
          const dx = x - B.c[0], dy = y - B.c[1], dz = z - B.c[2];
          const q = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (q < B.r) d -= B.h * (1 - (q / B.r) ** 2) ** 2;
        }
        return d;
      };
      let mx = NaN, my = NaN, mz = NaN, mv = 0;
      return { skin, memo: (x, y, z) => { if (x !== mx || y !== my || z !== mz) { mx = x; my = y; mz = z; mv = skin(x, y, z); } return mv; } };
    })()
    : SKb;
  const lesions = prims.map((L) => ({
    tissue: typeof L.tissue === 'string' ? TISSUES[L.tissue] : L.tissue,
    replaces: L.replaces || 'fat',
    prim: lesionPrimitive(L, landmarks),
  }));
  const MAX_SOFT_REPLACE = 59;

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
      const s = SK.memo(x, y, z);
      if (s > 0) {
        t = TISSUES.air;
        out.structure = null;
      } else if (-s < dermisAt(x, y, z)) {
        const ts = soft.classify(x, y, z, -s, out, true);
        if (ts >= 0) t = ts;
        else { t = TISSUES.skin; out.structure = 'skin'; }
      } else t = soft.classify(x, y, z, -s, out);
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
      } else if (!isBone && t !== TISSUES.cartilage && t !== TISSUES.metal && t !== TISSUES.air && t !== TISSUES.jointFluid) {
        if (TISSUE_PRECEDENCE[L.tissue] >= TISSUE_PRECEDENCE[t] || t === TISSUES.fat || t === TISSUES.fatPad || t === TISSUES.septum
          || (L.replaces === 'soft' && TISSUE_PRECEDENCE[t] <= MAX_SOFT_REPLACE && t !== TISSUES.skin)) t = L.tissue;
      }
    }
    out.tissue = t;
    return t;
  }

  const tissueAt = (x, y, z) => query(x, y, z, scratch);

  const sdf = { skin: SK.skin };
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
    ...soft.structs.filter((st) => st.box).map((st) => ({
      id: st.id, name: st.name || st.id, tissue: st.tissueId, group: st.group || 'soft', system: st.system || st.group, layer: st.layer,
      bbox: { min: st.box.slice(0, 3), max: st.box.slice(3) }, ...(st.lesionOf ? { lesionOf: st.lesionOf } : {}),
    })),
  ];
  soft.structs.forEach((st) => { if (st.box) sdf[st.id] = soft.structureSDF(st.index); });
  const emptySoft = soft.structs.filter((st) => !st.box).map((st) => st.id);

  return {
    bounds: { min: [...BOUNDS.min], max: [...BOUNDS.max] },
    tissueAt,
    query,
    sdf,
    landmarks,
    structures,
    bones: skel.bones,
    state: S,
    soft: { structs: soft.structs, emptySoft, tendonMeta, nails: nails.units, dermisAt, skinMemo: SK.memo, anchors, grid: soft.grid },
  };
}
