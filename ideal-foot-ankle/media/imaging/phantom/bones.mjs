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
  Sphere, Ellipsoid, RoundCone, Box, Plane, vnoise, worleyGap, boxUnion, Hull, Loft2, Tube,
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
/** The two side facets of the mortise (mid-surfaces). The medial facet is short and comma-shaped,
 * slightly concave, its malleolar face opening about 6 degrees downward. The fibular facet is a large
 * triangle, concave from above downward on the talus (convex on the fibula), flaring out at its apex
 * into the lateral process; it faces laterally and a little back, so the trochlea is wider in front
 * than behind. curv: curvature (1/L) along the facet's vertical and horizontal in-plane axes. */
const MORTISE_MED = { p: P(17, 78, 63), n: norm([1, 0.1, 0.14]), curv: [-1 / mm(34), 0] };
const MORTISE_LAT = { p: P(-14.7, 84, 58), n: norm([-1, 0.114, -0.16]), curv: [-1 / mm(66), 0] };
/** Fillet radius of the mid-surface where the dome meets the side facets: the talar shoulders are
 * rounded to (r - G/2) and the tibial corners to (r + G/2), so the clear space stays even around them. */
const MORTISE_FILLET = mm(6);
/** Talar head centre; talonavicular mid-surface radii along (U1, dorsal, medial). */
const TALAR_HEAD = P(12, 62, 89);
const HEAD_R = [mm(14), mm(12), mm(15.5)];
/** First metatarsal head centre: with the talar head it sets the medial column axis U1 (Meary's
 * line: about 21 degrees of declination, 10 degrees medial to the long axis of the foot). */
const M1_HEAD = P(29.5, 23.2, 188.5);
const U1 = norm(sub(M1_HEAD, TALAR_HEAD));
const FC = perpFrame(U1); // column frame: u along the column, v dorsal, w medial
const col1 = (s) => along(TALAR_HEAD, U1, mm(s));
/** Point in the column frame (mm from the talar head centre). */
const colP = (u, v, w) => add(add(along(TALAR_HEAD, FC.u, mm(u)), scale(FC.v, mm(v))), scale(FC.w, mm(w)));
/** Naviculocuneiform mid-surface: a sphere 31 mm along the column from the talar head centre. */
const R_NC = mm(43);
const C_NC = col1(31 - 43);

/** Metatarsal heads (centre, MTP mid-surface radius) and bases (centre of the articular surface).
 * The heads lie on a parabola (2 farthest forward, then 1, 3, 4, 5); the tarsometatarsal line is
 * oblique and the second base is recessed between the cuneiforms. */
const MET = [
  { head: M1_HEAD, rh: mm(11.6), base: col1(59) },
  { head: P(12, 16.5, 193), rh: mm(8.6), base: P(10, 44.6, 134) },
  // (the lateral heads sit 8 mm or more above the sole: the forefoot pad is at least 0.03 L)
  { head: P(-4, 15.9, 190), rh: mm(8.3), base: P(-4, 40.4, 136.5) },
  { head: P(-18.5, 15.8, 183.4), rh: mm(8.1), base: P(-15.5, 34, 131.5) },
  { head: P(-32, 15.4, 171.5), rh: mm(7.9), base: P(-25.5, 24.4, 126) },
];
/** Osseous gaps of the toe joints (MTP, IP). */
const G_MTP = mm(2.2);
const G_IP = mm(1.6);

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
 * relief: amplitude (mm) of a gentle low-frequency surface undulation (default 0.35), so no outline
 * is geometrically perfect. clip: a plane where the model ends (the top of the leg); the bone's
 * structure continues through it (no cortex on the cut).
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
  const amp = mm(def.relief ?? 0.35);
  if (amp > 0) {
    const shape = def.raw;
    const f = 1 / mm(def.reliefWave ?? 9);
    const s = def.seed + 5;
    def.raw = (x, y, z) => shape(x, y, z) + amp * vnoise(x * f, y * f, z * f, s);
  }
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

/** The top of the modelled leg (0.572 L); the field of view of every simulator ends above it. */
const LEG_CLIP = new Plane(P(0, 148.7, 0), UP);

/* ---------- distal tibia ---------- */
{
  // the metaphysis: anteroposterior silhouette (x, y) flaring along concave curves from the shaft
  // (about 28 mm) to the plafond (about 46 mm), the anterolateral (Chaput) tubercle overlapping the
  // fibula by about 7 mm; the plafond and the inner face of the malleolus are shaped by the joint carve.
  // Above about 122 mm all three silhouettes pass 2-4 mm inside the shaft, so the metaphysis ends
  // inside the diaphysis and the periosteal contour has no step where the two parts meet
  const front = [
    [-6.4, 131], [-8.6, 125], [-11.8, 119.4], [-13.6, 113.6], [-15.8, 107.8], [-18.2, 102.6], [-20.4, 98.2],
    [-21.6, 94], [-22, 90.4], [-21.2, 86.4], [-19, 82.8], [-15.2, 80.4], [-8, 79.2], [0, 78.8], [12, 79.2], [16.4, 80.4],
    [19, 83.4], [22, 86.6], [27.4, 88], [28.4, 92.4], [26.8, 98.6], [24.4, 104.8], [22, 111], [20, 117.4], [16.6, 123.8],
    [14.8, 128.6], [11, 131.5], [2, 132],
  ];
  // lateral silhouette (z, y): the anterior and posterior lips reach down below the carve circle, so
  // the plafond is one smooth arc of about 90 degrees (z 46 to 81) that covers the talar dome, the
  // posterior lip (posterior malleolus) a little lower than the anterior
  const side = [
    [55, 132], [52.6, 124], [50.6, 116], [49.2, 108], [47.6, 100], [45.8, 93.4], [45.2, 88.6], [45.4, 85],
    [46.4, 82.6], [47.6, 80.4], [52, 78.4], [63, 77.6], [74, 78.4], [79, 79.6], [80.6, 81.2], [81.6, 83.4],
    [82.6, 86.6], [82.8, 90], [82.8, 93.6], [81.6, 99], [80, 105], [78.6, 111], [77.6, 117], [76.2, 123], [74, 128],
    [70.5, 131.8], [63, 132.6],
  ];
  // axial silhouette (z, x): the anterior tubercle in front of the fibula, the posterior (Volkmann)
  // tubercle behind it; the shallow fibular notch between them is cut by the syndesmosis carve, so it
  // is deepest at the plafond and fades out up the shaft as the metaphysis narrows
  const top = [
    [43, 0], [43.2, 8], [44.6, 15.5], [47.4, 21.5], [51.8, 26.5], [57.5, 29.6], [64, 30], [70.5, 27],
    [75.4, 22.8], [80.8, 18], [85, 11.6], [87, 3.5], [86.6, -5], [84.8, -11], [82, -15.6], [78.4, -19],
    [74, -21], [69.6, -21.4], [65.6, -20.2], [62, -18.6], [56, -18], [50.4, -18.4], [46.8, -17.4], [44.4, -14],
    [43.2, -8],
  ];
  const hull = new Hull({ ...WORLD, front, side, top, k: 5, round: { axis: 'v', p: 2.3 } });
  // the medial malleolus: the anterior colliculus longer than the posterior, the tibialis posterior
  // groove behind; its inner face lies in the joint space and is cut by the mortise carve
  const mFront = [
    [16, 94], [16.4, 86], [16.8, 80], [17.4, 76], [18.8, 72.8], [21.2, 70.8], [24.2, 70.2], [27, 71.2],
    [29.2, 74], [30.2, 78.6], [30.2, 83.4], [29.2, 88.4], [26.8, 92.6], [23.4, 95.8], [19.6, 96.2],
  ];
  const mSide = [
    [48.6, 94], [48.2, 86], [49.8, 80], [53, 76], [57.2, 72.8], [62.2, 70.6], [67.4, 70.4], [71.8, 72.4],
    [75.4, 76], [77.6, 80.8], [78.2, 86.4], [77.2, 94],
  ];
  const mTop = [[48.4, 15.5], [48.2, 22], [50, 27.6], [54.6, 30.6], [61.6, 31.6], [68.2, 29], [73.2, 23.8], [77, 19.8], [79.2, 15.5]];
  const mall = new Hull({ ...WORLD, front: mFront, side: mSide, top: mTop, k: 4.5, round: { axis: 'v', p: 2.2 } });
  // the diaphysis: a rounded triangle with the anterior crest, the medial face subcutaneous
  const shaft = new Loft2(P(3, 96, 64.6), P(3, 166, 64.4), FWD, [
    { t: 0, up: mm(15.4), dn: mm(15), wp: mm(17), wn: mm(15.6), n: 2.4, tp: -0.1 },
    { t: 0.24, up: mm(14.4), dn: mm(13.8), wp: mm(15.4), wn: mm(14), n: 2.3, tp: -0.16 },
    { t: 0.5, up: mm(13.8), dn: mm(13.2), wp: mm(14.2), wn: mm(13), n: 2.2, tp: -0.22 },
    { t: 1, up: mm(13.6), dn: mm(12.8), wp: mm(13.6), wn: mm(12.4), n: 2.1, tp: -0.28 },
  ], { side: MEDIAL, capA: mm(12) });
  // groove for tibialis posterior behind the medial malleolus
  const tpGroove = new Tube([P(26.5, 112, 50), P(28.2, 94, 49.6), P(27.4, 77, 53.6)], [mm(3.4), mm(4), mm(3.4)]);
  addBone({
    id: 'tibia', name: 'Distal tibia', group: 'leg', kind: 'long',
    parts: [hull, mall, shaft],
    raw(x, y, z) {
      let d = smin(hull.d(x, y, z), shaft.d(x, y, z), mm(4));
      d = smin(d, mall.d(x, y, z), mm(3));
      return smax(d, -tpGroove.d(x, y, z), mm(1.6));
    },
    clip: LEG_CLIP,
    canal: mm(11),
    axis: { a: P(3, 88, 64), b: P(3, 170, 64) },
    diaphysis: [0.62, 1.5],
    // the cortex thickens gradually from the plafond to well above the field (it reaches its
    // diaphyseal 4.2 mm only about 10 cm above the joint): about 0.9 mm 1.5 cm above the plafond,
    // 1.4 mm at 3 cm, under 3 mm at the top of the model, so it never steps from a thick tube to a
    // thin shell; the canal fades into the metaphyseal cancellous bone over about 3 cm
    cortexSpan: [0.1, 1.25],
    canalFade: 0.36,
    canalNoise: 0.06,
    cortex: { end: mm(0.8), mid: mm(4.2) },
    sub: mm(0.8),
    subRamp: mm(2),
    scar: { y: mm(112), amp: 0.14 },
    trab: [UP, [0.3, 0.6, 1]],
  });
}

