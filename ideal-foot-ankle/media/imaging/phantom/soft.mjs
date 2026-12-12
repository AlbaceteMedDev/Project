/* The soft-tissue engine of the imaging phantom: anchors, generic builders, a spatial grid and the
 * tissue resolution between overlapping structures. No dependencies; Node and browser.
 *
 * Every soft structure is anchored to the skeleton. A path point is a bone landmark exported by
 * bones.mjs plus an offset in millimetres, so when a bone moves (a pose, an osteotomy, a later
 * correction of the rest skeleton) the soft tissue on it moves too. Offsets are given in the rest
 * axes (x medial, y up, z forward) and turn with the landmark's bone.
 *
 * Anchor forms (all offsets in mm):
 *   'landmark'                                 the landmark itself
 *   ['landmark', [dx, dy, dz]]                 landmark plus offset
 *   { mix: [anchorA, anchorB, t], off }        a point between two anchors, plus offset
 *   { within: anchor, minDepth }               the anchor, moved inwards along the skin normal when it
 *                                              lies less than minDepth mm under the skin
 *   { probe: boneId, from: anchor, dir, out }  march from `from` along `dir` to the surface of the bone,
 *                                              then `out` mm further (negative: inside the bone);
 *                                              `clear: [boneIds]` keeps going until the point also
 *                                              clears those neighbouring bones
 *   { skin: anchor, depth, dir? }              the anchor moved to `depth` mm under the skin surface
 *                                              (along `dir`, default the skin normal): for
 *                                              subcutaneous veins and cutaneous nerves
 *
 * Generic kinds (spec 11.2):
 *   tube    swept elliptic section along a centripetal Catmull-Rom spline through the anchored points,
 *           radius profile per point ([rv, rw] mm on the axes v ~ `up` and w), optional `count: 2`
 *           with `spread` for paired venae comitantes
 *   band    the same sweep with a flat section: [half thickness, half width] and `up` = band normal
 *   volume  a muscle belly: a tube with a fusiform profile; `fill` mm lets it claim the unclaimed
 *           space of its compartment up to that distance (intermuscular fat planes stay between)
 *   sac     a bursa or recess: an ellipsoid on a frame
 *   custom  hand-coded geometry where the generic kinds cannot express the shape ({ d, box, sub })
 *
 * Resolution at a point (after bone, cartilage, joint fluid and metal, which always win, and the skin):
 * the structure of highest tissue precedence (tissues.mjs) that contains the point; ties go to the
 * later structure. Points no structure claims are subcutaneous fat, or muscle where a `fill` muscle
 * is near and the point lies under the deep fascia.
 */

import { MM, add, sub, scale, dot, cross, len, norm, mix, frame, smoothstep, clamp, ECapsule, Ellipsoid, boxUnion, matVec } from './sdf.mjs';
import { REST_LANDMARKS } from './bones.mjs';
import { TISSUES, TISSUE_PRECEDENCE } from './tissues.mjs';

const LM_BONE = new Map(REST_LANDMARKS.map((l) => [l.name, l.bone]));
const mmv = (v) => [v[0] * MM, v[1] * MM, v[2] * MM];

/* ======================================================================================
 * Anchors
 * ==================================================================================== */

/**
 * Anchor resolver for a posed skeleton.
 * @param {object} skel  makeSkeleton() result
 * @param {object} landmarks posed landmarks
 * @param {(x,y,z)=>number} skin skin signed distance (L units)
 */
