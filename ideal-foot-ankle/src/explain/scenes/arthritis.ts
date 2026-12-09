import type { XScene } from '../types';

/*
  A slice down through the right ankle joint from side to side, seen from the front: the outer side
  (fibula) on the left, the inner side (medial malleolus) on the right. Scale 10 units per millimetre.
  Proportions from standard adult measurements: top of the ankle bone (talar dome) about 30 mm wide,
  its inner face about 14 mm tall and its outer face about 22 mm; the lower end of the shin bone
  about 45 mm wide, its inner ankle bone (medial malleolus) reaching about 18 mm below the joint
  line; the outer ankle bone (lateral malleolus) about 14 mm wide, reaching about 30 mm below it;
  a gap of about 4 to 5 mm between shin bone and fibula above the joint, held by the interosseous
  ligament; ankle about 73 mm across at the ankle bones, skin included.
  Cartilage drawn 1.6 mm thick on each side of the joint, at the top of the measured range for the
  ankle (about 1.0 to 1.6 mm; Shepherd and Seedhom 1999), so the bone ends sit about 3.5 mm apart.
  Osteoarthritis: the cartilage worn to about 0.5 mm, with a bare patch on the inner part of the dome,
  the shin bone and fibula 2 mm closer to the ankle bone, and spurs at the inner ankle bone's tip and
  at the lower edges of the ankle bone's side faces.
*/

type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;
/** Smooth path through points (Catmull-Rom as cubic Beziers). */
function smooth(pts: P[], closed = true): string {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return closed ? d + ' Z' : d;
}
/** Dense points along the same Catmull-Rom curve (open). */
function dense(pts: P[], k = 10): P[] {
  const n = pts.length;
  const at = (i: number) => pts[Math.max(0, Math.min(n - 1, i))];
  const out: P[] = [];
  for (let i = 0; i < n - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[n - 1]);
  return out;
}

/** A band of width w along a centre line, rounded off at both ends: a tendon in side view. */
function band(center: P[], w: number): string {
  const pts = dense(center);
  const nrm = (i: number): P => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const left = pts.map((p, i): P => [p[0] + (nrm(i)[0] * w) / 2, p[1] + (nrm(i)[1] * w) / 2]);
  const right = pts.map((p, i): P => [p[0] - (nrm(i)[0] * w) / 2, p[1] - (nrm(i)[1] * w) / 2]).reverse();
  const f = (p: P) => `${r1(p[0])},${r1(p[1])}`;
  return `M${left.map(f).join(' L')} A${w / 2},${w / 2} 0 0 1 ${f(right[0])} L${right.map(f).join(' L')} A${w / 2},${w / 2} 0 0 1 ${f(left[0])} Z`;
}
/** The line through pts moved d outward, away from the point inside. */
function offset(pts: P[], d: number, inside: P): P[] {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let n: P = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    if (n[0] * (p[0] - inside[0]) + n[1] * (p[1] - inside[1]) < 0) n = [-n[0], -n[1]];
    return [p[0] + n[0] * d, p[1] + n[1] * d];
  });
}
const cart = (pts: P[], w: number, inside: P) =>
  `<path class="x-cart" style="stroke-width:${w}px" d="${smooth(offset(dense(pts, 6), w / 2, inside), false)}"/>`;

