/* The skeleton of the imaging phantom: 30 bodies of a right foot and the distal leg.
 *
 * 26 foot bones, the two hallucal sesamoids, the distal tibia and the distal fibula.
 *
 * How the bones are made
 * - Tarsals, the distal tibia and the distal fibula are drawn as their outlines in three views
 *   (lateral, dorsoplantar, anteroposterior, or along the column for the navicular and cuneiforms)
 *   and built as the rounded visual hull of those outlines (sdf.mjs Hull), plus a few blended
 *   processes and carved grooves (sinus tarsi, peroneal groove of the cuboid, FHL grooves, the
 *   tibialis posterior groove).
 * - Metatarsals and phalanges are lofts with asymmetric superelliptic sections (flared wedge-shaped
 *   bases, waisted shafts bowed dorsally, rounded heads with plantar condyles; distal phalanges end in
 *   a tuft), plus the fifth-metatarsal tuberosity and the first-metatarsal base tubercles.
 * - Articular surfaces are carved by shared joint surfaces (cylinder for the talar dome, ellipsoid
 *   for the talar head, spheres for the naviculocuneiform and MTP joints, gently curved planes for the
 *   plane joints, a grooved trochlea for the interphalangeal hinges), so the two sides of a joint are
 *   congruent and separated by an even radiographic joint space. Carving at the osseous gap G and at
 *   the much smaller articular gap g leaves a cartilage cap on every facet; the thin space between
 *   two cartilage caps is joint fluid. Each carve fades out smoothly at the edge of its region, so a
 *   carve never leaves a step or a notch.
 *
 * Inside a bone: a cortex whose thickness varies along the long bones (thick diaphysis, thin ends),
 * a subchondral plate under every articular surface, a medullary canal of fatty marrow in the
 * diaphyses (no trabecular texture there), cancellous bone elsewhere with a deterministic
 * trabecular texture (0..1) aligned with the main trabecular systems of each bone, and the faint
 * physeal scars of the distal tibia and fibula.
 *
 * Rest pose: standing, weight-bearing, normal alignment. State (see makeSkeleton) moves bones and
 * toe joints rigidly, splits bones along osteotomy cuts, and subtracts resections.
 *
 * Units: L = 1 = 260 mm (shapes are written in mm and converted). Axes: x medial (+) / lateral (-),
 * y up from the floor, z from the back of the heel (0) to the tip of the hallux (1).
 */

import {
  MM, smin, smax, smoothstep, add, sub, scale, dot, cross, len, norm, mix, along, frame,
  axisAngle, compose, invert, rotateAbout, xform, isIdentity, IDENTITY,
  Sphere, Ellipsoid, RoundCone, Box, Plane, vnoise, boxUnion, Hull, Loft2, Tube,
} from './sdf.mjs';
import { TISSUES } from './tissues.mjs';

const UP = [0, 1, 0];
const FWD = [0, 0, 1];
const MEDIAL = [1, 0, 0];
const deg = (a) => (a * Math.PI) / 180;
/** World point from millimetres. */
const P = (x, y, z) => [x * MM, y * MM, z * MM];
const mm = (v) => v * MM;
/** Unit direction from yaw (degrees, + toward medial) and pitch (degrees, + upward), forward = +z. */
const dirYP = (yaw, pitch) => norm([Math.sin(deg(yaw)) * Math.cos(deg(pitch)), Math.sin(deg(pitch)), Math.cos(deg(yaw)) * Math.cos(deg(pitch))]);
/** Frame with u along `dir`, v toward `up`, w toward `side` (all orthonormal). */
function perpFrame(dir, up = UP, side = MEDIAL) {
  const u = norm(dir);
  const v = norm(sub(up, scale(u, dot(up, u))));
  const w = norm(sub(side, add(scale(u, dot(side, u)), scale(v, dot(side, v)))));
  return { u, v, w };
}
const WORLD = { o: [0, 0, 0], U: FWD, V: UP, W: MEDIAL }; // side (z, y), top (z, x), front (x, y)

/* ======================================================================================
 * Rig: the key centres of the rest pose (mm in comments)
 * ==================================================================================== */

/** Ankle: centre and mid-surface radius of the trochlear arc (talar bone 20.5 mm, plafond 23.5 mm);
 * the axis is horizontal in the coronal plane and turned 5 degrees outward. */
const ANKLE_C = P(2, 66, 63);
const R_DOME = mm(22);
const ANKLE_AXIS = norm([1, 0, 0.09]);
/** Talar head centre; talonavicular mid-surface radii along (U1, dorsal, medial). */
const TALAR_HEAD = P(12, 62, 89);
const HEAD_R = [mm(15), mm(13.5), mm(17)];
/** First metatarsal head centre: with the talar head it sets the medial column axis U1 (Meary's
 * line: about 20 degrees of declination, 10 degrees medial to the long axis of the foot). */
const M1_HEAD = P(29.5, 25.5, 188.5);
const U1 = norm(sub(M1_HEAD, TALAR_HEAD));
const FC = perpFrame(U1); // column frame: u along the column, v dorsal, w medial
const col1 = (s) => along(TALAR_HEAD, U1, mm(s));
/** Naviculocuneiform mid-surface: a sphere 31 mm along the column from the talar head centre. */
const R_NC = mm(43);
const C_NC = col1(31 - 43);

/** Metatarsal heads (centre, MTP mid-surface radius) and bases (centre of the articular surface).
 * The tarsometatarsal line is oblique and the second base is recessed between the cuneiforms. */
const MET = [
  { head: M1_HEAD, rh: mm(11.6), base: col1(59) },
  { head: P(12.5, 16.5, 195), rh: mm(8.9), base: P(10, 46, 134) },
  { head: P(-3.5, 16.5, 192), rh: mm(8.5), base: P(-4, 42, 136.5) },
  { head: P(-18, 16, 186.5), rh: mm(8.4), base: P(-15.5, 34.5, 131.5) },
  { head: P(-32.5, 15.5, 174.5), rh: mm(8.1), base: P(-25.5, 27, 126) },
];
/** Osseous gaps of the toe joints (MTP, IP). */
const G_MTP = mm(2.2);
const G_IP = mm(1.7);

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
 * sub: subchondral plate thickness (L). scar: optional physeal scar (y level, L).
 */
function addBone(def) {
  let box = def.parts[0].box;
  for (const p of def.parts) box = boxUnion(box, p.box);
  const pad = mm(3);
  def.boxRest = [box[0] - pad, box[1] - pad, box[2] - pad, box[3] + pad, box[4] + pad, box[5] + pad];
  def.index = BONES.length;
  def.carves = [];
  def.parent = def.parent || null;
  def.seed = 7 + def.index * 101;
  def.sub = def.sub ?? mm(0.9);
  if (def.axis) {
    const ab = sub(def.axis.b, def.axis.a);
    def.axisLen = len(ab);
    def.axisU = norm(ab);
  }
  // trabecular systems: two directions with orthonormal companions, turned about each direction by a
  // per-bone angle so the noise lattice never lines up with the axes of a view (no moire)
  const t1 = norm(def.trab?.[0] || def.axisU || UP);
  const t2 = norm(def.trab?.[1] || cross(t1, Math.abs(t1[1]) > 0.9 ? FWD : UP));
  def.trabF = [t1, t2].map((d, k) => {
    const F = frame(d, Math.abs(d[1]) > 0.9 ? FWD : UP);
    const a = 0.35 + 0.9 * ((def.index * 0.618034 + k * 0.381966) % 1);
    const c = Math.cos(a), sn = Math.sin(a);
    return { u: F.u, v: add(scale(F.v, c), scale(F.w, sn)), w: add(scale(F.w, c), scale(F.v, -sn)) };
  });
  BONES.push(def);
  byId[def.id] = def;
  return def;
}

/* ---------- distal tibia ---------- */
{
  // anteroposterior outline (x, y): the shaft flaring into the metaphysis, the lateral (Chaput)
  // tubercle over the fibula, the plafond (shaped by the joint carve), the medial malleolus
  const front = [
    [-10.5, 150], [-11.2, 134], [-12.6, 121], [-15, 110], [-17.8, 100.5], [-20, 93.5], [-20.6, 89], [-18.5, 86],
    [-12, 84], [0, 83.5], [10, 84], [16.5, 84.5], [18.2, 80], [18.8, 76], [20.6, 73], [24.2, 71.8], [28.2, 72.8],
    [31.4, 76.6], [33, 82.5], [32.4, 90], [29.6, 98.5], [25.4, 108], [20.8, 118.5], [17.4, 131], [15.8, 150],
  ];
  // lateral outline (z, y): posterior malleolus lower than the anterior lip; the malleolus below
  const side = [
    [50, 135], [48.5, 120], [46.5, 108], [44, 97], [43, 89], [44.3, 83], [47.5, 80], [53, 77], [56.5, 74.2],
    [61, 72.2], [67, 72.3], [71.2, 74.6], [75.5, 77.6], [79.5, 80], [83.5, 82.6], [86.5, 87], [87, 94],
    [85.2, 104], [81.8, 116], [79.5, 135],
  ];
  // axial outline (z, x): the fibular notch between the anterior and posterior tubercles
  const top = [
    [43.5, 0], [43.2, 9], [45.2, 18], [49.5, 26], [55.5, 32], [62.5, 34.2], [69.5, 32.8], [76.5, 27.5],
    [82.5, 20], [86.5, 11], [87.5, 1], [86, -9], [82.5, -17], [77.5, -21.8], [72, -22.6], [67, -19.5],
    [61, -16.2], [55, -16], [50, -17.4], [46, -14.5], [44, -7],
  ];
  const hull = new Hull({ ...WORLD, front, side, top, k: 6 });
  // the diaphysis above: rounded triangle, the anterior crest narrower
  const shaft = new Loft2(P(3, 92, 64.5), P(3, 162, 64.2), FWD, [
    { t: 0, up: mm(18), dn: mm(17), wp: mm(22), wn: mm(19), n: 2.4, tp: -0.1 },
    { t: 0.2, up: mm(16.5), dn: mm(15.5), wp: mm(17), wn: mm(15.5), n: 2.3, tp: -0.18 },
    { t: 0.4, up: mm(15.5), dn: mm(14.5), wp: mm(14.6), wn: mm(13.5), n: 2.2, tp: -0.24 },
    { t: 0.7, up: mm(15), dn: mm(14.2), wp: mm(13.6), wn: mm(12.4), n: 2.1, tp: -0.28 },
    { t: 1, up: mm(15), dn: mm(14), wp: mm(13.4), wn: mm(12.2), n: 2.1, tp: -0.28 },
  ], { side: MEDIAL, capA: mm(12) });
  // groove for tibialis posterior behind the medial malleolus
  const tpGroove = new Tube([P(28, 114, 50.5), P(29.5, 94, 50.5), P(29, 78, 54.5)], [mm(3.4), mm(4), mm(3.4)]);
  const cut = new Plane(P(0, 148.7, 0), UP); // the model ends at 0.572 L
  addBone({
    id: 'tibia', name: 'Distal tibia', group: 'leg', kind: 'long',
    parts: [hull, shaft],
    raw(x, y, z) {
      let d = smin(hull.d(x, y, z), shaft.d(x, y, z), mm(9));
      d = smax(d, -tpGroove.d(x, y, z), mm(1.6));
      return Math.max(d, cut.d(x, y, z));
    },
    axis: { a: P(3, 88, 64), b: P(3, 170, 64) },
    diaphysis: [0.62, 1.5],
    cortex: { end: mm(0.8), mid: mm(4.2) },
    sub: mm(1.4),
    scar: { y: mm(112), amp: 0.32 },
    trab: [UP, [0.3, 0.6, 1]],
  });
}

