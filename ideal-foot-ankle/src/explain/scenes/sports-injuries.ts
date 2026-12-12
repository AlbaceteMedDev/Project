import type { XScene } from '../types';

/*
  The outer side of a right foot and lower leg, toes to the right, skin see-through, caught at
  push-off in a running stride: heel up, toes still on the floor. A map of where sports injuries
  happen, not a close-up of one.

  Drawn first standing (30 units per centimetre, floor at y = 600, foot 26 cm long, leg cut 20 cm
  above the floor) and then posed: the foot turns 30 degrees about a point under the ball of the
  foot, so the heel rises about 9 cm and the toes stay flat; the leg turns 15 degrees back about the
  centre of the talar dome, so the ankle points down by 15 degrees and the shin leans forward.
  Standard adult proportions, simplified: heel bone about 8 cm long and 4.5 cm tall; talar dome
  radius about 2 cm; outer ankle bone (lateral malleolus, the lower end of the fibula) ending about
  5 cm above the floor; fifth metatarsal about 7 cm; the second metatarsal the longest. The first
  metatarsal and the inner toes are hidden behind the outer ones and left out.

  Structures: the outer ankle ligaments (the anterior talofibular ligament from the front of the
  fibula tip to the neck of the talus, and the calcaneofibular ligament from the tip down and back to
  the heel bone), the Achilles tendon to the back of the heel bone, the plantar fascia from the
  underside of the heel bone to the bases of the toes, and the metatarsals.

  State b marks the injuries the service page names: a sprain of the outer ankle ligaments (most
  sprains are roll-in injuries to these ligaments; Tiemstra 2012), Achilles tendinitis, plantar
  fasciitis, and a stress fracture (Patel et al. 2011), drawn in the second metatarsal, a common
  site among the long bones behind the toes. The page's two kinds of injury, sudden and overuse, and the
  balance of load and recovery follow Soligard et al. (2016).
*/
type P = [number, number];
type Frame = 'L' | 'F' | 'W'; // leg, foot, world (toes and floor)
type T = [number, number, Frame];
const r1 = (n: number) => Math.round(n * 10) / 10;

const AXIS: P = [230, 405]; // centre of the talar dome, the ankle's turning point
const BALL: P = [685, 588]; // under the ball of the foot, where the foot turns as the heel lifts
const ANKLE = -15;
const LIFT = 30;

function rot([x, y]: P, deg: number, [cx, cy]: P): P {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
}
/** From the standing drawing to the push-off pose. */
function pose(p: P, f: Frame): P {
  if (f === 'W') return p;
  const q = f === 'L' ? rot(p, ANKLE, AXIS) : p;
  return rot(q, LIFT, BALL);
}
const posed = (pts: P[], f: Frame) => pts.map((p) => pose(p, f));
const mixed = (pts: T[]) => pts.map(([x, y, f]) => pose([x, y], f));

/** Smooth path through points (Catmull-Rom as cubic Beziers). */
function smooth(pts: P[], closed = true): string {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return closed ? `${d} Z` : d;
}
/** A closed shape whose first and last points are joined by a straight cut (the top of the leg). */
const cutShape = (pts: P[]) => `${smooth(pts, false)} Z`;

/** A band (tendon, ligament, fascia) around a centre line, half-width w (one value or one per point). */
function band(pts: P[], w: number | number[]): string {
  const ws = typeof w === 'number' ? pts.map(() => w) : w;
  const left: P[] = [];
  const right: P[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    left.push([p[0] + nx * ws[i], p[1] + ny * ws[i]]);
    right.push([p[0] - nx * ws[i], p[1] - ny * ws[i]]);
  });
  return smooth([...left, ...right.reverse()]);
}
const pt = (x: number, y: number, f: Frame) => pose([x, y], f).map(Math.round) as P;

// ---- Skin --------------------------------------------------------------------------------------
const skinPts = mixed([
  [50, 0, 'L'], [72, 100, 'L'], [92, 190, 'L'], [102, 270, 'L'], [106, 340, 'L'],
  [106, 400, 'F'], [96, 450, 'F'], [92, 500, 'F'], [100, 545, 'F'], [122, 578, 'F'], [165, 596, 'F'],
  [260, 600, 'F'], [380, 600, 'F'], [500, 600, 'F'], [600, 600, 'F'],
  [690, 601, 'W'], [780, 601, 'W'], [860, 600, 'W'], [884, 592, 'W'], [886, 578, 'W'], [866, 566, 'W'],
  [820, 560, 'W'], [770, 556, 'W'], [732, 552, 'W'],
  [690, 540, 'F'], [640, 524, 'F'], [560, 494, 'F'], [480, 462, 'F'], [420, 436, 'F'], [370, 410, 'F'], [345, 385, 'F'],
  [334, 340, 'L'], [326, 260, 'L'], [322, 150, 'L'], [322, 0, 'L'],
]);
const skinLine = smooth(skinPts, false);
const skinFill = `${skinLine} Z`;
const legCut = `M${skinPts[skinPts.length - 1].map(r1).join(',')} L${skinPts[0].map(r1).join(',')}`;