/* Ankle bone (talus): the dome on top, an inner face (right) and an outer face (left). */
const T_IN: P = [510, 540];
const talusLat: P[] = [[334, 628], [342, 588], [352, 530], [360, 480], [366, 440]];
const talusDome: P[] = [[366, 440], [371, 418], [386, 405], [420, 400], [470, 396], [520, 395], [570, 396], [620, 399], [652, 405], [666, 418], [670, 440]];
const talusMed: P[] = [[670, 440], [670, 480], [668, 525], [663, 558]];
const talus = smooth([
  ...talusLat.slice(0, -1), ...talusDome.slice(0, -1), ...talusMed,
  [652, 590], [640, 624], [626, 652], [590, 662], [520, 656], [450, 660], [392, 666], [356, 662], [338, 650],
]);
/* Shin bone (tibia): the roof of the joint (plafond) and the inner ankle bone. */
const TIB_IN: P = [560, 250];
const plafond: P[] = [[380, 380], [388, 370], [420, 365], [470, 361], [520, 360], [570, 361], [620, 364], [652, 370], [676, 378], [692, 394], [702, 416], [705, 440]];
const malleolusMed: P[] = [[705, 440], [705, 480], [704, 515], [702, 540]];
const tibia = smooth([
  [452, 40], [436, 140], [414, 230], [398, 300], [390, 345], [383, 366],
  ...plafond.slice(0, -1), ...malleolusMed,
  [710, 560], [734, 570], [762, 563], [788, 543], [812, 505], [830, 455], [836, 400], [830, 340], [814, 270], [796, 190], [782, 40],
]);
/* Fibula, ending in the outer ankle bone (lateral malleolus). */
const FIB_IN: P = [262, 450];
const fibFacet: P[] = [[338, 404], [331, 438], [325, 478], [317, 528], [307, 584], [300, 618]];
const fibula = smooth([
  [330, 40], [336, 160], [340, 260], [343, 340], [341, 380], ...fibFacet,
  [292, 646], [274, 670], [252, 668], [228, 642], [208, 594], [198, 522], [197, 444], [204, 362], [218, 280], [236, 180], [250, 40],
]);
/* Heel bone (calcaneus), cut off below; the ledge on the inner side holds up the ankle bone. */
const calcaneus = smooth([
  [312, 704], [340, 690], [400, 694], [460, 690], [520, 684], [580, 688], [624, 682], [662, 672], [704, 670], [732, 684], [734, 706],
  [700, 722], [672, 744], [664, 820], [668, 900], [296, 900], [292, 820], [298, 748],
]);
const subtalar = [
  smooth([[346, 672], [392, 676], [450, 670], [520, 666], [590, 672], [626, 664]], false),
  smooth([[344, 684], [400, 686], [460, 680], [520, 676], [580, 680], [624, 674]], false),
];
/* Skin all round, with the soft tissue inside it. */
const skin = smooth([
  [188, 40], [176, 200], [162, 330], [150, 440], [152, 540], [170, 624], [204, 694], [232, 770], [240, 900],
  [746, 900], [748, 780], [760, 690], [792, 626], [846, 584], [874, 520], [884, 440], [876, 330], [862, 200], [846, 40],
]);
/* The ligament that ties the shin bone and fibula together above the joint, and the small pouch of
   joint lining that reaches up between them. */
const syndesmosis = smooth([[340, 236], [412, 232], [400, 290], [392, 330], [342, 334], [341, 290]]);
const recess = smooth([[342, 336], [392, 332], [386, 356], [380, 378], [362, 396], [346, 392], [341, 370]]);
/* The capsule closing the joint at the bottom of the inner and outer gutters (drop: how far the
   shin bone and fibula have settled), and the lining (synovium) inside it. */
const capsuleMed = (drop: number): P[] => [[703, 548 + drop], [708, 574 + drop / 2], [700, 600], [680, 610], [660, 604], [650, 592]];
const capsuleLat = (drop: number): P[] => [[300, 626 + drop], [298, 646 + drop / 2], [306, 664], [324, 672], [340, 666]];
const capsule = (pts: P[], inside: P) =>
  `<path class="x-bed" d="${band(offset(dense(pts, 6), 7, inside), 6)}"/><path class="x-lig" d="${band(pts, 8)}"/>`;
const lining = (d: string) => `<path class="x-bed" d="${d}"/>`;

/* Bone spurs: on the tip of the inner ankle bone, and at the lower edges of the ankle bone's faces. */
const spurMal = smooth([[703, 538], [698, 560], [688, 584], [680, 604], [698, 596], [716, 580], [732, 570]]);
const spurTalMed = smooth([[666, 540], [676, 554], [690, 572], [676, 582], [656, 582], [652, 562]]);
const spurTalLat = smooth([[342, 598], [328, 612], [312, 632], [332, 642], [348, 646], [346, 622]]);
const DROP = 20; // how far the shin bone and fibula settle onto the ankle bone, in units
const BARE = 588; // the inner part of the dome, from here inward, is worn bare

