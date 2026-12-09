import type { XScene } from '../types';

/*
  The outer side of a right ankle, toes to the right, skin see-through. Scale 5 units per millimetre.
  Proportions from standard adult measurements: talar dome radius about 20 mm, talus about 60 mm long
  and 30 mm tall, heel bone about 80 mm long, outer ankle bone (lateral malleolus) reaching about
  25 mm below the ankle joint, ankle joint about 80 mm above the floor, heel pad about 15 mm.
  Ligaments after Burks and Morgan (1994) and Golano et al. (2010): the anterior talofibular ligament
  (ATFL) runs from the front edge of the fibula, about 10 mm above its tip, forward to the talus neck,
  about 20 mm long and flat; the calcaneofibular ligament (CFL) runs from just in front of the tip
  down and back to the side of the heel bone; the posterior talofibular ligament (PTFL) runs back
  from the inner side of the fibula tip to the back of the talus, mostly hidden behind the fibula.
  State b: the foot bones turn 22 degrees about the centre of the talar dome. A roll-in sprain
  combines pointing down with rolling inward; a side view can show only the pointing down, which is
  the position that pulls the ATFL tightest. The ATFL tears through; the CFL stays whole.
*/

type P = [number, number];
type W = [number, number, number]; // x, y, share of the turn (0 = leg, 1 = foot)

const C: P = [400, 362]; // centre of the talar dome, the axis the foot turns about
const TURN = 22;
const r1 = (n: number) => Math.round(n * 10) / 10;

function rot([x, y]: P, deg: number): P {
  const a = (deg * Math.PI) / 180;
  const dx = x - C[0];
  const dy = y - C[1];
  return [C[0] + dx * Math.cos(a) - dy * Math.sin(a), C[1] + dx * Math.sin(a) + dy * Math.cos(a)];
}

/** Smooth path through points (Catmull-Rom as cubic Beziers). */
function smooth(pts: P[], closed: boolean): string {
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
  return closed ? d + ' Z' : d;
}

/** Points with a share of the turn: the leg stays, the foot turns, the skin between blends. */
const turned = (pts: W[], deg: number): P[] => pts.map(([x, y, w]) => rot([x, y], deg * w));
const poly = (pts: P[]) => 'M' + pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L') + ' Z';

// Skin: the cut across the leg at y = 0 sits above the view.
const skinPts: W[] = [
  [486, -20, 0], [488, 80, 0], [494, 160, 0], [504, 220, 0.1], [520, 262, 0.45], [552, 286, 0.85],
  [610, 302, 1], [690, 318, 1], [790, 340, 1], [900, 366, 1], [960, 420, 1], [940, 668, 1],
  [700, 670, 1], [450, 671, 1], [262, 668, 1], [178, 652, 1], [140, 604, 1], [128, 540, 1],
  [126, 476, 0.85], [134, 418, 0.6], [140, 360, 0.3], [142, 290, 0.1], [140, 200, 0], [136, 100, 0],
  [128, -20, 0],
];
const skin = (deg: number) => smooth(turned(skinPts, deg), false);
const skinFill = (deg: number) => smooth(turned(skinPts, deg), false) + ' Z';

// Achilles tendon: fixed above, its insertion turns with the heel bone. About 6 mm thick, with 3 to
// 5 mm of skin and fat behind it.
const achillesPts: W[] = [
  [154, -20, 0], [190, -20, 0], [194, 120, 0], [192, 250, 0.05], [186, 350, 0.35], [176, 430, 0.85],
  [172, 452, 1], [168, 520, 1], [154, 516, 1], [148, 450, 0.85], [156, 350, 0.35], [162, 250, 0.05],
  [160, 120, 0],
];
const achilles = (deg: number) => smooth(turned(achillesPts, deg), true);

const tibia =
  'M335,-20 L455,-20 C457,100 462,190 470,240 C474,258 482,270 482,280 C481,284 477,284 474,280 A112,112 0 0 0 322,282 C320,288 315,292 312,286 C306,250 316,150 322,-20 Z';
const tibiaCart = 'M470,284 A109,109 0 0 0 326,286';
const talus =
  'M323.4,297.7 A100,100 0 0 1 476.6,297.7 C490,306 505,314 522,316 C545,316 566,320 582,334 C596,348 596,372 582,386 C566,398 540,396 524,390 C510,386 500,384 488,390 C470,398 450,406 432,412 C420,416 410,417 402,415 C372,412 342,410 318,403 C304,397 294,382 292,368 C291,354 296,342 300,336 C306,324 314,308 323.4,297.7 Z';