/* ---------- distal fibula ---------- */
{
  const front = [
    [-20.5, 140], [-19.6, 115], [-18.6, 100], [-17.8, 90], [-17.2, 82], [-18.2, 75], [-20.5, 68.5],
    [-24, 63.6], [-28.6, 61.2], [-32.8, 62.8], [-36, 67.5], [-37.8, 75], [-38, 84], [-36.6, 94],
    [-34.2, 106], [-32.2, 122], [-31.6, 140],
  ];
  const side = [
    [50.5, 140], [49, 115], [47, 100], [45, 89], [44.2, 80], [45.5, 72], [48.5, 66], [52.6, 62.5],
    [56.5, 61.4], [60.5, 63.8], [64, 70], [66, 78], [66.2, 88], [64.6, 99], [62.2, 112], [61.5, 140],
  ];
  const top = [
    [44.5, -25.5], [46.5, -32], [51, -36.8], [56.5, -38.5], [62, -37], [65.5, -32.5], [66.5, -26.5],
    [65, -20.8], [61, -17.8], [56.5, -17.6], [52.5, -19.4], [49.5, -21.4], [46.5, -21.2],
  ];
  const hull = new Hull({ ...WORLD, front, side, top, k: 4.5 });
  const shaft = new Loft2(P(-26.2, 98, 55.6), P(-26.4, 165, 56), FWD, [
    { t: 0, up: mm(7.6), dn: mm(8.2), wp: mm(6.6), wn: mm(7.2), n: 2.2 },
    { t: 0.4, up: mm(6.8), dn: mm(7.2), wp: mm(5.6), wn: mm(6), n: 2.15, tp: -0.12 },
    { t: 1, up: mm(6.6), dn: mm(7), wp: mm(5.4), wn: mm(5.8), n: 2.15, tp: -0.15 },
  ], { side: MEDIAL, capA: mm(8) });
  // posterior (peroneal) groove and the malleolar fossa
  const groove = new Tube([P(-31.5, 108, 47.6), P(-32, 88, 45.4), P(-30.8, 70, 47.6)], [mm(3), mm(3.4), mm(3)]);
  const fossa = new Ellipsoid(P(-20.5, 70.5, 48.5), [mm(4), mm(6), mm(4.5)]);
  const cut = new Plane(P(0, 148.7, 0), UP);
  addBone({
    id: 'fibula', name: 'Distal fibula', group: 'leg', kind: 'long',
    parts: [hull, shaft],
    raw(x, y, z) {
      let d = smin(hull.d(x, y, z), shaft.d(x, y, z), mm(7));
      d = smax(d, -groove.d(x, y, z), mm(1.2));
      d = smax(d, -fossa.d(x, y, z), mm(2));
      return Math.max(d, cut.d(x, y, z));
    },
    axis: { a: P(-29, 61.5, 56), b: P(-26.4, 170, 56) },
    diaphysis: [0.42, 1.6],
    cortex: { end: mm(0.7), mid: mm(2.6) },
    scar: { y: mm(91), amp: 0.25 },
    trab: [UP, [0, 0.5, 1]],
  });
}

/* ---------- talus ---------- */
{
  // lateral outline (z, y): trochlear arc, neck, head; posterior process; the undersurface
  const side = [
    [40.5, 66], [42, 72], [44.4, 76.8], [47.8, 81.2], [52.3, 84.6], [57.4, 86.8], [63, 87.5], [68.6, 86.8],
    [73.8, 84.6], [78.2, 81.2], [81, 77.8], [84.6, 75.6], [88.5, 75], [93, 74.6], [97.5, 72.3], [101.5, 67.5],
    [103.8, 61.5], [103.4, 55.5], [100.6, 51.2], [96, 48.6], [90, 48.2], [84, 49.6], [78, 52.6], [72, 55.4],
    [66, 55.8], [61, 54.8], [56, 55.6], [50, 56.3], [45, 58.4], [41.6, 61.5],
  ];
  // dorsoplantar outline (z, x): posterior tubercles with the FHL groove, body, neck turning medially, head
  const top = [
    [40.5, -6], [42.5, 0], [44.6, 2.6], [43.6, 6], [45.6, 10], [49, 13.5], [55, 15.6], [62, 16.3], [69, 16.8],
    [75, 17.6], [80, 21], [85, 25.4], [90, 28], [95, 27.5], [100, 23], [103.5, 15], [104.6, 7.5], [102.8, 0],
    [98.5, -4.6], [92.5, -6.4], [86, -7], [80, -9.8], [74.5, -14.8], [69.5, -19.2], [64, -22], [58, -21],
    [52, -17.5], [47, -13.5], [43, -9.6],
  ];
  // anteroposterior outline (x, y): dome, medial facet, head, lateral facet down to the lateral process
  const front = [
    [-14, 84.6], [-10, 87.3], [-4, 87.8], [3, 87.9], [10, 87.7], [15, 86.9], [17.3, 84.2], [17.6, 79],
    [17.5, 74.5], [22, 73.6], [26.5, 70], [28.5, 63], [27, 56], [22, 51], [14, 48.5], [6, 48.6], [-1, 51],
    [-8, 53.6], [-15, 54.2], [-21, 54.4], [-23.6, 57.6], [-21.6, 64], [-18.2, 72], [-15.6, 79],
  ];
  const hull = new Hull({ ...WORLD, side, top, front, k: 5 });
  // groove for flexor hallucis longus between the posterior tubercles; sulcus tali (roof of the canal)
  const fhl = new Tube([P(3.5, 76, 41.5), P(4.5, 63, 44.8), P(6.5, 52, 51.5)], [mm(2.8), mm(3), mm(2.8)]);
  const sulcus = new Tube([P(-27, 57.2, 77), P(-11, 55.6, 72.6), P(4, 54.6, 69.4), P(14, 54.2, 67)], [mm(7.5), mm(5), mm(3.4), mm(2.8)]);
  addBone({
    id: 'talus', name: 'Talus', group: 'tarsal', kind: 'short',
    parts: [hull],
    raw(x, y, z) {
      let d = hull.d(x, y, z);
      d = smax(d, -fhl.d(x, y, z), mm(1.2));
      d = smax(d, -sulcus.d(x, y, z), mm(2.5));
      return d;
    },
    cortex: { end: mm(0.65) },
    sub: mm(1.3),
    trab: [UP, U1],
  });
}

/* ---------- calcaneus ---------- */
{
  const side = [
    [24, 14.4], [17, 15.4], [11.5, 19], [8, 24.5], [6.5, 31], [6.5, 38], [8, 43.5], [11, 47.4], [15, 48.8],
    [20, 48.4], [26, 46.9], [31, 47], [36, 49.5], [41, 53], [46, 55.8], [51, 57.3], [56, 57.7], [61, 56.6],
    [65, 54], [68.5, 50.8], [72, 49.2], [77, 48.8], [82, 49.8], [86.5, 50.4], [90, 49], [92.6, 45], [93.2, 40.5],
    [91.2, 36.8], [86, 34.6], [80, 32.8], [72, 30], [62, 26], [52, 21.5], [42, 17.5], [33, 15],
  ];
  const top = [
    [6.5, -4], [8, -11], [12, -16.5], [18, -19.5], [27, -21], [38, -21.5], [48, -22.4], [53.5, -24], [58.5, -24.3],
    [64, -22.6], [72, -22], [80, -23], [87, -24.4], [91.6, -22], [93.6, -15], [93.2, -8], [90, -3.5], [85, -0.5],
    [80, 2.5], [77, 9], [75, 17], [72, 23.5], [67.5, 26.5], [62.5, 25.5], [59, 20], [56, 13], [48, 11.2],
    [38, 11.6], [28, 13.6], [20, 14], [13, 12], [8.5, 6],
  ];
  const front = [
    [-17, 15.5], [-21.5, 19.5], [-23.6, 26], [-24.6, 35], [-25.4, 44], [-24, 51], [-19.5, 55.5], [-11, 58],
    [-2, 58.6], [6, 57.4], [12, 55.4], [18, 53.8], [24, 52.6], [28, 50.2], [28.4, 45.6], [24.6, 41.8], [17, 40],
    [11.4, 37.4], [9.6, 33], [11, 26], [14, 20], [12.6, 15.4], [5, 13.4], [-6, 13.8],
  ];
  const hull = new Hull({ ...WORLD, side, top, front, k: 4.5 });
  // sinus tarsi and sulcus calcanei; groove for FHL under the sustentaculum; peroneal tubercle
  const sinus = new Tube([P(-31, 57, 78), P(-16, 54.6, 72.6), P(-1, 52.6, 68.4), P(10, 51.6, 65.6)], [mm(10.5), mm(7), mm(4), mm(3)]);
  const fhl = new Tube([P(21.5, 48, 56), P(24, 41.6, 70), P(22.5, 37.5, 84)], [mm(3.2), mm(3.6), mm(3.2)]);
  const perTub = new Ellipsoid(P(-25, 38, 57), [mm(2.6), mm(3.4), mm(5)]);
  addBone({
    id: 'calcaneus', name: 'Calcaneus', group: 'tarsal', kind: 'short',
    parts: [hull],
    raw(x, y, z) {
      let d = hull.d(x, y, z);
      d = smin(d, perTub.d(x, y, z), mm(3));
      d = smax(d, -sinus.d(x, y, z), mm(3));
      d = smax(d, -fhl.d(x, y, z), mm(1.6));
      return d;
    },
    cortex: { end: mm(0.7) },
    sub: mm(1.1),
    // compressive trabeculae fan from the posterior facet to the tuberosity; tensile arcs along the sole
    trab: [[0, -0.75, -0.66], [0, 0.32, 0.95]],
  });
}

