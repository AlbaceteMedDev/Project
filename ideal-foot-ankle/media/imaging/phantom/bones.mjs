/* The skeleton of the imaging phantom: 30 bodies of a right foot and the distal leg.
 *
 * 26 foot bones, the two hallucal sesamoids, the distal tibia and the distal fibula. Each bone is a
 * smooth blend of several primitives (sdf.mjs) shaped to read as that bone; articular surfaces are
 * then carved by shared joint surfaces (sphere, plane or capped cylinder), so the two sides of every
 * joint are congruent and separated by an even radiographic joint space. Carving twice, at the
 * osseous gap G and at the much smaller articular gap g, leaves a cartilage cap on every facet.
 *
 * Inside a bone: a cortex whose thickness varies along long bones (thick diaphysis, thin ends), a
 * medullary canal of fatty marrow in the diaphyses, cancellous bone elsewhere, and a deterministic
 * trabecular texture (0..1) aligned with the main trabecular systems of each bone.
 *
 * Rest pose: standing, weight-bearing, normal alignment. State (see makeSkeleton) moves bones and
 * toe joints rigidly, splits bones along osteotomy cuts, and subtracts resections.
 *
 * Units: L = 1 = 260 mm. Axes: x medial (+) / lateral (-), y up, z heel (0) to hallux tip (1).
 */

import {
  MM, smin, smax, clamp, smoothstep, add, sub, scale, dot, cross, len, norm, mix, along, frame,
  axisAngle, matVec, compose, invert, rotateAbout, xform, isIdentity, IDENTITY,
  Sphere, Ellipsoid, RoundCone, ECapsule, Box, Plane, Loft, SuperEllipsoid, vnoise, boxUnion,
} from './sdf.mjs';
import { TISSUES } from './tissues.mjs';

const UP = [0, 1, 0];
const FWD = [0, 0, 1];
const deg = (a) => (a * Math.PI) / 180;
/** Unit direction from yaw (degrees, + toward medial) and pitch (degrees, + upward), forward = +z. */
const dirYP = (yaw, pitch) => norm([Math.sin(deg(yaw)) * Math.cos(deg(pitch)), Math.sin(deg(pitch)), Math.cos(deg(yaw)) * Math.cos(deg(pitch))]);

/* ======================================================================================
 * Rig: the key centres of the rest pose
 * ==================================================================================== */

/** Talar head centre and the talus-first-metatarsal axis (Meary's line, 21.8 deg declination,
 * 10 deg medial to the long axis of the foot in the dorsoplantar view). */
const TALAR_HEAD = [0.046, 0.25, 0.33];
const R_TALAR_HEAD = 0.054;
const U1 = norm([0.072, -0.162, 0.405]);
const col1 = (s) => along(TALAR_HEAD, U1, s);

/** Ankle: trochlear axis (medial end higher and more anterior), dome radius. */
const ANKLE_C = [0.008, 0.255, 0.252];
const ANKLE_AXIS = norm([1, 0.12, 0.08]);
const R_DOME = 0.074;

/** Metatarsal heads: centre and articular radius; bases: centre of the articular surface. The
 * tarsometatarsal line is oblique and the second base is recessed between the cuneiforms. */
const MET = [
  { head: [0.118, 0.088, 0.735], rh: 0.036, base: col1(0.238) },
  { head: [0.046, 0.066, 0.755], rh: 0.027, base: [0.035, 0.184, 0.505] },
  { head: [-0.017, 0.064, 0.742], rh: 0.026, base: [-0.003, 0.16, 0.516] },
  { head: [-0.078, 0.061, 0.715], rh: 0.025, base: [-0.046, 0.13, 0.494] },
  { head: [-0.135, 0.057, 0.67], rh: 0.024, base: [-0.084, 0.103, 0.472] },
];
/** Osseous gaps of the toe joints (MTP, IP). */
const G_MTP = 0.008;
const G_IP = 0.0065;

/* ======================================================================================
 * Bone table
 * ==================================================================================== */

const BONES = [];
const byId = {};

/**
 * Register a bone.
 * parts: additive primitives (their boxes give the bounding box); raw: (x,y,z) -> d.
 * kind: 'long' bones have an axis {a, b}, a diaphysis [d0, d1] (fractions of the axis) and
 * cortex {end, mid}; 'short' bones have cortex {end}. trab: main trabecular directions.
 */
function addBone(def) {
  let box = def.parts[0].box;
  for (const p of def.parts) box = boxUnion(box, p.box);
  const pad = 0.012;
  def.boxRest = [box[0] - pad, box[1] - pad, box[2] - pad, box[3] + pad, box[4] + pad, box[5] + pad];
  def.index = BONES.length;
  def.carves = [];
  def.parent = def.parent || null;
  def.seed = 7 + def.index * 101;
  if (def.axis) {
    const ab = sub(def.axis.b, def.axis.a);
    def.axisLen = len(ab);
    def.axisU = norm(ab);
  }
  // trabecular systems: two directions with orthonormal companions
  const t1 = norm(def.trab?.[0] || def.axisU || UP);
  const t2 = norm(def.trab?.[1] || cross(t1, Math.abs(t1[1]) > 0.9 ? FWD : UP));
  // the across-streak axes are turned about each direction by a per-bone angle, so the noise lattice
  // never lines up with the axes of a view (no moire in projections)
  def.trabF = [t1, t2].map((d, k) => {
    const F = frame(d, Math.abs(d[1]) > 0.9 ? FWD : UP);
    const a = 0.35 + 0.9 * (((def.index * 0.618034 + k * 0.381966) % 1));
    const c = Math.cos(a), sn = Math.sin(a);
    return { u: F.u, v: add(scale(F.v, c), scale(F.w, sn)), w: add(scale(F.w, c), scale(F.v, -sn)) };
  });
  BONES.push(def);
  byId[def.id] = def;
  return def;
}

/* ---------- distal tibia ---------- */
{
  const ax = new Loft([0.011, 0.342, 0.254], [0.018, 0.63, 0.262], FWD, [
    { t: 0, rv: 0.064, rw: 0.057, n: 2.6 },
    { t: 0.1, rv: 0.061, rw: 0.052, n: 2.5 },
    { t: 0.3, rv: 0.05, rw: 0.047, n: 2.3 },
    { t: 0.55, rv: 0.045, rw: 0.045, n: 2.2 },
    { t: 1, rv: 0.045, rw: 0.045, n: 2.2 },
  ], { capA: 0.016 });
  const postLip = new Ellipsoid([0.008, 0.318, 0.198], [0.05, 0.026, 0.022]);
  const antLip = new Ellipsoid([0.004, 0.326, 0.31], [0.046, 0.02, 0.017]);
  const chaput = new Ellipsoid([-0.05, 0.356, 0.288], [0.024, 0.03, 0.016]); // anterior tubercle, overlapping the fibula on the AP view
  const mal = new Loft([0.071, 0.372, 0.254], [0.088, 0.286, 0.262], FWD, [
    { t: 0, rv: 0.024, rw: 0.016 },
    { t: 0.45, rv: 0.027, rw: 0.02 },
    { t: 1, rv: 0.018, rw: 0.015 },
  ], { capB: 0.014 });
  const tpGroove = new RoundCone([0.096, 0.4, 0.222], [0.1, 0.27, 0.232], 0.009, 0.008);
  const cut = new Plane([0, 0.572, 0], [0, 1, 0]);
  addBone({
    id: 'tibia', name: 'Distal tibia', group: 'leg', kind: 'long',
    parts: [ax, postLip, antLip, chaput, mal],
    raw(x, y, z) {
      let d = ax.d(x, y, z);
      d = smin(d, postLip.d(x, y, z), 0.022);
      d = smin(d, antLip.d(x, y, z), 0.018);
      d = smin(d, chaput.d(x, y, z), 0.016);
      d = smin(d, mal.d(x, y, z), 0.024);
      d = smax(d, -tpGroove.d(x, y, z), 0.006);
      return Math.max(d, cut.d(x, y, z));
    },
    axis: { a: [0.01, 0.335, 0.256], b: [0.02, 0.64, 0.266] },
    diaphysis: [0.34, 1.2],
    cortex: { end: 0.0026, mid: 0.0135 },
    trab: [UP, [0, 0.4, 1]],
  });
}

/* ---------- distal fibula ---------- */
{
  const ax = new Loft([-0.083, 0.252, 0.206], [-0.065, 0.63, 0.212], FWD, [
    { t: 0, rv: 0.024, rw: 0.019, cw: -0.002 },
    { t: 0.07, rv: 0.032, rw: 0.028, cw: -0.002 },
    { t: 0.2, rv: 0.031, rw: 0.027, cw: -0.001 },
    { t: 0.36, rv: 0.025, rw: 0.022 },
    { t: 1, rv: 0.022, rw: 0.019 },
  ], { capA: 0.026 });
  const fossa = new Ellipsoid([-0.059, 0.262, 0.184], [0.012, 0.018, 0.012]);
  const groove = new RoundCone([-0.087, 0.36, 0.17], [-0.087, 0.25, 0.177], 0.0085, 0.008);
  const cut = new Plane([0, 0.572, 0], [0, 1, 0]);
  addBone({
    id: 'fibula', name: 'Distal fibula', group: 'leg', kind: 'long',
    parts: [ax],
    raw(x, y, z) {
      let d = ax.d(x, y, z);
      d = smax(d, -fossa.d(x, y, z), 0.008);
      d = smax(d, -groove.d(x, y, z), 0.005);
      return Math.max(d, cut.d(x, y, z));
    },
    axis: { a: [-0.09, 0.226, 0.206], b: [-0.07, 0.64, 0.212] },
    diaphysis: [0.42, 1.2],
    cortex: { end: 0.0024, mid: 0.0085 },
  });
}