// ---- Leg (standing drawing, leg frame) ---------------------------------------------------------
const tibia = cutShape(posed([
  [292, 0], [292, 150], [296, 260], [302, 320], [304, 346], [296, 358], [282.9, 360.6], [259.2, 342.5], [230, 336],
  [200.8, 342.5], [177.1, 360.6], [172, 350], [180, 300], [188, 200], [190, 100], [192, 0],
], 'L'));
const fibula = cutShape(posed([
  [206, 0], [212, 100], [222, 220], [236, 300], [250, 360], [254, 400], [244, 430], [224, 447], [204, 442],
  [188, 424], [180, 390], [182, 330], [190, 240], [188, 100], [178, 0],
], 'L'));
const calf = cutShape(posed([
  [176, 0], [182, 60], [170, 130], [140, 190], [120, 215], [100, 180], [78, 100], [56, 0],
], 'L'));

// ---- Foot (standing drawing, foot frame) -------------------------------------------------------
const talus = smooth(posed([
  [176.8, 367.7], [202.5, 346.1], [230, 340], [257.5, 346.1], [283.2, 367.7], [312, 385], [340, 398], [354, 414],
  [347, 432], [326, 440], [298, 442], [270, 448], [242, 447], [214, 438], [188, 426], [174, 405],
], 'F'));
const dome = smooth(posed([[180, 365], [202.5, 346.1], [230, 340], [257.5, 346.1], [281, 364]], 'F'), false);
const calcaneus = smooth(posed([
  [118, 445], [108, 470], [106, 505], [114, 540], [135, 560], [170, 564], [230, 557], [290, 546], [330, 536],
  [348, 520], [352, 495], [345, 478], [320, 470], [292, 468], [268, 458], [245, 448], [215, 440], [185, 444],
  [155, 452], [130, 442],
], 'F'));
const fatPad = smooth(posed([
  [112, 550], [140, 563], [180, 566], [230, 558], [250, 575], [220, 594], [165, 597], [125, 584],
], 'F'));
const navicular = smooth(posed([[354, 400], [382, 396], [400, 412], [400, 452], [382, 463], [358, 457], [352, 432]], 'F'));
const cuneiform = smooth(posed([[402, 422], [440, 420], [455, 440], [452, 478], [406, 480], [400, 452]], 'F'));
const cuboid = smooth(posed([[350, 478], [396, 472], [440, 484], [448, 520], [440, 548], [400, 556], [360, 548], [348, 520]], 'F'));
const met2 = smooth(posed([
  [440, 440], [468, 436], [540, 470], [620, 510], [690, 542], [710, 552], [714, 567], [702, 574], [684, 568],
  [612, 532], [535, 494], [466, 468], [440, 460],
], 'F'));
const met3 = smooth(posed([
  [455, 462], [480, 458], [545, 488], [615, 522], [668, 545], [688, 555], [692, 570], [680, 577], [662, 572],
  [610, 545], [540, 512], [478, 490], [455, 482],
], 'F'));
const met4 = smooth(posed([
  [452, 492], [478, 488], [540, 512], [605, 536], [652, 553], [668, 560], [672, 574], [660, 582], [645, 578],
  [600, 560], [535, 537], [475, 520], [452, 512],
], 'F'));
const met5 = smooth(posed([
  [440, 528], [470, 524], [520, 538], [575, 552], [622, 563], [640, 566], [650, 578], [644, 590], [628, 592],
  [575, 580], [515, 568], [468, 566], [440, 568], [428, 560], [430, 544],
], 'F'));
// Little toe, on the floor (world frame).
const toe5 = [
  band([[664, 563], [694, 582]], 8),
  band([[700, 585], [716, 590]], 6.5),
  band([[722, 592], [736, 594]], 5.5),
];
// Big toe, behind the little toe (its metatarsal is hidden behind the others).
const toe1 = [band([[716, 580], [786, 584]], 11), band([[794, 584], [858, 587]], 9.5)];