export function makeAnchors(skel, landmarks, skin) {
  const boneById = Object.fromEntries(skel.bones.map((b) => [b.id, b]));
  const rotOf = (lmName) => {
    const bone = LM_BONE.get(lmName);
    return bone && boneById[bone] ? boneById[bone].transform.R : null;
  };
  const turn = (R, off) => (R ? matVec(R, mmv(off)) : mmv(off));
  const boneIdx = (id) => {
    const b = boneById[id];
    if (!b) throw new Error(`probe: unknown bone ${id}`);
    return b.index;
  };
  /** Rotation that applies to an anchor's offset (the bone of its first landmark). */
  function rotFor(a) {
    if (typeof a === 'string') return rotOf(a);
    if (Array.isArray(a)) return rotOf(a[0]);
    if (a && a.mix) return rotFor(a.mix[0]);
    if (a && a.probe) return boneById[a.probe] ? boneById[a.probe].transform.R : null;
    if (a && a.skin) return rotFor(a.skin);
    if (a && a.within) return rotFor(a.within);
    return null;
  }
  function resolve(a) {
    if (typeof a === 'string') {
      const p = landmarks[a];
      if (!p) throw new Error(`unknown landmark ${a}`);
      return [...p];
    }
    if (Array.isArray(a)) {
      if (typeof a[0] === 'number') return [...a]; // already a world point (L units)
      return add(resolve(a[0]), turn(rotOf(a[0]), a[1] || [0, 0, 0]));
    }
    if (a.mix) {
      const p = mix(resolve(a.mix[0]), resolve(a.mix[1]), a.mix[2]);
      return a.off ? add(p, turn(rotFor(a.mix[0]), a.off)) : p;
    }
    if (a.probe) {
      const i = boneIdx(a.probe);
      const R = boneById[a.probe].transform.R;
      const dir = norm(R ? matVec(R, a.dir) : a.dir);
      let p = resolve(a.from);
      const f = (q) => skel.boneSDF(i, q[0], q[1], q[2]);
      const st = 0.1 * MM;
      if (f(p) >= 0) {
        // outside: come back against dir until inside, or else descend the distance field
        let n = 0;
        const p0 = p;
        while (f(p) >= 0 && n < 120) { p = add(p, scale(dir, -st)); n++; }
        if (f(p) >= 0) {
          p = p0;
          const e = 0.2 * MM;
          for (let it = 0; it < 60 && f(p) >= -0.3 * MM; it++) {
            const g = norm([f(add(p, [e, 0, 0])) - f(add(p, [-e, 0, 0])), f(add(p, [0, e, 0])) - f(add(p, [0, -e, 0])), f(add(p, [0, 0, e])) - f(add(p, [0, 0, -e]))]);
            p = add(p, scale(g, -(Math.max(f(p), 0) + 0.4 * MM)));
          }
          if (f(p) >= 0) {
            // the distance field of a lofted bone can hold a shallow local minimum far from it:
            // fall back to a longer walk against dir
            p = p0;
            n = 0;
            while (f(p) >= 0 && n < 450) { p = add(p, scale(dir, -st)); n++; }
          }
          if (f(p) >= 0) throw new Error(`probe ${a.probe}: bone not reached from ${JSON.stringify(a.from)}`);
        }
      }
      let n = 0;
      while (f(add(p, scale(dir, st))) < 0 && n < 900) { p = add(p, scale(dir, st)); n++; }
      const out = (a.out || 0) * MM;
      if (a.clear) {
        // keep going along dir until the point also clears the listed neighbouring bones
        const others = a.clear.map(boneIdx);
        const g = (q) => Math.min(f(q), ...others.map((j) => skel.boneSDF(j, q[0], q[1], q[2])));
        let q = add(p, scale(dir, out));
        n = 0;
        while (g(q) < 0.85 * out && n < 600) { p = add(p, scale(dir, st)); q = add(p, scale(dir, out)); n++; }
        return q;
      }
      return add(p, scale(dir, out));
    }
    if (a.skin) {
      let p = resolve(a.skin);
      const depth = (a.depth ?? 3) * MM;
      for (let it = 0; it < 6; it++) {
        const s = skin(p[0], p[1], p[2]);
        const e = 0.3 * MM;
        const g = a.dir ? norm(a.dir) : norm([
          skin(p[0] + e, p[1], p[2]) - skin(p[0] - e, p[1], p[2]),
          skin(p[0], p[1] + e, p[2]) - skin(p[0], p[1] - e, p[2]),
          skin(p[0], p[1], p[2] + e) - skin(p[0], p[1], p[2] - e),
        ]);
        p = add(p, scale(g, -(s + depth)));
      }
      return p;
    }
    if (a.within) {
      // an anchor kept at least minDepth (mm) under the skin: moved inwards along the skin normal
      // only when it lies shallower than that
      let p = resolve(a.within);
      const depth = (a.minDepth ?? 3) * MM;
      for (let it = 0; it < 6; it++) {
        const s = skin(p[0], p[1], p[2]);
        if (-s >= depth - 0.05 * MM) break;
        const e = 0.3 * MM;
        const g = norm([
          skin(p[0] + e, p[1], p[2]) - skin(p[0] - e, p[1], p[2]),
          skin(p[0], p[1] + e, p[2]) - skin(p[0], p[1] - e, p[2]),
          skin(p[0], p[1], p[2] + e) - skin(p[0], p[1], p[2] - e),
        ]);
        p = add(p, scale(g, -(s + depth)));
      }
      return p;
    }
    throw new Error(`bad anchor ${JSON.stringify(a)}`);
  }
  return { resolve, rotFor };
}