/* ---------- distal fibula ---------- */
{
  // the shaft runs down slightly laterally and back, behind the tibia's anterior tubercle
  const shaft = new Loft2(P(-22, 94, 55.6), P(-20.8, 166, 57.6), FWD, [
    { t: 0, up: mm(7.8), dn: mm(7.8), wp: mm(6), wn: mm(5.8), n: 2.25 },
    { t: 0.35, up: mm(7.2), dn: mm(7.2), wp: mm(5.6), wn: mm(5.9), n: 2.2, tp: 0.08 },
    { t: 1, up: mm(7), dn: mm(7), wp: mm(5.4), wn: mm(5.7), n: 2.2, tp: 0.1 },
  ], { side: MEDIAL, capA: mm(7) });
  // lateral malleolus: wider front to back than the shaft, its tip lower and farther back than the
  // medial malleolus; the articular facet faces the talus (carved by the joint)
  const front = [
    [-16.6, 112], [-16.2, 102], [-15.6, 94], [-14.4, 88], [-14.6, 84], [-15.8, 78], [-17.6, 72], [-20, 66.4],
    [-22.6, 62.6], [-25.2, 60.4], [-28.2, 59.6], [-31.4, 60.6], [-33.6, 63.8], [-34.6, 68.8], [-34.3, 74.6], [-31.7, 80.6],
    [-29, 87], [-27.2, 94], [-27, 101], [-26.4, 108], [-24.6, 113.6], [-20.4, 115],
  ];
  const side = [
    [49.6, 113], [49, 104], [48.5, 94], [47.8, 85], [46.8, 77], [46.4, 70], [48, 64.6], [51.6, 61.2],
    [55.4, 59.8], [59.2, 61], [62.6, 64.8], [65, 70.4], [66, 77], [65.6, 85], [64.4, 94], [63.2, 104],
    [62.4, 113], [56, 116.4],
  ];
  const top = [
    [44.6, -25], [46.4, -31], [50.6, -34.6], [56, -35.6], [61.4, -34.2], [65, -30.2], [66.2, -25], [64.8, -20],
    [61.2, -16.8], [56.6, -16], [52, -17], [48.4, -19], [45.6, -21],
  ];
  const hull = new Hull({ ...WORLD, front, side, top, k: 4, round: { axis: 'v', p: 2.3 } });
  // posterior (peroneal) groove and the malleolar fossa
  // (shallow, about 2 mm, running out at the tip rather than ending in a pocket)
  const groove = new Tube([P(-29.4, 108, 46.6), P(-30.6, 88, 44.2), P(-29.8, 72, 45.6), P(-29.4, 62, 45.4)], [mm(3), mm(3.4), mm(3), mm(2.4)]);
  const fossa = new Ellipsoid(P(-21, 70.5, 48.6), [mm(4), mm(6), mm(4.5)]);
  addBone({
    id: 'fibula', name: 'Distal fibula', group: 'leg', kind: 'long',
    parts: [hull, shaft],
    raw(x, y, z) {
      let d = smin(hull.d(x, y, z), shaft.d(x, y, z), mm(3.5));
      d = smax(d, -groove.d(x, y, z), mm(2));
      return smax(d, -fossa.d(x, y, z), mm(2));
    },
    clip: LEG_CLIP,
    axis: { a: P(-28.4, 59.8, 56), b: P(-20.8, 170, 57.6) },
    diaphysis: [0.5, 1.6],
    cortex: { end: mm(0.7), mid: mm(2.4) },
    scar: { y: mm(91), amp: 0.1 },
    trab: [UP, [0, 0.5, 1]],
  });
}

/* ---------- talus ---------- */
{
  // lateral silhouette (z, y): trochlear arc (about 115 degrees), neck, head; the posterior process
  // projecting 6-8 mm behind the trochlea below its posterior end; the undersurface
  // (the arc stands a little proud of the dome's cartilage surface, so the joint carve, not the
  // outline, shapes the trochlea: its cartilage is full thickness and meets the plafond's across a
  // thin, even film of fluid)
  const side = [
    [35.2, 61.6], [37.4, 64.4], [39.8, 67.4], [42, 70.2], [43.8, 72.6], [45.2, 75.4], [46.6, 79.2], [48.6, 82.4], [52.2, 86], [57.4, 88.4], [63, 89.2], [68.6, 88.6],
    [73.6, 86.4], [77.6, 82.2], [80, 77.8], [81.4, 75.2], [83, 73.6], [85.4, 73], [88.8, 73.4], [93, 74.2], [97.4, 72.4], [101.2, 67.6],
    [103.2, 61.8], [102.6, 56], [99.8, 51.4], [95.4, 48.6], [89.6, 47.8], [84, 48.8], [78.4, 50.8], [72.4, 52.4],
    [66, 52.2], [60.6, 52.4], [55.4, 53.2], [49.8, 54.4], [45.4, 55.8], [41.4, 56.8], [37.8, 57.8], [35.4, 59.4],
  ];
  // dorsoplantar silhouette (z, x): posterior tubercles either side of the FHL groove, the body,
  // the neck turning medially, the head
  const top = [
    [35.4, -7.4], [36.8, -3.2], [39.6, -0.6], [41.6, 1.6], [40.8, 4.6], [41.6, 8], [45, 11.6], [49, 14.2], [55, 16.4], [62, 17.4],
    [69, 17.6], [75, 18.2], [80, 20.6], [84.6, 24.2], [89.4, 26.2], [94.4, 25.8], [99.2, 22], [102.4, 15.2],
    [103.4, 7.6], [102, 0], [98.6, -5.4], [94, -7.8], [89.4, -7.6], [85.4, -6], [81.4, -7.6], [77.4, -12],
    [72.8, -17.6], [68.4, -21.4], [64.6, -22.6], [58.4, -21.4], [52.4, -17.8], [46.4, -14.4], [41, -11.6], [37.4, -9.8],
  ];
  // anteroposterior silhouette (x, y): dome, medial facet, the head behind, lateral facet down to the
  // lateral process
  const front = [
    [-12.6, 88.4], [-9.6, 89.8], [-3.6, 90.2], [3.4, 90.2], [10, 90.2], [15.6, 89.8], [18, 87.4], [18.4, 79],
    [17.4, 74.4], [19.2, 72], [23.4, 68.6], [26.2, 62.6], [25.4, 56], [21, 51.4], [14, 49], [6, 49], [-1, 51.2],
    [-8, 53.6], [-15, 54], [-19.6, 54.8], [-22.4, 57.2], [-22.6, 59.6], [-20.8, 66], [-17.6, 74], [-14.6, 82],
  ];
  // coronal sections (normalised [medial, up]): the body flat-topped under the dome, its medial wall
  // straight (the comma-shaped malleolar facet), the lateral (fibular) facet sloping down and out to
  // the lateral process, the underside concave (posterior facet); the neck and head oval
  const body = [[-0.55, 1], [0, 1], [0.6, 1], [0.86, 0.9], [0.95, 0.6], [0.97, 0.2], [1, -0.25], [0.93, -0.65], [0.72, -0.9],
    [0.35, -0.86], [0, -0.8], [-0.4, -0.84], [-0.78, -0.93], [-0.97, -0.98], [-1, -0.8], [-0.88, -0.35], [-0.74, 0.25], [-0.64, 0.75]];
  const neck = [[-1, 0], [-0.86, 0.58], [-0.45, 0.95], [0.1, 1], [0.6, 0.9], [0.92, 0.55], [1, 0], [0.92, -0.5], [0.62, -0.92],
    [0.1, -1], [-0.45, -0.92], [-0.86, -0.56]];
  const hull = new Hull({ ...WORLD, side, top, front, k: 4.5, round: { axis: 'u', p: 2.6 },
    profiles: [{ at: 40, pts: body }, { at: 66, pts: body }, { at: 82, pts: neck }, { at: 104, pts: neck }] });
  // groove for flexor hallucis longus between the posterior tubercles; sulcus tali (roof of the canal)
  const fhl = new Tube([P(3.4, 76, 42.4), P(3.6, 64, 39.4), P(5.4, 56, 45), P(6.5, 52, 51.5)], [mm(2.8), mm(3), mm(2.9), mm(2.8)]);
  // (a broad shallow arch, so the canal between the two grooves is a lens widening into the sinus
  // tarsi laterally rather than a round hole)
  const sulcus = new Tube([P(-27, 51.4, 74.4), P(-11, 50.2, 71.6), P(4, 50, 70.4), P(14, 50.8, 68)], [mm(11), mm(9), mm(7), mm(5)]);
  // the middle facet: a low boss under the medial neck that rests on the sustentaculum (flattened
  // into the facet by the joint carve)
  const midFacet = new Ellipsoid(P(15.5, 53.4, 79), [mm(10), mm(4.6), mm(7)], perpFrame(norm([0.2, -0.04, 1]), UP, MEDIAL));
  // the lateral process: the apex of the lateral (fibular) facet, pointing down and out just below
  // the tip of the lateral malleolus; its upper face is the facet (cut by the joint carve)
  // (a broad-based wedge continuous with the body, not a knob on a stalk)
  const latProc = new Ellipsoid(P(-15.6, 64.4, 61.5), [mm(8.4), mm(5.6), mm(8)], perpFrame(norm([-0.72, -0.69, 0]), [0, 0, 1], [0.69, -0.72, 0]));
  addBone({
    id: 'talus', name: 'Talus', group: 'tarsal', kind: 'short',
    parts: [hull, latProc],
    raw(x, y, z) {
      let d = smin(hull.d(x, y, z), latProc.d(x, y, z), mm(5));
      d = smin(d, midFacet.d(x, y, z), mm(4));
      d = smax(d, -fhl.d(x, y, z), mm(1.2));
      return smax(d, -sulcus.d(x, y, z), mm(4));
    },
    cortex: { end: mm(0.65) },
    sub: mm(1.0),
    trab: [UP, U1],
  });
}