/* ---------- talus ---------- */
{
  // body: the trochlea follows the dome arc on top, the posterior calcaneal facet below
  // (the top of each station lies on the dome cylinder less half the gap, and the sides between the
  // malleolar facet planes, so the joint carves trim only slivers and leave no steps)
  const body = new Loft([0.004, 0.27, 0.185], [0.012, 0.27, 0.315], UP, [
    { t: 0, rv: 0.021, rw: 0.042, cv: -0.019, cw: 0.004, n: 2.8 },
    { t: 0.27, rv: 0.046, rw: 0.05, cv: 0.0, cw: 0.004, n: 2.8 },
    { t: 0.52, rv: 0.049, rw: 0.054, cv: 0.0045, cw: 0.004, n: 2.8 },
    { t: 0.81, rv: 0.036, rw: 0.054, cv: 0.004, cw: 0.004, n: 2.8 },
    { t: 1, rv: 0.0185, rw: 0.048, cv: -0.0065, cw: 0.004, n: 2.6 },
  ], { capA: 0.012, capB: 0.02 });
  const latTub = new Ellipsoid([-0.008, 0.241, 0.17], [0.016, 0.014, 0.018]);
  const medTub = new Ellipsoid([0.024, 0.238, 0.176], [0.011, 0.011, 0.012]);
  const latProc = new Ellipsoid([-0.05, 0.224, 0.238], [0.018, 0.015, 0.022]);
  const neck = new Loft([0.018, 0.266, 0.29], [0.038, 0.257, 0.322], UP, [
    { t: 0, rv: 0.034, rw: 0.04 }, { t: 1, rv: 0.031, rw: 0.038 },
  ], { capA: 0.01, capB: 0.01 });
  const head = new Ellipsoid(TALAR_HEAD, [0.0495, 0.048, 0.051], frame(U1, UP)); // inside the articular sphere: the carve trims no step
  const fhl = new RoundCone([0.009, 0.3, 0.152], [0.012, 0.19, 0.19], 0.0075, 0.0075);
  const sulcus = new RoundCone([-0.075, 0.205, 0.29], [0.035, 0.212, 0.258], 0.016, 0.011);
  addBone({
    id: 'talus', name: 'Talus', group: 'tarsal', kind: 'short',
    parts: [body, neck, head, latTub, medTub, latProc],
    raw(x, y, z) {
      let d = body.d(x, y, z);
      d = smin(d, neck.d(x, y, z), 0.025);
      d = smin(d, head.d(x, y, z), 0.03);
      d = smin(d, latTub.d(x, y, z), 0.016);
      d = smin(d, medTub.d(x, y, z), 0.012);
      d = smin(d, latProc.d(x, y, z), 0.02);
      d = smax(d, -fhl.d(x, y, z), 0.006);
      d = smax(d, -sulcus.d(x, y, z), 0.01);
      return d;
    },
    cortex: { end: 0.0024 },
    trab: [UP, U1],
  });
}

/* ---------- calcaneus ---------- */
{
  const a = [-0.012, 0.128, 0.09], b = [-0.054, 0.174, 0.322];
  const Fc = frame(sub(b, a), UP);
  const tuber = new SuperEllipsoid([-0.008, 0.118, 0.072], [0.044, 0.057, 0.05], 2.5, Fc);
  const body = new Loft(a, b, UP, [
    { t: 0, rv: 0.05, rw: 0.05, cv: -0.009, n: 2.4 },
    { t: 0.3, rv: 0.053, rw: 0.052, cv: -0.004, n: 2.4 },
    { t: 0.5, rv: 0.059, rw: 0.05, cv: 0.01, n: 2.4 },
    { t: 0.72, rv: 0.044, rw: 0.043, cv: -0.004, n: 2.6 },
    { t: 0.88, rv: 0.033, rw: 0.036, cv: -0.009, n: 2.8 },
    { t: 1, rv: 0.032, rw: 0.035, cv: -0.01, n: 3 },
  ], { capB: 0.028 });
  const facet = new Ellipsoid([-0.022, 0.194, 0.2], [0.042, 0.03, 0.058]);
  const sust = new ECapsule([0.025, 0.196, 0.284], [0.072, 0.193, 0.292], UP, 0.012, 0.022, 0.01, 0.018);
  const medProc = new Ellipsoid([0.018, 0.081, 0.094], [0.024, 0.018, 0.034]);
  const latProc = new Ellipsoid([-0.034, 0.083, 0.088], [0.016, 0.016, 0.022]);
  const antTub = new Ellipsoid([-0.046, 0.142, 0.298], [0.02, 0.014, 0.022]);
  const perTub = new Ellipsoid([-0.078, 0.14, 0.215], [0.009, 0.008, 0.013]);
  const sinus = new RoundCone([-0.095, 0.224, 0.29], [0.03, 0.22, 0.262], 0.02, 0.011);
  const fhlGroove = new RoundCone([0.07, 0.205, 0.22], [0.08, 0.17, 0.33], 0.011, 0.011);
  const medWall = new Ellipsoid([0.072, 0.125, 0.19], [0.024, 0.05, 0.09]);
  // the concave superior border between the bursal projection and the posterior facet
  const notch = new Ellipsoid([-0.015, 0.224, 0.108], [0.09, 0.054, 0.046]);
  const bursal = new Ellipsoid([-0.014, 0.158, 0.046], [0.032, 0.016, 0.02]);
  // the floor of the tarsal canal joins the sustentaculum to the body (one bone in every section)
  const bridge = new Ellipsoid([0.012, 0.165, 0.282], [0.036, 0.022, 0.032]);
  addBone({
    id: 'calcaneus', name: 'Calcaneus', group: 'tarsal', kind: 'short',
    parts: [tuber, body, facet, sust, medProc, latProc, antTub, perTub, bursal, bridge],
    raw(x, y, z) {
      let d = smin(tuber.d(x, y, z), body.d(x, y, z), 0.04);
      d = smin(d, facet.d(x, y, z), 0.03);
      d = smin(d, bridge.d(x, y, z), 0.02);
      d = smin(d, sust.d(x, y, z), 0.022);
      d = smin(d, medProc.d(x, y, z), 0.025);
      d = smin(d, latProc.d(x, y, z), 0.02);
      d = smin(d, antTub.d(x, y, z), 0.02);
      d = smin(d, perTub.d(x, y, z), 0.01);
      d = smax(d, -sinus.d(x, y, z), 0.012);
      d = smax(d, -fhlGroove.d(x, y, z), 0.008);
      d = smax(d, -medWall.d(x, y, z), 0.03);
      d = smax(d, -notch.d(x, y, z), 0.015);
      d = smin(d, bursal.d(x, y, z), 0.012);
      return d;
    },
    cortex: { end: 0.0026 },
    // compressive trabeculae fan from the posterior facet to the tuberosity; tensile arcs along the sole
    trab: [[0, -0.75, -0.66], [0, 0.32, 0.95]],
  });
}

/* ---------- navicular ---------- */
const NAV_PROX = col1(R_TALAR_HEAD + 0.008);
const NAV_DIST = col1(R_TALAR_HEAD + 0.008 + 0.052);
const R_NC = 0.11;
const NC_CENTRE = along(NAV_DIST, U1, -R_NC);
{
  const ml = norm(sub([1, -0.45, 0], scale(U1, dot([1, -0.45, 0], U1))));
  const F = { u: U1, v: cross(ml, U1), w: ml };
  const body = new Ellipsoid(add(col1(0.088), [-0.008, 0.002, 0]), [0.034, 0.048, 0.066], F);
  const lat = new Ellipsoid([0.008, 0.214, 0.418], [0.022, 0.03, 0.024]);
  const tub = new Ellipsoid([0.093, 0.172, 0.396], [0.019, 0.02, 0.021]);
  addBone({
    id: 'navicular', name: 'Navicular', group: 'tarsal', kind: 'short',
    parts: [body, lat, tub],
    raw(x, y, z) {
      let d = body.d(x, y, z);
      d = smin(d, lat.d(x, y, z), 0.022);
      d = smin(d, tub.d(x, y, z), 0.022);
      return d;
    },
    cortex: { end: 0.0024 },
    trab: [U1, UP],
  });
}

/* ---------- cuneiforms ---------- */
{
  const blk = new Loft(col1(0.13), col1(0.228), UP, [
    { t: 0, rv: 0.046, rw: 0.025, cv: -0.007, cw: -0.008, taper: -0.2, n: 2.7 },
    { t: 0.5, rv: 0.051, rw: 0.027, cv: -0.005, cw: -0.008, taper: -0.25, n: 2.8 },
    { t: 1, rv: 0.055, rw: 0.029, cv: -0.003, cw: -0.007, taper: -0.25, n: 2.8 },
  ], { capA: 0.01, capB: 0.01 });
  const tub = new Ellipsoid(add(col1(0.19), [0.016, -0.048, 0]), [0.02, 0.014, 0.018]);
  addBone({
    id: 'cuneiformMedial', name: 'Medial cuneiform', group: 'tarsal', kind: 'short',
    parts: [blk, tub],
    raw(x, y, z) {
      return smin(blk.d(x, y, z), tub.d(x, y, z), 0.018);
    },
    cortex: { end: 0.0024 },
    trab: [U1, UP],
  });
}
{
  const blk = new Loft([0.036, 0.206, 0.433], [0.036, 0.187, 0.497], UP, [
    { t: 0, rv: 0.043, rw: 0.022, taper: 0.35, n: 2.7 },
    { t: 1, rv: 0.041, rw: 0.021, taper: 0.35, n: 2.7 },
  ], { capA: 0.008, capB: 0.006 });
  addBone({
    id: 'cuneiformIntermediate', name: 'Intermediate cuneiform', group: 'tarsal', kind: 'short',
    parts: [blk],
    raw: (x, y, z) => blk.d(x, y, z),
    cortex: { end: 0.0024 },
    trab: [[0, -0.3, 1], UP],
  });
}
{
  const blk = new Loft([-0.008, 0.184, 0.42], [-0.005, 0.166, 0.508], UP, [
    { t: 0, rv: 0.041, rw: 0.021, taper: 0.3, n: 2.7 },
    { t: 1, rv: 0.041, rw: 0.022, taper: 0.3, n: 2.7 },
  ], { capA: 0.008, capB: 0.006 });
  addBone({
    id: 'cuneiformLateral', name: 'Lateral cuneiform', group: 'tarsal', kind: 'short',
    parts: [blk],
    raw: (x, y, z) => blk.d(x, y, z),
    cortex: { end: 0.0024 },
    trab: [[0, -0.3, 1], UP],
  });
}