/* ======================================================================================
 * Splines and sweeps
 * ==================================================================================== */

/** Centripetal Catmull-Rom point between p1 and p2 (neighbours p0, p3), t in [0, 1]. */
function ccr(p0, p1, p2, p3, t) {
  const kn = (a, b) => Math.max(1e-9, Math.sqrt(len(sub(b, a))));
  const t0 = 0, t1 = t0 + kn(p0, p1), t2 = t1 + kn(p1, p2), t3 = t2 + kn(p2, p3);
  const tt = t1 + (t2 - t1) * t;
  const L = (a, b, ta, tb) => add(scale(a, (tb - tt) / (tb - ta)), scale(b, (tt - ta) / (tb - ta)));
  const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
  const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
  return L(B1, B2, t1, t2);
}

/**
 * Sample a path of control points { p, r: [rv, rw] (L), up } into a dense polyline with
 * interpolated radii and up vectors. Spacing about `stepMm`.
 */
export function samplePath(ctrl, stepMm = 2.2) {
  const n = ctrl.length;
  if (n === 1) return [{ ...ctrl[0], t: 0 }];
  const g = (i) => ctrl[Math.max(0, Math.min(n - 1, i))].p;
  const out = [];
  // extrapolated end neighbours keep the end tangents straight
  const pre = sub(scale(g(0), 2), g(1)), post = sub(scale(g(n - 1), 2), g(n - 2));
  for (let i = 0; i < n - 1; i++) {
    const p0 = i === 0 ? pre : g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = i + 2 >= n ? post : g(i + 2);
    const segLen = len(sub(p2, p1)) / MM;
    const k = Math.max(2, Math.ceil(segLen / stepMm));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const s = t * t * (3 - 2 * t); // smooth radius change between control points
      const a = ctrl[i], b = ctrl[i + 1];
      out.push({
        p: len(sub(p2, p1)) < 1e-9 ? p1 : ccr(p0, p1, p2, p3, t),
        r: [a.r[0] + (b.r[0] - a.r[0]) * s, a.r[1] + (b.r[1] - a.r[1]) * s],
        up: norm(add(scale(a.up, 1 - t), scale(b.up, t))),
        seg: i + t,
      });
    }
  }
  out.push({ ...ctrl[n - 1], seg: n - 1 });
  // arc length parameter 0..1
  let acc = 0;
  out[0].s = 0;
  for (let i = 1; i < out.length; i++) {
    acc += len(sub(out[i].p, out[i - 1].p));
    out[i].s = acc;
  }
  for (const q of out) q.t = acc > 0 ? q.s / acc : 0;
  out.length_ = acc;
  return out;
}

/** Elliptic capsule segments along a sampled path; `overlap` extends each segment (L units). */
function sweepPieces(S, overlap = 0) {
  const pieces = [];
  for (let i = 0; i + 1 < S.length; i++) {
    let a = S[i].p, b = S[i + 1].p;
    const d = sub(b, a);
    const l = len(d);
    if (l < 1e-7) continue;
    if (overlap > 0) {
      const u = scale(d, 1 / l);
      if (i > 0) a = add(a, scale(u, -overlap));
      if (i + 2 < S.length) b = add(b, scale(u, overlap));
    }
    const up = S[i].up;
    pieces.push(new ECapsule(a, b, up, S[i].r[0], S[i].r[1], S[i + 1].r[0], S[i + 1].r[1]));
  }
  return pieces;
}

/** Point and tangent on a sampled path at arc fraction t. */
export function pathAt(S, t) {
  t = clamp(t, 0, 1);
  for (let i = 0; i + 1 < S.length; i++) {
    if (S[i + 1].t >= t) {
      const f = (t - S[i].t) / Math.max(1e-9, S[i + 1].t - S[i].t);
      return { p: mix(S[i].p, S[i + 1].p, f), u: norm(sub(S[i + 1].p, S[i].p)), r: [S[i].r[0] + (S[i + 1].r[0] - S[i].r[0]) * f, S[i].r[1] + (S[i + 1].r[1] - S[i].r[1]) * f], up: S[i].up };
    }
  }
  const n = S.length;
  return { p: S[n - 1].p, u: norm(sub(S[n - 1].p, S[n - 2].p)), r: S[n - 1].r, up: S[n - 1].up };
}