/* ---------- calcaneus ---------- */
{
  // lateral silhouette (z, y): the posterior surface convex (Achilles insertion), the bursal
  // projection, the posterior facet the highest point, the angle of Gissane, the anterior process
  // and the calcaneocuboid surface; the plantar surface rising forward from the tuberosity
  // the plantar margin is gently concave between the tuberosity and the anterior tubercle, so the
  // calcaneal inclination (pitch) is about 19-21 degrees, measured from the plantar tuberosity to
  // the inferior edge of the calcaneocuboid surface
  // (the posterior surface leans: the bursal (posterosuperior) prominence on top, a shallow dip in
  // front of it, the surface bulging back at the Achilles insertion and curving down and forward into
  // the plantar tubercle (the medial and lateral processes), the lowest point; the plantar margin
  // then rises forward, gently concave, to the anterior tubercle under the calcaneocuboid joint)
  const side = [
    [30, 16.2], [25.4, 15.6], [21.2, 15.5], [17.4, 16.2], [13.8, 17.8], [10.4, 20.4], [7.6, 24], [5.6, 28.2], [4.6, 32.6], [4.8, 37],
    [6, 40.6], [8.2, 43.2], [11.2, 44.7], [14.6, 45], [18.4, 44.5], [22.2, 44], [26, 44.7], [30, 46.6], [34.4, 50], [39.4, 53.9],
    [44.6, 56.9], [50.4, 58.4], [56, 58.2], [61.4, 57], [66, 55], [69.6, 52.4], [73, 50.4], [77.4, 51.4], [82, 53], [86.6, 53.8],
    [91, 52.8], [94, 50], [95.4, 46.2], [95.2, 43.4], [93.8, 41.6], [90.6, 40.4], [86.6, 39.2], [82, 37.6], [76, 35.4], [70, 33.4],
    [62, 29.4], [54, 25.8], [47, 23.4], [40, 20.6], [35, 18.4],
  ];
  // dorsoplantar silhouette (z, x): the tuberosity, the body bulging laterally at the peroneal
  // tubercle, the sustentaculum projecting medially, the anterior process
  // (the tuberosity about 36 mm wide, the body narrowing to a waist of about 28 mm behind the
  // sustentaculum)
  const top = [
    [6.6, -4], [8, -11], [12, -16.6], [18, -20], [27, -20.8], [38, -19.8], [47.6, -20.4], [53.4, -23.2],
    [58.6, -24], [64, -22.4], [72, -21.8], [80, -22.8], [87, -24.2], [91.6, -21.8], [93.6, -15], [93.2, -8],
    [90, -2.2], [85, 2.6], [80, 5.6], [74.6, 8.8], [68.4, 11.2], [62, 11.4], [56, 9.8], [48, 8], [40, 8],
    [32, 11.2], [24, 14.6], [17, 15], [11, 10.6],
  ];
  // anteroposterior silhouette (x, y): the lateral wall, the sustentaculum shelf with the sulcus
  // calcanei above and the groove for FHL below it, the plantar tuberosity
  // the plantar tuberosity widens into its medial (larger) and lateral processes
  const front = [
    [-17.6, 14.6], [-22, 18.6], [-24, 25.4], [-24.6, 35], [-25.2, 44], [-23.8, 51], [-19.4, 55.6], [-11, 58],
    [-2, 58.6], [5.4, 57.2], [10, 55], [12.8, 51.4], [13.4, 46], [12, 40.4], [10.2, 35.4], [9.8, 31], [11.4, 26],
    [14.6, 21], [15.8, 16.6], [13.6, 13.6], [7, 12.6], [-2, 13.2], [-10, 13.2],
  ];
  // coronal sections (normalised [medial, up]): the tuberosity pear-shaped, widening below into its
  // medial (larger) and lateral processes; the body with a flat vertical lateral wall and a concave
  // medial wall under the sustentaculum, the top sloping down laterally (posterior facet, sinus
  // floor); the anterior process a rounded quadrilateral
  // (pear-shaped: narrow above at the bursal prominence, widest low down across the processes)
  const tub = [[-0.4, 1], [0, 1], [0.32, 0.96], [0.56, 0.8], [0.74, 0.48], [0.88, 0.05], [1, -0.4], [0.97, -0.7], [0.8, -0.9], [0.45, -0.98],
    [0.1, -0.88], [-0.3, -0.93], [-0.7, -1], [-0.95, -0.8], [-1, -0.36], [-0.9, 0.16], [-0.72, 0.6]];
  // (the medial wall stays concave below the sustentaculum level down to the narrow plantar
  // surface: the concavity opens plantarward, with no rim that would close it into a dimple)
  const bodyS = [[-0.8, 0.8], [-0.4, 0.95], [0.05, 1], [0.5, 0.96], [0.84, 0.8], [0.97, 0.45], [0.9, 0.05], [0.84, -0.3], [0.8, -0.62],
    [0.74, -0.88], [0.5, -1], [0.1, -0.96], [-0.5, -0.98], [-0.86, -0.9], [-0.99, -0.6], [-1, -0.1], [-0.98, 0.4]];
  const midS = [[-0.86, 0.74], [-0.4, 0.9], [0.1, 1], [0.55, 1], [0.88, 0.85], [0.96, 0.45], [0.88, 0], [0.82, -0.4], [0.8, -0.8],
    [0.6, -1], [0.1, -1], [-0.5, -0.98], [-0.88, -0.86], [-1, -0.45], [-1, 0.1], [-0.97, 0.5]];
  const antS = [[-0.8, 0.8], [-0.3, 0.95], [0.3, 1], [0.8, 0.85], [1, 0.4], [0.97, -0.2], [0.85, -0.7], [0.5, -1], [-0.1, -1],
    [-0.65, -0.92], [-0.95, -0.6], [-1, 0], [-0.97, 0.45]];
  const hull = new Hull({ ...WORLD, side, top, front, k: 4.5, round: { axis: 'u', p: 2.4 },
    profiles: [{ at: 8, pts: tub }, { at: 26, pts: tub }, { at: 42, pts: bodyS }, { at: 58, pts: bodyS }, { at: 72, pts: midS }, { at: 88, pts: antS }] });
  // sinus tarsi and sulcus calcanei; groove for FHL under the sustentaculum; the peroneal tubercle,
  // a low ridge between the peroneal tendons
  const sinus = new Tube([P(-31, 61, 73.4), P(-16, 58.8, 71), P(-1, 56.4, 69.8), P(10, 53.8, 67)], [mm(12), mm(9.5), mm(7.5), mm(5)]);
  // the posterior facet reaches medially to the canal (a boss carved into the convex facet)
  const postFacet = new Ellipsoid(P(-2, 53, 57), [mm(13), mm(4), mm(9)], perpFrame(norm([0.3, 0, 1]), UP, MEDIAL));
  const fhl = new Tube([P(17.6, 46, 56), P(19.8, 39, 70), P(18.4, 35.6, 84)], [mm(3), mm(3.4), mm(3)]);
  // the peroneal trochlea: a low ridge along the tendons that blends into the lateral wall
  // (broad and low: about 15 mm long, 9 mm high, standing 1.5-2 mm off the wall and blended into
  // it over a wide fillet, so no view sees it edge-on as a spike and no slice cuts it off the wall
  // as an island)
  const perTub = new Ellipsoid(P(-22.2, 38.2, 58.4), [mm(7.8), mm(4.8), mm(2.0)], perpFrame(norm([0, -0.45, 1]), UP, [-1, 0, 0]));
  // the sustentaculum tali: a shelf from the upper medial body, 10-14 mm thick at its root, carrying
  // the middle facet on top and grooved below by flexor hallucis longus
  // (its top reaches the middle facet plane, which flattens it into a facet congruent with the talus)
  // (its front end is short of the anterior facet; the bridge below carries it on into the anterior
  // process)
  const sust = new Ellipsoid(P(13.6, 50.4, 73.2), [mm(9.6), mm(7), mm(8)], perpFrame(norm([0.06, -0.05, 1]), UP, MEDIAL));
  const sustRoot = new RoundCone(P(4, 45.6, 71.5), P(13.6, 49, 73.8), mm(7), mm(6));
  // the front of the sustentaculum runs on into the anteromedial edge of the anterior process (the
  // middle facet's support continuous with the anterior facet's), so no coronal cut finds a detached
  // fragment of it
  const sustFront = new RoundCone(P(11.2, 47.8, 79.5), P(2.6, 45.4, 89), mm(5.6), mm(5));
  // the plantar tuberosity: the medial process (larger, the origin of abductor hallucis and the
  // plantar fascia) and the lateral process, flaring the tuberosity below
  const procMed = new Ellipsoid(P(7.4, 23.2, 21.5), [mm(9), mm(5), mm(7.6)], perpFrame(norm([0, 0.3, 1]), UP, MEDIAL));
  const procLat = new Ellipsoid(P(-14.6, 23.2, 19.5), [mm(7.4), mm(4.6), mm(5.6)], perpFrame(norm([0, 0.3, 1]), UP, MEDIAL));
  addBone({
    id: 'calcaneus', name: 'Calcaneus', group: 'tarsal', kind: 'short',
    parts: [hull, sust, sustFront, procMed, procLat],
    raw(x, y, z) {
      let d = hull.d(x, y, z);
      d = smin(d, sust.d(x, y, z), mm(5));
      d = smin(d, sustRoot.d(x, y, z), mm(6));
      d = smin(d, sustFront.d(x, y, z), mm(5));
      d = smin(d, procMed.d(x, y, z), mm(6));
      d = smin(d, procLat.d(x, y, z), mm(5.5));
      d = smin(d, perTub.d(x, y, z), mm(6));
      d = smin(d, postFacet.d(x, y, z), mm(4));
      d = smax(d, -sinus.d(x, y, z), mm(4));
      return smax(d, -fhl.d(x, y, z), mm(1.6));
    },
    cortex: { end: mm(0.7) },
    sub: mm(1.1),
    // compressive trabeculae fan from the posterior facet to the tuberosity; tensile arcs along the sole
    trab: [[0, -0.75, -0.66], [0, 0.32, 0.95]],
    fan: { c: P(0, 60, 52), r1: mm(30), c2: P(0, 105, 58), r2: mm(80) },
  });
}

/* ---------- navicular ---------- */
{
  // in the column frame from the talar head centre: (u, v) profile, (u, w) profile, (w, v) face.
  // A curved plate between the talar head and the cuneiforms, deepest medially, thin laterally
  // where it meets the cuboid; the tuberosity points medially, plantarly and back
  const side = [[6, 11], [12, 13.6], [20, 14.4], [27, 13.2], [31.6, 9.4], [33.8, 3], [34, -3], [32.6, -9.4], [28.6, -13.8], [21, -15.6], [13.6, -14.8], [7.4, -11.4], [5, -4], [5, 4]];
  // dorsoplantar outline: concave proximally (cut by the talar head), convex distally, the lateral
  // pole tapering to a thin rounded wedge against the cuboid, the medial end swelling into the
  // tuberosity (a curved boat, not a bar)
  const top = [[16.6, -21.6], [19.4, -23.6], [22.4, -23.2], [25, -20.6], [28, -16.2], [30.8, -10.6], [32.8, -4.6], [33.6, 1], [32.8, 6.6], [30.4, 11], [26, 14.2], [19.6, 15.4], [12.6, 14.4], [7.2, 11], [4.6, 4], [5.2, -3.6], [7.6, -10.2], [11.4, -15.6], [14, -19]];
  const front = [[-23.6, -4.4], [-22, 2], [-17.4, 7.4], [-10, 11], [-2, 13.4], [6, 12.8], [10.6, 9.6], [13, 3], [13.2, -5], [11.6, -11], [7.6, -14.4], [1, -14.6], [-7, -12.6], [-14.6, -11], [-20.8, -9.4]];
  const hull = new Hull({ o: TALAR_HEAD, U: FC.u, V: FC.v, W: FC.w, side, top, front, k: 4.5, round: { axis: 'w', p: 2.1 } });
  const tub = new Ellipsoid(colP(16, -9.4, 10.6), [mm(7), mm(6.4), mm(5.7)], { u: norm(add(add(scale(FC.u, -0.45), scale(FC.v, -0.4)), scale(FC.w, 0.8))), v: FC.v, w: FC.w });
  addBone({
    id: 'navicular', name: 'Navicular', group: 'tarsal', kind: 'short',
    parts: [hull, tub],
    raw: (x, y, z) => smin(hull.d(x, y, z), tub.d(x, y, z), mm(5)),
    cortex: { end: mm(0.6) },
    trab: [U1, UP],
  });
}