const scene: XScene = {
  slug: 'arthritis',
  kind: 'inside',
  view: [-150, 130, 1330, 700],
  tile: [300, 330, 480, 320],
  viewName: 'a slice through the right ankle joint from side to side, seen from the front',
  states: { a: 'Healthy joint', b: 'Osteoarthritis' },
  alt: {
    a: 'The ankle bone sits in a socket formed by the shin bone above and on the inner side and the fibula on the outer side. A thick, even layer of cartilage covers every bone end, with a thin gap between them, and a capsule with a soft lining closes the joint.',
    b: 'The cartilage is worn thin and patchy, with a bare patch glowing orange on top of the ankle bone. The bones sit closer together, and orange spurs of extra bone stick out at the tip of the inner ankle bone and at the lower edges of the ankle bone.',
  },
  labels: [
    { text: 'Shin bone (tibia)', at: [700, 230], to: [900, 205], anchor: 'start' },
    { text: 'Cartilage', at: [628, 391], to: [900, 320], anchor: 'start', state: 'a' },
    { text: 'Worn cartilage', at: [628, 391 + DROP / 2], to: [900, 320], anchor: 'start', state: 'b' },
    { text: 'Inner ankle bone', at: [790, 470], to: [900, 440], anchor: 'start' },
    { text: 'Joint capsule', at: [706, 586], to: [900, 560], anchor: 'start', state: 'a' },
    { text: 'Bone spurs', at: [700, 596 + DROP], to: [900, 560], anchor: 'start', state: 'b' },
    { text: 'Ankle bone (talus)', at: [590, 600], to: [900, 760], anchor: 'start' },
    { text: 'Ligament', at: [372, 280], to: [130, 220], anchor: 'end' },
    { text: 'Lining (synovium)', at: [362, 360], to: [130, 320], anchor: 'end' },
    { text: 'Joint space', at: [440, 381], to: [130, 420], anchor: 'end', state: 'a' },
    { text: 'Narrowed space', at: [440, 381 + DROP / 2], to: [130, 420], anchor: 'end', state: 'b' },
    { text: 'Outer ankle bone', at: [240, 560], to: [130, 540], anchor: 'end' },
    { text: 'Heel bone', at: [420, 780], to: [130, 760], anchor: 'end' },
  ],
  points: [
    { state: 'a', at: [520, 389], text: 'Smooth cartilage covers the bone ends so they glide over each other. In the ankle it is thin, only about 1 to 1.6 mm.' },
    { state: 'a', at: [738, 622], text: 'A tough capsule closes the joint. Its thin lining makes a slippery fluid that keeps the joint moving smoothly.' },
    { state: 'b', at: [610, 446], text: 'In osteoarthritis, the most common type, the cartilage wears thin. In the ankle this often follows an old injury, such as a fracture or a bad sprain.' },
    { state: 'b', at: [536, 388], text: 'The bones sit closer together. A weight-bearing X-ray shows how much space is left in the joint. Worn cartilage does not grow back.' },
    { state: 'b', at: [736, 630], text: 'Small ridges of extra bone, called bone spurs, form around the edges of the joint. The joint stiffens, aches and can swell.' },
    { state: 'b', at: [282, 702], text: 'Other types start elsewhere. In rheumatoid arthritis the immune system inflames this lining, and in gout crystals collect in the joint.' },
  ],
  sources: [
    'Shepherd DE, Seedhom BB. Thickness of human articular cartilage in joints of the lower limb. Ann Rheum Dis. 1999;58(1):27-34.',
    'Valderrabano V, Horisberger M, Russell I, Dougall H, Hintermann B. Etiology of ankle osteoarthritis. Clin Orthop Relat Res. 2009;467(7):1800-1806.',
  ],
  art: `
<path class="x-skin" d="${skin}"/>
<path class="x-bone" d="${calcaneus}"/>
${subtalar.map((d) => `<path class="x-cart" d="${d}"/>`).join('')}
<g class="only-a">
  ${capsule(capsuleMed(0), [690, 560])}
  ${capsule(capsuleLat(0), [322, 640])}
</g>
<g class="only-b">
  ${capsule(capsuleMed(DROP), [690, 570])}
  ${capsule(capsuleLat(DROP), [322, 650])}
</g>
<path class="x-bone" d="${talus}"/>
<g class="only-a">
  ${cart([...talusLat, ...talusDome.slice(1), ...talusMed.slice(1)], 16, T_IN)}
</g>
<g class="only-b">
  ${cart(talusLat, 13, T_IN)}
  ${cart(talusDome.filter((p) => p[0] <= BARE + 4), 5, T_IN)}
  ${cart(talusMed, 12, T_IN)}
  <path class="x-fault-line" d="${smooth(offset(dense(talusDome.filter((p) => p[0] >= BARE - 4 && p[0] < 668), 6), 2.5, T_IN), false)}"/>
  <path class="x-fault" d="${spurTalMed}"/>
  <path class="x-fault" d="${spurTalLat}"/>
</g>
<g class="x-move" style="--ty:${DROP}px;transform-origin:520px 380px">
  <path class="x-lig" d="${syndesmosis}"/>
  ${lining(recess)}
  <path class="x-bone" d="${tibia}"/>
  <path class="x-bone" d="${fibula}"/>
  <g class="only-a">
    ${cart([...plafond, ...malleolusMed.slice(1)], 16, TIB_IN)}
    ${cart(fibFacet, 16, FIB_IN)}
  </g>
  <g class="only-b">
    ${cart(plafond.filter((p) => p[0] <= BARE), 5, TIB_IN)}
    ${cart(malleolusMed, 12, TIB_IN)}
    ${cart(fibFacet, 13, FIB_IN)}
    <path class="x-fault" d="${spurMal}"/>
  </g>
</g>
`,
};

export default scene;