/* ======================================================================================
 * Authoring context: the per-system modules (tendons.mjs, ...) describe structures with it
 * ==================================================================================== */

const DEFAULT_UP = [0, 1, 0];

/**
 * @returns {object} ctx with p(anchor), and builders tube/band/volume/sac/custom that push
 *   compiled structure records into ctx.list.
 */
export function makeAuthoring(anchors, extra = {}) {
  const list = [];
  const P = (a) => anchors.resolve(a);
  /** Control points from path items: an anchor, or { at: anchor, r, up }. r: mm number or [rv, rw] mm. */
  function controls(path, defR, defUp) {
    return path.map((q) => {
      const o = q && typeof q === 'object' && !Array.isArray(q) && 'at' in q ? q : { at: q };
      const r = o.r ?? defR;
      const rr = Array.isArray(r) ? r : [r, r];
      return { p: P(o.at), r: [rr[0] * MM, rr[1] * MM], up: norm(o.up || defUp || DEFAULT_UP), at: o.at };
    });
  }
  /** Keep a swept tendon, nerve or vessel off the bone surfaces along its course. The distance is a
   * smooth union of the bones (it bridges the narrow gaps at the joints, so the course is not pulled
   * into them); the displacement is smoothed along the path, and fades out over the last 7-12 mm of a
   * tendon, where it reaches its insertion. */
  function repel(S, o) {
    if (!extra.boneU || !extra.boneMin || o.noRepel || !['tendon', 'nerve', 'artery', 'vein'].includes(o.group)) return S;
    const n = S.length;
    const total = S[n - 1].s;
    const endKeep = (o.group === 'tendon' ? 7 : 0) * MM;
    const fade = S.map((q) => (endKeep ? smoothstep(endKeep, endKeep + 5 * MM, total - q.s) : 1) * smoothstep(0, 4 * MM, q.s + (o.repelStart ? 0 : 4 * MM)));
    const base = S.map((q) => q.p);
    const disp = S.map(() => [0, 0, 0]);
    for (let it = 0; it < 9; it++) {
      const step = S.map(() => [0, 0, 0]);
      for (let k = 0; k < n; k++) {
        if (fade[k] <= 0) continue;
        const p = add(base[k], disp[k]);
        const d = extra.boneMin(p);
        const q = S[k];
        if (d >= Math.max(q.r[0], q.r[1]) + 0.4 * MM) continue;
        // direction: away from the bone mass (a smooth union with the joint gaps filled)
        const f = extra.boneU, e = 1.0 * MM;
        const g = norm([f(add(p, [e, 0, 0])) - f(add(p, [-e, 0, 0])), f(add(p, [0, e, 0])) - f(add(p, [0, -e, 0])), f(add(p, [0, 0, e])) - f(add(p, [0, 0, -e]))]);
        const tg = norm(sub(S[Math.min(n - 1, k + 1)].p, S[Math.max(0, k - 1)].p));
        const F = frame(tg, q.up);
        const gv = dot(g, F.v), gw = dot(g, F.w);
        const gl = Math.hypot(gv, gw) || 1;
        const need = Math.hypot(q.r[0] * gv / gl, q.r[1] * gw / gl) + 0.4 * MM;
        if (d >= need) continue;
        step[k] = scale(g, (need - d) * fade[k]);
      }
      // blend each step with its neighbours' (a kink-free course)
      for (let k = 0; k < n; k++) {
        const a = step[Math.max(0, k - 1)], b = step[k], c = step[Math.min(n - 1, k + 1)];
        const sm = [0.25 * a[0] + 0.5 * b[0] + 0.25 * c[0], 0.25 * a[1] + 0.5 * b[1] + 0.25 * c[1], 0.25 * a[2] + 0.5 * b[2] + 0.25 * c[2]];
        disp[k] = add(disp[k], it < 6 ? scale(add(sm, b), 0.5) : b);
      }
    }
    for (let k = 0; k < n; k++) S[k].p = add(base[k], disp[k]);
    let acc = 0;
    for (let k = 1; k < n; k++) { acc += len(sub(S[k].p, S[k - 1].p)); S[k].s = acc; }
    for (const q of S) q.t = acc > 0 ? q.s / acc : 0;
    S.length_ = acc;
    return S;
  }
  function push(def) {
    if (list.some((s) => s.id === def.id)) throw new Error(`duplicate structure ${def.id}`);
    list.push(def);
    return def;
  }
  function sweepDef(kind, id, o) {
    if (o.paths) {
      // several branches of one structure (e.g. the plantar slips of tibialis posterior)
      const parts = o.paths.map((pp) => {
        const c = controls(pp, o.r, o.up);
        const S = repel(samplePath(c, o.stepMm ?? 2.2), o);
        return { c, S, pieces: sweepPieces(S, kind === 'band' ? Math.max(...c.map((q) => q.r[1])) * 0.35 : 0) };
      });
      return push({ ...o, id, kind, path: parts[0].S, branches: parts.map((q) => q.S), ctrl: parts[0].c, pieces: parts.flatMap((q) => q.pieces) });
    }
    const ctrl = controls(o.path, o.r, o.up);
    const S = repel(samplePath(ctrl, o.stepMm ?? 2.2), o);
    const overlap = kind === 'band' ? Math.max(...ctrl.map((c) => c.r[1])) * 0.35 : 0;
    let pieces;
    if (o.count === 2) {
      // paired venae comitantes: two tubes either side of the path, `spread` mm apart, on the w axis
      const sp = (o.spread ?? 3) * MM * 0.5;
      const side = (sgn) => S.map((q, i) => {
        const nx = i + 1 < S.length ? sub(S[i + 1].p, q.p) : sub(q.p, S[i - 1].p);
        const F = frame(nx, q.up);
        const wob = 1 + 0.25 * Math.sin(i * 1.7 + sgn); // the two veins are not perfectly parallel
        return { ...q, p: add(q.p, scale(F.w, sgn * sp * wob)) };
      });
      pieces = [...sweepPieces(side(1)), ...sweepPieces(side(-1))];
    } else pieces = sweepPieces(S, overlap);
    return push({ ...o, id, kind, ctrlPath: o.path, path: S, ctrl, pieces });
  }
  return {
    list,
    p: P,
    anchors,
    ...extra,
    tube: (id, o) => sweepDef('tube', id, o),
    band: (id, o) => sweepDef('band', id, o),
    volume: (id, o) => sweepDef('volume', id, o),
    sac(id, o) {
      const c = P(o.at);
      const F = o.frame || frame(o.u || [0, 0, 1], o.up || DEFAULT_UP);
      const r = o.rMm.map((v) => v * MM);
      return push({ ...o, id, kind: 'sac', centre: c, frameF: F, radii: r, pieces: [new Ellipsoid(c, r, F)] });
    },
    custom(id, o) {
      return push({ ...o, id, kind: 'custom', pieces: o.pieces || [{ d: o.d, box: o.box }] });
    },
    /** A synovial sheath: the tendon's own sweep between arc fractions t0..t1, `mm` thicker. */
    sheath(id, tendon, t0, t1, mm, o = {}) {
      const S = tendon.path.filter((q) => q.t >= t0 && q.t <= t1).map((q) => ({ ...q, r: [q.r[0] + mm * MM, q.r[1] + mm * MM] }));
      return push({ ...o, id, kind: 'sheath', wraps: tendon.id, path: S, pieces: sweepPieces(S) });
    },
  };
}