/* ---------- cuboid ---------- */
{
  const F = frame(norm([-0.3, -0.12, 1]), UP);
  const body = new SuperEllipsoid([-0.068, 0.158, 0.41], [0.062, 0.046, 0.036], 2.8, F);
  const beak = new Ellipsoid([-0.05, 0.142, 0.372], [0.018, 0.022, 0.022]);
  const tuber = new RoundCone([-0.106, 0.116, 0.418], [-0.048, 0.118, 0.446], 0.012, 0.01);
  const groove = new RoundCone([-0.122, 0.104, 0.442], [-0.032, 0.106, 0.476], 0.0085, 0.0085);
  // the distal facet for the fourth metatarsal: the medial distal corner is square, not rounded off
  const m4facet = new Ellipsoid([-0.054, 0.138, 0.462], [0.018, 0.022, 0.017]);
  addBone({
    id: 'cuboid', name: 'Cuboid', group: 'tarsal', kind: 'short',
    parts: [body, beak, tuber, m4facet],
    raw(x, y, z) {
      let d = body.d(x, y, z);
      d = smin(d, m4facet.d(x, y, z), 0.014);
      d = smin(d, beak.d(x, y, z), 0.02);
      d = smin(d, tuber.d(x, y, z), 0.012);
      d = smax(d, -groove.d(x, y, z), 0.006);
      return d;
    },
    cortex: { end: 0.0024 },
    trab: [[-0.3, -0.1, 1], UP],
  });
}

/* ---------- metatarsals ---------- */
/* Stations along base (t = 0, articular centre of the base) to head centre (t = 1): half heights
 * rv (dorsoplantar) and half widths rw, offsets, squareness n and dorsal taper of the base. The
 * head is a ball of the joint radius less half the osseous gap, so the MTP carve only shapes the
 * cartilage. */
const MET_SPEC = [
  { name: 'First metatarsal', cortex: 0.0105, st: [
    { t: 0, rv: 0.054, rw: 0.03, cv: -0.004, taper: -0.15, n: 3.2 },
    { t: 0.1, rv: 0.049, rw: 0.028, cv: -0.004, taper: -0.1, n: 3 },
    { t: 0.24, rv: 0.035, rw: 0.026, cv: -0.001, n: 2.4 },
    { t: 0.45, rv: 0.027, rw: 0.024, cv: 0.002, n: 2.2 },
    { t: 0.7, rv: 0.027, rw: 0.025, cv: 0.001, n: 2.2 },
    { t: 0.86, rv: 0.031, rw: 0.029, n: 2.1 },
    { t: 1, rv: 0.032, rw: 0.031, n: 2 },
  ] },
  { name: 'Second metatarsal', cortex: 0.0085, st: [
    { t: 0, rv: 0.041, rw: 0.021, taper: 0.35, n: 3.2 },
    { t: 0.1, rv: 0.034, rw: 0.018, taper: 0.3, n: 3 },
    { t: 0.25, rv: 0.02, rw: 0.015, n: 2.3 },
    { t: 0.5, rv: 0.016, rw: 0.013, cv: 0.001, n: 2.2 },
    { t: 0.76, rv: 0.017, rw: 0.014, n: 2.2 },
    { t: 0.9, rv: 0.021, rw: 0.017 },
    { t: 1, rv: 0.024, rw: 0.019 },
  ] },
  { name: 'Third metatarsal', cortex: 0.0082, st: [
    { t: 0, rv: 0.038, rw: 0.02, taper: 0.35, n: 3.2 },
    { t: 0.1, rv: 0.032, rw: 0.018, taper: 0.3, n: 3 },
    { t: 0.25, rv: 0.019, rw: 0.015, n: 2.3 },
    { t: 0.5, rv: 0.0155, rw: 0.013, cv: 0.001, n: 2.2 },
    { t: 0.76, rv: 0.0165, rw: 0.014, n: 2.2 },
    { t: 0.9, rv: 0.02, rw: 0.017 },
    { t: 1, rv: 0.023, rw: 0.019 },
  ] },
  { name: 'Fourth metatarsal', cortex: 0.008, st: [
    { t: 0, rv: 0.034, rw: 0.021, taper: 0.22, n: 3.2 },
    { t: 0.1, rv: 0.029, rw: 0.019, taper: 0.18, n: 3 },
    { t: 0.25, rv: 0.018, rw: 0.015, n: 2.3 },
    { t: 0.5, rv: 0.015, rw: 0.013, cv: 0.001, n: 2.2 },
    { t: 0.76, rv: 0.016, rw: 0.014, n: 2.2 },
    { t: 0.9, rv: 0.019, rw: 0.017 },
    { t: 1, rv: 0.022, rw: 0.019 },
  ] },
  { name: 'Fifth metatarsal', cortex: 0.0075, st: [
    { t: 0, rv: 0.03, rw: 0.027, n: 3 },
    { t: 0.1, rv: 0.026, rw: 0.024, n: 2.8 },
    { t: 0.25, rv: 0.016, rw: 0.017, n: 2.3 },
    { t: 0.5, rv: 0.0135, rw: 0.0155, cv: 0.001, n: 2.2 },
    { t: 0.76, rv: 0.014, rw: 0.015, n: 2.2 },
    { t: 0.9, rv: 0.018, rw: 0.017 },
    { t: 1, rv: 0.021, rw: 0.019 },
  ] },
];
const MET_FRAMES = [];
for (let k = 0; k < 5; k++) {
  const M = MET[k];
  const S = MET_SPEC[k];
  const F = frame(sub(M.head, M.base), UP);
  MET_FRAMES.push(F);
  const Lh = len(sub(M.head, M.base));
  const at = (s, v = 0, w = 0) => add(add(along(M.base, F.u, s), scale(F.v, v)), scale(F.w, w));
  const rb = M.rh - G_MTP / 2 - 0.0004; // bone radius of the head
  const shaft = new Loft(at(-0.002), M.head, UP, S.st, { capA: 0.006, capB: rb });
  const head = new Ellipsoid(M.head, [rb, rb * 1.06, rb * (k === 0 ? 1.0 : 0.92)], F);
  const parts = [shaft, head];
  let extra = null;
  if (k === 0) {
    // plantar-lateral tubercle of the base (peroneus longus) and the crista between the sesamoid grooves
    const plt = new Ellipsoid(at(0.022, -0.048, 0.012), [0.02, 0.014, 0.014], F);
    const crista = new Ellipsoid(add(M.head, [-0.001, -0.027, -0.006]), [0.006, 0.012, 0.018]);
    parts.push(plt);
    extra = (x, y, z, d) => smin(smin(d, plt.d(x, y, z), 0.014), crista.d(x, y, z), 0.008);
  } else if (k === 4) {
    // styloid process (tuberosity) projecting proximally and laterally behind the cuboid's edge
    const sty = new Ellipsoid(add(at(0.008, -0.008, 0.0), [-0.03, -0.006, -0.02]), [0.026, 0.018, 0.02], frame(norm([-0.6, -0.1, -0.8]), UP));
    parts.push(sty);
    extra = (x, y, z, d) => smin(d, sty.d(x, y, z), 0.022);
  }
  addBone({
    id: `metatarsal${k + 1}`, name: S.name, group: 'metatarsal', kind: 'long',
    parts,
    raw(x, y, z) {
      let d = smin(shaft.d(x, y, z), head.d(x, y, z), 0.014);
      if (extra) d = extra(x, y, z, d);
      return d;
    },
    axis: { a: M.base, b: along(M.head, F.u, M.rh) },
    diaphysis: [0.3, 0.76],
    cortex: { end: 0.0022, mid: S.cortex },
    frame: F,
    pivot: M.base,
  });
}

/* ---------- phalanges ---------- */
/* Per phalanx: yaw and pitch of its axis (degrees, rest posture of a standing foot), length, and the
 * full heights and widths of base, waist and head (distal: tuft). The joint between two phalanges
 * is a hinge about the mediolateral axis of the proximal head. */