// ---- Soft tissue -------------------------------------------------------------------------------
// The tendon starts inside the lower calf muscle and runs down to the back of the heel bone.
const achillesLine = mixed([[104, 110, 'L'], [108, 180, 'L'], [112, 250, 'L'], [116, 330, 'L'], [118, 400, 'F'], [116, 450, 'F'], [114, 490, 'F']]);
const achilles = band(achillesLine, [3, 8, 9, 9, 9, 11, 12]);
const fasciaLine = mixed([[150, 566, 'F'], [250, 574, 'F'], [380, 582, 'F'], [520, 588, 'F'], [630, 592, 'F'], [684, 597, 'W'], [722, 597, 'W']]);
const fascia = band(fasciaLine, [6, 5, 4, 4, 4, 3.5, 3]);
// Outer ankle ligaments: each joins the fibula (leg frame) to a foot bone (foot frame).
const atfl = smooth(mixed([[244, 402, 'L'], [252, 424, 'L'], [302, 438, 'F'], [298, 416, 'F']]));
const cfl = smooth(mixed([[216, 438, 'L'], [230, 444, 'L'], [202, 507, 'F'], [188, 501, 'F']]));

// ---- State b -----------------------------------------------------------------------------------
const sprain = smooth(mixed([[244, 400, 'L'], [254, 426, 'L'], [272, 432, 'F'], [270, 408, 'F']]));
const sprainTalus = smooth(mixed([[284, 412, 'F'], [288, 436, 'F'], [304, 440, 'F'], [300, 414, 'F']]));
// About 2 to 6 cm above where the tendon attaches (it ends at y = 490, the attachment's upper edge near 470).
const achSore = band(mixed([[112, 290, 'L'], [116, 340, 'L'], [118, 400, 'F'], [117, 428, 'F']]), [9, 12, 12, 9]);
const fasciaSore = band(mixed([[140, 564, 'F'], [190, 570, 'F'], [240, 574, 'F']]), [8, 8, 6]);
const crack = smooth(mixed([[606, 506, 'F'], [614, 514, 'F'], [608, 520, 'F'], [618, 530, 'F']]), false);

const at = {
  tibia: pt(242, 150, 'L'),
  fibTip: pt(222, 418, 'L'),
  atfl: pt(275, 420, 'F'),
  achilles: pt(108, 180, 'L'),
  achSore: pt(116, 355, 'L'),
  calc: pt(240, 510, 'F'),
  fascia: pt(420, 584, 'F'),
  fasciaSore: pt(190, 570, 'F'),
  met5: pt(560, 558, 'F'),
  crack: pt(612, 518, 'F'),
  calf: pt(130, 120, 'L'),
  // Markers beside small structures, so they do not hide them.
  mAtfl: pt(300, 470, 'F'),
  mAchilles: pt(112, 270, 'L'),
  mMets: pt(520, 625, 'F'),
  mFascia: pt(200, 628, 'F'),
  mCrack: pt(640, 500, 'F'),
};