const talusCart = 'M326,299 A102.5,102.5 0 0 1 474,299';
const calcaneus =
  'M320,418 C300,414 270,408 240,404 C220,402 200,402 186,408 C172,416 166,436 166,460 C164,504 166,552 176,576 C184,594 204,600 230,598 C300,594 380,588 440,580 C490,572 530,560 556,550 C568,544 574,534 574,520 C574,500 572,482 566,470 C556,458 540,450 524,442 C512,436 500,432 490,434 C470,436 452,428 440,422 C410,420 360,420 320,418 Z';
const navicular = 'M598,334 C608,326 624,326 632,336 C638,354 638,378 630,394 C620,402 606,402 598,394 C602,376 602,352 598,334 Z';
const cuneiform = 'M640,338 C662,336 690,340 708,346 L712,456 C690,460 664,460 644,456 C642,416 642,374 640,338 Z';
const cuboid = 'M580,466 C602,460 642,460 676,466 L684,544 C652,552 612,554 582,550 C586,524 586,492 580,466 Z';
const met5 =
  'M692,482 C722,478 800,484 880,490 L882,534 C800,538 732,544 702,556 C690,562 674,560 672,550 C670,538 678,524 686,514 C688,504 690,492 692,482 Z';
// The 3rd metatarsal meets the lateral cuneiform; the 5th meets the cuboid. The 4th, between them, is left out.
const met3 = 'M716,388 C760,392 820,400 880,410 L880,452 C820,446 760,446 718,448 Z';

const fibula = smooth(
  [
    [312, -20], [380, -20], [384, 100], [392, 180], [412, 230], [434, 266], [444, 300], [441, 334],
    [430, 362], [412, 386], [393, 404], [380, 404], [366, 388], [352, 362], [340, 326], [328, 284],
    [316, 236], [310, 170], [308, 100],
  ],
  true,
);

// Ligament ends: on the fibula (fixed) and on the talus or heel bone (turn with the foot).
const atflFib: P[] = [[441, 326], [431, 358]];
const atflTal: P[] = [[528, 340], [528, 374]];
const cflFib: P[] = [[394, 400], [414, 384]];
const cflCal: P[] = [[312, 470], [330, 482]];
const ptflFib: P[] = [[352, 334], [352, 366]];
const ptflTal: P[] = [[298, 340], [302, 366]];

const band = (a: P[], b: P[]) => smooth([a[0], b[0], b[1], a[1]], true);
const lerp = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** A torn band: the stub from end `a` reaching a share `t` toward end `b`, its end frayed into fibres. */
function stub(a: P[], b: P[], t: number): string {
  const e0 = lerp(a[0], b[0], t);
  const e1 = lerp(a[1], b[1], t);
  const m0 = lerp(a[0], a[1], 0.5);
  const m1 = lerp(b[0], b[1], 0.5);
  const len = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]);
  const d: P = [(m1[0] - m0[0]) / len, (m1[1] - m0[1]) / len];
  const reach = [0, 8, -3, 5, -4, 9, -2, 6, -3, 7, 0];
  const edge: P[] = reach.map((k, i) => {
    const p = lerp(e0, e1, i / (reach.length - 1));
    return [p[0] + d[0] * k, p[1] + d[1] * k];
  });
  return poly([a[0], ...edge, a[1]]);
}

const tb = (ps: P[]) => ps.map((p) => rot(p, TURN));
const atflTalB = tb(atflTal);
const cflCalB = tb(cflCal);
const ptflTalB = tb(ptflTal);

const foot = `
  <path class="x-bone" d="${calcaneus}"/>
  <path class="x-bone" d="${met3}"/>
  <path class="x-bone" d="${cuneiform}"/>
  <path class="x-bone" d="${cuboid}"/>
  <path class="x-bone" d="${met5}"/>
  <path class="x-bone" d="${navicular}"/>
  <path class="x-bone" d="${talus}"/>
  <path class="x-cart" d="${talusCart}"/>`;