/** Thicken a swept structure between arc fractions t0..t1 by `factor` (fusiform, smooth ends). */
export function thickenedPieces(S, t0, t1, factor) {
  const T = S.filter((q) => q.t >= t0 - 0.05 && q.t <= t1 + 0.05).map((q) => {
    const m = (t0 + t1) / 2, h = (t1 - t0) / 2 + 0.05;
    const w = Math.max(0, 1 - ((q.t - m) / h) ** 2);
    const f = 1 + (factor - 1) * w;
    return { ...q, r: [q.r[0] * f, q.r[1] * Math.sqrt(f)] };
  });
  return T;
}
export { sweepPieces };

/* ======================================================================================
 * The compiled soft-tissue layer
 * ==================================================================================== */

const CELL = 3 * MM;

/**
 * Compile structure records into the soft layer.
 * defs: records from makeAuthoring().list, each { id, name, tissue (key or id), group, pieces,
 *   fill (mm), overSkin, sub(x,y,z) -> tissue id, cuts: [{ d }] }
 * opts: { bounds: {min, max}, deep(x, y, z, depthL) -> true when under the deep fascia, septumMm }
 */
export function compileSoft(defs, opts) {
  const B = opts.bounds;
  const nS = defs.length;
  const prec = new Float64Array(nS);
  const tis = new Int32Array(nS);
  const fillR = new Float64Array(nS);
  // fillTaper [y0, y1] mm: the fill radius grows from nothing at height y0 to `fill` at y1, so the
  // lower end of a leg belly tapers to its own shape (no fill envelope ending level with its
  // neighbours')
  const fillT0 = new Float64Array(nS), fillT1 = new Float64Array(nS);
  const overSkin = new Uint8Array(nS);
  const structs = defs.map((d, i) => {
    const t = typeof d.tissue === 'string' ? TISSUES[d.tissue] : d.tissue;
    if (t === undefined) throw new Error(`structure ${d.id}: unknown tissue ${d.tissue}`);
    tis[i] = t;
    prec[i] = TISSUE_PRECEDENCE[t] + (d.precBias || 0);
    fillR[i] = (d.fill || 0) * MM;
    if (d.fillTaper) { fillT0[i] = d.fillTaper[0] * MM; fillT1[i] = d.fillTaper[1] * MM; }
    overSkin[i] = d.overSkin ? 1 : 0;
    let box = null;
    for (const p of d.pieces) box = box ? boxUnion(box, p.box) : [...p.box];
    return { ...d, index: i, tissueId: t, box };
  });
  // pieces table
  const pieces = [];
  structs.forEach((s, i) => s.pieces.forEach((p) => pieces.push({ p, s: i, box: p.box })));
  const nP = pieces.length;
  // grid
  const nx = Math.ceil((B.max[0] - B.min[0]) / CELL), ny = Math.ceil((B.max[1] - B.min[1]) / CELL), nz = Math.ceil((B.max[2] - B.min[2]) / CELL);
  const counts = new Int32Array(nx * ny * nz + 1);
  const cellRange = (b, m) => [
    clamp(Math.floor((b[0] - m - B.min[0]) / CELL), 0, nx - 1), clamp(Math.floor((b[1] - m - B.min[1]) / CELL), 0, ny - 1), clamp(Math.floor((b[2] - m - B.min[2]) / CELL), 0, nz - 1),
    clamp(Math.floor((b[3] + m - B.min[0]) / CELL), 0, nx - 1), clamp(Math.floor((b[4] + m - B.min[1]) / CELL), 0, ny - 1), clamp(Math.floor((b[5] + m - B.min[2]) / CELL), 0, nz - 1),
  ];
  const ranges = pieces.map((q) => cellRange(q.box, fillR[q.s]));
  for (const r of ranges) for (let k = r[2]; k <= r[5]; k++) for (let j = r[1]; j <= r[4]; j++) for (let i = r[0]; i <= r[3]; i++) counts[(k * ny + j) * nx + i + 1]++;
  for (let c = 1; c < counts.length; c++) counts[c] += counts[c - 1];
  const items = new Int32Array(counts[counts.length - 1]);
  const fillPos = counts.slice();
  ranges.forEach((r, pi) => {
    for (let k = r[2]; k <= r[5]; k++) for (let j = r[1]; j <= r[4]; j++) for (let i = r[0]; i <= r[3]; i++) items[fillPos[(k * ny + j) * nx + i]++] = pi;
  });
  // flat piece boxes (expanded by fill radius) for a fast reject
  const pbox = new Float64Array(nP * 6);
  pieces.forEach((q, i) => {
    const m = fillR[q.s];
    for (let k = 0; k < 3; k++) { pbox[i * 6 + k] = q.box[k] - m; pbox[i * 6 + 3 + k] = q.box[3 + k] + m; }
  });
  const pfn = pieces.map((q) => q.p);
  const pstr = Int32Array.from(pieces.map((q) => q.s));
  const subFn = structs.map((s) => s.sub || null);
  const cutFn = structs.map((s) => (s.cuts && s.cuts.length ? s.cuts : null));

  // per-query scratch
  const stamp = new Int32Array(nS);
  const minD = new Float64Array(nS);
  let qid = 0;
  const touched = [];
  const septum = (opts.septumMm ?? 0.6) * MM;
  const FAT = TISSUES.fat, MUSCLE = TISSUES.muscle;

  const inCut = (s, x, y, z) => {
    const C = cutFn[s];
    for (let i = 0; i < C.length; i++) if (C[i].d(x, y, z) < 0) return true;
    return false;
  };

  /**
   * Soft tissue at a point inside the body and under the dermis (or in the dermis when onlyOverSkin).
   * depth: distance under the skin surface (L). Fills out.structure; returns the tissue id.
   */
  function classify(x, y, z, depth, out, onlyOverSkin = false) {
    const ix = Math.floor((x - B.min[0]) / CELL), iy = Math.floor((y - B.min[1]) / CELL), iz = Math.floor((z - B.min[2]) / CELL);
    if (ix < 0 || iy < 0 || iz < 0 || ix >= nx || iy >= ny || iz >= nz) { out.structure = 'subcutaneous-fat'; return FAT; }
    const c = (iz * ny + iy) * nx + ix;
    qid++;
    touched.length = 0;
    let best = -1, bestP = -1;
    for (let k = counts[c], e = counts[c + 1]; k < e; k++) {
      const pi = items[k];
      const o = pi * 6;
      if (x < pbox[o] || y < pbox[o + 1] || z < pbox[o + 2] || x > pbox[o + 3] || y > pbox[o + 4] || z > pbox[o + 5]) continue;
      const s = pstr[pi];
      if (onlyOverSkin && !overSkin[s]) continue;
      if (best === s) continue;
      const d = pfn[pi].d(x, y, z);
      if (d < 0) {
        if ((prec[s] > bestP || (prec[s] === bestP && s > best)) && !(cutFn[s] && inCut(s, x, y, z))) { best = s; bestP = prec[s]; }
      } else if (fillR[s] > 0 && d < fillR[s] && (fillT1[s] <= fillT0[s] || d < fillR[s] * smoothstep(fillT0[s], fillT1[s], y))) {
        if (stamp[s] !== qid) { stamp[s] = qid; minD[s] = d; touched.push(s); }
        else if (d < minD[s]) minD[s] = d;
      }
    }
    if (best >= 0) {
      out.structure = structs[best].id;
      const f = subFn[best];
      return f ? f(x, y, z) : tis[best];
    }
    if (onlyOverSkin) return -1;
    if (touched.length && opts.deep(x, y, z, depth)) {
      let s1 = -1, d1 = Infinity, d2 = Infinity;
      for (const s of touched) {
        const d = minD[s];
        if (d < d1) { d2 = d1; d1 = d; s1 = s; } else if (d < d2) d2 = d;
      }
      if (d2 - d1 > septum) {
        out.structure = structs[s1].id;
        return MUSCLE;
      }
      out.structure = 'intermuscular-fat';
      return FAT;
    }
    out.structure = 'subcutaneous-fat';
    return FAT;
  }

  /** Signed distance of one structure (its own geometry, before precedence and clipping). */
  function structureSDF(i, margin = 2 * MM) {
    const S = structs[i];
    const ps = S.pieces;
    const bx = S.box;
    return (x, y, z) => {
      const ox = Math.max(bx[0] - x, 0, x - bx[3]), oy = Math.max(bx[1] - y, 0, y - bx[4]), oz = Math.max(bx[2] - z, 0, z - bx[5]);
      const ob = Math.sqrt(ox * ox + oy * oy + oz * oz);
      if (ob > margin) return ob;
      let d = Infinity;
      // the quick estimate does not exceed the true distance: only a piece it puts nearer than
      // the best so far is measured exactly
      for (let k = 0; k < ps.length; k++) {
        const v = ps[k].d(x, y, z);
        if (v < d) { const e = ps[k].dist ? ps[k].dist(x, y, z) : v; if (e < d) d = e; }
      }
      if (cutFn[i] && d < 0) for (const C of cutFn[i]) d = Math.max(d, -C.d(x, y, z));
      return d;
    };
  }

  return { structs, classify, structureSDF, grid: { nx, ny, nz, items: items.length } };
}
