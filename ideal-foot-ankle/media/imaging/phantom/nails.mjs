/* The nail units of the five toes: plate, bed, matrix, proximal and lateral folds, hyponychium.
 *
 * Each unit is built in a frame on its distal phalanx (bones.mjs landmarks plus probes of the dorsal
 * cortex), so it follows the bone. Coordinates (mm): u along the nail from the root, v dorsal,
 * w across; e = height above the dorsal cortex, corrected for the transverse curvature of the nail.
 *
 * Layers above the cortex (hallux / lesser toes): nail bed 2.3 / 2.65 mm, plate 0.9 / 0.5 mm, so the
 * plate surface lies 3.2 / 3.15 mm over the bone (the phantom keeps every bone at least 0.012 L,
 * 3.1 mm, inside the outer surface). Matrix under the plate root and the proximal fold (6 / 3 mm
 * long, the distal part seen through the plate as the lunula); proximal nail fold over the root
 * 5 / 2.5 mm; lateral folds overlap the plate edges 1.5 / 0.8 mm and stand 1.2 / 0.7 mm proud of it;
 * hyponychium under the free edge. Plate width: phalanx width + 5.5 mm on the hallux (about 15 mm),
 * + 1.6 mm on the lesser toes; transverse radius 1.6 / 1.15 x the half width (the lesser nails
 * curl more). The outer surface over each toe tip is trimmed to this unit
 * (trim()), and the plate itself is part of the outer surface (plateSDF()).
 */

import { MM, add, sub, scale, dot, cross, norm, len, mix, smoothstep, matVec } from './sdf.mjs';

const BIG = 1e3;