const scene: XScene = {
  slug: 'ankle-sprains',
  kind: 'inside',
  view: [-90, 30, 970, 660],
  tile: [330, 256, 300, 200],
  viewName: 'the outer side of the right ankle, skin see-through',
  states: { a: 'Healthy ankle', b: 'Sprained ankle' },
  alt: {
    a: 'The lower end of the fibula, the outer ankle bone, sits beside the ankle bone above the heel bone. Three ligaments fan out from it: one forward to the ankle bone, one down and back to the heel bone, and one back to the ankle bone.',
    b: 'The foot has turned to point down; in a real sprain it also rolls inward, which this side view cannot show. The front ligament is torn in two and glows orange, the middle ligament is still whole, and the outer ankle is swollen.',
  },
  labels: [
    { text: 'Shin bone (tibia)', at: [450, 150], to: [540, 104] },
    { text: 'Fibula', at: [350, 130], to: [262, 92], anchor: 'end' },
    { text: 'Outer ankle bone', at: [372, 300], to: [120, 262], anchor: 'end' },
    { text: 'Back ligament', at: [322, 352], to: [120, 352], anchor: 'end', state: 'a' },
    { text: 'Middle ligament', at: [356, 436], to: [120, 446], anchor: 'end', state: 'a' },
    { text: 'Heel bone', at: [236, 540], to: [120, 620], anchor: 'end', state: 'a' },
    { text: 'Front ligament', at: [500, 352], to: [620, 212], state: 'a' },
    { text: 'Ankle bone (talus)', at: [560, 362], to: [680, 270], state: 'a' },
    { text: 'Torn front ligament', at: [516, 404], to: [620, 230], state: 'b' },
    { text: 'Middle ligament', at: [344, 415], to: [120, 330], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: [392, 350], text: 'Ligaments are tough bands that join bone to bone. On the outer side of the ankle, three of them fan out from the outer ankle bone, the lower end of the fibula (lateral malleolus).' },
    { state: 'a', at: [486, 318], text: 'The front one (anterior talofibular ligament) runs forward to the ankle bone. It is the weakest of the three, and it is pulled tightest when the foot points down.' },
    { state: 'a', at: [394, 462], text: 'The middle one (calcaneofibular ligament) runs down to the heel bone. The back one runs back to the ankle bone, mostly hidden behind the fibula.' },
    { state: 'b', at: [760, 330], text: 'In a typical sprain the foot points down and rolls inward, on uneven ground, a curb or an awkward landing, and the ankle is forced past its normal range.' },
    { state: 'b', at: [504, 344], text: 'The front ligament takes the strain first and is the one most often injured. It may be stretched, partly torn or, as here, torn through.' },
    { state: 'b', at: [330, 458], text: 'In a worse sprain the middle ligament can tear as well.' },
    { state: 'b', at: [440, 444], text: 'Swelling comes up within minutes to hours and bruising may follow. The spot just below or in front of the outer ankle bone is tender to press.' },
  ],
  sources: [
    'Burks RT, Morgan J. Anatomy of the lateral ankle ligaments. Am J Sports Med. 1994;22(1):72-77.',
    'Ferran NA, Maffulli N. Epidemiology of sprains of the lateral ankle ligament complex. Foot Ankle Clin. 2006;11(3):659-662.',
    'Golanó P, Vega J, de Leeuw PAJ, et al. Anatomy of the ankle ligaments: a pictorial essay. Knee Surg Sports Traumatol Arthrosc. 2010;18(5):557-569.',
  ],
  art: `
<path class="x-ground only-a" d="M-100,673 L1000,673"/>
<path class="x-skin-fill only-a" d="${skinFill(0)}"/>
<path class="x-skin-line only-a" d="${skin(0)}"/>
<path class="x-skin-fill only-b" d="${skinFill(TURN)}"/>
<path class="x-skin-line only-b" d="${skin(TURN)}"/>
<path class="x-tendon only-a" d="${achilles(0)}"/>
<path class="x-tendon only-b" d="${achilles(TURN)}"/>
<path class="x-bone" d="${tibia}"/>
<path class="x-cart" d="${tibiaCart}"/>
<g class="x-move" style="--rot:${TURN}deg;transform-origin:${C[0]}px ${C[1]}px">${foot}
</g>
<path class="x-lig only-a" d="${band(ptflFib, ptflTal)}"/>
<path class="x-lig only-b" d="${band(ptflFib, ptflTalB)}"/>
<path class="x-bone" d="${fibula}"/>
<path class="x-lig only-a" d="${band(cflFib, cflCal)}"/>
<path class="x-lig only-b" d="${band(cflFib, cflCalB)}"/>
<path class="x-lig only-a" d="${band(atflFib, atflTal)}"/>
<g class="only-b">
  <ellipse class="x-heat" cx="470" cy="380" rx="80" ry="56"/>
  <path class="x-fault" d="${stub(atflFib, atflTalB, 0.36)}"/>
  <path class="x-fault" d="${stub(atflTalB, atflFib, 0.3)}"/>
  <path class="x-arrow" d="M686,250 A300,300 0 0 1 698,396"/>
</g>
`,
};

export default scene;