/* ---------- navicular ---------- */
{
  const H = TALAR_HEAD;
  // along the column from the talar head centre: (u, v) profile, (u, w) profile, (w, v) face
  const side = [[7.5, 12.5], [14, 14.2], [22, 14.3], [29.5, 12.8], [32.6, 6], [33.2, 0], [32.6, -7], [30.6, -13.4], [22, -15.2], [12, -14.6], [6.5, -11.4], [6.2, -2], [6.8, 6]];
  const top = [[7, -23], [16, -25], [26, -24.6], [31.6, -19], [33.2, -8], [33.2, 4], [31, 14], [27, 21.5], [21, 24.8], [14, 23.6], [8.5, 17.5], [6.4, 0]];
  const front = [[-23, 2], [-21, 7.5], [-14, 11], [-5, 12.8], [4, 12.6], [11, 10.6], [16, 6.6], [19.6, 1], [22.4, -6], [21.6, -11], [17, -13.4], [9, -11.6], [2, -10.6], [-6, -9.6], [-14, -7.6], [-20, -4]];
  const hull = new Hull({ o: H, U: FC.u, V: FC.v, W: FC.w, side, top, front, k: 4 });
  // the tuberosity: a blunt process at the medial end, pointing medially, plantarly and back
  const tub = new Ellipsoid(add(add(along(H, FC.u, mm(19)), scale(FC.v, -mm(7))), scale(FC.w, mm(25))), [mm(7), mm(6.5), mm(6.5)], FC);
  addBone({
    id: 'navicular', name: 'Navicular', group: 'tarsal', kind: 'short',
    parts: [hull, tub],
    raw: (x, y, z) => smin(hull.d(x, y, z), tub.d(x, y, z), mm(4)),
    cortex: { end: mm(0.6) },
    trab: [U1, UP],
  });
}

/* ---------- cuneiforms ---------- */
{
  // medial: the largest, a wedge with its base plantar, reaching farthest forward
  const side = [[29.5, 12.5], [37, 14], [46, 14.1], [53, 13.6], [58.8, 12.2], [59.6, 2], [59.6, -8], [59.2, -16.5], [55.5, -19.4], [47, -20], [37, -19], [30.6, -16], [28.6, -8], [28.6, 3]];
  const top = [[28.6, -10], [40, -10.4], [50, -10.3], [59.6, -10], [59.6, 0], [59.6, 9], [56, 11.6], [46, 12], [35, 11.5], [29, 10], [28.2, 0]];
  const front = [[-8, 12], [-2, 13.6], [4, 13], [8.5, 8.6], [10.6, 1], [11.5, -7], [10.6, -13.5], [6, -17.5], [-1, -18.6], [-6.5, -16], [-9, -10], [-9.6, -2], [-9.6, 6]];
  const hull = new Hull({ o: TALAR_HEAD, U: FC.u, V: FC.v, W: FC.w, side, top, front, k: 4 });
  addBone({
    id: 'cuneiformMedial', name: 'Medial cuneiform', group: 'tarsal', kind: 'short',
    parts: [hull],
    raw: (x, y, z) => hull.d(x, y, z),
    cortex: { end: mm(0.6) },
    trab: [U1, UP],
  });
}
/** Frame of a lesser column: u along the metatarsal, from its base. */
const metFrame = (k) => perpFrame(sub(MET[k].head, MET[k].base));
{
  // intermediate: the smallest, a wedge with its base dorsal; its distal face is recessed (keystone)
  const F = metFrame(1);
  const side = [[-18, 11.5], [-10, 12.6], [-1.2, 12], [-0.6, 3], [-0.6, -6], [-1.2, -12.4], [-8, -13.2], [-16, -12.8], [-19.5, -6], [-19.5, 4]];
  const top = [[-19.5, -7.6], [-9, -8], [-0.6, -7.8], [-0.6, 0], [-0.6, 7.6], [-9, 8.2], [-19.5, 7.8], [-20, 0]];
  const front = [[-8, 11], [0, 12.4], [8, 11], [7, 2], [5, -7], [3, -12.4], [-2.6, -12.8], [-5, -7], [-7, 2]];
  const hull = new Hull({ o: MET[1].base, U: F.u, V: F.v, W: F.w, side, top, front, k: 3.5 });
  addBone({
    id: 'cuneiformIntermediate', name: 'Intermediate cuneiform', group: 'tarsal', kind: 'short',
    parts: [hull],
    raw: (x, y, z) => hull.d(x, y, z),
    cortex: { end: mm(0.6) },
    trab: [F.u, UP],
  });
}
{
  // lateral: a wedge with its base dorsal, between the intermediate cuneiform and the cuboid
  const F = metFrame(2);
  const side = [[-23, 11.5], [-12, 12.8], [-1.2, 12], [-0.6, 3], [-0.6, -6], [-1.2, -12.6], [-10, -13.4], [-20, -12.6], [-24, -6], [-24, 4]];
  const top = [[-24, -8.4], [-12, -8.6], [-0.6, -8.4], [-0.6, 0], [-0.6, 8], [-12, 8.4], [-24, 8], [-24.6, 0]];
  const front = [[-8.4, 11.4], [0, 12.6], [8, 11.4], [7, 1], [5, -8], [3.2, -12.8], [-3.4, -12.8], [-5.8, -8], [-7.4, 1]];
  const hull = new Hull({ o: MET[2].base, U: F.u, V: F.v, W: F.w, side, top, front, k: 3.5 });
  addBone({
    id: 'cuneiformLateral', name: 'Lateral cuneiform', group: 'tarsal', kind: 'short',
    parts: [hull],
    raw: (x, y, z) => hull.d(x, y, z),
    cortex: { end: mm(0.6) },
    trab: [F.u, UP],
  });
}

/* ---------- cuboid ---------- */
{
  const side = [[91.5, 45.5], [100, 46.5], [109, 45], [117, 42], [124, 37.5], [129.5, 32.5], [131.2, 27.5], [128.5, 24], [122, 22.4], [116, 22], [110.5, 18.5], [104, 18.2], [97.5, 21.5], [93, 27.5], [91, 36]];
  const top = [[92, -9.5], [92.5, -20], [94, -29], [98, -34], [105, -35.5], [111, -34.6], [116.5, -31.6], [121.5, -26.6], [126, -20.6], [129.6, -14.6], [131.2, -10], [128.5, -6.5], [120, -6], [110, -6.5], [101, -7], [95, -7.5]];
  const front = [[-9.5, 45.5], [-17.5, 47], [-26, 44.5], [-32.5, 39.5], [-36, 32.5], [-35.5, 25], [-30.5, 19.5], [-22, 17.5], [-14, 18.5], [-8.5, 23.5], [-6.5, 32], [-7, 40]];
  const hull = new Hull({ ...WORLD, side, top, front, k: 5.5 });
  // groove for peroneus longus across the plantar surface, in front of the tuberosity
  const groove = new Tube([P(-38, 22.5, 112), P(-24, 21.6, 119.5), P(-9, 23.5, 127.5)], [mm(3.2), mm(3.4), mm(3)]);
  addBone({
    id: 'cuboid', name: 'Cuboid', group: 'tarsal', kind: 'short',
    parts: [hull],
    raw(x, y, z) {
      return smax(hull.d(x, y, z), -groove.d(x, y, z), mm(1.4));
    },
    cortex: { end: mm(0.6) },
    trab: [[-0.3, -0.1, 1], UP],
  });
}

/* ---------- metatarsals ---------- */
/* Stations from the base (t = 0, centre of the articular base) to the head centre (t = 1), in mm:
 * up (dorsal), dn (plantar), wp (medial), wn (lateral) half-extents, dorsal bow cv, exponent n and
 * taper tp (> 0: the section widens dorsally, the wedge of the cuneiform bases). */