const TOES = [
  {
    name: 'hallux',
    ph: [
      { yaw: 1, pitch: -11, len: 0.112, baseH: 0.05, baseW: 0.07, shaftH: 0.034, shaftW: 0.042, headH: 0.04, headW: 0.056 },
      { yaw: 1, pitch: -6, len: 0.082, baseH: 0.044, baseW: 0.058, shaftH: 0.023, shaftW: 0.029, tuftH: 0.016, tuftW: 0.036, tuftL: 0.024 },
    ],
  },
  {
    name: 'second toe',
    ph: [
      { yaw: 0, pitch: -8, len: 0.092, baseH: 0.036, baseW: 0.038, shaftH: 0.021, shaftW: 0.023, headH: 0.026, headW: 0.03 },
      { yaw: 0, pitch: -20, len: 0.041, baseH: 0.028, baseW: 0.03, shaftH: 0.018, shaftW: 0.021, headH: 0.02, headW: 0.024 },
      { yaw: 0, pitch: -6, len: 0.034, baseH: 0.022, baseW: 0.024, shaftH: 0.012, shaftW: 0.013, tuftH: 0.01, tuftW: 0.017, tuftL: 0.012 },
    ],
  },
  {
    name: 'third toe',
    ph: [
      { yaw: -2, pitch: -8, len: 0.089, baseH: 0.034, baseW: 0.036, shaftH: 0.02, shaftW: 0.022, headH: 0.025, headW: 0.029 },
      { yaw: -2, pitch: -20, len: 0.039, baseH: 0.027, baseW: 0.029, shaftH: 0.017, shaftW: 0.02, headH: 0.019, headW: 0.023 },
      { yaw: -2, pitch: -6, len: 0.033, baseH: 0.021, baseW: 0.023, shaftH: 0.011, shaftW: 0.012, tuftH: 0.0095, tuftW: 0.016, tuftL: 0.011 },
    ],
  },
  {
    name: 'fourth toe',
    ph: [
      { yaw: -4, pitch: -8, len: 0.085, baseH: 0.033, baseW: 0.035, shaftH: 0.019, shaftW: 0.021, headH: 0.024, headW: 0.028 },
      { yaw: -4, pitch: -20, len: 0.035, baseH: 0.026, baseW: 0.028, shaftH: 0.016, shaftW: 0.019, headH: 0.018, headW: 0.022 },
      { yaw: -4, pitch: -6, len: 0.032, baseH: 0.02, baseW: 0.022, shaftH: 0.011, shaftW: 0.012, tuftH: 0.009, tuftW: 0.015, tuftL: 0.011 },
    ],
  },
  {
    name: 'fifth toe',
    ph: [
      { yaw: -4, pitch: -8, len: 0.08, baseH: 0.031, baseW: 0.033, shaftH: 0.018, shaftW: 0.02, headH: 0.023, headW: 0.026 },
      { yaw: -4, pitch: -20, len: 0.03, baseH: 0.024, baseW: 0.026, shaftH: 0.016, shaftW: 0.018, headH: 0.017, headW: 0.021 },
      { yaw: -4, pitch: -6, len: 0.03, baseH: 0.019, baseW: 0.021, shaftH: 0.0105, shaftW: 0.0115, tuftH: 0.0085, tuftW: 0.0145, tuftL: 0.0105 },
    ],
  },
];
const PH_NAMES = [['proximal', 'Proximal'], ['middle', 'Middle'], ['distal', 'Distal']];
const TOE_JOINTS = []; // per toe: [{ name, centre, radius, kind, gap, frame (of the distal bone), proximal, distal, prevFrame, headW }]

/** One phalanx. base: centre of its articular base; gNext: the gap of the joint at its head. */
function phalanx(id, name, base, P, distal, parent, toeIdx, gNext) {
  const F = frame(dirYP(P.yaw, P.pitch), UP);
  const at = (s, v = 0, w = 0) => add(add(along(base, F.u, s), scale(F.v, v)), scale(F.w, w));
  const back = 0.005; // the base reaches back past the joint surface; the joint carve hollows it
  let loft, headC = null, rHead = 0;
  if (!distal) {
    rHead = P.headH / 2;
    const rb = rHead - gNext / 2 - 0.0003;
    const sH = P.len - rb; // head centre along the axis
    const T = (s) => (s + back) / (sH + back);
    headC = at(sH);
    loft = new Loft(at(-back), headC, UP, [
      { t: 0, rv: P.baseH / 2, rw: P.baseW / 2, n: 2.3 },
      { t: T(0.12 * P.len), rv: P.baseH * 0.45, rw: P.baseW * 0.45, n: 2.2 },
      { t: T(0.48 * P.len), rv: P.shaftH / 2, rw: P.shaftW / 2, n: 2.1 },
      { t: T(sH - rb * 1.2), rv: (P.shaftH / 2 + rb) / 2, rw: (P.shaftW + P.headW) / 4, n: 2.1 },
      { t: 1, rv: rb, rw: P.headW / 2, n: 2.2 },
    ], { capA: 0.004, capB: rb });
  } else {
    const sT = P.len - P.tuftL / 2;
    const T = (s) => (s + back) / (sT + back);
    loft = new Loft(at(-back), at(sT), UP, [
      { t: 0, rv: P.baseH / 2, rw: P.baseW / 2, n: 2.3 },
      { t: T(0.18 * P.len), rv: P.baseH * 0.36, rw: P.baseW * 0.38, n: 2.2 },
      { t: T(0.55 * P.len), rv: P.shaftH / 2, rw: P.shaftW / 2, n: 2.1 },
      { t: 1, rv: P.tuftH / 2, rw: P.tuftW / 2, cv: -P.tuftH * 0.12, n: 2.4 },
    ], { capA: 0.004, capB: P.tuftL / 2 });
  }
  const b = addBone({
    id, name, group: 'phalanx', kind: 'long', parts: [loft], raw: (x, y, z) => loft.d(x, y, z),
    axis: { a: base, b: at(P.len) },
    diaphysis: distal ? [0.42, 0.55] : [0.32, 0.66],
    cortex: { end: 0.0018, mid: distal ? 0.0028 : P.len > 0.06 ? 0.0045 : 0.0034 },
    frame: F,
    pivot: base,
    parent,
    toe: toeIdx,
  });
  return { bone: b, headC, rHead, F, headW: P.headW || 0 };
}

for (let t = 0; t < 5; t++) {
  const T = TOES[t];
  const M = MET[t];
  const joints = [];
  let parent = `metatarsal${t + 1}`;
  let jointCentre = M.head;
  let jointR = M.rh;
  let jointKind = 'sphere';
  let prevFrame = MET_FRAMES[t];
  let prevHeadW = 0;
  for (let i = 0; i < T.ph.length; i++) {
    const P = T.ph[i];
    const distal = i === T.ph.length - 1;
    const kindIdx = T.ph.length === 2 && i === 1 ? 2 : i;
    const id = `phalanx${PH_NAMES[kindIdx][1]}${t + 1}`;
    const name = `${PH_NAMES[kindIdx][1]} phalanx of the ${T.name}`;
    const G = i === 0 ? G_MTP : G_IP;
    const dir = dirYP(P.yaw, P.pitch);
    const base = along(jointCentre, dir, jointR + G);
    const ph = phalanx(id, name, base, P, distal, parent, t, G_IP);
    const jname = i === 0 ? 'mtp' : t === 0 ? 'ip' : i === 1 ? 'pip' : 'dip';
    joints.push({ name: jname, centre: jointCentre, radius: jointR, kind: jointKind, gap: G, frame: ph.F, proximal: parent, distal: id, prevFrame, headW: prevHeadW });
    parent = id;
    jointCentre = ph.headC;
    jointR = ph.rHead;
    jointKind = 'hinge';
    prevFrame = ph.F;
    prevHeadW = ph.headW;
  }
  TOE_JOINTS.push(joints);
}

/* ---------- hallucal sesamoids ---------- */
const SES = [];
{
  const M = MET[0];
  const F = MET_FRAMES[0];
  const dp = norm([F.u[0], 0, F.u[2]]);
  const lat = norm(cross(dp, UP)); // lateral (-x) for the right foot
  const mk = (id, name, side, r) => {
    const off = M.rh + 0.0035 + r[1] * 0.3;
    const c = add(add(add(M.head, [0, -off, 0]), scale(lat, side)), scale(dp, -0.006));
    const e = new Ellipsoid(c, [r[2], r[1], r[0]], { u: dp, v: UP, w: lat });
    SES.push({ id, centre: c, r });
    addBone({
      id, name, group: 'sesamoid', kind: 'short', parts: [e],
      raw: (x, y, z) => e.d(x, y, z),
      cortex: { end: 0.0022 },
      trab: [UP, dp],
    });
  };
  mk('sesamoidMedial', 'Medial (tibial) sesamoid', -0.0185, [0.015, 0.0115, 0.024]);
  mk('sesamoidLateral', 'Lateral (fibular) sesamoid', 0.0175, [0.013, 0.0105, 0.0195]);
}

/* ======================================================================================
 * Joints: shared carving surfaces
 * ==================================================================================== */

const JOINTS = [];
/**
 * surface: { type: 'sphere', c, r } (A inside) | { type: 'plane', p, n } (n from A to B)
 *        | { type: 'cyl', c, axis, r, h } (A inside: an infinite cylinder for A, capped at +-h for B)
 * region: { c, r, planes: [[p, n], ...] } limits the carve (inside the ball and behind each plane).
 * G: radiographic (osseous) gap; g: gap between the cartilage surfaces.
 * opts.regionA: a separate (usually smaller) region for the A side, where A reaches beyond the
 * articular surface outside the joint (the talar neck and head in front of the dome).
 */
function makeRegion(region) {
  const rc = region.c, rr = region.r;
  const planes = (region.planes || []).map(([p, n]) => new Plane(p, n));
  const R = (x, y, z) => {
    // positive inside the region
    let v = rr - Math.sqrt((x - rc[0]) ** 2 + (y - rc[1]) ** 2 + (z - rc[2]) ** 2);
    for (const P of planes) {
      const q = -P.d(x, y, z);
      if (q < v) v = q;
    }
    return v;
  };
  return { R, rc, rr };
}

function joint(name, A, B, surface, region, G, g = 0.0012, opts = {}) {
  const j = { name, A: [].concat(A), B: [].concat(B), surface, region, G, g };
  const s = surface;
  if (s.type === 'sphere') {
    const [cx, cy, cz] = s.c;
    const r = s.r;
    j.S = (x, y, z) => Math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r;
    j.SB = j.S;
    j.centre = s.c;
  } else if (s.type === 'plane') {
    const P = new Plane(s.p, s.n);
    j.S = (x, y, z) => P.d(x, y, z);
    j.SB = j.S;
    j.centre = s.p;
  } else if (s.type === 'cyl') {
    const a = norm(s.axis);
    const [cx, cy, cz] = s.c;
    const r = s.r;
    const h = s.h;
    // A: infinite cylinder (no flat discs on the convex side)
    j.S = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      return Math.sqrt(qx * qx + qy * qy + qz * qz) - r;
    };
    // B: capped, so the concave side is hollowed only over the width of the convex one
    j.SB = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      const dr = Math.sqrt(qx * qx + qy * qy + qz * qz) - r;
      const dh = Math.abs(t) - h;
      const ox = dr > 0 ? dr : 0, oh = dh > 0 ? dh : 0;
      return Math.sqrt(ox * ox + oh * oh) + Math.min(Math.max(dr, dh), 0);
    };
    j.centre = s.c;
  }
  const regB = makeRegion(region);
  const regA = opts.regionA ? makeRegion(opts.regionA) : regB;
  j.R = regB.R;
  j.regionC = regB.rc;
  j.regionR = regB.rr;
  JOINTS.push(j);
  for (const id of j.A) byId[id].carves.push({ j, side: 1, S: j.S, ...regA });
  for (const id of j.B) byId[id].carves.push({ j, side: -1, S: j.SB, ...regB });
  return j;
}