/* ---------- cuneiforms ---------- */
{
  // medial: the largest, a wedge with its base plantar (kidney-shaped distal face), reaching
  // farthest forward; its plantar part carries the tibialis anterior tubercle
  // (side: the dorsal border convex, the plantar base deep; top: the medial border convex, the
  // lateral border gently concave where the intermediate cuneiform and the second metatarsal base
  // lie against it; sections rounded across the column, so no wall is a flat extrusion)
  const side = [[30, 10.4], [34, 13.4], [40, 15.2], [47, 15.8], [53.6, 14.8], [58.4, 12], [61, 7.6], [61.8, 2], [61.6, -5], [60.6, -12.6], [58, -18.2], [53.2, -21.4], [46, -22.6], [38.4, -21.6], [33, -18.4], [30, -12.4], [29, -4.6], [29.2, 3.6]];
  const top = [[29.4, -7.8], [34, -8.8], [40, -8.6], [46, -8.2], [52, -8.6], [57.6, -8.8], [61, -5.6], [62, 0], [61, 5.8], [58, 10], [52.6, 12.4], [45, 13], [37.6, 12.2], [32.2, 9.6], [29.2, 5], [28.6, -1.4]];
  const front = [[-6.4, 12.6], [-1.6, 14.8], [3.6, 14.4], [7.4, 11.6], [9.8, 6.4], [11, 0], [11.4, -6.6], [10.8, -13.4], [8.6, -18.8], [3.4, -21.8], [-3, -21], [-7.6, -16.4], [-9.6, -8.6], [-9.6, 1], [-8.4, 8.4]];
  // coronal section (normalised [medial, up]): a wedge with its base plantar, a narrow convex dorsal
  // crest, the medial wall convex (subcutaneous), the lateral wall flat and sloping (intercuneiform
  // facet), the plantar base broad and rounded
  const wedge = [[-0.42, 0.96], [-0.1, 1], [0.25, 0.97], [0.55, 0.82], [0.8, 0.52], [0.95, 0.12], [1, -0.32], [0.93, -0.7], [0.68, -0.95],
    [0.28, -1], [-0.2, -0.97], [-0.62, -0.88], [-0.9, -0.64], [-1, -0.28], [-0.92, 0.18], [-0.72, 0.62]];
  const hull = new Hull({ o: TALAR_HEAD, U: FC.u, V: FC.v, W: FC.w, side, top, front, k: 4.5, round: { axis: 'u', p: 2.15 },
    profiles: [{ at: 30, pts: wedge }, { at: 62, pts: wedge }] });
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
  const side = [[-18.4, 10.2], [-14, 12.4], [-8, 13.4], [-3.4, 12.4], [-0.8, 9], [0, 3.6], [-0.2, -4.4], [-1.2, -9.4], [-3.8, -11.6], [-9, -12.4], [-14.8, -11.6], [-18.6, -8.4], [-20, -2], [-19.8, 5]];
  const top = [[-19.6, -6.4], [-15, -7.6], [-9, -8.2], [-3.4, -7.6], [-0.8, -5.6], [0.2, -1.4], [0.2, 1.4], [-0.8, 5.6], [-3.4, 7.6], [-9, 8.2], [-15, 7.4], [-19.6, 6], [-20.8, 2.4], [-20.8, -2.4]];
  // (a keystone: convex dorsum, sides converging evenly to a narrow plantar edge, rounded edges)
  const front = [[-6.6, 12], [-3.4, 12.9], [0, 13.1], [3.4, 12.9], [6.6, 12], [8.2, 10.2], [7.8, 6.4], [6.6, 1.6], [5.2, -3.4], [3.8, -7.8], [2.4, -10.8], [0, -12.2], [-2.4, -10.8], [-3.8, -7.8], [-5.2, -3.4], [-6.6, 1.6], [-7.8, 6.4], [-8.2, 10.2]];
  // coronal section: the keystone of the transverse arch, a convex dorsum (about 1.5 mm crown), the
  // sides converging evenly to a narrow rounded plantar edge
  const key = [[-0.86, 0.8], [-0.55, 0.96], [0, 1], [0.55, 0.96], [0.86, 0.8], [1, 0.5], [0.9, 0.05], [0.72, -0.38], [0.5, -0.72], [0.24, -0.96],
    [0, -1], [-0.24, -0.96], [-0.5, -0.72], [-0.72, -0.38], [-0.9, 0.05], [-1, 0.5]];
  const hull = new Hull({ o: MET[1].base, U: F.u, V: F.v, W: F.w, side, top, front, k: 4, round: { axis: 'u', p: 2.15 },
    profiles: [{ at: -21, pts: key }, { at: 1, pts: key }] });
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
  const side = [[-22.6, 10], [-18, 12.4], [-11, 13.4], [-4.2, 12.4], [-0.8, 9.2], [0, 3], [-0.2, -6], [-1.4, -10.6], [-4.4, -12.8], [-11, -13.6], [-18.4, -12.6], [-23, -9], [-24.4, -2], [-24, 5]];
  const top = [[-24, -7.2], [-18, -8.4], [-10, -8.6], [-3.4, -8], [-0.8, -6], [0.2, -1.6], [0.2, 1.6], [-0.8, 6.2], [-3.4, 8], [-10, 8.6], [-18, 8], [-24, 7], [-25.2, 3], [-25.2, -3]];
  const front = [[-7, 12], [-3.6, 12.9], [0, 13.1], [3.6, 12.9], [7, 12], [8.6, 10], [8.2, 6], [7, 1], [5.8, -4], [4.4, -8.4], [2.8, -11.6], [0, -13.2], [-2.8, -11.6], [-4.6, -8.4], [-6, -4], [-7.2, 1], [-8.4, 6], [-8.8, 10]];
  // coronal section: a wedge with its base dorsal, less narrow plantarly than the intermediate
  const key = [[-0.86, 0.8], [-0.5, 0.97], [0, 1], [0.5, 0.97], [0.86, 0.8], [1, 0.45], [0.92, 0], [0.78, -0.42], [0.58, -0.78], [0.3, -0.98],
    [0, -1], [-0.3, -0.98], [-0.58, -0.78], [-0.78, -0.42], [-0.92, 0], [-1, 0.45]];
  const hull = new Hull({ o: MET[2].base, U: F.u, V: F.v, W: F.w, side, top, front, k: 4, round: { axis: 'u', p: 2.15 },
    profiles: [{ at: -25, pts: key }, { at: 1, pts: key }] });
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
  // lateral (z, y): its dorsal surface lower than the navicular, the plantar tuberosity with the
  // peroneal groove in front of it; a wedge, long medially and short laterally
  const side = [[91.4, 50], [95, 52.6], [100, 52.6], [106, 50.4], [114, 46.2], [122, 40.4], [128, 35], [131.4, 29.6], [131.2, 25], [128.4, 22], [122.4, 21.2], [116.6, 21.6], [112.8, 20.4], [109.6, 19.8], [106.4, 20.6], [103, 23], [99.2, 26.2], [95.6, 29.2], [92.6, 32.4], [91.2, 37], [90.8, 43.6]];
  // dorsoplantar outline: the long medial border, the short lateral border bulging at the
  // tuberosity and notched by the peroneal groove, the oblique distal border for the fourth and
  // fifth metatarsals, the gently convex calcaneal border (no straight sides)
  const top = [[91.4, -9.4], [91.8, -16.6], [93.2, -22.6], [96.4, -25.4], [101, -27.4], [105.6, -28.6], [109.6, -28.6], [113, -28.1], [116.2, -28.2], [119, -28.8], [121.8, -27.6], [125.2, -22], [128.8, -16], [131.2, -11.4], [129.8, -8], [124, -6.6], [116, -7.4], [108, -7.6], [100, -7.6], [94.6, -8.2]];
  const front = [[-8.4, 50], [-13, 49.6], [-18, 47.6], [-25.4, 45], [-31.4, 40.4], [-34.6, 33.4], [-34.2, 26], [-29.8, 20], [-22, 17.4], [-14, 18.6], [-8.6, 24], [-6.6, 32.6], [-6.2, 42.6]];
  // coronal sections (normalised [medial, up]): the medial wall tall (lateral cuneiform and navicular
  // facets), the dorsal surface sloping down laterally, the short rounded lateral border, the plantar
  // surface with the tuberosity ridge (the groove in front of it is carved)
  const sec = [[-1, 0.05], [-0.93, 0.42], [-0.7, 0.62], [-0.3, 0.8], [0.15, 0.94], [0.6, 1], [0.9, 0.9], [1, 0.55], [1, 0.05], [0.96, -0.45],
    [0.8, -0.85], [0.45, -1], [0, -0.98], [-0.45, -0.9], [-0.8, -0.68], [-0.97, -0.34]];
  const hull = new Hull({ ...WORLD, side, top, front, k: 5, round: { axis: 'u', p: 2.2 }, profiles: [{ at: 92, pts: sec }, { at: 131, pts: sec }] });
  // groove for peroneus longus across the plantar surface, in front of the tuberosity
  const groove = new Tube([P(-38, 19.6, 111.4), P(-24, 19.4, 118.6), P(-9, 20.6, 126.4)], [mm(2.3), mm(3.1), mm(2.8)]);
  // the facet for the navicular: the dorsomedial corner of the medial surface, behind the facet for
  // the lateral cuneiform (flattened by the joint carve)
  const navFacet = new Ellipsoid(P(-11.5, 45.4, 104), [mm(4.2), mm(4.4), mm(6.5)], { u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] });
  addBone({
    id: 'cuboid', name: 'Cuboid', group: 'tarsal', kind: 'short',
    parts: [hull, navFacet],
    raw(x, y, z) {
      return smax(smin(hull.d(x, y, z), navFacet.d(x, y, z), mm(2.5)), -groove.d(x, y, z), mm(1.4));
    },
    cortex: { end: mm(0.6) },
    trab: [[-0.3, -0.1, 1], UP],
  });
}

/* ---------- metatarsals ---------- */
/* Stations from the base (t = 0, centre of the articular base) to the head centre (t = 1), in mm:
 * up (dorsal), dn (plantar), wp (medial), wn (lateral) half-extents, dorsal bow cv, exponent n and
 * taper tp (> 0: the section widens dorsally, the wedge of the cuneiform bases). head: half-extents
 * of the head (along the shaft, dorsoplantar, mediolateral). The dorsal width (w (1 + tp)) of the
 * wedge-shaped bases falls off smoothly into the shaft, so the outline has no kink on the
 * dorsoplantar view. */