const MET_SPEC = [
  { name: 'First metatarsal', cortex: 2.6, head: [11, 11.2, 10.8, 9.8], st: [
    { t: 0, up: 12.5, dn: 17, wp: 9.6, wn: 9, n: 2.6, tp: -0.05 },
    { t: 0.07, up: 12, dn: 15.5, wp: 9.2, wn: 8.6, n: 2.5 },
    { t: 0.2, up: 9.5, dn: 11, wp: 8, wn: 7.8, n: 2.2 },
    { t: 0.42, up: 7.6, dn: 7.6, wp: 7.2, wn: 7.2, n: 2.1 },
    { t: 0.62, up: 7.6, dn: 7.6, wp: 7.5, wn: 7.3, n: 2.1 },
    { t: 0.8, up: 9.2, dn: 9.5, wp: 9.3, wn: 8.5, n: 2.05 },
    { t: 1, up: 10.8, dn: 10.8, wp: 10.6, wn: 9.6, n: 2 },
  ] },
  { name: 'Second metatarsal', cortex: 2.1, head: [7.4, 8.3, 6.2, 6.2], st: [
    { t: 0, up: 12, dn: 11, wp: 7, wn: 7, n: 3, tp: 0.4 },
    { t: 0.08, up: 10.5, dn: 9.5, wp: 6.5, wn: 6.5, n: 2.8, tp: 0.35 },
    { t: 0.22, up: 6.5, dn: 6, wp: 4.8, wn: 4.8, n: 2.3, tp: 0.12 },
    { t: 0.45, up: 4.7, dn: 4.5, wp: 4.1, wn: 4.1, n: 2.1, cv: 0.7 },
    { t: 0.72, up: 4.8, dn: 4.6, wp: 4.2, wn: 4.2, n: 2.1, cv: 0.6 },
    { t: 0.88, up: 6.4, dn: 6.9, wp: 5.2, wn: 5.2, n: 2.1 },
    { t: 1, up: 7.6, dn: 8.2, wp: 6.2, wn: 6.2, n: 2.1 },
  ] },
  { name: 'Third metatarsal', cortex: 2, head: [7.1, 8, 6, 6], st: [
    { t: 0, up: 11.5, dn: 10.5, wp: 6.8, wn: 6.8, n: 3, tp: 0.38 },
    { t: 0.08, up: 10, dn: 9, wp: 6.2, wn: 6.2, n: 2.8, tp: 0.32 },
    { t: 0.22, up: 6.2, dn: 5.8, wp: 4.6, wn: 4.6, n: 2.3, tp: 0.1 },
    { t: 0.45, up: 4.5, dn: 4.3, wp: 4, wn: 4, n: 2.1, cv: 0.7 },
    { t: 0.72, up: 4.6, dn: 4.4, wp: 4.1, wn: 4.1, n: 2.1, cv: 0.6 },
    { t: 0.88, up: 6.1, dn: 6.6, wp: 5, wn: 5, n: 2.1 },
    { t: 1, up: 7.3, dn: 7.9, wp: 6, wn: 6, n: 2.1 },
  ] },
  { name: 'Fourth metatarsal', cortex: 1.9, head: [7, 7.8, 5.9, 5.9], st: [
    { t: 0, up: 9.5, dn: 9, wp: 7, wn: 6.8, n: 3.2, tp: 0.15 },
    { t: 0.08, up: 8.6, dn: 8, wp: 6.4, wn: 6.2, n: 3, tp: 0.12 },
    { t: 0.22, up: 5.8, dn: 5.4, wp: 4.6, wn: 4.6, n: 2.3 },
    { t: 0.45, up: 4.3, dn: 4.2, wp: 3.9, wn: 3.9, n: 2.1, cv: 0.6 },
    { t: 0.72, up: 4.4, dn: 4.3, wp: 4, wn: 4, n: 2.1, cv: 0.5 },
    { t: 0.88, up: 5.9, dn: 6.4, wp: 4.9, wn: 4.9, n: 2.1 },
    { t: 1, up: 7.1, dn: 7.7, wp: 5.9, wn: 5.9, n: 2.1 },
  ] },
  { name: 'Fifth metatarsal', cortex: 1.9, head: [6.8, 7.4, 5.8, 5.8], st: [
    { t: 0, up: 8.5, dn: 8.5, wp: 7, wn: 7.5, n: 2.8 },
    { t: 0.08, up: 7.6, dn: 7.4, wp: 6.2, wn: 6.8, n: 2.6 },
    { t: 0.22, up: 5, dn: 4.8, wp: 4.8, wn: 5, n: 2.3 },
    { t: 0.45, up: 3.9, dn: 3.9, wp: 4.3, wn: 4.4, n: 2.1, cv: 0.5 },
    { t: 0.72, up: 4, dn: 4, wp: 4.3, wn: 4.4, n: 2.1, cv: 0.4 },
    { t: 0.88, up: 5.6, dn: 6, wp: 4.9, wn: 4.9, n: 2.1 },
    { t: 1, up: 6.8, dn: 7.3, wp: 5.8, wn: 5.8, n: 2.1 },
  ] },
];
const MET_FRAMES = [];
for (let k = 0; k < 5; k++) {
  const M = MET[k];
  const S = MET_SPEC[k];
  const F = metFrame(k);
  MET_FRAMES.push(F);
  const Lh = len(sub(M.head, M.base)) / MM; // mm, base to head centre
  const at = (s, v = 0, w = 0) => add(add(along(M.base, F.u, mm(s)), scale(F.v, mm(v))), scale(F.w, mm(w)));
  const st = S.st.map((s) => ({ t: s.t, up: mm(s.up), dn: mm(s.dn), wp: mm(s.wp), wn: mm(s.wn), cv: mm(s.cv || 0), n: s.n, tp: s.tp || 0 }));
  const rb = (M.rh - G_MTP / 2) / MM; // bone radius of the head (mm)
  const shaft = new Loft2(at(-1.2), M.head, UP, st, { side: MEDIAL, capA: mm(2), capB: mm(rb) });
  // the head: rounded, a little taller than wide, its plantar condyles reaching lower
  const [hu, hv, hwM, hwL] = S.head;
  const head = new Ellipsoid(add(M.head, scale(F.v, mm(-0.4))), [mm(hu), mm(hv), mm((hwM + hwL) / 2)], { u: F.u, v: F.v, w: F.w });
  const parts = [shaft, head];
  const extras = [];
  if (k === 0) {
    // plantar-lateral tubercle of the base (peroneus longus) and the medial tubercle (tibialis anterior)
    extras.push({ p: new Ellipsoid(at(6, -14.5, -6.5), [mm(6.5), mm(4.5), mm(4.5)], { u: F.u, v: F.v, w: F.w }), k: mm(3.5) });
    extras.push({ p: new Ellipsoid(at(4.5, -10, 8.2), [mm(5), mm(4), mm(3)], { u: F.u, v: F.v, w: F.w }), k: mm(2.5) });
  } else if (k === 4) {
    // tuberosity (styloid process) projecting proximally and laterally behind the cuboid's edge
    const Fs = perpFrame(norm([-0.62, -0.18, -0.76]));
    extras.push({ p: new Ellipsoid(at(-4.5, -3.2, -9.4), [mm(9.2), mm(7), mm(7.2)], Fs), k: mm(4) });
  } else if (k === 3) {
    // the squared base: a lateral facet for the fifth metatarsal
    extras.push({ p: new Ellipsoid(at(3, -1, -5.5), [mm(5), mm(6), mm(3)], { u: F.u, v: F.v, w: F.w }), k: mm(2) });
  }
  for (const e of extras) parts.push(e.p);
  addBone({
    id: `metatarsal${k + 1}`, name: S.name, group: 'metatarsal', kind: 'long',
    parts,
    raw(x, y, z) {
      let d = smin(shaft.d(x, y, z), head.d(x, y, z), mm(2.5));
      for (const e of extras) d = smin(d, e.p.d(x, y, z), e.k);
      return d;
    },
    axis: { a: M.base, b: along(M.head, F.u, M.rh) },
    diaphysis: [0.3, 0.74],
    cortex: { end: mm(0.55), mid: mm(S.cortex) },
    sub: mm(k === 0 ? 1 : 0.8),
    frame: F,
    pivot: M.base,
    lengthMm: Lh,
  });
}

/* ---------- phalanges ---------- */
/* Per phalanx (mm, degrees): yaw and pitch of its axis in the standing rest posture, length, and the
 * full heights and widths of base, shaft and head (distal: tuft). The joint between two phalanges is
 * a grooved trochlea about the mediolateral axis of the proximal head. */
const TOES = [
  {
    name: 'hallux',
    ph: [
      { yaw: 1, pitch: -12, len: 29, baseH: 14, baseW: 17, shaftH: 9, shaftW: 11.5, headH: 11, headW: 14.5 },
      { yaw: 1, pitch: -10, len: 21, baseH: 12, baseW: 15.5, shaftH: 6.6, shaftW: 9, tuftH: 5.4, tuftW: 13, tuftL: 6 },
    ],
  },
  {
    name: 'second toe',
    ph: [
      { yaw: 0, pitch: 0, len: 25, baseH: 10.5, baseW: 11, shaftH: 6, shaftW: 6.6, headH: 7.2, headW: 8.6 },
      { yaw: 0, pitch: -22, len: 11.5, baseH: 7.8, baseW: 8.6, shaftH: 5.2, shaftW: 6, headH: 6, headW: 7 },
      { yaw: 0, pitch: -30, len: 9.5, baseH: 6.4, baseW: 7.2, shaftH: 3.8, shaftW: 4.2, tuftH: 3.4, tuftW: 6.2, tuftL: 3.4 },
    ],
  },
  {
    name: 'third toe',
    ph: [
      { yaw: -0.5, pitch: 0, len: 23.5, baseH: 10.2, baseW: 10.6, shaftH: 5.8, shaftW: 6.3, headH: 7, headW: 8.3 },
      { yaw: -0.5, pitch: -22, len: 10, baseH: 7.5, baseW: 8.3, shaftH: 5, shaftW: 5.8, headH: 5.8, headW: 6.8 },
      { yaw: -0.5, pitch: -30, len: 9, baseH: 6.2, baseW: 7, shaftH: 3.7, shaftW: 4.1, tuftH: 3.3, tuftW: 6, tuftL: 3.3 },
    ],
  },
  {
    name: 'fourth toe',
    ph: [
      { yaw: -1.5, pitch: 0, len: 22, baseH: 9.8, baseW: 10.2, shaftH: 5.6, shaftW: 6.1, headH: 6.8, headW: 8 },
      { yaw: -1.5, pitch: -22, len: 8.5, baseH: 7.2, baseW: 8, shaftH: 4.9, shaftW: 5.6, headH: 5.6, headW: 6.5 },
      { yaw: -1.5, pitch: -30, len: 8.5, baseH: 6, baseW: 6.8, shaftH: 3.6, shaftW: 4, tuftH: 3.2, tuftW: 5.8, tuftL: 3.2 },
    ],
  },
  {
    name: 'fifth toe',
    ph: [
      { yaw: -3, pitch: 0, len: 20, baseH: 9.4, baseW: 10, shaftH: 5.4, shaftW: 6, headH: 6.6, headW: 7.8 },
      { yaw: -3, pitch: -20, len: 7, baseH: 7, baseW: 7.8, shaftH: 5, shaftW: 5.6, headH: 5.4, headW: 6.4 },
      { yaw: -3, pitch: -28, len: 7.5, baseH: 5.8, baseW: 6.6, shaftH: 3.6, shaftW: 4, tuftH: 3.1, tuftW: 5.6, tuftL: 3.1 },
    ],
  },
];
const PH_NAMES = [['proximal', 'Proximal'], ['middle', 'Middle'], ['distal', 'Distal']];
const TOE_JOINTS = []; // per toe: [{ name, centre, radius, kind, gap, frame (of the distal bone), proximal, distal, prevFrame, headW }]