// ankle: dome (cylinder), medial and lateral facets, syndesmosis
joint('ankle', 'talus', 'tibia', { type: 'cyl', c: ANKLE_C, axis: ANKLE_AXIS, r: R_DOME, h: 0.058 },
  { c: add(ANKLE_C, [0, 0.04, 0]), r: 0.09, planes: [[[0, 0.262, 0], [0, -1, 0]], [[0, 0, 0.335], [0, 0, 1]]] }, 0.011, 0.0014,
  { regionA: { c: add(ANKLE_C, [0, 0.04, 0]), r: 0.078, planes: [[[0, 0.262, 0], [0, -1, 0]], [[0, 0, 0.3], [0, 0, 1]]] } });
joint('ankleMedial', 'talus', 'tibia', { type: 'plane', p: [0.063, 0.29, 0.255], n: [1, -0.04, 0] },
  { c: [0.07, 0.29, 0.256], r: 0.06, planes: [[[0, 0.334, 0], [0, 1, 0]], [[0.042, 0, 0], [-1, 0, 0]]] }, 0.009, 0.0014,
  { regionA: { c: [0.07, 0.29, 0.25], r: 0.045, planes: [[[0, 0.334, 0], [0, 1, 0]], [[0.042, 0, 0], [-1, 0, 0]], [[0, 0, 0.272], [0, 0, 1]], [[0, 0.255, 0], [0, -1, 0]]] } });
joint('ankleLateral', 'talus', 'fibula', { type: 'plane', p: [-0.055, 0.272, 0.236], n: [-1, 0.33, 0.04] },
  { c: [-0.066, 0.27, 0.232], r: 0.06, planes: [[[-0.035, 0, 0], [1, 0, 0]]] }, 0.009, 0.0014);
joint('tibiofibular', 'fibula', 'tibia', { type: 'plane', p: [-0.05, 0.37, 0.215], n: [1, 0, 0.3] },
  { c: [-0.052, 0.372, 0.222], r: 0.05, planes: [[[0, 0.326, 0], [0, -1, 0]]] }, 0.012, 0.012);

// subtalar and talocalcaneonavicular
joint('subtalarPosterior', 'calcaneus', 'talus', { type: 'sphere', c: [-0.02, 0.122, 0.205], r: 0.1 },
  { c: [-0.018, 0.22, 0.207], r: 0.066, planes: [[[0, 0, 0.262], [0, 0, 1]]] }, 0.008);
joint('subtalarMiddle', 'calcaneus', 'talus', { type: 'plane', p: [0.045, 0.207, 0.29], n: [-0.06, 1, 0.12] },
  { c: [0.045, 0.207, 0.292], r: 0.036 }, 0.007);
joint('talocalcaneonavicular', 'talus', ['navicular', 'calcaneus'], { type: 'sphere', c: TALAR_HEAD, r: R_TALAR_HEAD },
  { c: add(along(TALAR_HEAD, U1, 0.03), [0, -0.016, 0]), r: 0.07, planes: [[TALAR_HEAD, scale(U1, -1).map((v, i) => (i === 1 ? v - 0.9 : v))]] }, 0.008);

// Chopart and midfoot
joint('calcaneocuboid', 'calcaneus', 'cuboid', { type: 'plane', p: [-0.054, 0.175, 0.349], n: [0.12, -0.16, 1] },
  { c: [-0.054, 0.175, 0.349], r: 0.065 }, 0.008);
joint('naviculocuneiform', 'navicular', ['cuneiformMedial', 'cuneiformIntermediate', 'cuneiformLateral'], { type: 'sphere', c: NC_CENTRE, r: R_NC },
  { c: along(NAV_DIST, U1, 0.008), r: 0.1, planes: [[NAV_PROX, scale(U1, -1)], [[0.114, 0, 0], [1, 0, 0]]] }, 0.007);
joint('cuboideonavicular', 'navicular', 'cuboid', { type: 'plane', p: [-0.01, 0.19, 0.418], n: [-1, -0.1, 0.25] },
  { c: [-0.01, 0.19, 0.418], r: 0.03 }, 0.008, 0.008);
joint('intercuneiform12', ['cuneiformMedial'], ['cuneiformIntermediate', 'metatarsal2'], { type: 'plane', p: [0.0585, 0.2, 0.48], n: [-1, 0.16, 0.04] },
  { c: [0.0585, 0.19, 0.49], r: 0.075, planes: [[[0, 0, 0.57], [0, 0, 1]]] }, 0.006);
joint('intercuneiform23', ['cuneiformIntermediate', 'metatarsal2'], ['cuneiformLateral', 'metatarsal3'], { type: 'plane', p: [0.0105, 0.19, 0.47], n: [-1, 0.12, 0.08] },
  { c: [0.0105, 0.18, 0.49], r: 0.075, planes: [[[0, 0, 0.58], [0, 0, 1]]] }, 0.006);
joint('cuneocuboid', ['cuneiformLateral', 'metatarsal3'], ['cuboid', 'metatarsal4'], { type: 'plane', p: [-0.032, 0.17, 0.46], n: [-1, 0.25, 0.1] },
  { c: [-0.032, 0.165, 0.47], r: 0.065, planes: [[[0, 0, 0.56], [0, 0, 1]]] }, 0.007);
joint('intermetatarsal12', 'metatarsal1', 'metatarsal2', { type: 'plane', p: [0.058, 0.17, 0.53], n: [-1, 0.1, 0.15] },
  { c: [0.058, 0.17, 0.53], r: 0.05 }, 0.012, 0.012);
joint('intermetatarsal34', 'metatarsal3', 'metatarsal4', { type: 'plane', p: [-0.025, 0.148, 0.53], n: [-1, 0.15, 0.08] },
  { c: [-0.025, 0.148, 0.53], r: 0.042 }, 0.007);
joint('intermetatarsal45', 'metatarsal4', 'metatarsal5', { type: 'plane', p: [-0.066, 0.117, 0.487], n: [-1, -0.35, -0.1] },
  { c: [-0.066, 0.117, 0.487], r: 0.032, planes: [[[0, 0, 0.515], [0, 0, 1]]] }, 0.007);

// tarsometatarsal
const metDir = (k) => norm(sub(MET[k].head, MET[k].base));
joint('tmt1', 'cuneiformMedial', 'metatarsal1', { type: 'plane', p: col1(0.2345), n: U1 },
  { c: col1(0.2345), r: 0.075 }, 0.007);
joint('tmt2', 'cuneiformIntermediate', 'metatarsal2', { type: 'plane', p: along(MET[1].base, metDir(1), -0.0035), n: metDir(1) },
  { c: MET[1].base, r: 0.05 }, 0.007);
joint('tmt3', 'cuneiformLateral', 'metatarsal3', { type: 'plane', p: along(MET[2].base, metDir(2), -0.0035), n: metDir(2) },
  { c: MET[2].base, r: 0.05 }, 0.007);
joint('tmt45', 'cuboid', ['metatarsal4', 'metatarsal5'], { type: 'plane', p: [-0.064, 0.12, 0.474], n: [-0.36, -0.14, 0.92] },
  { c: [-0.068, 0.115, 0.474], r: 0.07 }, 0.007);

// metatarsophalangeal, sesamoid and interphalangeal
for (let t = 0; t < 5; t++) {
  for (const J of TOE_JOINTS[t]) {
    const F = J.frame;
    if (J.kind === 'sphere') {
      joint(`${J.name}${t + 1}`, J.proximal, J.distal, { type: 'sphere', c: J.centre, r: J.radius },
        { c: along(J.centre, F.u, J.radius * 0.6), r: J.radius * 1.4 }, J.gap);
    } else {
      joint(`${J.name}${t + 1}`, J.proximal, J.distal, { type: 'cyl', c: J.centre, axis: J.prevFrame.w, r: J.radius, h: J.headW / 2 + 0.004 },
        { c: along(J.centre, F.u, J.radius * 0.7), r: J.radius * 1.6 }, J.gap);
    }
  }
}
for (const S of SES) {
  joint(`${S.id}Facet`, 'metatarsal1', S.id, { type: 'sphere', c: MET[0].head, r: MET[0].rh },
    { c: along(MET[0].head, norm(sub(S.centre, MET[0].head)), MET[0].rh), r: 0.02 }, 0.007);
}

/** Neighbouring pairs: every A-B pair of a joint, plus listed non-articular neighbours. */
const EXTRA_NEIGHBOURS = [['sesamoidMedial', 'sesamoidLateral']];
const NEIGHBOURS = [];
{
  const seen = new Set();
  const addPair = (a, b) => {
    const k = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (a === b || seen.has(k)) return;
    seen.add(k);
    NEIGHBOURS.push([a, b]);
  };
  for (const j of JOINTS) for (const a of j.A) for (const b of j.B) addPair(a, b);
  for (const [a, b] of EXTRA_NEIGHBOURS) addPair(a, b);
}

/* ======================================================================================
 * Rest-frame evaluation: osseous and articular distances, tissue inside a bone
 * ==================================================================================== */

/** Scratch shared by the evaluators (no allocation in the hot path). */
const SCR = { dO: 0, carved: false, dRaw: 0 };