export function buildNails(A, skel, landmarks) {
  const bones = Object.fromEntries(skel.bones.map((b) => [b.id, b]));
  const units = [];
  for (let n = 1; n <= 5; n++) {
    const id = `phalanxDistal${n}`;
    const bone = bones[id];
    const bi = bone.index;
    const R = bone.transform.R;
    const f = (p) => skel.boneSDF(bi, p[0], p[1], p[2]);
    const aP = landmarks[`${id}.axisProximal`], aD = landmarks[`${id}.axisDistal`], tip = landmarks[`${id}.tip`], base = landmarks[`${id}.base`];
    const up0 = R ? matVec(R, [0, 1, 0]) : [0, 1, 0];
    const ax = norm(sub(tip, base));
    const upB = norm(sub(up0, scale(ax, dot(up0, ax))));
    // dorsal cortex points along the phalanx
    const dors = (s) => {
      let p = mix(base, tip, s);
      p = add(p, scale(upB, -0.5 * MM));
      let k = 0;
      while (f(p) >= 0 && k < 200) { p = add(p, scale(upB, -0.1 * MM)); k++; }
      k = 0;
      while (f(add(p, scale(upB, 0.1 * MM))) < 0 && k < 400) { p = add(p, scale(upB, 0.1 * MM)); k++; }
      return p;
    };
    const lenMm = len(sub(tip, base)) / MM;
    const big = n === 1;
    const d1 = dors(0.22), d2 = dors(0.82);
    const uAx = norm(sub(d2, d1));
    const vAx = norm(sub(upB, scale(uAx, dot(upB, uAx))));
    const wAx = cross(uAx, vAx);
    // root of the plate: a little distal to the base of the phalanx
    const root = dors(0.1);
    const O = root;
    // dorsal profile hb(u): cortex height along u (mm), sampled
    const prof = [];
    for (let k = 0; k <= 8; k++) {
      const q = dors(0.06 + 0.92 * (k / 8));
      const d = sub(q, O);
      prof.push([dot(d, uAx) / MM, dot(d, vAx) / MM]);
    }
    // the nail follows a smooth (quadratic, least squares) fit of the dorsal cortex: the plate is a
    // gently curved sheet, not a cast of the ungual tuberosity
    const hb = (() => {
      let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, t0 = 0, t1 = 0, t2 = 0;
      for (const [u, h] of prof) { s0++; s1 += u; s2 += u * u; s3 += u ** 3; s4 += u ** 4; t0 += h; t1 += u * h; t2 += u * u * h; }
      const det3 = (m) => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
      const M = [s0, s1, s2, s1, s2, s3, s2, s3, s4];
      const D = det3(M);
      const a = det3([t0, s1, s2, t1, s2, s3, t2, s3, s4]) / D;
      const b = det3([s0, t0, s2, s1, t1, s3, s2, t2, s4]) / D;
      const c = det3([s0, s1, t0, s1, s2, t1, s2, s3, t2]) / D;
      const u1 = prof[prof.length - 1][0];
      // beyond the last sample keep the end slope (no runaway of the parabola)
      return (u) => (u <= u1 ? a + b * u + c * u * u : a + b * u1 + c * u1 * u1 + (b + 2 * c * u1) * (u - u1));
    })();
    // width of the phalanx at 60%: probe sideways
    const mid = mix(base, tip, 0.6);
    const side = (s) => {
      let p = mid, k = 0;
      while (f(add(p, scale(wAx, s * 0.1 * MM))) < 0 && k < 400) { p = add(p, scale(wAx, s * 0.1 * MM)); k++; }
      return k * 0.1;
    };
    const widthMm = side(1) + side(-1);
    const W = Math.min(big ? 9.0 : 4.6, (widthMm + (big ? 5.5 : 1.6)) / 2);
    const tipU = dot(sub(tip, O), uAx) / MM;
    // the phalanges of this toe: a point belongs to the toe whose phalanges are nearest
    const toeBones = [id, `phalanxMiddle${n}`, `phalanxProximal${n}`].filter((b) => bones[b]).map((b) => ({ i: bones[b].index, box: bones[b].box }));
    const U = {
      n, big, O, uAx, vAx, wAx, hb, W, lenMm, toeBones,
      bedT: big ? 2.3 : 2.65, plateT: big ? 0.9 : 0.5,
      uFree: tipU + (big ? 1.2 : 0.8), uBedEnd: tipU - (big ? 1.0 : 0.6),
      Lm: big ? 6 : 3, uFold: big ? 5 : 2.5, tuck: big ? 1.0 : 0.6, foldH: big ? 1.2 : 0.7,
      Rt: (big ? 1.6 : 1.15) * W,
    };
    // bounding box of the unit's region of influence
    const corners = [];
    for (const uu of [-15, U.uFree + 10]) for (const vv of [-6, 14]) for (const ww of [-(W + 7), W + 7]) corners.push(add(O, add(scale(uAx, uu * MM), add(scale(vAx, vv * MM), scale(wAx, ww * MM)))));
    U.box = [0, 1, 2].map((k) => Math.min(...corners.map((c) => c[k]))).concat([0, 1, 2].map((k) => Math.max(...corners.map((c) => c[k]))));
    units.push(U);
  }

  /** Local coordinates (mm) of a point in a unit; cached for the last point. */
  const cache = units.map(() => ({ x: NaN, y: NaN, z: NaN, u: 0, w: 0, e: 0 }));
  function local(i, x, y, z) {
    const c = cache[i];
    if (c.x === x && c.y === y && c.z === z) return c;
    const U = units[i];
    const dx = (x - U.O[0]) / MM, dy = (y - U.O[1]) / MM, dz = (z - U.O[2]) / MM;
    const u = dx * U.uAx[0] + dy * U.uAx[1] + dz * U.uAx[2];
    const v = dx * U.vAx[0] + dy * U.vAx[1] + dz * U.vAx[2];
    const w = dx * U.wAx[0] + dy * U.wAx[1] + dz * U.wAx[2];
    const aw = Math.min(Math.abs(w), U.W, 0.98 * U.Rt);
    const curv = U.Rt - Math.sqrt(U.Rt * U.Rt - aw * aw);
    c.x = x; c.y = y; c.z = z; c.u = u; c.w = w; c.e = v - U.hb(u) + curv;
    return c;
  }
  const inBox = (U, x, y, z) => x >= U.box[0] && y >= U.box[1] && z >= U.box[2] && x <= U.box[3] && y <= U.box[4] && z <= U.box[5];
  const slab = (val, lo, hi) => Math.max(lo - val, val - hi);
  // a box from three slab distances with its edges rounded over r (mm)
  const rbox = (a, b, cc, r) => {
    const qa = a + r, qb = b + r, qc = cc + r;
    return Math.hypot(Math.max(qa, 0), Math.max(qb, 0), Math.max(qc, 0)) + Math.min(Math.max(qa, qb, qc), 0) - r;
  };
  const plateW = (U, u) => U.W * (0.9 + 0.1 * smoothstep(0, 3, u));
  const lunula = (U, c) => U.Lm * (1 - 0.4 * Math.min(1, (c.w / U.W) ** 2));

  /** Region functions in mm (negative inside). */
  const R = {
    plate: (U, c) => Math.max(slab(c.e, U.bedT, U.bedT + U.plateT), Math.abs(c.w) - plateW(U, c.u), slab(c.u, 0, U.uFree)),
    // the matrix ends distally in a crescent (the lunula), furthest forward in the midline
    bed: (U, c) => Math.max(slab(c.e, -1.2, U.bedT + 0.05), Math.abs(c.w) - U.W, slab(c.u, lunula(U, c), U.uBedEnd)),
    matrix: (U, c) => Math.max(slab(c.e, -0.8, U.bedT + U.plateT + 0.7), Math.abs(c.w) - U.W * 0.96, slab(c.u, -1.2, lunula(U, c))),
    hypo: (U, c) => Math.max(slab(c.e, -1.2, U.bedT + 0.05), Math.abs(c.w) - U.W * 0.9, slab(c.u, U.uBedEnd, U.uBedEnd + 1.6)),
    pfold: (U, c) => Math.max(slab(c.e, U.bedT + U.plateT - 0.05, U.bedT + U.plateT + U.foldH + 2.2), Math.abs(c.w) - (U.W + 1.2), slab(c.u, -9, U.uFold), -2.2 - c.u - 0.9 * (c.e - U.bedT - U.plateT)),
    // the lateral folds: a rounded roll (edges rounded over 0.8 mm) over the edge of the plate,
    // which keeps its own volume where they meet (the plate wins), with a 0.5-1 mm lateral groove
    lfold: (U, c) => Math.max(rbox(slab(c.e, U.bedT - 1.5, U.bedT + U.plateT + U.foldH + 1.5), slab(Math.abs(c.w), U.W - U.tuck, U.W + 2.2), slab(c.u, 0, U.uFree - 0.5), 0.8), -R.plate(U, c) + 0.05),
  };
  const KINDS = [
    ['nail-plate', 'Nail plate', 'nailPlate', 'plate'],
    ['nail-bed', 'Nail bed', 'nailBed', 'bed'],
    ['nail-matrix', 'Nail matrix', 'nailMatrix', 'matrix'],
    ['hyponychium', 'Hyponychium', 'nailBed', 'hypo'],
    ['proximal-nail-fold', 'Proximal nail fold (eponychium)', 'nailFold', 'pfold'],
    ['lateral-nail-folds', 'Lateral nail folds', 'nailFold', 'lfold'],
  ];
  const toeName = ['hallux', 'second toe', 'third toe', 'fourth toe', 'fifth toe'];
  units.forEach((U, i) => {
    for (const [base, name, tissue, key] of KINDS) {
      const fn = R[key];
      A.custom(`${base}-${U.n}`, {
        name: `${name}, ${toeName[i]}`, tissue, group: 'nail', system: 'nail', layer: 1, overSkin: true, nailUnit: U.n,
        d: (x, y, z) => (inBox(U, x, y, z) ? fn(U, local(i, x, y, z)) * MM : 0.02),
        box: U.box,
      });
    }
  });

  /** Outer surface height over the unit (e, mm) where the skin is trimmed to the nail. `own`: the
   * point belongs to this toe (its phalanges are the nearest). */
  function ceiling(U, c, own) {
    const top = U.bedT + U.plateT;
    const aw = Math.abs(c.w);
    let C = top + U.foldH * smoothstep(U.W - U.tuck - 0.6, U.W + 0.4, aw);
    if (own) {
      // beyond the lateral folds the dorsum of the toe rounds off down its sides (to a floor a
      // little below the plate edge), out to its own flanks
      const out = Math.max(0, aw - U.W - 0.8), reach = U.W + (U.big ? 7 : 3.5);
      C -= Math.min((U.big ? 0.3 : 0.5) * out * out, top + U.foldH + 1.2) * (1 - smoothstep(reach, reach + 2, aw)) * smoothstep(-3, 0, c.u);
      C += 1.2 * Math.max(0, aw - reach - 1) ** 2;
    } else {
      // beyond the lateral folds the ceiling rises steeply: the sides of the toe (and the
      // neighbouring toes) are not trimmed
      C += 1.2 * Math.max(0, aw - U.W - 0.6) ** 2;
    }
    C += U.foldH * smoothstep(U.uFold + 0.8, U.uFold - 0.4, c.u) * (1 - smoothstep(U.W, U.W + 2, aw));
    // behind the fold the ceiling rises gently, so the trimmed surface blends into the dorsal skin
    // of the toe over 10-12 mm (no step behind the eponychium)
    C += 0.12 * Math.max(0, U.uFold - 1.0 - c.u) ** 1.5;
    // beyond the free edge the tip of the toe rounds off below the level of the plate
    if (c.u > U.uFree) C -= 0.3 * (c.u - U.uFree) ** 2;
    return C;
  }
  /** Index of the toe whose phalanges are nearest to a point. */
  function nearestToe(x, y, z) {
    let i = -1, bw = Infinity;
    for (let k = 0; k < units.length; k++) {
      for (const B of units[k].toeBones) {
        const b = B.box;
        const ox = Math.max(b[0] - x, 0, x - b[3]), oy = Math.max(b[1] - y, 0, y - b[4]), oz = Math.max(b[2] - z, 0, z - b[5]);
        if (bw > 0 && Math.sqrt(ox * ox + oy * oy + oz * oz) >= bw) continue;
        const db = skel.boneSDF(B.i, x, y, z);
        if (db < bw) { bw = db; i = k; }
      }
    }
    return i;
  }
  return {
    units,
    /** Trim a skin distance d (L) at a point: the outer surface follows the nail unit. */
    trim(x, y, z, d) {
      for (let i = 0; i < units.length; i++) {
        const U = units[i];
        if (!inBox(U, x, y, z)) continue;
        const c = local(i, x, y, z);
        if (c.u < -14 || c.u > U.uFree + 12 || (c.e < -2 && c.u < U.uFree - 0.5)) continue;
        const own = Math.abs(c.w) > U.W + 0.8 ? nearestToe(x, y, z) === i : true;
        const t = (c.e - ceiling(U, c, own)) * MM;
        // smooth intersection: keep below the ceiling
        const k = 0.5 * MM;
        const h = Math.max(k - Math.abs(d - t), 0) / k;
        d = Math.max(d, t) + h * h * k * 0.25;
        // the plate is always part of the body
        const pd = R.plate(U, c) * MM;
        if (pd < d) d = pd;
      }
      return d;
    },
  };
}