/** One phalanx (mm in P). base: centre of its articular base; gNext: the gap of the joint at its head. */
function phalanx(id, name, base, P, distal, parent, toeIdx, gNext) {
  const F = perpFrame(dirYP(P.yaw, P.pitch));
  const at = (s, v = 0, w = 0) => add(add(along(base, F.u, mm(s)), scale(F.v, mm(v))), scale(F.w, mm(w)));
  const back = 1.0; // the base reaches back past the joint surface; the joint carve hollows it
  let loft, headC = null, rHead = 0;
  const parts = [];
  const extras = [];
  if (!distal) {
    rHead = mm(P.headH / 2 + gNext / 2); // trochlea mid-surface radius (gNext in mm)
    const rb = P.headH / 2; // bone radius of the head (mm)
    const sH = P.len - rb; // head centre along the axis
    const T = (s) => (s + back) / (sH + back);
    headC = at(sH);
    loft = new Loft2(at(-back), headC, UP, [
      { t: 0, up: mm(P.baseH * 0.48), dn: mm(P.baseH * 0.52), wp: mm(P.baseW / 2), wn: mm(P.baseW / 2), n: 2.4 },
      { t: T(0.1 * P.len), up: mm(P.baseH * 0.44), dn: mm(P.baseH * 0.47), wp: mm(P.baseW * 0.46), wn: mm(P.baseW * 0.46), n: 2.3 },
      { t: T(0.3 * P.len), up: mm(P.shaftH * 0.56), dn: mm(P.shaftH * 0.5), wp: mm(P.shaftW * 0.56), wn: mm(P.shaftW * 0.56), n: 2.1 },
      { t: T(0.55 * P.len), up: mm(P.shaftH * 0.5), dn: mm(P.shaftH * 0.46), wp: mm(P.shaftW / 2), wn: mm(P.shaftW / 2), n: 2.1, cv: mm(0.2) },
      { t: T(sH - rb * 1.1), up: mm((P.shaftH / 2 + rb) / 2), dn: mm((P.shaftH / 2 + rb) / 2), wp: mm((P.shaftW + P.headW) / 4), wn: mm((P.shaftW + P.headW) / 4), n: 2.1 },
      { t: 1, up: mm(rb * 0.92), dn: mm(rb), wp: mm(P.headW / 2), wn: mm(P.headW / 2), n: 2.4 },
    ], { side: MEDIAL, capA: mm(1.5), capB: mm(rb) });
    // the two condyles of the head, side by side and a little plantar
    for (const s of [-1, 1]) extras.push(new Ellipsoid(at(sH + rb * 0.1, -rb * 0.12, s * P.headW * 0.24), [mm(rb * 0.95), mm(rb * 0.95), mm(P.headW * 0.27)], F));
  } else {
    const sT = P.len - P.tuftL / 2;
    const T = (s) => (s + back) / (sT + back);
    loft = new Loft2(at(-back), at(sT), UP, [
      { t: 0, up: mm(P.baseH * 0.48), dn: mm(P.baseH * 0.52), wp: mm(P.baseW / 2), wn: mm(P.baseW / 2), n: 2.4 },
      { t: T(0.16 * P.len), up: mm(P.baseH * 0.38), dn: mm(P.baseH * 0.4), wp: mm(P.baseW * 0.4), wn: mm(P.baseW * 0.4), n: 2.2 },
      { t: T(0.5 * P.len), up: mm(P.shaftH / 2), dn: mm(P.shaftH * 0.45), wp: mm(P.shaftW / 2), wn: mm(P.shaftW / 2), n: 2.1 },
      { t: 1, up: mm(P.tuftH * 0.45), dn: mm(P.tuftH * 0.55), wp: mm(P.tuftW / 2), wn: mm(P.tuftW / 2), n: 2.3 },
    ], { side: MEDIAL, capA: mm(1.5), capB: mm(P.tuftL / 2) });
    // the tuft (ungual tuberosity): a flattened spade wider than the shaft
    extras.push(new Ellipsoid(at(sT, -P.tuftH * 0.08), [mm(P.tuftL * 0.62), mm(P.tuftH * 0.5), mm(P.tuftW * 0.5)], F));
  }
  parts.push(loft, ...extras);
  const b = addBone({
    id, name, group: 'phalanx', kind: 'long', parts,
    raw(x, y, z) {
      let d = loft.d(x, y, z);
      for (const e of extras) d = smin(d, e.d(x, y, z), mm(1.2));
      return d;
    },
    axis: { a: base, b: at(P.len) },
    diaphysis: distal ? [0.4, 0.58] : [0.3, 0.68],
    cortex: { end: mm(0.45), mid: mm(distal ? 0.8 : P.len > 26 ? 1.6 : 1.1) },
    sub: mm(0.6),
    frame: F,
    pivot: base,
    parent,
    toe: toeIdx,
  });
  return { bone: b, headC, rHead, F, headW: mm(P.headW || 0) };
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
    const Ph = T.ph[i];
    const distal = i === T.ph.length - 1;
    const kindIdx = T.ph.length === 2 && i === 1 ? 2 : i;
    const id = `phalanx${PH_NAMES[kindIdx][1]}${t + 1}`;
    const name = `${PH_NAMES[kindIdx][1]} phalanx of the ${T.name}`;
    const G = i === 0 ? G_MTP : G_IP;
    const dir = dirYP(Ph.yaw, Ph.pitch);
    const base = along(jointCentre, dir, jointR + G / 2);
    const ph = phalanx(id, name, base, Ph, distal, parent, t, G_IP / MM);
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
  const dp = norm([F.u[0], 0, F.u[2]]); // forward in the floor plane
  const lat = norm(cross(dp, UP)); // lateral (-x) for the right foot
  const mk = (id, name, side, r) => {
    // under the head, in the grooves either side of the crista, a little proximal to the head centre
    const off = M.rh + mm(0.8) + r[1];
    const c = add(add(add(M.head, [0, -off * 0.94, 0]), scale(lat, side)), scale(dp, -mm(2.5)));
    const e = new Ellipsoid(c, [r[2], r[1], r[0]], { u: dp, v: UP, w: lat });
    SES.push({ id, centre: c, r });
    addBone({
      id, name, group: 'sesamoid', kind: 'short', parts: [e],
      raw: (x, y, z) => e.d(x, y, z),
      cortex: { end: mm(0.6) },
      sub: mm(0.6),
      trab: [UP, dp],
    });
  };
  // radii [mediolateral, dorsoplantar, longitudinal]
  mk('sesamoidMedial', 'Medial (tibial) sesamoid', -mm(6), [mm(5.2), mm(3.6), mm(6.6)]);
  mk('sesamoidLateral', 'Lateral (fibular) sesamoid', mm(6.5), [mm(4.4), mm(3.4), mm(5.6)]);
}

/* ======================================================================================
 * Joints: shared carving surfaces
 * ==================================================================================== */

const JOINTS = [];
/** Width of the smooth fade at the edge of a carve region. */
const FADE = mm(2.5);

/**
 * surface:
 *   { type: 'sphere', c, r }                    A inside
 *   { type: 'ellipsoid', c, r: [ru, rv, rw], F } A inside
 *   { type: 'plane', p, n, curv: [k1, k2]? }     n from A to B; curvature (1/L) along two in-plane axes
 *   { type: 'cyl', c, axis, r, h }              A inside an infinite cylinder; B outside, capped at +-h
 *   { type: 'trochlea', c, axis, r, hw, groove } grooved hinge (A inside)
 * region: { c, r, planes: [[p, n], ...] } where the carve acts (inside the ball and behind each plane),
 *   fading out smoothly over FADE. opts.regionA: a separate region for the A side.
 * G: radiographic (osseous) gap; g: gap between the cartilage surfaces.
 */
function makeRegion(region) {
  const rc = region.c, rr = region.r;
  const planes = (region.planes || []).map(([p, n]) => new Plane(p, n));
  const R = (x, y, z) => {
    let v = rr - Math.sqrt((x - rc[0]) ** 2 + (y - rc[1]) ** 2 + (z - rc[2]) ** 2);
    for (const Pl of planes) {
      const q = -Pl.d(x, y, z);
      if (q < v) v = q;
    }
    return v;
  };
  return { R, rc, rr };
}

function surfaceFns(s) {
  if (s.type === 'sphere') {
    const [cx, cy, cz] = s.c;
    const r = s.r;
    const S = (x, y, z) => Math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r;
    return { S, SB: S, centre: s.c };
  }
  if (s.type === 'ellipsoid') {
    const E = new Ellipsoid(s.c, s.r, s.F);
    const S = (x, y, z) => E.d(x, y, z);
    return { S, SB: S, centre: s.c };
  }
  if (s.type === 'plane') {
    const n = norm(s.n);
    const [px, py, pz] = s.p;
    if (!s.curv) {
      const S = (x, y, z) => (x - px) * n[0] + (y - py) * n[1] + (z - pz) * n[2];
      return { S, SB: S, centre: s.p };
    }
    // gently curved: S = n.d + 0.5 (k1 a^2 + k2 b^2), a and b along two in-plane axes
    const F = frame(n, Math.abs(n[1]) > 0.9 ? FWD : UP);
    const e1 = F.v, e2 = F.w;
    const [k1, k2] = s.curv;
    const S = (x, y, z) => {
      const dx = x - px, dy = y - py, dz = z - pz;
      const a = dx * e1[0] + dy * e1[1] + dz * e1[2];
      const b = dx * e2[0] + dy * e2[1] + dz * e2[2];
      return dx * n[0] + dy * n[1] + dz * n[2] + 0.5 * (k1 * a * a + k2 * b * b);
    };
    return { S, SB: S, centre: s.p };
  }
  if (s.type === 'cyl') {
    const a = norm(s.axis);
    const [cx, cy, cz] = s.c;
    const r = s.r, h = s.h;
    const S = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      return Math.sqrt(qx * qx + qy * qy + qz * qz) - r;
    };
    const SB = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      const dr = Math.sqrt(qx * qx + qy * qy + qz * qz) - r;
      const dh = Math.abs(t) - h;
      const ox = dr > 0 ? dr : 0, oh = dh > 0 ? dh : 0;
      return Math.sqrt(ox * ox + oh * oh) + Math.min(Math.max(dr, dh), 0);
    };
    return { S, SB, centre: s.c };
  }
  if (s.type === 'mortise') {
    // A (talus) lies inside the dome cylinder, lateral to the medial facet and medial to the
    // fibular facet; B (tibia) is outside the dome and medial facet only. Corners rounded by k.
    const a = norm(s.axis);
    const [cx, cy, cz] = s.c;
    const r = s.r, k = s.k;
    const nm = norm(s.med.n), nl = norm(s.lat.n);
    const pm = s.med.p, pl = s.lat.p;
    const cyl = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      return Math.sqrt(qx * qx + qy * qy + qz * qz) - r;
    };
    const med = (x, y, z) => (x - pm[0]) * nm[0] + (y - pm[1]) * nm[1] + (z - pm[2]) * nm[2];
    const lat = (x, y, z) => (x - pl[0]) * nl[0] + (y - pl[1]) * nl[1] + (z - pl[2]) * nl[2];
    const SB = (x, y, z) => smax(cyl(x, y, z), med(x, y, z), k);
    const S = (x, y, z) => smax(SB(x, y, z), lat(x, y, z), k);
    return { S, SB, centre: s.c };
  }
  if (s.type === 'trochlea') {
    const a = norm(s.axis);
    const [cx, cy, cz] = s.c;
    const R = s.r, hw = s.hw, gr = s.groove || 0;
    const S = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      const q = t / hw;
      const q4 = q * q * q * q;
      const g = t / (0.3 * hw);
      const r = R * Math.max(0.25, 1 - 0.3 * q4) - gr * Math.exp(-g * g);
      return Math.sqrt(qx * qx + qy * qy + qz * qz) - r;
    };
    return { S, SB: S, centre: s.c };
  }
  throw new Error(`unknown joint surface ${s.type}`);
}

function joint(name, A, B, surface, region, G, g = mm(0.3), opts = {}) {
  const j = { name, A: [].concat(A), B: [].concat(B), surface, region, G, g, centre: opts.centre || null };
  const f = surfaceFns(surface);
  j.S = f.S;
  j.SB = f.SB;
  if (!j.centre) j.centre = f.centre;
  const regB = makeRegion(region);
  const regA = opts.regionA ? makeRegion(opts.regionA) : regB;
  j.R = regB.R;
  JOINTS.push(j);
  for (const id of j.A) byId[id].carves.push({ j, side: 1, S: j.S, R: regA.R, rc: regA.rc, rr: regA.rr });
  for (const id of j.B) byId[id].carves.push({ j, side: -1, S: j.SB, R: regB.R, rc: regB.rc, rr: regB.rr });
  return j;
}