/** Osseous signed distance at rest-frame point; also sets SCR.dO (articular, with cartilage). */
function evalRest(b, x, y, z) {
  const r = b.raw(x, y, z);
  let dB = r, dO = r;
  let carved = false;
  const C = b.carves;
  for (let i = 0; i < C.length; i++) {
    const { j, side, rc, rr } = C[i];
    const dx = x - rc[0], dy = y - rc[1], dz = z - rc[2];
    if (dx * dx + dy * dy + dz * dz > (rr + 0.03) * (rr + 0.03)) continue;
    const reg = C[i].R(x, y, z);
    const S = side * C[i].S(x, y, z);
    let cB = S + j.G / 2;
    let cO = S + j.g / 2;
    if (reg < cB) cB = reg;
    if (reg < cO) cO = reg;
    if (cB > dB) {
      dB = cB;
      carved = true;
    }
    if (cO > dO) dO = cO;
  }
  SCR.dO = dO;
  SCR.carved = carved;
  return dB;
}

/** Axial position (0 base .. 1 head) of a rest point along a long bone. */
function axialS(b, x, y, z) {
  const a = b.axis.a, u = b.axisU;
  return ((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / b.axisLen;
}

/** Gain of a noise component of frequency f (per L) sampled with step h: detail finer than about
 * two samples is faded towards its mean, so a coarse volume shows no aliasing. */
const band = (f, h) => (h > 0 ? Math.min(1, Math.max(0, 1.6 - 2.6 * f * h)) : 1);

/** Trabecular texture 0..1 at a rest point: two families of streaks, each long along one of the
 * bone's main trabecular directions and about a millimetre apart across it, over a fine grain.
 * h (optional): the sampling step of the caller, for band limiting. Deterministic (seeded per bone). */
function trabecular(b, x, y, z, h = 0) {
  const s = b.seed;
  const F1 = b.trabF[0], F2 = b.trabF[1];
  const kS = band(230, h), kG = band(420, h);
  let v = 0.5 + 0.08 * vnoise(x * 30, y * 30, z * 30, s + 3);
  if (kS > 0) {
    const n1 = vnoise(
      (x * F1.u[0] + y * F1.u[1] + z * F1.u[2]) * 40,
      (x * F1.v[0] + y * F1.v[1] + z * F1.v[2]) * 230,
      (x * F1.w[0] + y * F1.w[1] + z * F1.w[2]) * 230, s);
    const n2 = vnoise(
      (x * F2.u[0] + y * F2.u[1] + z * F2.u[2]) * 40,
      (x * F2.v[0] + y * F2.v[1] + z * F2.v[2]) * 230,
      (x * F2.w[0] + y * F2.w[1] + z * F2.w[2]) * 230, s + 1);
    v += kS * (0.5 * n1 + 0.36 * n2);
  }
  if (kG > 0) v += kG * 0.24 * vnoise(x * 420, y * 420, z * 420, s + 2);
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Tissue of a point that lies inside bone b (rest coords), given its osseous distance dB < 0.
 * Writes out.tex (cancellous density 0..1). Returns a tissue id.
 */
function insideTissue(b, x, y, z, dB, out) {
  const depth = -dB;
  let t, wdia = 0, s = 0;
  if (b.kind === 'long') {
    s = axialS(b, x, y, z);
    const [d0, d1] = b.diaphysis;
    wdia = smoothstep(d0 - 0.12, d0 + 0.04, s) * (1 - smoothstep(d1 - 0.04, d1 + 0.12, s));
    t = b.cortex.end + (b.cortex.mid - b.cortex.end) * wdia;
  } else {
    t = b.cortex.end;
    // thicker cortex under the weight-bearing tuberosity and at the Achilles insertion
    if (b.id === 'calcaneus') t += 0.0019 * Math.max(smoothstep(0.12, 0.085, y), smoothstep(0.075, 0.04, z));
  }
  if (SCR.carved && t < 0.0036) t = 0.0036; // subchondral plate
  if (depth < t) {
    out.tex = 1;
    return TISSUES.cortical;
  }
  const tex = trabecular(b, x, y, z, out.h || 0);
  if (b.kind === 'long' && wdia > 0.02) {
    // trabeculae thin out into the medullary canal; a few persist along the endosteum. The canal
    // ends in a rounded, ragged dome: deep points clear first.
    const rim = smoothstep(t + 0.006, t, depth);
    const deep = 0.75 + 0.25 * smoothstep(t + 0.002, t + 0.02, depth);
    const f = 1 - wdia * deep * (1 - 0.6 * rim) + 0.12 * (tex - 0.5);
    if (f < 0.22) {
      out.tex = 0;
      return TISSUES.marrow;
    }
    out.tex = tex * f;
    return TISSUES.cancellous;
  }
  let dens = tex;
  if (b.id === 'calcaneus') {
    // the normal sparse "neutral triangle" under the angle of Gissane: fewer trabeculae, no margin
    const nx = (z - 0.255) / 0.05, ny = (y - 0.16) / 0.04;
    const w = Math.max(0, 1 - nx * nx - ny * ny);
    dens *= 1 - 0.45 * w;
  }
  out.tex = dens;
  return TISSUES.cancellous;
}

/* ======================================================================================
 * Landmarks (rest), each tied to a bone so it moves with it
 * ==================================================================================== */

const LANDMARKS_REST = [];
const lm = (name, bone, p) => LANDMARKS_REST.push({ name, bone, p });

/** Extreme point of a bone (rest) inside a box along `dir`, by coarse then fine sampling. */
function extremePoint(bone, box, dir, step = 0.003) {
  const b = byId[bone];
  const scan = (bx, st) => {
    let best = null, bestV = -Infinity;
    for (let x = bx[0]; x <= bx[3] + 1e-9; x += st)
      for (let y = bx[1]; y <= bx[4] + 1e-9; y += st)
        for (let z = bx[2]; z <= bx[5] + 1e-9; z += st) {
          if (evalRest(b, x, y, z) >= 0) continue;
          const v = x * dir[0] + y * dir[1] + z * dir[2];
          if (v > bestV) {
            bestV = v;
            best = [x, y, z];
          }
        }
    return best;
  };
  let p = scan(box, step);
  if (!p) return null;
  const r = step * 1.5;
  const q = scan([p[0] - r, p[1] - r, p[2] - r, p[0] + r, p[1] + r, p[2] + r], step / 5);
  return q || p;
}

function buildLandmarks() {
  // joint centres
  for (const j of JOINTS) {
    if (j.name === 'tibiofibular') continue;
    lm(`joint.${j.name}`, j.A[0], j.surface.type === 'plane' ? j.surface.p : j.surface.type === 'cyl' ? j.surface.c : j.surface.c);
  }
  lm('joint.tibiofibular', 'tibia', [-0.046, 0.37, 0.223]);
  // malleoli
  lm('medialMalleolusTip', 'tibia', extremePoint('tibia', [0.06, 0.25, 0.22, 0.13, 0.31, 0.3], [0, -1, 0]));
  lm('lateralMalleolusTip', 'fibula', extremePoint('fibula', [-0.14, 0.2, 0.17, -0.06, 0.28, 0.26], [0, -1, 0]));
  lm('lateralMalleolusAnterior', 'fibula', extremePoint('fibula', [-0.14, 0.25, 0.18, -0.06, 0.28, 0.28], [0, 0, 1])); // ATFL origin
  lm('lateralMalleolusPosterior', 'fibula', [-0.059, 0.262, 0.19]); // PTFL origin, malleolar fossa
  lm('fibulaRetromalleolarGroove', 'fibula', [-0.087, 0.29, 0.174]);
  lm('medialMalleolusAnterior', 'tibia', [0.098, 0.31, 0.282]);
  lm('medialMalleolusPosterior', 'tibia', [0.1, 0.3, 0.232]);
  lm('tibiaRetromalleolarGroove', 'tibia', [0.098, 0.31, 0.214]); // tibialis posterior
  lm('tibiaAnteriorTubercle', 'tibia', [-0.04, 0.35, 0.3]); // AITFL tibial attachment (Chaput)
  lm('fibulaAnteriorTubercle', 'fibula', [-0.063, 0.33, 0.24]); // AITFL fibular attachment (Wagstaffe)
  // talus
  lm('talarDomeTop', 'talus', extremePoint('talus', [-0.05, 0.3, 0.2, 0.06, 0.34, 0.3], [0, 1, 0]));
  lm('talarHead', 'talus', TALAR_HEAD);
  lm('talarNeckLateral', 'talus', [-0.012, 0.262, 0.3]); // ATFL insertion
  lm('talarPosteriorTubercleLateral', 'talus', extremePoint('talus', [-0.03, 0.21, 0.14, 0.005, 0.26, 0.2], [0, 0, -1]));
  lm('talarPosteriorTubercleMedial', 'talus', extremePoint('talus', [0.012, 0.21, 0.14, 0.045, 0.26, 0.2], [0, 0, -1]));
  lm('flexorHallucisLongusGrooveTalus', 'talus', [0.01, 0.235, 0.162]);
  lm('talarLateralProcess', 'talus', extremePoint('talus', [-0.09, 0.2, 0.2, -0.03, 0.26, 0.27], [-1, -0.5, 0]));
  // calcaneus
  lm('sustentaculumTali', 'calcaneus', extremePoint('calcaneus', [0.03, 0.17, 0.25, 0.1, 0.22, 0.33], [1, 0, 0]));
  lm('sustentaculumTaliUnderside', 'calcaneus', [0.06, 0.18, 0.29]); // FHL passes beneath
  lm('medialCalcanealTubercle', 'calcaneus', extremePoint('calcaneus', [0.0, 0.05, 0.05, 0.05, 0.1, 0.14], [0.3, -1, 0]));
  lm('lateralCalcanealTubercle', 'calcaneus', extremePoint('calcaneus', [-0.07, 0.05, 0.05, -0.02, 0.1, 0.14], [-0.3, -1, 0]));
  {
    const post = extremePoint('calcaneus', [-0.04, 0.08, 0.0, 0.02, 0.22, 0.08], [0, 0, -1]);
    lm('calcanealTuberosityPosterior', 'calcaneus', post);
    lm('calcanealTuberosityUpper', 'calcaneus', extremePoint('calcaneus', [-0.03, 0.18, 0.0, 0.01, 0.2, 0.1], [0, 0, -1])); // bursal facet
    lm('calcanealTuberosityMiddle', 'calcaneus', extremePoint('calcaneus', [-0.03, 0.12, 0.0, 0.01, 0.15, 0.1], [0, 0, -1])); // Achilles insertion
    lm('calcanealTuberosityLower', 'calcaneus', extremePoint('calcaneus', [-0.03, 0.08, 0.0, 0.01, 0.105, 0.1], [0, 0, -1]));
  }
  lm('calcanealPosterosuperior', 'calcaneus', extremePoint('calcaneus', [-0.04, 0.15, 0.02, 0.02, 0.24, 0.1], [0, 1, -0.6]));
  lm('peronealTubercle', 'calcaneus', extremePoint('calcaneus', [-0.11, 0.12, 0.18, -0.05, 0.16, 0.23], [-1, 0, 0]));
  lm('calcaneusLateralWallCFL', 'calcaneus', [-0.08, 0.17, 0.16]); // CFL insertion
  lm('calcaneusAnteriorProcess', 'calcaneus', extremePoint('calcaneus', [-0.09, 0.15, 0.3, 0.0, 0.24, 0.38], [0, 0.3, 1]));
  lm('calcaneusPlantarAnteriorTubercle', 'calcaneus', [-0.035, 0.15, 0.31]);
  // navicular, cuboid, cuneiforms
  lm('navicularTuberosity', 'navicular', extremePoint('navicular', [0.07, 0.14, 0.36, 0.14, 0.21, 0.43], [1, -0.4, 0]));
  lm('navicularPlantar', 'navicular', [0.05, 0.18, 0.4]); // spring ligament distal attachment
  lm('cuboidPeronealGrooveLateral', 'cuboid', [-0.112, 0.104, 0.446]);
  lm('cuboidPeronealGrooveMedial', 'cuboid', [-0.042, 0.106, 0.472]);
  lm('cuboidTuberosity', 'cuboid', extremePoint('cuboid', [-0.11, 0.07, 0.4, -0.03, 0.12, 0.45], [0, -1, 0]));
  lm('medialCuneiformPlantarMedial', 'cuneiformMedial', extremePoint('cuneiformMedial', [0.06, 0.09, 0.47, 0.13, 0.16, 0.55], [1, -1, 0])); // tibialis anterior
  lm('medialCuneiformPlantarLateral', 'cuneiformMedial', [0.06, 0.12, 0.52]); // peroneus longus
  lm('lisfrancLigamentMedial', 'cuneiformMedial', [0.058, 0.17, 0.525]);
  lm('lisfrancLigamentLateral', 'metatarsal2', add(MET[1].base, [0.012, -0.01, 0.012]));
  // metatarsals
  for (let k = 0; k < 5; k++) {
    const id = `metatarsal${k + 1}`;
    lm(`metatarsalHead${k + 1}`, id, MET[k].head);
    lm(`metatarsalBase${k + 1}`, id, MET[k].base);
    const F = MET_FRAMES[k];
    lm(`metatarsalHeadPlantar${k + 1}`, id, along(MET[k].head, F.v, -MET[k].rh)); // plantar plate, interdigital nerve level
    lm(`metatarsal${k + 1}.axisProximal`, id, along(MET[k].base, F.u, 0.25 * len(sub(MET[k].head, MET[k].base))));
    lm(`metatarsal${k + 1}.axisDistal`, id, along(MET[k].base, F.u, 0.75 * len(sub(MET[k].head, MET[k].base))));
  }
  lm('metatarsalBase1PlantarLateral', 'metatarsal1', add(MET[0].base, [-0.02, -0.05, 0.02])); // peroneus longus
  lm('fifthMetatarsalStyloid', 'metatarsal5', extremePoint('metatarsal5', [-0.16, 0.06, 0.4, -0.08, 0.14, 0.5], [-0.6, 0, -0.8]));
  // sesamoids
  for (const S of SES) lm(S.id, S.id, S.centre);
  // phalanges
  for (const b of BONES) {
    if (b.group !== 'phalanx') continue;
    lm(`${b.id}.base`, b.id, b.axis.a);
    lm(`${b.id}.tip`, b.id, b.axis.b);
    const F = b.frame;
    lm(`${b.id}.axisProximal`, b.id, mix(b.axis.a, b.axis.b, 0.3));
    lm(`${b.id}.axisDistal`, b.id, mix(b.axis.a, b.axis.b, 0.7));
    lm(`${b.id}.baseDorsal`, b.id, along(along(b.axis.a, F.u, 0.006), F.v, 0.02));
    lm(`${b.id}.basePlantar`, b.id, along(along(b.axis.a, F.u, 0.006), F.v, -0.02));
  }
  // talus and tibia axes for the overlays
  lm('talus.axisHead', 'talus', TALAR_HEAD);
  lm('talus.axisNeck', 'talus', along(TALAR_HEAD, U1, -0.06));
  lm('tibia.axisProximal', 'tibia', [0.019, 0.58, 0.266]);
  lm('tibia.axisDistal', 'tibia', [0.014, 0.42, 0.262]);
}
buildLandmarks();

/* ======================================================================================
 * State: poses, cuts, resections
 * ==================================================================================== */

const PARENT = Object.fromEntries(BONES.map((b) => [b.id, b.parent]));
const TOE_KEYS = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, hallux: 0 };

function lengthOf(v, mmKey) {
  return v;
}
/** Read a vector given in L units (`key`) or millimetres (`keyMm`). */
function vecArg(o, key) {
  if (o[`${key}Mm`]) return scale(o[`${key}Mm`], MM);
  return o[key] || null;
}
function pointArg(v, landmarks) {
  if (typeof v === 'string') {
    const L = LANDMARKS_REST.find((l) => l.name === v);
    if (!L) throw new Error(`unknown landmark ${v}`);
    return L.p;
  }
  return v;
}

/** Joint rotation from anatomical angles about a frame (u along the distal bone, v dorsal, w = u x v
 * which is lateral for the right foot). flex + = plantarflexion; lat + = distal part toward lateral
 * (valgus for the hallux); rot + = the dorsum turns toward medial. */
function anatomicalRotation(F, a) {
  let R = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const mul = (A, B) => {
    const o = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
    return o;
  };
  if (a.rot) R = mul(axisAngle(F.u, -a.rot), R);
  if (a.lat) R = mul(axisAngle(F.v, -a.lat), R);
  if (a.flex) R = mul(axisAngle(F.w, -a.flex), R);
  return R;
}

/** Local motion (rest coordinates) from a {flex, lat, rot, rotate, translate, pivot} spec. */
function motionFrom(spec, F, pivot) {
  if (!spec) return IDENTITY;
  const c = spec.pivot ? pointArg(spec.pivot) : pivot;
  let R = anatomicalRotation(F, spec);
  for (const r of spec.rotate || []) {
    const A = axisAngle(r.axis, r.deg);
    const o = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * R[j] + A[i * 3 + 1] * R[3 + j] + A[i * 3 + 2] * R[6 + j];
    R = o;
  }
  const d = vecArg(spec, 'translate') || [0, 0, 0];
  return rotateAbout(R, c, d);
}

/** Cut side function in rest coords: > 0 on the moving fragment. */
function cutSide(cut) {
  if (cut.shape === 'chevron') {
    const apex = pointArg(cut.apex);
    const u = norm(cut.axis); // toward the moving (apex-side) fragment
    const t = norm(cut.through); // direction the saw passes through
    const nr = norm(cross(t, u));
    const h = deg(cut.angleDeg || 60) / 2;
    const l1 = add(scale(u, -Math.cos(h)), scale(nr, Math.sin(h)));
    const l2 = add(scale(u, -Math.cos(h)), scale(nr, -Math.sin(h)));
    let n1 = norm(cross(t, l1));
    let n2 = norm(cross(t, l2));
    if (dot(n1, u) < 0) n1 = scale(n1, -1);
    if (dot(n2, u) < 0) n2 = scale(n2, -1);
    const P1 = new Plane(apex, n1), P2 = new Plane(apex, n2);
    return (x, y, z) => Math.max(P1.d(x, y, z), P2.d(x, y, z));
  }
  const P = new Plane(pointArg(cut.point), cut.normal);
  return (x, y, z) => P.d(x, y, z);
}

function primitiveFrom(r) {
  const p = r.params || r;
  switch (r.primitive) {
    case 'sphere': return new Sphere(pointArg(p.c), p.r ?? p.rMm * MM);
    case 'ellipsoid': return new Ellipsoid(pointArg(p.c), p.r ?? scale(p.rMm, MM), p.frame || null);
    case 'capsule': return new RoundCone(pointArg(p.a), pointArg(p.b), p.r ?? p.rMm * MM, p.r ?? p.rMm * MM);
    case 'box': return new Box(pointArg(p.c), p.frame || { u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] }, p.h ?? scale(p.hMm, MM), p.round || 0);
    case 'halfspace': return new Plane(pointArg(p.p), p.n);
    default: throw new Error(`unknown primitive ${r.primitive}`);
  }
}

/* ---------- inverse-transform helper with scalar fields ---------- */
function packInverse(T) {
  const I = invert(T);
  return { r0: I.R[0], r1: I.R[1], r2: I.R[2], r3: I.R[3], r4: I.R[4], r5: I.R[5], r6: I.R[6], r7: I.R[7], r8: I.R[8], t0: I.t[0], t1: I.t[1], t2: I.t[2], id: isIdentity(T) };
}

function aabbOf(T, box) {
  let o = null;
  for (let i = 0; i < 8; i++) {
    const p = xform(T, [i & 1 ? box[3] : box[0], i & 2 ? box[4] : box[1], i & 4 ? box[5] : box[2]]);
    if (!o) o = [p[0], p[1], p[2], p[0], p[1], p[2]];
    else o = [Math.min(o[0], p[0]), Math.min(o[1], p[1]), Math.min(o[2], p[2]), Math.max(o[3], p[0]), Math.max(o[4], p[1]), Math.max(o[5], p[2])];
  }
  return o;
}

/**
 * Build the posed skeleton.
 *
 * state.bones: { [boneId]: { flex, lat, rot (degrees, about the bone's proximal joint centre and its
 *   own axes; for tarsals and leg bones about their centre and the world axes), rotate: [{ axis, deg }],
 *   translate | translateMm: [x, y, z], pivot: [x, y, z] | landmark name } }. Children (phalanges
 *   distal to a moved bone) follow. Sesamoids do not follow the first metatarsal; move them
 *   explicitly if needed.
 * state.toes: { 1..5: { mtp, pip, dip | ip: { flex, lat, rot } } } joint angles in degrees added to
 *   the rest posture; flex + plantarflexion, lat + toward lateral (valgus), rot + dorsum medial.
 * state.cuts: [{ bone, shape: 'plane' | 'chevron', point, normal (toward the moving fragment) |
 *   apex, axis, through, angleDeg; move: { translate | translateMm, flex, lat, rot, rotate, pivot },
 *   kerfMm (default 0.6), carry (default true: distal bones on the moving side follow) }]
 * state.resections: [{ primitive: 'sphere' | 'ellipsoid' | 'capsule' | 'box' | 'halfspace', params,
 *   bones: [ids] (default all) }] in posed (world) coordinates.
 */
export function makeSkeleton(state = {}) {
  const S = state || {};
  const nB = BONES.length;
  // local motions in rest coords
  const J = new Array(nB).fill(IDENTITY);
  for (let t = 0; t < 5; t++) {
    const key = Object.keys(S.toes || {}).find((k) => TOE_KEYS[k] === t);
    const spec = key !== undefined ? S.toes[key] : null;
    if (!spec) continue;
    for (const TJ of TOE_JOINTS[t]) {
      const a = spec[TJ.name] || (TJ.name === 'ip' ? spec.dip : null);
      if (!a) continue;
      const b = byId[TJ.distal];
      J[b.index] = compose(J[b.index], rotateAbout(anatomicalRotation(TJ.frame, a), TJ.centre));
    }
  }
  for (const [id, spec] of Object.entries(S.bones || {})) {
    const b = byId[id];
    if (!b) throw new Error(`unknown bone ${id}`);
    const F = b.frame || { u: [0, 0, 1], v: [0, 1, 0], w: [-1, 0, 0] };
    const piv = b.pivot || mix([b.boxRest[0], b.boxRest[1], b.boxRest[2]], [b.boxRest[3], b.boxRest[4], b.boxRest[5]], 0.5);
    J[b.index] = compose(motionFrom(spec, F, piv), J[b.index]);
  }
  // cuts
  const cuts = new Array(nB).fill(null).map(() => []);
  for (const c of S.cuts || []) {
    const b = byId[c.bone];
    if (!b) throw new Error(`unknown bone ${c.bone}`);
    const F = b.frame || { u: [0, 0, 1], v: [0, 1, 0], w: [-1, 0, 0] };
    const piv = c.point ? pointArg(c.point) : pointArg(c.apex);
    cuts[b.index].push({ side: cutSide(c), M: motionFrom(c.move || {}, F, piv), kerf: (c.kerfMm ?? 0.6) * MM, carry: c.carry !== false });
  }
  // posed transforms through the kinematic tree
  const T = new Array(nB);
  const done = new Array(nB).fill(false);
  const solve = (b) => {
    if (done[b.index]) return T[b.index];
    let base = IDENTITY;
    if (b.parent) {
      const p = byId[b.parent];
      base = solve(p);
      // carried by a moving fragment of the parent?
      for (const c of cuts[p.index]) {
        if (c.carry && c.side(...b.pivot) > 0) base = compose(base, c.M);
      }
    }
    T[b.index] = compose(base, J[b.index]);
    done[b.index] = true;
    return T[b.index];
  };
  BONES.forEach(solve);

  // resections
  const res = (S.resections || []).map((r) => ({ prim: primitiveFrom(r), bones: r.bones ? new Set(r.bones) : null }));

  // posed bone records
  const posed = BONES.map((b, i) => {
    const frags = [{ inv: packInverse(T[i]), cut: -1 }];
    let box = aabbOf(T[i], b.boxRest);
    cuts[i].forEach((c, k) => {
      const Tm = compose(T[i], c.M);
      frags.push({ inv: packInverse(Tm), cut: k });
      box = boxUnion(box, aabbOf(Tm, b.boxRest));
    });
    const R = res.filter((r) => !r.bones || r.bones.has(b.id)).map((r) => r.prim);
    return { b, frags, cuts: cuts[i], box, res: R, T: T[i] };
  });

  // evaluation of one posed bone: returns osseous distance, sets Q (rest point) and SCR.dO
  const Q = [0, 0, 0];
  function evalPosed(P, x, y, z) {
    const b = P.b;
    let best = Infinity, bestO = Infinity, bestRaw = Infinity, bx = 0, by = 0, bz = 0, carved = false;
    const C = P.cuts;
    for (let f = 0; f < P.frags.length; f++) {
      const I = P.frags[f].inv;
      let qx = x, qy = y, qz = z;
      if (!I.id) {
        qx = I.r0 * x + I.r1 * y + I.r2 * z + I.t0;
        qy = I.r3 * x + I.r4 * y + I.r5 * z + I.t1;
        qz = I.r6 * x + I.r7 * y + I.r8 * z + I.t2;
      }
      let dB = evalRest(b, qx, qy, qz);
      const dRaw = dB;
      let dO = SCR.dO;
      const k = P.frags[f].cut;
      for (let c = 0; c < C.length; c++) {
        const sd = C[c].side(qx, qy, qz);
        const lim = c === k ? -sd + C[c].kerf / 2 : sd + C[c].kerf / 2;
        if (lim > dB) dB = lim;
        if (lim > dO) dO = lim;
      }
      if (dB < best) {
        best = dB;
        bestO = dO;
        bestRaw = dRaw;
        bx = qx; by = qy; bz = qz;
        carved = SCR.carved;
      } else if (dO < bestO) bestO = dO;
    }
    for (let r = 0; r < P.res.length; r++) {
      const v = -P.res[r].d(x, y, z);
      if (v > best) best = v;
      if (v > bestO) bestO = v;
    }
    Q[0] = bx; Q[1] = by; Q[2] = bz;
    SCR.dO = bestO;
    SCR.carved = carved;
    SCR.dRaw = bestRaw; // distance to the bone's own surface, ignoring cuts and resections
    return best;
  }

  /** Bone tissue at a world point: fills out { tissue, bone, tex } and returns the tissue id, or
   * returns 0 (air) when the point is in no bone, cartilage or joint space. */
  function sample(x, y, z, out) {
    let cart = -1;
    for (let i = 0; i < nB; i++) {
      const P = posed[i];
      const bx = P.box;
      if (x < bx[0] || x > bx[3] || y < bx[1] || y > bx[4] || z < bx[2] || z > bx[5]) continue;
      const dB = evalPosed(P, x, y, z);
      if (dB < 0) {
        // the cortex follows the bone's own surface: a cut or resected face shows cancellous bone
        const t = insideTissue(P.b, Q[0], Q[1], Q[2], SCR.dRaw < dB ? SCR.dRaw : dB, out);
        out.tissue = t;
        out.bone = i;
        out.depth = -dB;
        return t;
      }
      if (SCR.dO < 0 && cart < 0) cart = i;
    }
    if (cart >= 0) {
      out.tissue = TISSUES.cartilage;
      out.bone = cart;
      out.tex = 0;
      out.depth = 0;
      return out.tissue;
    }
    out.tissue = 0;
    out.bone = -1;
    out.tex = 0;
    out.depth = 0;
    return 0;
  }

  /** Signed osseous distance of posed bone i at a world point. */
  const boneSDF = (i, x, y, z) => evalPosed(posed[i], x, y, z);
  /** Signed articular distance (bone plus cartilage). */
  const outerSDF = (i, x, y, z) => {
    evalPosed(posed[i], x, y, z);
    return SCR.dO;
  };

  // posed landmarks
  const landmarks = {};
  for (const L of LANDMARKS_REST) {
    const P = posed[byId[L.bone].index];
    let Tl = P.T;
    P.cuts.forEach((c, k) => {
      if (c.side(...L.p) > 0) Tl = compose(P.T, c.M);
    });
    landmarks[L.name] = xform(Tl, L.p);
  }

  return {
    bones: posed.map((P) => ({ id: P.b.id, name: P.b.name, group: P.b.group, index: P.b.index, box: P.box, transform: P.T })),
    sample,
    boneSDF,
    outerSDF,
    landmarks,
  };
}

/* ======================================================================================
 * Exports for tools
 * ==================================================================================== */

export const BONE_IDS = BONES.map((b) => b.id);
export const BONE_INFO = BONES.map((b) => ({
  id: b.id, name: b.name, group: b.group, kind: b.kind, index: b.index, box: b.boxRest,
  axis: b.axis || null, parent: b.parent, toe: b.toe ?? null,
}));
export const JOINT_INFO = JOINTS.map((j) => ({ name: j.name, A: j.A, B: j.B, G: j.G, g: j.g, centre: j.centre, type: j.surface.type }));
export { NEIGHBOURS, TOE_JOINTS, MET, TALAR_HEAD, U1 };
export const REST_LANDMARKS = LANDMARKS_REST;