const MET_SPEC = [
  { name: 'First metatarsal', cortex: 2.6, head: [10.4, 10.6, 10], st: [
    { t: 0, up: 12.2, dn: 16.6, wp: 9.4, wn: 8.6, n: 2.6, tp: -0.05 },
    { t: 0.07, up: 11.8, dn: 15.2, wp: 9, wn: 8.4, n: 2.5 },
    { t: 0.2, up: 9.4, dn: 10.8, wp: 7.9, wn: 6.6, n: 2.2 },
    { t: 0.3, up: 8.3, dn: 8.8, wp: 7.4, wn: 6.6, n: 2.15 },
    { t: 0.42, up: 7.5, dn: 7.5, wp: 7.1, wn: 6.7, n: 2.1 },
    { t: 0.62, up: 7.5, dn: 7.5, wp: 7.3, wn: 7.1, n: 2.1 },
    { t: 0.8, up: 8.8, dn: 9, wp: 8.8, wn: 8.2, n: 2.05 },
    { t: 1, up: 10.2, dn: 10.2, wp: 9.8, wn: 9.2, n: 2 },
  ] },
  { name: 'Second metatarsal', cortex: 2.1, head: [7.6, 8, 5.2], st: [
    { t: 0, up: 11.6, dn: 10.6, wp: 6.6, wn: 6.6, n: 2.8, tp: 0.3 },
    { t: 0.08, up: 10.2, dn: 9.2, wp: 6.2, wn: 6.2, n: 2.6, tp: 0.27 },
    { t: 0.15, up: 8.2, dn: 7.4, wp: 5.65, wn: 5.65, n: 2.45, tp: 0.22 },
    { t: 0.22, up: 6.4, dn: 6, wp: 5.15, wn: 5.15, n: 2.3, tp: 0.165 },
    { t: 0.35, up: 5.3, dn: 5, wp: 4.52, wn: 4.52, n: 2.2, tp: 0.083 },
    { t: 0.45, up: 4.6, dn: 4.4, wp: 4.15, wn: 4.15, n: 2.1, cv: 0.7, tp: 0.036 },
    { t: 0.72, up: 4.7, dn: 4.5, wp: 4, wn: 4, n: 2.1, cv: 0.6 },
    { t: 0.88, up: 6, dn: 6.4, wp: 4.5, wn: 4.5, n: 2.1 },
    { t: 1, up: 7.4, dn: 7.8, wp: 5.1, wn: 5.1, n: 2.2 },
  ] },
  { name: 'Third metatarsal', cortex: 2, head: [7.3, 7.8, 5], st: [
    { t: 0, up: 11, dn: 10, wp: 6.4, wn: 6.4, n: 2.8, tp: 0.28 },
    { t: 0.08, up: 9.6, dn: 8.6, wp: 6, wn: 6, n: 2.6, tp: 0.25 },
    { t: 0.15, up: 7.8, dn: 7.1, wp: 5.45, wn: 5.45, n: 2.45, tp: 0.21 },
    { t: 0.22, up: 6.1, dn: 5.7, wp: 4.98, wn: 4.98, n: 2.3, tp: 0.156 },
    { t: 0.35, up: 5.1, dn: 4.9, wp: 4.38, wn: 4.38, n: 2.2, tp: 0.074 },
    { t: 0.45, up: 4.4, dn: 4.3, wp: 3.98, wn: 3.98, n: 2.1, cv: 0.7, tp: 0.03 },
    { t: 0.72, up: 4.5, dn: 4.4, wp: 3.9, wn: 3.9, n: 2.1, cv: 0.6 },
    { t: 0.88, up: 5.8, dn: 6.2, wp: 4.4, wn: 4.4, n: 2.1 },
    { t: 1, up: 7.1, dn: 7.6, wp: 5, wn: 5, n: 2.2 },
  ] },
  { name: 'Fourth metatarsal', cortex: 1.9, head: [7.1, 7.6, 4.9], st: [
    { t: 0, up: 9.4, dn: 8.8, wp: 6.4, wn: 5.2, n: 2.5, tp: 0.12 },
    { t: 0.08, up: 8.4, dn: 7.8, wp: 5.9, wn: 5, n: 2.4, tp: 0.1 },
    { t: 0.22, up: 5.7, dn: 5.3, wp: 4.5, wn: 4.5, n: 2.3 },
    { t: 0.45, up: 4.2, dn: 4.1, wp: 3.8, wn: 3.8, n: 2.1, cv: 0.6 },
    { t: 0.72, up: 4.3, dn: 4.2, wp: 3.8, wn: 3.8, n: 2.1, cv: 0.5 },
    { t: 0.88, up: 5.7, dn: 6.1, wp: 4.3, wn: 4.3, n: 2.1 },
    { t: 1, up: 6.9, dn: 7.4, wp: 4.9, wn: 4.9, n: 2.2 },
  ] },
  { name: 'Fifth metatarsal', cortex: 1.9, head: [6.8, 7.2, 4.9], st: [
    { t: 0, up: 8.2, dn: 8.2, wp: 6.6, wn: 7.8, n: 2.6 },
    { t: 0.08, up: 7.4, dn: 7.2, wp: 6, wn: 6.4, n: 2.5 },
    { t: 0.22, up: 5, dn: 4.8, wp: 4.6, wn: 4.8, n: 2.3 },
    { t: 0.45, up: 3.9, dn: 3.9, wp: 4.1, wn: 4.2, n: 2.1, cv: 0.5 },
    { t: 0.72, up: 4, dn: 4, wp: 4.1, wn: 4.2, n: 2.1, cv: 0.4 },
    { t: 0.88, up: 5.4, dn: 5.8, wp: 4.4, wn: 4.4, n: 2.1 },
    { t: 1, up: 6.6, dn: 7.1, wp: 4.9, wn: 4.9, n: 2.2 },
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
  // the head: rounded, taller than wide, its plantar condyles reaching lower and back
  const [hu, hv, hw] = S.head;
  const Fh = { u: F.u, v: F.v, w: F.w };
  const head = new Ellipsoid(add(M.head, scale(F.v, mm(-0.3))), [mm(hu), mm(hv), mm(hw)], Fh);
  const condyles = [-1, 1].map((sd) => new Ellipsoid(at(Lh - hu * 0.35, -hv * 0.42, sd * hw * 0.45), [mm(hu * 0.6), mm(hv * 0.55), mm(hw * 0.42)], Fh));
  // the first head's plantar crista: a low median ridge between the two sesamoid grooves (the
  // grooves themselves are carved by the sesamoid joints)
  const crista = k === 0 ? new Ellipsoid(at(Lh - hu * 0.3, -hv * 0.62, 0), [mm(hu * 0.55), mm(hv * 0.42), mm(2.2)], Fh) : null;
  const parts = [shaft, head];
  const extras = [];
  if (k === 0) {
    // plantar-lateral tubercle of the base (peroneus longus) and the medial tubercle (tibialis anterior)
    // each a tapered bulge that fades into the shaft distally (no end cap inside the bone)
    // (the lateral one runs out along the plantar shaft to a point about 28 mm from the base)
    extras.push({ p: new RoundCone(at(3, -11.4, -3.4), at(28, -5.4, -1.2), mm(5), mm(0.3)), k: mm(8) });
    extras.push({ p: new RoundCone(at(3, -8.6, 5.4), at(14, -5.4, 3.6), mm(3.8), mm(1.4)), k: mm(4.5) });
  } else if (k === 4) {
    // the tuberosity (styloid process): a blunt rounded knob flaring back and laterally from the
    // base, 6-8 mm beyond the cuboid face, lateral to the cuboid
    // (a broad, rounded flare: its centre beside the base, its tip blunt, no proximal blade)
    // (its centre lateral to the cuboid's border, so the TMT carve leaves it whole: a rounded knob,
    // not a blade cut flat on its medial side)
    const dT = norm([-0.8, -0.22, -0.56]);
    const FT = perpFrame(dT);
    extras.push({ p: new Ellipsoid(add(M.base, [mm(-7.4), mm(-3.2), mm(-3.2)]), [mm(6.2), mm(5.4), mm(6)], FT), k: mm(6.5) });
  }
  for (const e of extras) parts.push(e.p);
  addBone({
    id: `metatarsal${k + 1}`, name: S.name, group: 'metatarsal', kind: 'long',
    parts,
    raw(x, y, z) {
      let d = smin(shaft.d(x, y, z), head.d(x, y, z), mm(2.5));
      for (const c of condyles) d = smin(d, c.d(x, y, z), mm(3));
      if (crista) d = smin(d, crista.d(x, y, z), mm(2));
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
/* Per phalanx (mm, degrees): yaw and pitch of its axis in the standing rest posture (the proximal
 * phalanges of the lesser toes slightly up, the middle and distal ones down, so the pulp rests on
 * the floor), length, and the full heights and widths of base, shaft and head (distal: tuft). The
 * joint between two phalanges is a grooved trochlea about the mediolateral axis of the proximal head. */
const TOES = [
  {
    name: 'hallux',
    ph: [
      { yaw: 1, pitch: -13, len: 26.6, baseH: 13, baseW: 16, shaftH: 9, shaftW: 11.4, headH: 11, headW: 14.6 },
      { yaw: 1.5, pitch: -9, len: 18.4, baseH: 12, baseW: 14.4, shaftH: 6.8, shaftW: 9.4, tuftH: 5.4, tuftW: 11.8, tuftL: 7 },
    ],
  },
  {
    name: 'second toe',
    ph: [
      { yaw: 0, pitch: -1, len: 24.4, baseH: 10.4, baseW: 9.8, shaftH: 6, shaftW: 6.6, headH: 7.2, headW: 8.4 },
      { yaw: 0, pitch: -15, len: 11, baseH: 7.3, baseW: 8.4, shaftH: 5.2, shaftW: 6, headH: 6, headW: 7 },
      { yaw: 0, pitch: -8, len: 7.6, baseH: 6.4, baseW: 6.6, shaftH: 3.8, shaftW: 4, tuftH: 3.4, tuftW: 5.3, tuftL: 3.4 },
    ],
  },
  {
    name: 'third toe',
    ph: [
      { yaw: -1, pitch: -2.5, len: 22.8, baseH: 10, baseW: 9.4, shaftH: 5.8, shaftW: 6.3, headH: 7, headW: 8.2 },
      { yaw: -1, pitch: -16, len: 9.8, baseH: 7, baseW: 8.1, shaftH: 5, shaftW: 5.8, headH: 5.8, headW: 6.8 },
      { yaw: -1, pitch: -8, len: 7.8, baseH: 6.2, baseW: 6.4, shaftH: 3.7, shaftW: 3.9, tuftH: 3.3, tuftW: 5.1, tuftL: 3.3 },
    ],
  },
  {
    name: 'fourth toe',
    ph: [
      { yaw: -3, pitch: -3.5, len: 21.4, baseH: 9.6, baseW: 9.2, shaftH: 5.6, shaftW: 6.1, headH: 6.8, headW: 8 },
      { yaw: -3, pitch: -21, len: 8.8, baseH: 7.2, baseW: 7.8, shaftH: 4.9, shaftW: 5.6, headH: 5.6, headW: 6.5 },
      { yaw: -3, pitch: -10, len: 7.6, baseH: 6, baseW: 6.2, shaftH: 3.6, shaftW: 3.8, tuftH: 3.2, tuftW: 4.9, tuftL: 3.2 },
    ],
  },
  {
    name: 'fifth toe',
    ph: [
      { yaw: -6, pitch: -4.5, len: 19, baseH: 8.8, baseW: 8.4, shaftH: 5, shaftW: 5.6, headH: 6.6, headW: 7.8 },
      { yaw: -5, pitch: -20, len: 7.2, baseH: 7, baseW: 7.6, shaftH: 5, shaftW: 5.6, headH: 5.4, headW: 6.4 },
      { yaw: -2, pitch: -8, len: 6.6, baseH: 5.8, baseW: 6, shaftH: 3.6, shaftW: 3.7, tuftH: 3.1, tuftW: 4.8, tuftL: 3.1 },
    ],
  },
];
const PH_NAMES = [['proximal', 'Proximal'], ['middle', 'Middle'], ['distal', 'Distal']];
const TOE_JOINTS = []; // per toe: [{ name, centre, radius, kind, gap, frame (of the distal bone), proximal, distal, prevFrame, headW }]

/** One phalanx (mm in P). base: centre of its articular base; gNext: the gap (mm) of the joint at its head. */
function phalanx(id, name, base, P, distal, parent, toeIdx, gNext, prevR = 0, prevSphere = false) {
  const F = perpFrame(dirYP(P.yaw, P.pitch));
  const at = (s, v = 0, w = 0) => add(add(along(base, F.u, mm(s)), scale(F.v, mm(v))), scale(F.w, mm(w)));
  // the base reaches back past the joint surface by the depth of the cup it forms around the head
  // in front of it (a ball for the metatarsal head, a pulley for a phalangeal head); the joint
  // carve hollows it, so the rim wraps the head
  const hw = (prevSphere ? Math.max(P.baseH, P.baseW) : P.baseH) / 2;
  // the rim overlaps the head by no more than about 1.5 mm, so the base is a shallow cup, not a goblet
  const sag = prevR > 0 ? prevR - Math.sqrt(Math.max(0, prevR * prevR - hw * hw * (prevSphere ? 0.85 : 0.7))) : 0;
  const back = Math.min(prevSphere ? 1.9 : 1.4, Math.max(1, 0.6 * sag + 0.5));
  let loft, headC = null, rHead = 0;
  const parts = [];
  const extras = [];
  if (!distal) {
    rHead = mm(P.headH / 2 + gNext / 2); // trochlea mid-surface radius
    const rb = P.headH / 2; // bone radius of the head (mm)
    const sH = P.len - rb; // head centre along the axis
    const T = (s) => (s + back) / (sH + back);
    headC = at(sH);
    // a short (middle) phalanx is a squat spool: broad base, a shallow waist, a bicondylar head; its
    // stations are fractions of the base-to-head distance, so they stay in order however short it is
    const short = P.len < 14;
    loft = short ? new Loft2(at(-back), headC, UP, [
      { t: 0, up: mm(P.baseH * 0.46), dn: mm(P.baseH * 0.54), wp: mm(P.baseW / 2), wn: mm(P.baseW / 2), n: 2.6 },
      { t: T(0.22 * sH), up: mm(P.baseH * 0.42), dn: mm(P.baseH * 0.46), wp: mm(P.baseW * 0.46), wn: mm(P.baseW * 0.46), n: 2.5 },
      { t: T(0.5 * sH), up: mm(P.shaftH * 0.54), dn: mm(P.shaftH * 0.46), wp: mm(Math.max(P.shaftW, 0.7 * P.baseW) / 2), wn: mm(Math.max(P.shaftW, 0.7 * P.baseW) / 2), n: 2.3, cv: mm(0.15) },
      { t: T(0.8 * sH), up: mm((P.shaftH / 2 + rb) / 2), dn: mm((P.shaftH * 0.42 + rb) / 2), wp: mm((Math.max(P.shaftW, 0.7 * P.baseW) + P.headW) / 4), wn: mm((Math.max(P.shaftW, 0.7 * P.baseW) + P.headW) / 4), n: 2.3 },
      { t: 1, up: mm(rb * 0.9), dn: mm(rb), wp: mm(P.headW / 2), wn: mm(P.headW / 2), n: 2.5 },
    ], { side: MEDIAL, capA: mm(1.5), capB: mm(rb) }) : new Loft2(at(-back), headC, UP, [
      { t: 0, up: mm(P.baseH * 0.46), dn: mm(P.baseH * 0.54), wp: mm(P.baseW / 2), wn: mm(P.baseW / 2), n: 2.5 },
      { t: T(0.12 * P.len), up: mm(P.baseH * 0.42), dn: mm(P.baseH * 0.46), wp: mm(P.baseW * 0.45), wn: mm(P.baseW * 0.45), n: 2.4 },
      { t: T(0.32 * P.len), up: mm(P.shaftH * 0.56), dn: mm(P.shaftH * 0.46), wp: mm(P.shaftW * 0.55), wn: mm(P.shaftW * 0.55), n: 2.2 },
      // the narrowest shaft at least 3.5 mm behind the neck station, so the waist is a smooth concave curve
      { t: T(Math.min(0.56 * P.len, sH - rb * 1.1 - 3.5)), up: mm(P.shaftH * 0.52), dn: mm(P.shaftH * 0.42), wp: mm(P.shaftW / 2), wn: mm(P.shaftW / 2), n: 2.2, cv: mm(0.2) },
      { t: T(sH - rb * 1.1), up: mm((P.shaftH / 2 + rb) / 2), dn: mm((P.shaftH * 0.42 + rb) / 2), wp: mm((P.shaftW + P.headW) / 4), wn: mm((P.shaftW + P.headW) / 4), n: 2.2 },
      { t: 1, up: mm(rb * 0.9), dn: mm(rb), wp: mm(P.headW / 2), wn: mm(P.headW / 2), n: 2.4 },
    ], { side: MEDIAL, capA: mm(1.5), capB: mm(rb) });
    // the two condyles of the head, side by side and a little plantar
    for (const s of [-1, 1]) extras.push(new Ellipsoid(at(sH, -rb * 0.06, s * P.headW * 0.2), [mm(rb * 0.92), mm(rb * 0.92), mm(P.headW * 0.29)], F));
    // plantar tubercles of the base (collateral ligaments, plantar plate)
    for (const s of [-1, 1]) extras.push(new Ellipsoid(at(1.6, -P.baseH * 0.22, s * P.baseW * 0.3), [mm(2.6), mm(P.baseH * 0.28), mm(P.baseW * 0.2)], F));
  } else {
    const sT = P.len - P.tuftL / 2;
    const T = (s) => (s + back) / (sT + back);
    loft = new Loft2(at(-back), at(sT), UP, [
      { t: 0, up: mm(P.baseH * 0.46), dn: mm(P.baseH * 0.54), wp: mm(P.baseW / 2), wn: mm(P.baseW / 2), n: 2.5 },
      { t: T(0.18 * P.len), up: mm(P.baseH * 0.36), dn: mm(P.baseH * 0.38), wp: mm(P.baseW * 0.38), wn: mm(P.baseW * 0.38), n: 2.2 },
      // the shaft tapers evenly from the base (no pinched neck under the tuft)
      { t: T(0.52 * P.len), up: mm(P.shaftH / 2), dn: mm(P.shaftH * 0.44), wp: mm(Math.max(P.shaftW, 0.66 * P.baseW) / 2), wn: mm(Math.max(P.shaftW, 0.66 * P.baseW) / 2), n: 2.1 },
      { t: 1, up: mm(P.tuftH * 0.45), dn: mm(P.tuftH * 0.55), wp: mm(P.tuftW * 0.42), wn: mm(P.tuftW * 0.42), n: 2.2 },
    ], { side: MEDIAL, capA: mm(1.5), capB: mm(P.tuftL / 2) });
    // the tuft (ungual tuberosity): a flattened arrowhead wider than the shaft, rounded at the tip,
    // its two ungual spines reaching back along the sides
    extras.push(new Ellipsoid(at(sT, -P.tuftH * 0.08), [mm(P.tuftL * 0.58), mm(P.tuftH * 0.48), mm(P.tuftW * 0.44)], F));
    for (const s of [-1, 1]) extras.push(new Ellipsoid(at(sT - P.tuftL * 0.38, -P.tuftH * 0.12, s * P.tuftW * 0.28), [mm(P.tuftL * 0.42), mm(P.tuftH * 0.38), mm(P.tuftW * 0.22)], F));
  }
  parts.push(loft, ...extras);
  const b = addBone({
    id, name, group: 'phalanx', kind: 'long', parts,
    raw(x, y, z) {
      let d = loft.d(x, y, z);
      for (const e of extras) d = smin(d, e.d(x, y, z), mm(distal ? 1.8 : 1.2));
      return d;
    },
    relief: 0.15,
    reliefWave: 5,
    axis: { a: base, b: at(P.len) },
    // (the canal of a proximal phalanx stays in the shaft, ending well short of the head)
    diaphysis: distal ? [0.4, 0.58] : [0.32, 0.58],
    // middle and distal phalanges are cancellous throughout (no medullary canal)
    noCanal: distal || P.len < 14,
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
    const ph = phalanx(id, name, base, Ph, distal, parent, t, G_IP / MM, (jointR + G / 2) / MM, jointKind === 'sphere');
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
    // under the head, seated 1-1.5 mm into the grooves either side of the crista, a little proximal
    // to the head centre
    const c = add(add(add(M.head, [0, -mm(11.6), 0]), scale(lat, side)), scale(dp, -mm(2.5)));
    const e = new Ellipsoid(c, [r[2], r[1], r[0]], { u: dp, v: UP, w: lat });
    SES.push({ id, centre: c, r });
    addBone({
      id, name, group: 'sesamoid', kind: 'short', parts: [e],
      raw: (x, y, z) => e.d(x, y, z),
      relief: 0.12,
      reliefWave: 4,
      // small, dense bones: a thick shell and close trabeculae, so on the tangential view they read
      // as bright as the head they sit under, not as pale discs
      cortex: { end: mm(0.95) },
      densAdd: 0.45,
      sub: mm(0.8),
      trab: [UP, dp],
    });
  };
  // radii [mediolateral, dorsoplantar, longitudinal]
  // (about 6 mm thick under the facet: an oval in the tangential view, not a flat disc; seated in
  // the grooves with their plantar surfaces where the soft tissue under them stays 8 mm thick)
  mk('sesamoidMedial', 'Medial (tibial) sesamoid', -mm(6.4), [mm(4.7), mm(3.6), mm(6.4)]);
  mk('sesamoidLateral', 'Lateral (fibular) sesamoid', mm(6.6), [mm(3.9), mm(3.4), mm(5.4)]);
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
  return { R, rc, rr, fade: region.fade || FADE };
}

/** Signed distance to a plane (n from A to B), optionally gently curved: S = n.d + 0.5 (k1 a^2 + k2 b^2),
 * a and b along two in-plane axes (a toward up, b across). */
function planeFn(s) {
  const n = norm(s.n);
  const [px, py, pz] = s.p;
  if (!s.curv) return (x, y, z) => (x - px) * n[0] + (y - py) * n[1] + (z - pz) * n[2];
  const F = frame(n, Math.abs(n[1]) > 0.9 ? FWD : UP);
  const e1 = F.v, e2 = F.w;
  const [k1, k2] = s.curv;
  return (x, y, z) => {
    const dx = x - px, dy = y - py, dz = z - pz;
    const a = dx * e1[0] + dy * e1[1] + dz * e1[2];
    const b = dx * e2[0] + dy * e2[1] + dz * e2[2];
    return dx * n[0] + dy * n[1] + dz * n[2] + 0.5 * (k1 * a * a + k2 * b * b);
  };
}
/** Intersection of two signed-distance fields with a round fillet of radius r (exact for planes):
 * the level set at -t has corners of radius r - t, the level set at +t corners of radius r + t. */
function roundMax(a, b, r) {
  const u = a + r > 0 ? a + r : 0, v = b + r > 0 ? b + r : 0;
  return Math.min(-r, Math.max(a, b)) + Math.sqrt(u * u + v * v);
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
    const S = planeFn(s);
    return { S, SB: S, centre: s.p };
  }
  if (s.type === 'cyl') {
    const a = norm(s.axis);
    const [cx, cy, cz] = s.c;
    // s.taper: the radius grows by taper per unit length along +axis (a shallow cone)
    const r = s.r, h = s.h, tp = s.taper || 0;
    const S = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      return Math.sqrt(qx * qx + qy * qy + qz * qz) - r - tp * t;
    };
    const SB = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      const dr = Math.sqrt(qx * qx + qy * qy + qz * qz) - r - tp * t;
      const dh = Math.abs(t) - h;
      const ox = dr > 0 ? dr : 0, oh = dh > 0 ? dh : 0;
      return Math.sqrt(ox * ox + oh * oh) + Math.min(Math.max(dr, dh), 0);
    };
    return { S, SB, centre: s.c };
  }
  if (s.type === 'mortise') {
    // A (talus) lies inside the dome cylinder, lateral to the medial facet and medial to the
    // fibular facet; B (tibia) is outside the dome and medial facet only. Corners filleted (radius k).
    // The dome carries a shallow sagittal groove (the trochlear groove; a matching low ridge on the
    // plafond), depth s.groove, half-width about s.grooveW, centred s.grooveAt along the axis.
    const a = norm(s.axis);
    const [cx, cy, cz] = s.c;
    const r = s.r, k = s.k, gd = s.groove || 0, gw = s.grooveW || 1, g0 = s.grooveAt || 0;
    const bk = s.barrel ? s.barrel.k : 0, bf = s.barrel ? s.barrel.from : 0, bs = s.barrel ? s.barrel.s : 0;
    const bl = s.barrel && s.barrel.latMax ? s.barrel.latMax : Infinity;
    const bm = s.barrel && s.barrel.medMax ? s.barrel.medMax : Infinity;
    const cyl = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      const q = (t - g0) / gw;
      const rr = Math.sqrt(qx * qx + qy * qy + qz * qz);
      // the groove is deepest at the top of the dome and fades toward its front and back ends
      const c = rr > 1e-9 ? (qy > 0 ? qy / rr : 0) : 0;
      const c2 = c * c;
      // side to side the trochlea is a pulley, nearly straight across with the central groove (the
      // plafond a saddle: concave front to back, with the matching low ridge), rounding off only in
      // the last few millimetres before the shoulders (under 0.1 mm at 10 mm from the groove, about
      // 0.5 mm at 13 mm), so an axial slice through the joint cuts the plate in side-to-side bands
      // that open at the sides, never a closed ring inside the tibia or the talus
      // (on the lateral side the rounding stops growing past the talar shoulder, so the plafond does
      // not curve down beyond the talus into a lateral lip of tibia hanging beside the talar shoulder)
      let tb = Math.abs(t - g0) - bf;
      if (t < g0 && tb > bl) tb = bl + (tb - bl) * 0.15;
      // (likewise medially past the malleolar facet, so the faded carve does not reach forward and
      // down into the medial talar neck)
      if (t > g0 && tb > bm) tb = bm + (tb - bm) * 0.15;
      const sb = tb > 0 ? tb * tb : 0;
      return rr - r + gd * Math.exp(-q * q) * c2 * c2 + bk * (t - g0) * (t - g0) + bs * sb;
    };
    const med = planeFn(s.med);
    const lat = planeFn(s.lat);
    const SB = (x, y, z) => roundMax(cyl(x, y, z), med(x, y, z), k);
    const S = (x, y, z) => roundMax(SB(x, y, z), lat(x, y, z), k);
    return { S, SB, centre: s.c };
  }
  if (s.type === 'torus') {
    // A outside the tube (toward the axis), B inside it: on a ball-like A this cuts a groove of
    // transverse radius r along the circle of radius R (the sesamoid grooves of the first head)
    const a = norm(s.axis);
    const [cx, cy, cz] = s.c;
    const R = s.R, r = s.r;
    const S = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      const q = Math.sqrt(qx * qx + qy * qy + qz * qz) - R;
      return r - Math.sqrt(q * q + t * t);
    };
    return { S, SB: S, centre: s.c };
  }
  if (s.type === 'trochlea') {
    const a = norm(s.axis);
    const [cx, cy, cz] = s.c;
    const R = s.r, hw = s.hw, gr = s.groove || 0;
    const S = (x, y, z) => {
      const px = x - cx, py = y - cy, pz = z - cz;
      const t = px * a[0] + py * a[1] + pz * a[2];
      const qx = px - a[0] * t, qy = py - a[1] * t, qz = pz - a[2] * t;
      // nearly cylindrical across the condyles, rounding off at the sides, with a shallow central groove
      const q = t / hw;
      const g = t / (0.32 * hw);
      // (the head is convex across, so in a dorsoplantar view the joint line curves with it)
      const r = R * Math.max(0.5, 1 - 0.45 * q * q) - gr * Math.exp(-g * g);
      return Math.sqrt(qx * qx + qy * qy + qz * qz) - r;
    };
    return { S, SB: S, centre: s.c };
  }
  throw new Error(`unknown joint surface ${s.type}`);
}

function joint(name, A, B, surface, region, G, g = mm(0.3), opts = {}) {
  // opts.noSub: a non-articular contact (the syndesmosis): no subchondral plate under the carve
  // opts.edge: radius of the rounding where this carve meets the bone's surface (default EDGE)
  const j = { name, A: [].concat(A), B: [].concat(B), surface, region, G, g, centre: opts.centre || null, noSub: !!opts.noSub, E: opts.edge || 0 };
  const f = surfaceFns(surface);
  j.S = f.S;
  j.SB = f.SB;
  if (!j.centre) j.centre = f.centre;
  const regB = makeRegion(region);
  const regA = opts.regionA ? makeRegion(opts.regionA) : regB;
  j.R = regB.R;
  JOINTS.push(j);
  for (const id of j.A) byId[id].carves.push({ j, side: 1, S: j.S, R: regA.R, rc: regA.rc, rr: regA.rr, fd: regA.fade });
  for (const id of j.B) byId[id].carves.push({ j, side: -1, S: j.SB, R: regB.R, rc: regB.rc, rr: regB.rr, fd: regB.fade });
  return j;
}

/* --- ankle: one mortise surface (dome cylinder and the medial facet, smoothly joined), the lateral
 * facet with the fibula, the syndesmosis --- */
joint('ankle', 'talus', 'tibia', { type: 'mortise', c: ANKLE_C, axis: ANKLE_AXIS, r: R_DOME, med: MORTISE_MED, lat: MORTISE_LAT, k: MORTISE_FILLET, groove: mm(1.1), grooveW: mm(7), grooveAt: mm(0.5), barrel: { k: 0.0003 / MM, from: mm(10.5), s: 0.06 / MM, latMax: mm(3), medMax: mm(4) } },
  { c: P(2, 82, 63), r: mm(34), planes: [[P(0, 67, 0), [0, -1, 0]]] }, mm(3), mm(0.3),
  // (on the talus the carve stops in front of the malleolar facets: the oblique plane keeps the faded
  // medial facet out of the medial neck below it, where it would cut a notch under the head)
  { regionA: { c: P(1, 78, 62.5), r: mm(28.5), planes: [[P(0, 68.5, 0), [0, -1, 0]], [P(0, 0, 79.5), [0, 0, 1]], [P(0, 70, 79.5), norm([0, -0.5, 1])], [P(0, 0, 45.5), [0, 0, -1]]], fade: mm(1.6) }, centre: ANKLE_C, edge: mm(2.4) });
joint('ankleLateral', 'talus', 'fibula', { type: 'plane', p: MORTISE_LAT.p, n: MORTISE_LAT.n, curv: MORTISE_LAT.curv },
  { c: P(-18.5, 73, 58), r: mm(16), planes: [[P(-11, 0, 0), [1, 0, 0]]] }, mm(3), mm(0.3),
  { regionA: { c: P(-18.5, 72, 58), r: mm(16), planes: [[P(-11, 0, 0), [1, 0, 0]], [P(0, 58.5, 0), [0, -1, 0]]] } });
// syndesmosis: the fibula sits in the tibia's shallow fibular notch (incisura), a wide arc lateral to
// the fibular shaft (radius about 15 mm, 3-4 mm deep between the tubercles) with a narrow, even clear
// space (no cartilage: g = G, and no subchondral plate); the notch fades out up the shaft
// (the notch is deepest about 1 cm above the plafond and runs out gradually both up the shaft and
// down into the lateral corner of the plafond, so its floor projects on the AP as a gently curved,
// slightly oblique line that rounds into the plafond, not a straight seam ending in a square corner)
joint('tibiofibular', 'fibula', 'tibia', { type: 'cyl', c: P(-28.4, 94, 55.6), axis: [0.0167, 0.9995, 0.0278], r: mm(13.8), h: mm(60), taper: 0.09 },
  { c: P(-18, 100, 56), r: mm(24), planes: [[P(0, 85, 0), [0, -1, 0]], [P(-34, 0, 0), [-1, 0, 0]]], fade: mm(6) }, mm(3.2), mm(3.2),
  { regionA: { c: P(-20, 100, 56), r: mm(18), planes: [[P(0, 86, 0), [0, -1, 0]], [P(-26, 0, 0), [-1, 0, 0]]] }, centre: P(-17.8, 98, 58), noSub: true, edge: mm(7) });

/* --- subtalar and talocalcaneonavicular --- */
joint('subtalarPosterior', 'calcaneus', 'talus', { type: 'sphere', c: P(-4, 21, 47), r: mm(37) },
  { c: P(-6, 57, 52), r: mm(18), planes: [[P(0, 0, 68), [0, 0, 1]]] }, mm(2), mm(0.3), { centre: P(-5, 57.5, 52) });
joint('subtalarMiddle', 'calcaneus', 'talus', { type: 'plane', p: P(19, 50.6, 80), n: [-0.12, 1, 0.12] },
  { c: P(15, 50.5, 76), r: mm(16), planes: [[P(1, 0, 0), [-1, 0, 0]]] }, mm(2), mm(0.3));
joint('talocalcaneonavicular', 'talus', 'navicular', { type: 'ellipsoid', c: TALAR_HEAD, r: HEAD_R, F: { u: FC.u, v: FC.v, w: FC.w } },
  { c: col1(14), r: mm(30) }, mm(2), mm(0.3),
  // (on the talus the carve fades out slowly over the neck, so the head blends into the neck with
  // no step)
  // (and it stops short of the middle facet under the neck, which rests on the sustentaculum)
  { regionA: { c: col1(8), r: mm(22), planes: [[col1(-3), scale(U1, -1)], [P(12, 48.6, 87.4), [0, -0.3, -0.954]]], fade: mm(7) }, centre: TALAR_HEAD });
joint('talocalcanealAnterior', 'talus', 'calcaneus', { type: 'ellipsoid', c: TALAR_HEAD, r: HEAD_R, F: { u: FC.u, v: FC.v, w: FC.w } },
  { c: P(6, 49, 90), r: mm(9), planes: [[P(0, 0, 84.5), [0, 0, -1]]] }, mm(2), mm(0.3), { centre: P(6, 49.5, 91) });

/* --- Chopart and midfoot --- */
joint('calcaneocuboid', 'calcaneus', 'cuboid', { type: 'plane', p: P(-13, 43, 93.2), n: [0.2, -0.08, 1], curv: [1 / mm(27), -1 / mm(36)] },
  { c: P(-13, 42.5, 93.2), r: mm(22) }, mm(2), mm(0.3));
joint('naviculocuneiform', 'navicular', ['cuneiformMedial', 'cuneiformIntermediate', 'cuneiformLateral'], { type: 'sphere', c: C_NC, r: R_NC },
  { c: col1(31), r: mm(27), planes: [[col1(18), scale(U1, -1)]] }, mm(2), mm(0.3), { centre: col1(31) });
joint('cuboideonavicular', 'navicular', 'cuboid', { type: 'plane', p: P(-7.6, 49, 104), n: [-0.92, -0.38, 0.1] },
  { c: P(-7.6, 49, 104), r: mm(9) }, mm(2.2), mm(2.2));
const PL = (p, n) => ({ type: 'plane', p, n });
joint('intercuneiform12', 'cuneiformMedial', ['cuneiformIntermediate', 'metatarsal2'], PL(P(16.4, 47, 128), [-1, 0.38, 0.05]),
  { c: P(16.4, 46, 130), r: mm(18), planes: [[P(0, 0, 144), [0, 0, 1]]] }, mm(1.8), mm(0.3), { centre: P(16.4, 48, 127) });
joint('intercuneiform23', ['cuneiformIntermediate', 'metatarsal2'], ['cuneiformLateral', 'metatarsal3'], PL(P(3, 46, 128), [-1, -0.22, 0.08]),
  { c: P(3, 46, 130), r: mm(17), planes: [[P(0, 0, 143), [0, 0, 1]]] }, mm(1.8), mm(0.3), { centre: P(3, 47, 127) });
joint('cuneocuboid', ['cuneiformLateral', 'metatarsal3'], ['cuboid', 'metatarsal4'], PL(P(-11.6, 40, 122), [-1, -0.26, 0.1]),
  { c: P(-11.6, 39, 125), r: mm(16), planes: [[P(0, 0, 141), [0, 0, 1]]] }, mm(1.9), mm(0.3), { centre: P(-11.6, 40, 120) });
// the first metatarsal base meets the second along an oblique surface that runs on into the lateral
// border of the shaft (the flare of the base, without a step on the dorsoplantar view); the surface
// turns slightly laterally toward the head, so the cut leaves the shaft tangentially
joint('intermetatarsal12', 'metatarsal1', 'metatarsal2', PL(P(16, 40, 140), [-1, 0.1, -0.05]),
  { c: P(16, 40, 141), r: mm(14), planes: [[P(0, 0, 150), [0, 0, 1]]], fade: mm(7) }, mm(1.4), mm(1.4), { centre: P(16, 40, 140), edge: mm(4) });
joint('intermetatarsal34', 'metatarsal3', 'metatarsal4', PL(P(-9.8, 36, 138.5), [-1, 0.15, 0.08]),
  { c: P(-9.8, 36, 139), r: mm(9), planes: [[P(0, 0, 146), [0, 0, 1]]], fade: mm(5) }, mm(1.8), mm(0.3), { edge: mm(2.5) });
joint('intermetatarsal45', 'metatarsal4', 'metatarsal5', PL(P(-21.2, 29, 133), [-1, -0.3, -0.1]),
  { c: P(-21.2, 29, 133), r: mm(8.5), planes: [[P(0, 0, 140), [0, 0, 1]]], fade: mm(5) }, mm(1.8), mm(0.3), { edge: mm(2.5) });
joint('intermetatarsal23', 'metatarsal2', 'metatarsal3', PL(P(3, 40, 141), [-1, 0.12, 0.08]),
  { c: P(3, 40, 142), r: mm(8), planes: [[P(0, 0, 148), [0, 0, 1]]], fade: mm(5) }, mm(1.8), mm(0.3), { edge: mm(2.5) });

/* --- tarsometatarsal --- */
const metDir = (k) => norm(sub(MET[k].head, MET[k].base));
joint('tmt1', 'cuneiformMedial', 'metatarsal1', { type: 'plane', p: col1(58), n: U1, curv: [-1 / mm(60), 0] },
  { c: col1(58), r: mm(24) }, mm(2), mm(0.3));
// the second and third TMT joints are gently curved and turned a few degrees, so their lines are not
// straight bars on any view
const turnY = (v, a) => norm([v[0] * Math.cos(deg(a)) + v[2] * Math.sin(deg(a)), v[1], -v[0] * Math.sin(deg(a)) + v[2] * Math.cos(deg(a))]);
joint('tmt2', 'cuneiformIntermediate', 'metatarsal2', { type: 'plane', p: along(MET[1].base, metDir(1), -mm(1)), n: turnY(metDir(1), 5), curv: [-1 / mm(45), -1 / mm(70)] },
  { c: MET[1].base, r: mm(15) }, mm(2), mm(0.3));
joint('tmt3', 'cuneiformLateral', 'metatarsal3', { type: 'plane', p: along(MET[2].base, metDir(2), -mm(1)), n: turnY(metDir(2), -4), curv: [-1 / mm(45), -1 / mm(70)] },
  { c: MET[2].base, r: mm(15) }, mm(2), mm(0.3));
// the styloid process of the fifth metatarsal lies lateral to the cuboid: the joint stops at the
// cuboid's lateral edge so the process keeps its blunt round end
joint('tmt45', 'cuboid', ['metatarsal4', 'metatarsal5'], { type: 'plane', p: P(-21, 30, 128.6), n: [-0.42, -0.1, 0.9], curv: [0, -1 / mm(90)] },
  { c: P(-21, 29, 128), r: mm(17), planes: [[P(-28, 0, 0), [-1, 0, 0]]], fade: mm(3) }, mm(2), mm(0.3), { edge: mm(2) });

/* --- metatarsophalangeal, sesamoid and interphalangeal --- */
for (let t = 0; t < 5; t++) {
  for (const J of TOE_JOINTS[t]) {
    const F = J.frame;
    if (J.kind === 'sphere') {
      joint(`${J.name}${t + 1}`, J.proximal, J.distal, { type: 'sphere', c: J.centre, r: J.radius },
        { c: along(J.centre, F.u, J.radius * 0.7), r: J.radius * 1.35 }, J.gap, mm(0.3),
        { regionA: { c: along(J.centre, F.u, J.radius * 0.6), r: J.radius * 1.25, planes: [[along(J.centre, MET_FRAMES[t].u, -J.radius * 0.15), scale(MET_FRAMES[t].u, -1)]] } });
    } else {
      joint(`${J.name}${t + 1}`, J.proximal, J.distal, { type: 'trochlea', c: J.centre, axis: J.prevFrame.w, r: J.radius, hw: J.headW * 0.62, groove: J.radius * 0.08 },
        { c: along(J.centre, F.u, J.radius * 0.8), r: J.radius * 1.7 }, J.gap, mm(0.3),
        { regionA: { c: along(J.centre, J.prevFrame.u, J.radius * 0.5), r: J.radius * 1.5, planes: [[along(J.centre, J.prevFrame.u, -J.radius * 0.2), scale(J.prevFrame.u, -1)]] } });
    }
  }
}
// each sesamoid glides in its own groove of the plantar head (about 8 mm wide and 2 mm deep),
// the two grooves separated by the crista: a torus about the head's transverse axis
for (const S of SES) {
  const dirS = norm(sub(S.centre, MET[0].head));
  const Fm = MET_FRAMES[0];
  const ws = dot(sub(S.centre, MET[0].head), Fm.w);
  const rT = mm(7);
  joint(`${S.id}Facet`, 'metatarsal1', S.id, { type: 'torus', c: along(MET[0].head, Fm.w, ws), axis: Fm.w, R: MET[0].rh - mm(2.3) + rT, r: rT },
    { c: along(MET[0].head, dirS, MET[0].rh), r: mm(8.5) }, mm(1.6), mm(0.3), { centre: along(MET[0].head, dirS, MET[0].rh - mm(1.5)) });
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

/** Radius of the rounding where a joint carve meets the bone's own surface. */
const EDGE = mm(1.2);
/** Scratch shared by the evaluators (no allocation in the hot path). */
const SCR = { dO: 0, art: -1, dRaw: 0, dNoClip: 0 };

/** Osseous signed distance at a rest-frame point; also sets SCR.dO (articular, with cartilage) and
 * SCR.art (the binding carve value, for the subchondral plate). */
function evalRest(b, x, y, z) {
  const r = b.raw(x, y, z);
  let dB = r, dO = r, art = -1;
  // the margin where a carve leaves the bone's own surface is rounded (radius about EDGE), so no
  // articular rim is a knife edge
  const E = EDGE;
  const C = b.carves;
  for (let i = 0; i < C.length; i++) {
    const c = C[i];
    const rc = c.rc;
    const dx = x - rc[0], dy = y - rc[1], dz = z - rc[2];
    const fd = c.fd;
    const lim = c.rr + 4 * fd;
    if (dx * dx + dy * dy + dz * dz > lim * lim) continue;
    const reg = c.R(x, y, z);
    if (reg < -4 * fd) continue;
    const fade = reg >= 0 ? 0 : (reg * reg) / (2 * fd);
    const S = c.side * c.S(x, y, z) - fade;
    const cB = S + c.j.G / 2;
    const cO = S + c.j.g / 2;
    const Ej = c.j.E || E;
    let e = Ej - Math.abs(cB - dB);
    dB = (cB > dB ? cB : dB) + (e > 0 ? (e * e * 0.25) / Ej : 0);
    e = Ej - Math.abs(cO - dO);
    dO = (cO > dO ? cO : dO) + (e > 0 ? (e * e * 0.25) / Ej : 0);
    if (!c.j.noSub && cB > art) art = cB;
  }
  SCR.dNoClip = dB;
  if (b.clip) {
    // the model ends at the clip plane; the bone's own surface (and cortex) ignores it
    const c = b.clip.d(x, y, z);
    if (c > dB) dB = c;
    if (c > dO) dO = c;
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

/** Trabecular texture 0..1 at a rest point: an open lattice of plates and rods (the walls of
 * cells about 1.3 mm across) over two families of streaks, each at most about twice as long along
 * one of the bone's main trabecular directions as across it, and a fine grain. In the calcaneus the
 * streaks follow the two fans: compressive trabeculae radiating from under the posterior facet,
 * tensile arcs along the sole. h (optional): the sampling step of the caller, for band limiting.
 * Deterministic (seeded per bone). */
function trabecular(b, x, y, z, h = 0) {
  const s = b.seed;
  const F1 = b.trabF[0], F2 = b.trabF[1];
  const kS = band(170, h), kC = band(200, h), kG = band(420, h);
  let v = 0.5 + 0.08 * vnoise(x * 30, y * 30, z * 30, s + 3);
  if (kS > 0) {
    let n1, n2;
    if (b.fan) {
      // polar coordinates in the sagittal plane: streaks along the radius from the facet (fanning
      // out toward the tuberosity and the anterior process) and along arcs about a centre above
      const f = b.fan;
      const ay = y - f.c[1], az = z - f.c[2];
      const r1 = Math.sqrt(ay * ay + az * az);
      const t1 = Math.atan2(az, -ay);
      n1 = vnoise(r1 * 85, t1 * f.r1 * 170, x * 170, s);
      const by = y - f.c2[1], bz = z - f.c2[2];
      const r2 = Math.sqrt(by * by + bz * bz);
      const t2 = Math.atan2(bz, -by);
      n2 = vnoise(r2 * 170, t2 * f.r2 * 85, x * 170, s + 1);
    } else {
      n1 = vnoise(
        (x * F1.u[0] + y * F1.u[1] + z * F1.u[2]) * 85,
        (x * F1.v[0] + y * F1.v[1] + z * F1.v[2]) * 170,
        (x * F1.w[0] + y * F1.w[1] + z * F1.w[2]) * 170, s);
      n2 = vnoise(
        (x * F2.u[0] + y * F2.u[1] + z * F2.u[2]) * 85,
        (x * F2.v[0] + y * F2.v[1] + z * F2.v[2]) * 170,
        (x * F2.w[0] + y * F2.w[1] + z * F2.w[2]) * 170, s + 1);
    }
    v += kS * (0.4 * n1 + 0.28 * n2);
  }
  if (kC > 0) {
    // the lattice: dense on the cell walls, open marrow spaces inside the cells
    const gap = worleyGap(x * 200, y * 200, z * 200, s + 4);
    const wall = gap < 0.32 ? 1 - gap / 0.32 : 0;
    v += kC * 0.36 * (wall * wall * (3 - 2 * wall) - 0.3);
  }
  if (kG > 0) v += kG * 0.2 * vnoise(x * 420, y * 420, z * 420, s + 2);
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
    const [ra, rb] = b.cortexRamp || [0.14, 0.06];
    wdia = b.cortexSpan ? smoothstep(b.cortexSpan[0], b.cortexSpan[1], s)
      : smoothstep(d0 - ra, d0 + rb, s) * (1 - smoothstep(d1 - rb, d1 + ra, s));
    t = b.cortex.end + (b.cortex.mid - b.cortex.end) * wdia;
  } else {
    t = b.cortex.end;
    // thicker cortex under the weight-bearing tuberosity and at the Achilles insertion
    if (b.id === 'calcaneus') t += mm(0.6) * Math.max(smoothstep(mm(26), mm(17), y), smoothstep(mm(16), mm(8), z));
  }
  // subchondral plate: where a joint carve is (nearly) the binding surface
  const ws = smoothstep(dB - (b.subRamp ?? mm(1.2)), dB - mm(0.05), art);
  if (ws > 0) t = Math.max(t, b.sub * ws);
  if (depth < t) {
    out.tex = 1;
    return TISSUES.cortical;
  }
  const tex = trabecular(b, x, y, z, out.h || 0);
  let dens = tex;
  let wm = wdia;
  if (b.kind === 'long' && !b.noCanal) {
    // the medullary canal ends in a funnel: deep inside, the canal reaches further toward the joint
    // than next to the cortex, and its end is irregular (no flat boundary across the bone)
    const s = axialS(b, x, y, z);
    const [d0, d1] = b.diaphysis;
    const rel = Math.min(1, depth / (b.canal ?? mm(6)));
    const cf = b.canalFade ?? 0.14;
    const sM = s + 0.26 * (rel - 0.45) + (b.canalNoise ?? (cf > 0.14 ? 0.12 : 0.08)) * vnoise(x * 28, y * 28, z * 28, b.seed + 9);
    wm = smoothstep(d0 - cf, d0 + 0.06, sM) * (1 - smoothstep(d1 - 0.06, d1 + 0.14, sM));
  } else if (b.noCanal) wm = 0;
  if (wm > 0.02) {
    // trabeculae thin out continuously towards the medullary canal of the diaphysis, which holds
    // fatty marrow only (no threshold contour: the density itself goes to zero)
    const f = (1 - wm) * (1 - wm);
    dens = tex * f;
    if (dens < 0.03) {
      out.tex = 0;
      return TISSUES.marrow;
    }
  }
  if (art > -mm(7) && !b.noSubDense) {
    // subchondral bone: the trabeculae thicken toward an articular plate over 2-3 mm, so a slice that
    // cuts the plate obliquely brightens gradually (no crisp band or ring inside the bone)
    const da = -art - t;
    if (da > 0) dens = Math.min(1, dens + 0.3 * Math.exp(-da / mm(1.6)));
  }
  if (b.scar) {
    // physeal scar: a faint, slightly wavy dense line across the metaphysis
    const ys = b.scar.y + mm(1.2) * Math.sin(x * 260 * 0.21) + mm(0.8) * Math.sin(z * 260 * 0.17);
    const q = (y - ys) / mm(0.7);
    dens = Math.min(1, dens + b.scar.amp * Math.exp(-q * q));
  }
  if (b.densAdd) dens = Math.min(1, dens + b.densAdd);
  if (b.id === 'calcaneus') {
    // the normal sparse "neutral triangle" under the angle of Gissane: fewer trabeculae, no margin
    const nx = (z - mm(68)) / mm(18), ny = (y - mm(40)) / mm(12);
    const w = Math.max(0, 1 - nx * nx - ny * ny);
    dens *= 1 - 0.75 * w * w * (3 - 2 * w);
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
  lm('fibulaRetromalleolarGroove', 'fibula', surfacePoint('fibula', [-27.5, 85, 56], [0, 0, -1]));
  lm('medialMalleolusAnterior', 'tibia', surfacePoint('tibia', [26, 80, 62], [0, 0, 1]));
  lm('medialMalleolusPosterior', 'tibia', surfacePoint('tibia', [26, 80, 62], [0, 0, -1]));
  lm('tibiaRetromalleolarGroove', 'tibia', surfacePoint('tibia', [23.5, 90, 60], [0, 0, -1])); // tibialis posterior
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
  // (the plantar surfaces under the medial and lateral processes, where the plantar fascia,
  // abductor hallucis and abductor digiti minimi arise: below each process rather than at its bulge)
  lm('medialCalcanealTubercle', 'calcaneus', surfacePoint('calcaneus', [7.1, 26, 19.7], [0, -1, 0]));
  lm('lateralCalcanealTubercle', 'calcaneus', surfacePoint('calcaneus', [-16.8, 26, 21.8], [0, -1, 0]));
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
  lm('cuboidPeronealGrooveLateral', 'cuboid', surfacePoint('cuboid', [-26, 30, 116], [0, -1, 0]));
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
  // (u, v, w) with w medial is a left-handed frame on the right foot. A right-hand turn about +w takes
  // u (forward) toward -v (plantar) = plantarflexion; about +v it takes u toward +w (medial), so lat
  // uses the opposite sign; about +u it takes v toward -w (dorsum lateral), so rot does too.
  if (a.rot) R = mul(axisAngle(F.u, -a.rot), R);
  if (a.lat) R = mul(axisAngle(F.v, -a.lat), R);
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
      const dRaw = SCR.dNoClip;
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
  /** Signed distance to posed bone i's outer shell before its joint carves: continuous at any
   * distance (the carves act only near their joints), for fields offset well away from the bone. */
  const shellSDF = (i, x, y, z) => {
    const Pb = posed[i];
    let best = Infinity;
    for (let f = 0; f < Pb.frags.length; f++) {
      const I = Pb.frags[f].inv;
      let qx = x, qy = y, qz = z;
      if (!I.id) {
        qx = I.r0 * x + I.r1 * y + I.r2 * z + I.t0;
        qy = I.r3 * x + I.r4 * y + I.r5 * z + I.t1;
        qz = I.r6 * x + I.r7 * y + I.r8 * z + I.t2;
      }
      const d = Pb.b.raw(qx, qy, qz);
      if (d < best) best = d;
    }
    return best;
  };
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
    shellSDF,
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