/* --- ankle: one mortise surface (dome cylinder and the medial facet, smoothly joined), the lateral
 * facet with the fibula, the syndesmosis --- */
const MORTISE_MED = { p: P(17, 79, 63), n: [1, 0.03, 0] };
const MORTISE_LAT = { p: P(-18, 69.5, 58), n: [-0.967, 0.253, 0] };
joint('ankle', 'talus', 'tibia', { type: 'mortise', c: ANKLE_C, axis: ANKLE_AXIS, r: R_DOME, med: MORTISE_MED, lat: MORTISE_LAT, k: mm(3.5) },
  { c: P(2, 82, 63), r: mm(34), planes: [[P(0, 67, 0), [0, -1, 0]]] }, mm(3), mm(0.3),
  { regionA: { c: P(1, 78, 62), r: mm(28), planes: [[P(0, 63, 0), [0, -1, 0]], [P(0, 0, 81), [0, 0, 1]], [P(0, 0, 44), [0, 0, -1]]] }, centre: ANKLE_C });
joint('ankleLateral', 'talus', 'fibula', { type: 'plane', p: P(-18, 69.5, 58), n: [-0.967, 0.253, 0] },
  { c: P(-18.5, 74, 58), r: mm(15), planes: [[P(-11, 0, 0), [1, 0, 0]]] }, mm(3), mm(0.3),
  { regionA: { c: P(-18.5, 75, 58), r: mm(13.5), planes: [[P(-11, 0, 0), [1, 0, 0]], [P(0, 61.5, 0), [0, -1, 0]]] } });
joint('tibiofibular', 'fibula', 'tibia', { type: 'plane', p: P(-17.8, 100, 58), n: [0.94, 0, 0.34] },
  { c: P(-18, 105, 59), r: mm(24), planes: [[P(0, 86, 0), [0, -1, 0]]] }, mm(3.6), mm(3.6), { centre: P(-17.8, 98, 58) });

/* --- subtalar and talocalcaneonavicular --- */
joint('subtalarPosterior', 'calcaneus', 'talus', { type: 'sphere', c: P(-4, 31, 56), r: mm(27) },
  { c: P(-6, 57, 56), r: mm(17.5), planes: [[P(0, 0, 71.5), [0, 0, 1]]] }, mm(2), mm(0.3), { centre: P(-5, 58, 56) });
joint('subtalarMiddle', 'calcaneus', 'talus', { type: 'plane', p: P(19, 50.6, 80), n: [-0.12, 1, 0.12] },
  { c: P(18.5, 50.5, 79), r: mm(11.5), planes: [[P(9, 0, 0), [-1, 0, 0]]] }, mm(2), mm(0.3));
joint('talocalcaneonavicular', 'talus', 'navicular', { type: 'ellipsoid', c: TALAR_HEAD, r: HEAD_R, F: { u: FC.u, v: FC.v, w: FC.w } },
  { c: col1(14), r: mm(30) }, mm(2), mm(0.3),
  { regionA: { c: col1(8), r: mm(22), planes: [[col1(-3), scale(U1, -1)]] }, centre: TALAR_HEAD });
joint('talocalcanealAnterior', 'talus', 'calcaneus', { type: 'ellipsoid', c: TALAR_HEAD, r: HEAD_R, F: { u: FC.u, v: FC.v, w: FC.w } },
  { c: P(6, 49, 90), r: mm(9), planes: [[P(0, 0, 84.5), [0, 0, -1]]] }, mm(2), mm(0.3), { centre: P(6, 49.5, 91) });

/* --- Chopart and midfoot --- */
joint('calcaneocuboid', 'calcaneus', 'cuboid', { type: 'plane', p: P(-14, 41, 92.4), n: [0.2, -0.08, 1], curv: [1 / mm(55), -1 / mm(70)] },
  { c: P(-14, 40, 92.4), r: mm(18) }, mm(2), mm(0.3));
joint('naviculocuneiform', 'navicular', ['cuneiformMedial', 'cuneiformIntermediate', 'cuneiformLateral'], { type: 'sphere', c: C_NC, r: R_NC },
  { c: col1(31), r: mm(27), planes: [[col1(18), scale(U1, -1)]] }, mm(2), mm(0.3), { centre: col1(31) });
joint('cuboideonavicular', 'navicular', 'cuboid', { type: 'plane', p: P(-9.6, 42, 106), n: [-1, -0.2, 0.1] },
  { c: P(-9.6, 42, 106), r: mm(9) }, mm(2.2), mm(2.2));
const PL = (p, n) => ({ type: 'plane', p, n });
joint('intercuneiform12', 'cuneiformMedial', ['cuneiformIntermediate', 'metatarsal2'], PL(P(16.4, 47, 128), [-1, 0.1, 0.05]),
  { c: P(16.4, 46, 130), r: mm(18), planes: [[P(0, 0, 144), [0, 0, 1]]] }, mm(1.8), mm(0.3), { centre: P(16.4, 48, 127) });
joint('intercuneiform23', ['cuneiformIntermediate', 'metatarsal2'], ['cuneiformLateral', 'metatarsal3'], PL(P(3, 46, 128), [-1, 0.12, 0.08]),
  { c: P(3, 46, 130), r: mm(17), planes: [[P(0, 0, 143), [0, 0, 1]]] }, mm(1.8), mm(0.3), { centre: P(3, 47, 127) });
joint('cuneocuboid', ['cuneiformLateral', 'metatarsal3'], ['cuboid', 'metatarsal4'], PL(P(-11.6, 40, 122), [-1, 0.22, 0.1]),
  { c: P(-11.6, 39, 125), r: mm(16), planes: [[P(0, 0, 141), [0, 0, 1]]] }, mm(1.9), mm(0.3), { centre: P(-11.6, 40, 120) });
joint('intermetatarsal12', 'metatarsal1', 'metatarsal2', PL(P(15.6, 40, 140), [-1, 0.1, 0.15]),
  { c: P(15.6, 40, 141), r: mm(10), planes: [[P(0, 0, 148), [0, 0, 1]]] }, mm(2.4), mm(2.4));
joint('intermetatarsal34', 'metatarsal3', 'metatarsal4', PL(P(-9.8, 36, 138.5), [-1, 0.15, 0.08]),
  { c: P(-9.8, 36, 139), r: mm(9), planes: [[P(0, 0, 146), [0, 0, 1]]] }, mm(1.8), mm(0.3));
joint('intermetatarsal45', 'metatarsal4', 'metatarsal5', PL(P(-21.2, 29, 133), [-1, -0.3, -0.1]),
  { c: P(-21.2, 29, 133), r: mm(8.5), planes: [[P(0, 0, 140), [0, 0, 1]]] }, mm(1.8), mm(0.3));
joint('intermetatarsal23', 'metatarsal2', 'metatarsal3', PL(P(3, 40, 141), [-1, 0.12, 0.08]),
  { c: P(3, 40, 142), r: mm(8), planes: [[P(0, 0, 148), [0, 0, 1]]] }, mm(1.8), mm(0.3));

/* --- tarsometatarsal --- */
const metDir = (k) => norm(sub(MET[k].head, MET[k].base));
joint('tmt1', 'cuneiformMedial', 'metatarsal1', { type: 'plane', p: col1(58), n: U1, curv: [-1 / mm(60), 0] },
  { c: col1(58), r: mm(24) }, mm(2), mm(0.3));
joint('tmt2', 'cuneiformIntermediate', 'metatarsal2', { type: 'plane', p: along(MET[1].base, metDir(1), -mm(1)), n: metDir(1) },
  { c: MET[1].base, r: mm(15) }, mm(2), mm(0.3));
joint('tmt3', 'cuneiformLateral', 'metatarsal3', { type: 'plane', p: along(MET[2].base, metDir(2), -mm(1)), n: metDir(2) },
  { c: MET[2].base, r: mm(15) }, mm(2), mm(0.3));
joint('tmt45', 'cuboid', ['metatarsal4', 'metatarsal5'], { type: 'plane', p: P(-21, 30, 128.6), n: [-0.42, -0.1, 0.9], curv: [0, -1 / mm(90)] },
  { c: P(-21, 29, 128), r: mm(17) }, mm(2), mm(0.3));

/* --- metatarsophalangeal, sesamoid and interphalangeal --- */
for (let t = 0; t < 5; t++) {
  for (const J of TOE_JOINTS[t]) {
    const F = J.frame;
    if (J.kind === 'sphere') {
      joint(`${J.name}${t + 1}`, J.proximal, J.distal, { type: 'sphere', c: J.centre, r: J.radius },
        { c: along(J.centre, F.u, J.radius * 0.7), r: J.radius * 1.35 }, J.gap, mm(0.3),
        { regionA: { c: along(J.centre, F.u, J.radius * 0.6), r: J.radius * 1.25, planes: [[along(J.centre, MET_FRAMES[t].u, -J.radius * 0.15), scale(MET_FRAMES[t].u, -1)]] } });
    } else {
      joint(`${J.name}${t + 1}`, J.proximal, J.distal, { type: 'trochlea', c: J.centre, axis: J.prevFrame.w, r: J.radius, hw: J.headW / 2, groove: J.radius * 0.12 },
        { c: along(J.centre, F.u, J.radius * 0.8), r: J.radius * 1.7 }, J.gap, mm(0.3),
        { regionA: { c: along(J.centre, J.prevFrame.u, J.radius * 0.5), r: J.radius * 1.5, planes: [[along(J.centre, J.prevFrame.u, -J.radius * 0.2), scale(J.prevFrame.u, -1)]] } });
    }
  }
}
for (const S of SES) {
  const dirS = norm(sub(S.centre, MET[0].head));
  joint(`${S.id}Facet`, 'metatarsal1', S.id, { type: 'sphere', c: MET[0].head, r: MET[0].rh - mm(0.3) },
    { c: along(MET[0].head, dirS, MET[0].rh), r: mm(8) }, mm(1.6), mm(0.3));
}

/** Neighbouring pairs: every A-B pair of a joint, plus listed non-articular neighbours. */
const EXTRA_NEIGHBOURS = [['sesamoidMedial', 'sesamoidLateral'], ['cuneiformMedial', 'metatarsal2'], ['cuneiformLateral', 'metatarsal2'], ['navicular', 'cuneiformLateral']];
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
const SCR = { dO: 0, art: -1, dRaw: 0 };

/** Osseous signed distance at a rest-frame point; also sets SCR.dO (articular, with cartilage) and
 * SCR.art (the binding carve value, for the subchondral plate). */