const scene: XScene = {
  slug: 'sports-injuries',
  kind: 'inside',
  view: [30, -270, 980, 950],
  tile: [120, 40, 855, 570],
  viewName: 'the outer side of the right foot and lower leg pushing off in a stride, skin see-through',
  states: { a: 'Healthy foot in a stride', b: 'Common sports injuries' },
  alt: {
    a: 'A foot pushing off the floor, heel raised and toes flat: the calf pulls up on the heel bone through the Achilles tendon, ligaments hold the outer ankle, a band runs under the sole to the toes, and the long bones of the forefoot carry the load.',
    b: 'Four places glow orange: a torn ligament at the front of the outer ankle bone, a sore stretch of the Achilles tendon above the heel, the start of the band under the heel, and a fine crack in one of the long bones behind the toes.',
  },
  labels: [
    { text: 'Calf muscles', at: at.calf, to: [236, -120], anchor: 'end' },
    { text: 'Achilles tendon', at: at.achilles, to: [236, 40], anchor: 'end' },
    { text: 'Heel bone', at: at.calc, to: [180, 255], anchor: 'end' },
    { text: 'Shin bone (tibia)', at: at.tibia, to: [660, -120] },
    { text: 'Outer ankle bone', at: at.fibTip, to: [660, 20] },
    { text: 'Outer ankle ligaments', at: at.atfl, to: [660, 140] },
    { text: 'Long foot bones (metatarsals)', at: at.met5, to: [600, 660], anchor: 'middle' },
    { text: 'Plantar fascia', at: at.fascia, to: [330, 660], anchor: 'middle' },
  ],
  points: [
    { state: 'a', at: at.mAchilles, text: 'Every stride, jump and landing sends force through the foot and ankle. At push-off the calf pulls the heel up through the Achilles tendon.' },
    { state: 'a', at: at.mAtfl, text: 'Ligaments on the outer side of the ankle hold it steady as you land, cut and turn.' },
    { state: 'a', at: at.mMets, text: 'The long bones behind the toes (metatarsals) take the load as you push off. A strong band (plantar fascia) runs under the sole from the heel to the toes.' },
    { state: 'b', at: at.mAtfl, text: 'Sudden injury: a twist or awkward landing can stretch or tear the outer ankle ligaments in a moment. This is a sprain.' },
    { state: 'b', at: at.achSore, text: 'Overuse at the back of the heel: the Achilles tendon can become sore and stiff (Achilles tendinitis), often worst in the morning.' },
    { state: 'b', at: at.mFascia, text: 'Overuse under the heel: plantar fasciitis. Overuse injuries build when tissue is loaded faster than it can recover: more miles, a new surface or new shoes.' },
    { state: 'b', at: at.mCrack, text: 'A stress fracture is a small crack from repeated load, often in a long bone behind the toes. The pain sits in one spot, and it may not show on an early X-ray.' },
  ],
  sources: [
    'Soligard T, Schwellnus M, Alonso JM, et al. How much is too much? (Part 1) International Olympic Committee consensus statement on load in sport and risk of injury. Br J Sports Med. 2016;50(17):1030-1041.',
    'Patel DS, Roth M, Kapil N. Stress fractures: diagnosis, treatment, and prevention. Am Fam Physician. 2011;83(1):39-46.',
    'Tiemstra JD. Update on acute ankle sprains. Am Fam Physician. 2012;85(12):1170-1176.',
  ],
  art: `
<path class="x-ground" d="M60,602 L990,602"/>
<path class="x-skin-fill" d="${skinFill}"/>
<path class="x-skin-line" d="${skinLine}"/>
<path class="x-cut" d="${legCut}"/>
<path class="x-muscle" d="${calf}"/>
<path class="x-bone" d="${tibia}"/>
<path class="x-bone-far" d="${navicular}"/>
<path class="x-bone-far" d="${cuneiform}"/>
<path class="x-bone-far" d="${met2}"/>
<path class="x-bone-far" d="${met3}"/>
<path class="x-bone-far" d="${met4}"/>
<path class="x-bone" d="${talus}"/>
<path class="x-cart" d="${dome}"/>
<path class="x-bone" d="${fibula}"/>
<path class="x-soft" d="${fatPad}"/>
<path class="x-bone" d="${calcaneus}"/>
<path class="x-bone" d="${cuboid}"/>
<path class="x-bone" d="${met5}"/>
${toe1.map((d) => `<path class="x-bone-far" d="${d}"/>`).join('\n')}
${toe5.map((d) => `<path class="x-bone" d="${d}"/>`).join('\n')}
<path class="x-lig" d="${cfl}"/>
<path class="x-lig only-a" d="${atfl}"/>
<path class="x-tendon" d="${achilles}"/>
<path class="x-fascia" d="${fascia}"/>
<path class="x-arrow only-a" d="M${pt(146, 330, 'L').join(',')} L${pt(152, 180, 'L').join(',')}"/>
<g class="only-b">
  <ellipse class="x-heat" cx="${at.atfl[0]}" cy="${at.atfl[1]}" rx="46" ry="40"/>
  <path class="x-fault" d="${sprain}"/>
  <path class="x-fault" d="${sprainTalus}"/>
  <ellipse class="x-heat" cx="${at.achSore[0]}" cy="${at.achSore[1]}" rx="34" ry="56"/>
  <path class="x-fault" d="${achSore}"/>
  <ellipse class="x-heat" cx="${at.fasciaSore[0]}" cy="${at.fasciaSore[1]}" rx="56" ry="30"/>
  <path class="x-fault" d="${fasciaSore}"/>
  <ellipse class="x-heat" cx="${at.crack[0]}" cy="${at.crack[1]}" rx="40" ry="40"/>
  <path class="x-fault-line" d="${crack}"/>
</g>
`,
};

export default scene;