function evalRest(b, x, y, z) {
  const r = b.raw(x, y, z);
  let dB = r, dO = r, art = -1;
  const C = b.carves;
  for (let i = 0; i < C.length; i++) {
    const c = C[i];
    const rc = c.rc;
    const dx = x - rc[0], dy = y - rc[1], dz = z - rc[2];
    const lim = c.rr + 4 * FADE;
    if (dx * dx + dy * dy + dz * dz > lim * lim) continue;
    const reg = c.R(x, y, z);
    if (reg < -4 * FADE) continue;
    const fade = reg >= 0 ? 0 : (reg * reg) / (2 * FADE);
    const S = c.side * c.S(x, y, z) - fade;
    const cB = S + c.j.G / 2;
    const cO = S + c.j.g / 2;
    if (cB > dB) dB = cB;
    if (cO > dO) dO = cO;
    if (cB > art) art = cB;
  }
  SCR.dO = dO;
  SCR.art = art;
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
 * Tissue of a point that lies inside bone b (rest coords), given its osseous distance dB < 0 and the
 * binding carve value art (from evalRest). Writes out.tex (cancellous density 0..1). Returns a tissue id.
 */
function insideTissue(b, x, y, z, dB, art, out) {
  const depth = -dB;
  let t, wdia = 0;
  if (b.kind === 'long') {
    const s = axialS(b, x, y, z);
    const [d0, d1] = b.diaphysis;
    wdia = smoothstep(d0 - 0.14, d0 + 0.06, s) * (1 - smoothstep(d1 - 0.06, d1 + 0.14, s));
    t = b.cortex.end + (b.cortex.mid - b.cortex.end) * wdia;
  } else {
    t = b.cortex.end;
    // thicker cortex under the weight-bearing tuberosity and at the Achilles insertion
    if (b.id === 'calcaneus') t += mm(0.6) * Math.max(smoothstep(mm(26), mm(17), y), smoothstep(mm(16), mm(8), z));
  }
  // subchondral plate: where a joint carve is (nearly) the binding surface
  const ws = smoothstep(dB - mm(1.2), dB - mm(0.05), art);
  if (ws > 0) t = Math.max(t, b.sub * ws);
  if (depth < t) {
    out.tex = 1;
    return TISSUES.cortical;
  }
  const tex = trabecular(b, x, y, z, out.h || 0);
  let dens = tex;
  if (b.kind === 'long' && wdia > 0.02) {
    // trabeculae thin out towards the medullary canal of the diaphysis, which holds fatty marrow only
    const f = (1 - wdia) * (1 - wdia);
    if (wdia > 0.55 || f * (0.6 + 0.4 * tex) < 0.12) {
      out.tex = 0;
      return TISSUES.marrow;
    }
    dens = tex * f;
  }
  if (b.scar) {
    // physeal scar: a faint, slightly wavy dense line across the metaphysis
    const ys = b.scar.y + mm(1.2) * Math.sin(x * 260 * 0.21) + mm(0.8) * Math.sin(z * 260 * 0.17);
    const q = (y - ys) / mm(0.7);
    dens = Math.min(1, dens + b.scar.amp * Math.exp(-q * q));
  }
  if (b.id === 'calcaneus') {
    // the normal sparse "neutral triangle" under the angle of Gissane: fewer trabeculae, no margin
    const nx = (z - mm(66)) / mm(13), ny = (y - mm(40)) / mm(9);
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
const lm = (name, bone, p) => {
  if (!p || p.some((v) => !Number.isFinite(v))) throw new Error(`landmark ${name}: no point`);
  LANDMARKS_REST.push({ name, bone, p });
};

/** Extreme point of a bone (rest) inside a box (mm) along `dir`, by coarse then fine sampling. */
function extremePoint(bone, boxMm, dir, stepMm = 0.8) {
  const b = byId[bone];
  const box = boxMm.map(mm);
  const step = mm(stepMm);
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
  const p = scan(box, step);
  if (!p) throw new Error(`extremePoint: ${bone} not found in box`);
  const r = step * 1.5;
  const q = scan([p[0] - r, p[1] - r, p[2] - r, p[0] + r, p[1] + r, p[2] + r], step / 5);
  return q || p;
}

/** Surface point of a bone: from a point inside (mm) march along dir until the bone ends. */
function surfacePoint(bone, startMm, dir) {
  const b = byId[bone];
  const u = norm(dir);
  let p = P(...startMm);
  if (evalRest(b, ...p) >= 0) {
    // start outside: march back against dir to find the bone
    for (let s = 0; s < 400; s++) {
      p = along(p, u, -mm(0.1));
      if (evalRest(b, ...p) < 0) return p;
    }
    throw new Error(`surfacePoint: ${bone} not reached from ${startMm}`);
  }
  for (let s = 0; s < 600; s++) {
    const q = along(p, u, mm(0.1));
    if (evalRest(b, ...q) >= 0) return p;
    p = q;
  }
  throw new Error(`surfacePoint: ${bone} has no surface along the ray from ${startMm}`);
}

/** Centroid (rest) of the section of a bone by the plane through c (mm) with normal n, within r mm. */
function sectionCentroid(bone, cMm, n, rMm = 25) {
  const b = byId[bone];
  const F = frame(n, Math.abs(n[1]) > 0.9 ? FWD : UP);
  const c = P(...cMm);
  let sx = 0, sy = 0, sz = 0, k = 0;
  for (let i = -rMm; i <= rMm; i += 0.5)
    for (let j = -rMm; j <= rMm; j += 0.5) {
      const p = add(c, add(scale(F.v, mm(i)), scale(F.w, mm(j))));
      if (evalRest(b, ...p) < 0) {
        sx += p[0]; sy += p[1]; sz += p[2]; k++;
      }
    }
  if (!k) throw new Error(`sectionCentroid: ${bone} empty`);
  return [sx / k, sy / k, sz / k];
}

function buildLandmarks() {
  // joint centres
  for (const j of JOINTS) lm(`joint.${j.name}`, j.A[0], j.centre);
  lm('joint.ankleMedial', 'talus', MORTISE_MED.p); // the medial facet (part of the ankle mortise surface)
  // malleoli
  lm('medialMalleolusTip', 'tibia', extremePoint('tibia', [16, 66, 52, 36, 80, 78], [0, -1, 0]));
  lm('lateralMalleolusTip', 'fibula', extremePoint('fibula', [-42, 56, 44, -14, 72, 70], [0, -1, 0]));
  lm('lateralMalleolusAnterior', 'fibula', surfacePoint('fibula', [-28, 74, 56], [0, 0, 1])); // ATFL origin
  lm('lateralMalleolusPosterior', 'fibula', surfacePoint('fibula', [-25, 72, 56], [0.5, 0, -1])); // PTFL origin, malleolar fossa
  lm('fibulaRetromalleolarGroove', 'fibula', surfacePoint('fibula', [-31, 85, 56], [0, 0, -1]));
  lm('medialMalleolusAnterior', 'tibia', surfacePoint('tibia', [26, 80, 62], [0, 0, 1]));
  lm('medialMalleolusPosterior', 'tibia', surfacePoint('tibia', [26, 80, 62], [0, 0, -1]));
  lm('tibiaRetromalleolarGroove', 'tibia', surfacePoint('tibia', [28.5, 92, 62], [0, 0, -1])); // tibialis posterior
  lm('tibiaAnteriorTubercle', 'tibia', surfacePoint('tibia', [-12, 96, 70], [-0.7, 0, 0.7])); // AITFL tibial attachment (Chaput)
  lm('fibulaAnteriorTubercle', 'fibula', surfacePoint('fibula', [-26, 92, 56], [0, 0, 1])); // AITFL fibular attachment (Wagstaffe)
  // talus
  lm('talarDomeTop', 'talus', extremePoint('talus', [-8, 78, 56, 12, 92, 72], [0, 1, 0]));
  lm('talarHead', 'talus', TALAR_HEAD);
  lm('talarNeckLateral', 'talus', surfacePoint('talus', [4, 68, 84], [-1, 0, 0])); // ATFL insertion
  lm('talarPosteriorTubercleLateral', 'talus', extremePoint('talus', [-12, 58, 36, 2, 76, 52], [0, 0, -1]));
  lm('talarPosteriorTubercleMedial', 'talus', extremePoint('talus', [5, 56, 38, 16, 74, 54], [0.2, 0, -1]));
  lm('flexorHallucisLongusGrooveTalus', 'talus', surfacePoint('talus', [4, 66, 55], [0, 0, -1]));
  lm('talarLateralProcess', 'talus', extremePoint('talus', [-30, 50, 54, -14, 64, 72], [-1, -0.6, 0]));
  // calcaneus
  lm('sustentaculumTali', 'calcaneus', extremePoint('calcaneus', [14, 38, 56, 34, 56, 84], [1, 0, 0]));
  lm('sustentaculumTaliUnderside', 'calcaneus', surfacePoint('calcaneus', [18, 49, 70], [0, -1, 0])); // FHL passes beneath
  lm('medialCalcanealTubercle', 'calcaneus', extremePoint('calcaneus', [0, 10, 10, 18, 30, 40], [0.3, -1, 0]));
  lm('lateralCalcanealTubercle', 'calcaneus', extremePoint('calcaneus', [-26, 10, 10, -8, 30, 40], [-0.4, -1, 0]));
  lm('calcanealTuberosityPosterior', 'calcaneus', extremePoint('calcaneus', [-14, 18, 2, 10, 46, 24], [0, 0, -1]));
  lm('calcanealTuberosityUpper', 'calcaneus', surfacePoint('calcaneus', [-3, 42, 26], [0, 0, -1])); // bursal facet
  lm('calcanealTuberosityMiddle', 'calcaneus', surfacePoint('calcaneus', [-3, 33, 26], [0, 0, -1])); // Achilles insertion
  lm('calcanealTuberosityLower', 'calcaneus', surfacePoint('calcaneus', [-3, 24, 26], [0, -0.3, -1]));
  lm('calcanealPosterosuperior', 'calcaneus', extremePoint('calcaneus', [-14, 36, 4, 10, 54, 26], [0, 1, -0.6]));
  lm('peronealTubercle', 'calcaneus', extremePoint('calcaneus', [-34, 30, 48, -16, 46, 66], [-1, 0, 0]));
  lm('calcaneusLateralWallCFL', 'calcaneus', surfacePoint('calcaneus', [-6, 44, 44], [-1, 0, 0])); // CFL insertion
  lm('calcaneusAnteriorProcess', 'calcaneus', extremePoint('calcaneus', [-30, 36, 84, -2, 56, 98], [0, 0.3, 1]));
  lm('calcaneusPlantarAnteriorTubercle', 'calcaneus', surfacePoint('calcaneus', [-12, 40, 82], [0, -1, 0]));
  lm('calcanealInclinationPosterior', 'calcaneus', extremePoint('calcaneus', [-26, 10, 8, 20, 30, 50], [0, -1, 0]));
  lm('calcanealInclinationAnterior', 'calcaneus', extremePoint('calcaneus', [-28, 30, 80, 4, 48, 98], [0, -0.35, 1]));
  // navicular, cuboid, cuneiforms
  lm('navicularTuberosity', 'navicular', extremePoint('navicular', [24, 34, 96, 46, 62, 120], [1, -0.4, -0.2]));
  lm('navicularPlantar', 'navicular', surfacePoint('navicular', [16, 52, 110], [0, -1, -0.15])); // spring ligament distal attachment
  lm('cuboidPeronealGrooveLateral', 'cuboid', surfacePoint('cuboid', [-30, 30, 114], [0, -1, 0]));
  lm('cuboidPeronealGrooveMedial', 'cuboid', surfacePoint('cuboid', [-14, 30, 124], [0, -1, 0]));
  lm('cuboidTuberosity', 'cuboid', extremePoint('cuboid', [-34, 14, 98, -10, 26, 116], [0, -1, 0]));
  lm('medialCuneiformPlantarMedial', 'cuneiformMedial', surfacePoint('cuneiformMedial', [20, 36, 134], [0.8, -0.6, 0])); // tibialis anterior
  lm('medialCuneiformPlantarLateral', 'cuneiformMedial', surfacePoint('cuneiformMedial', [18, 34, 136], [-0.6, -0.8, 0])); // peroneus longus
  lm('lisfrancLigamentMedial', 'cuneiformMedial', surfacePoint('cuneiformMedial', [22, 40, 138], [-1, 0, 0]));
  lm('lisfrancLigamentLateral', 'metatarsal2', surfacePoint('metatarsal2', [10, 42, 137], [1, 0, 0]));
  // metatarsals
  for (let k = 0; k < 5; k++) {
    const id = `metatarsal${k + 1}`;
    const M = MET[k];
    const F = MET_FRAMES[k];
    lm(`metatarsalHead${k + 1}`, id, M.head);
    lm(`metatarsalBase${k + 1}`, id, M.base);
    lm(`metatarsalHeadPlantar${k + 1}`, id, surfacePoint(id, M.head.map((v) => v / MM), [0, -1, 0])); // plantar plate, interdigital nerve level
    const Lh = len(sub(M.head, M.base));
    lm(`metatarsal${k + 1}.axisProximal`, id, along(M.base, F.u, 0.25 * Lh));
    lm(`metatarsal${k + 1}.axisDistal`, id, along(M.base, F.u, 0.75 * Lh));
  }
  lm('metatarsalBase1PlantarLateral', 'metatarsal1', surfacePoint('metatarsal1', along(MET[0].base, MET_FRAMES[0].u, mm(6)).map((v) => v / MM), add(scale(MET_FRAMES[0].v, -1), scale(MET_FRAMES[0].w, -0.5)))); // peroneus longus
  lm('fifthMetatarsalStyloid', 'metatarsal5', extremePoint('metatarsal5', [-50, 10, 104, -22, 34, 128], [-0.55, -0.1, -0.83]));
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
    const c0 = along(b.axis.a, F.u, mm(1.5));
    lm(`${b.id}.baseDorsal`, b.id, surfacePoint(b.id, c0.map((v) => v / MM), F.v));
    lm(`${b.id}.basePlantar`, b.id, surfacePoint(b.id, c0.map((v) => v / MM), scale(F.v, -1)));
  }
  // axes for the overlays: the talar neck axis is measured from the neck section, not assumed
  lm('talus.axisHead', 'talus', TALAR_HEAD);
  lm('talus.axisNeck', 'talus', sectionCentroid('talus', add(TALAR_HEAD, scale(U1, -mm(16))).map((v) => v / MM), U1, 22));
  lm('tibia.axisProximal', 'tibia', P(3, 140, 64.3));
  lm('tibia.axisDistal', 'tibia', P(3, 105, 64.4));
  lm('calcaneus.axisPosterior', 'calcaneus', P(-3, 32, 12));
  lm('calcaneus.axisAnterior', 'calcaneus', P(-15, 40, 90));
}
buildLandmarks();

/* ======================================================================================
 * State: poses, cuts, resections
 * ==================================================================================== */

const TOE_KEYS = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, hallux: 0 };

/** Read a vector given in L units (`key`) or millimetres (`keyMm`). */
function vecArg(o, key) {
  if (o[`${key}Mm`]) return scale(o[`${key}Mm`], MM);
  return o[key] || null;
}
function pointArg(v) {
  if (typeof v === 'string') {
    const Lr = LANDMARKS_REST.find((l) => l.name === v);
    if (!Lr) throw new Error(`unknown landmark ${v}`);
    return Lr.p;
  }
  return v;
}

/** Joint rotation from anatomical angles about a frame (u along the distal bone, v dorsal, w medial).
 * flex + = plantarflexion; lat + = distal part toward lateral (valgus for the hallux);
 * rot + = the dorsum turns toward medial. */
function anatomicalRotation(F, a) {
  let R = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const mul = (A, B) => {
    const o = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
    return o;
  };
  // with w medial: a right-hand turn about +w takes u (forward) toward -v (plantar) = plantarflexion;
  // about +v takes u toward -w (lateral); about +u takes v toward +w (dorsum medial)
  if (a.rot) R = mul(axisAngle(F.u, a.rot), R);
  if (a.lat) R = mul(axisAngle(F.v, a.lat), R);
  if (a.flex) R = mul(axisAngle(F.w, a.flex), R);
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
  const Pl = new Plane(pointArg(cut.point), cut.normal);
  return (x, y, z) => Pl.d(x, y, z);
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

/** Joint-fluid threshold: a point closer than this to two articular surfaces lies in a joint space. */
const FLUID = mm(0.45);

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
      // hinge joints turn about the axis of the proximal head (prevFrame), MTP about the toe's own frame
      const F = TJ.kind === 'hinge' ? { u: TJ.frame.u, v: TJ.frame.v, w: TJ.prevFrame.w } : TJ.frame;
      J[b.index] = compose(J[b.index], rotateAbout(anatomicalRotation(F, a), TJ.centre));
    }
  }
  for (const [id, spec] of Object.entries(S.bones || {})) {
    const b = byId[id];
    if (!b) throw new Error(`unknown bone ${id}`);
    const F = b.frame || { u: [0, 0, 1], v: [0, 1, 0], w: [1, 0, 0] };
    const piv = b.pivot || mix([b.boxRest[0], b.boxRest[1], b.boxRest[2]], [b.boxRest[3], b.boxRest[4], b.boxRest[5]], 0.5);
    J[b.index] = compose(motionFrom(spec, F, piv), J[b.index]);
  }
  // cuts
  const cuts = new Array(nB).fill(null).map(() => []);
  for (const c of S.cuts || []) {
    const b = byId[c.bone];
    if (!b) throw new Error(`unknown bone ${c.bone}`);
    const F = b.frame || { u: [0, 0, 1], v: [0, 1, 0], w: [1, 0, 0] };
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

  // evaluation of one posed bone: returns osseous distance, sets Q (rest point), SCR.dO and SCR.art
  const Q = [0, 0, 0];
  function evalPosed(Pb, x, y, z) {
    const b = Pb.b;
    let best = Infinity, bestO = Infinity, bestRaw = Infinity, bestArt = -1, bx = 0, by = 0, bz = 0;
    const C = Pb.cuts;
    for (let f = 0; f < Pb.frags.length; f++) {
      const I = Pb.frags[f].inv;
      let qx = x, qy = y, qz = z;
      if (!I.id) {
        qx = I.r0 * x + I.r1 * y + I.r2 * z + I.t0;
        qy = I.r3 * x + I.r4 * y + I.r5 * z + I.t1;
        qz = I.r6 * x + I.r7 * y + I.r8 * z + I.t2;
      }
      let dB = evalRest(b, qx, qy, qz);
      const dRaw = dB;
      let dO = SCR.dO;
      const art = SCR.art;
      const k = Pb.frags[f].cut;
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
        bestArt = art;
        bx = qx; by = qy; bz = qz;
      } else if (dO < bestO) bestO = dO;
    }
    for (let r = 0; r < Pb.res.length; r++) {
      const v = -Pb.res[r].d(x, y, z);
      if (v > best) best = v;
      if (v > bestO) bestO = v;
    }
    Q[0] = bx; Q[1] = by; Q[2] = bz;
    SCR.dO = bestO;
    SCR.art = bestArt;
    SCR.dRaw = bestRaw; // distance to the bone's own (carved) surface, ignoring cuts and resections
    return best;
  }

  /** Bone tissue at a world point: fills out { tissue, bone, tex } and returns the tissue id, or
   * returns 0 when the point is in no bone, cartilage or joint space. */
  function sample(x, y, z, out) {
    let cart = -1, o1 = Infinity, o2 = Infinity, i1 = -1;
    for (let i = 0; i < nB; i++) {
      const Pb = posed[i];
      const bx = Pb.box;
      if (x < bx[0] || x > bx[3] || y < bx[1] || y > bx[4] || z < bx[2] || z > bx[5]) continue;
      const dB = evalPosed(Pb, x, y, z);
      if (dB < 0) {
        // the cortex follows the bone's own surface: a cut or resected face shows cancellous bone
        const t = insideTissue(Pb.b, Q[0], Q[1], Q[2], SCR.dRaw < dB ? SCR.dRaw : dB, SCR.art, out);
        out.tissue = t;
        out.bone = i;
        out.depth = -dB;
        return t;
      }
      const dO = SCR.dO;
      if (dO < 0 && cart < 0) cart = i;
      if (dO < o1) { o2 = o1; o1 = dO; i1 = i; } else if (dO < o2) o2 = dO;
    }
    if (cart >= 0) {
      out.tissue = TISSUES.cartilage;
      out.bone = cart;
      out.tex = 0;
      out.depth = 0;
      return out.tissue;
    }
    if (o2 < FLUID) {
      // the thin space between two cartilage surfaces
      out.tissue = TISSUES.jointFluid;
      out.bone = i1;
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
  for (const Lr of LANDMARKS_REST) {
    const Pb = posed[byId[Lr.bone].index];
    let Tl = Pb.T;
    Pb.cuts.forEach((c) => {
      if (c.side(...Lr.p) > 0) Tl = compose(Pb.T, c.M);
    });
    landmarks[Lr.name] = xform(Tl, Lr.p);
  }

  return {
    bones: posed.map((Pb) => ({ id: Pb.b.id, name: Pb.b.name, group: Pb.b.group, index: Pb.b.index, box: Pb.box, transform: Pb.T })),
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
export { NEIGHBOURS, TOE_JOINTS, MET, MET_FRAMES, TALAR_HEAD, U1, ANKLE_C, ANKLE_AXIS };
export const REST_LANDMARKS = LANDMARKS_REST;
