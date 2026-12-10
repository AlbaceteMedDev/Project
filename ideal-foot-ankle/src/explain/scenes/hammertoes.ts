import type { XScene } from '../types';

/*
  The second toe of the right foot from the outer side, close up, toes to the right, inside a shoe
  cut away down the middle. Skin see-through. Scale 10 units per millimetre, floor (the insole) at
  y = 600.
  Proportions from standard adult measurements: second metatarsal tilted down about 15 degrees toward
  the toes, its head about 13 mm tall with its centre about 16 mm above the floor; toe bones
  (phalanges) about 24, 10 and 8 mm long, the first one's base about 9 mm tall; tendons about 1.5 mm
  thick in this view; skin about 4 mm over the top of the joints and about 9 mm of fat pad under the
  ball of the foot. Toe box of the shoe about 10 mm above the top of a toe that lies flat.
  Healthy: the toe lies almost flat, its bones turned down 9, 14 and 24 degrees from level, the pad
  of the tip on the insole.
  Hammertoe: the middle joint (proximal interphalangeal) bent down a further 71 degrees, the joint
  where the toe meets the foot (metatarsophalangeal) bent up a further 21 degrees and the end joint
  straightened about 30 degrees, so the knuckle of the middle joint rises into the toe box and the
  tip presses down.
*/

type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;
const rad = (d: number) => (d * Math.PI) / 180;
const rot = ([x, y]: P, d: number): P => [x * Math.cos(rad(d)) - y * Math.sin(rad(d)), x * Math.sin(rad(d)) + y * Math.cos(rad(d))];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
/** A frame with its origin at o, turned by deg (0 = straight ahead toward the toes, positive = down). */
const frame =
  (o: P, deg: number) =>
  (p: P): P =>
    add(o, rot(p, deg));
const arc = (c: P, r: number, a0: number, a1: number, n = 8): P[] =>
  Array.from({ length: n + 1 }, (_, i): P => {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });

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
/** An ellipse centred at c, tilted by deg. */
const ellipse = (c: P, rx: number, ry: number, deg: number) =>
  smooth(Array.from({ length: 16 }, (_, i): P => add(c, rot([rx * Math.cos(rad(i * 22.5)), ry * Math.sin(rad(i * 22.5))], deg))));

/* The joints. H: centre of the metatarsal head, where the toe turns where it meets the foot. */
const H: P = [300, 440];
const mt = frame(H, 15);
interface Pose {
  a1: number; // first toe bone (proximal phalanx)
  a2: number; // middle toe bone
  a3: number; // end toe bone
}
const A: Pose = { a1: 9, a2: 14, a3: 24 };
const B: Pose = { a1: -12, a2: 64, a3: 42 };
function frames(p: Pose) {
  const pp = frame(H, p.a1);
  const PIP = pp([285, 0]);
  const mp = frame(PIP, p.a2);
  const DIP = mp([115, 0]);
  const dp = frame(DIP, p.a3);
  /** A point on top of (s = -1) or under (s = 1) the middle joint, halfway between the two bones. */
  const pip = (dist: number, s: number) => add(PIP, rot([0, s * dist], (p.a1 + p.a2) / 2));
  return { pp, mp, dp, PIP, DIP, pip };
}
const fa = frames(A);
const fb = frames(B);

/* Bones, each drawn along its own axis (origin at the joint centre it turns about). */
const metatarsal = smooth(
  [
    [-760, -44], [-480, -41], [-260, -38], [-140, -35], [-92, -42],
    ...arc([0, 0], 65, -128, 60, 9),
    ...arc([0, 0], 70, 70, 128, 3),
    [-96, 50], [-150, 40], [-260, 42], [-480, 46], [-760, 49],
  ].map((p) => mt(p as P)),
);
const ppBone = (f = fa) =>
  smooth(
    [
      [63, -46], [100, -47], [145, -34], [200, -29], [248, -31],
      ...arc([285, 0], 35, -122, 122, 8),
      [248, 31], [200, 30], [145, 36], [100, 50], [63, 46],
      ...arc([0, 0], 78, 34, -34, 4).slice(1, -1),
    ].map((p) => f.pp(p as P)),
  );
const mpBone = (f = fa) =>
  smooth(
    [
      [31, -35], [55, -29], [84, -24],
      ...arc([115, 0], 26, -118, 118, 7),
      [84, 25], [55, 30], [31, 35],
      ...arc([0, 0], 44, 38, -38, 4).slice(1, -1),
    ].map((p) => f.mp(p as P)),
  );
const dpBone = (f = fa) =>
  smooth(
    [
      [27, -27], [52, -21], [82, -16], [106, -16], [119, -12], [125, 0], [119, 12], [106, 16], [82, 16], [52, 21], [27, 27],
      ...arc([0, 0], 34, 34, -34, 4).slice(1, -1),
    ].map((p) => f.dp(p as P)),
  );
const nail = (f = fa) =>
  smooth(([[46, -34], [90, -38], [124, -35], [143, -25], [140, -21], [122, -29], [90, -31], [48, -27]] as P[]).map(f.dp));
/* Joint cartilage, a thin line on each joint surface. */
const cl = (pts: P[]) => `<path class="x-cart" d="${smooth(pts, false)}"/>`;
const cartMt = cl(arc([0, 0], 65.5, -60, 60, 6).map(mt));
const cartPp = cl(arc([0, 0], 77, -30, 30, 4).map(fa.pp)) + cl(arc([285, 0], 35.5, -80, 80, 6).map(fa.pp));
const cartMp = cl(arc([0, 0], 43, -34, 34, 4).map(fa.mp)) + cl(arc([115, 0], 26.5, -80, 80, 6).map(fa.mp));
const cartDp = cl(arc([0, 0], 33, -30, 30, 4).map(fa.dp));

/* Skin: the forefoot stays put; the toe's skin follows its bones. */
function skin(f: ReturnType<typeof frames>): string {
  return smooth([
    ...([[-760, -92], [-480, -90], [-260, -90], [-120, -98], [-24, -108]] as P[]).map(mt),
    f.pp([92, -86]), f.pp([195, -70]), f.pp([270, -68]), f.pip(68, -1), f.mp([60, -55]), f.mp([110, -50]),
    f.dp([40, -42]), f.dp([100, -42]), f.dp([140, -33]), f.dp([155, -12]), f.dp([154, 10]), f.dp([136, 34]), f.dp([92, 48]), f.dp([40, 50]),
    f.mp([70, 52]), f.pip(f === fb ? 76 : 70, 1), f.pp([200, 62]), f.pp([130, 76]), f.pp([96, 98]),
    [372, 590], [300, 599], [150, 600], [0, 598], [-200, 594], [-460, 588],
  ]);
}
/* Tendons: the one on top straightens the toe (extensor), the one underneath bends it (flexor). */
const extensor = (f: ReturnType<typeof frames>) =>
  band(
    [
      ...([[-760, -63], [-420, -61], [-160, -60], [-40, -80]] as P[]).map(mt),
      f.pp([70, -62]), f.pp([170, -44]), f.pp([262, -46]), f.pip(48, -1), f.mp([45, -44]), f.mp([92, -36]), f.dp([22, -36]),
    ],
    14,
  );
const flexor = (f: ReturnType<typeof frames>) =>
  band(
    [
      ...([[-760, 62], [-420, 58], [-160, 58], [-40, 82]] as P[]).map(mt),
      f.pp([70, 70]), f.pp([170, 44]),
      // Bent: the tendon curves round the underside of the bent joint, held close to it by its sheath.
      ...(f === fb ? [f.pp([215, 48]), f.pip(62, 1), f.mp([62, 44]), f.mp([90, 36])] : [f.pp([235, 46]), f.mp([40, 42]), f.mp([90, 34])]),
      f.dp([22, 36]),
    ],
    14,
  );

/* The shoe, cut away down the middle: insole on the floor and the toe box above the toes. */
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const KNUCKLE = add(mid(fb.pp([270, -68]), fb.pip(68, -1)), [0, -6]); // top of the bent middle joint
const shoe = smooth(
  [
    [-120, 214], [80, 256], [300, 288], [KNUCKLE[0], KNUCKLE[1] - 9], [760, 336], [880, 400], [945, 488], [958, 560], [952, 602],
  ],
  false,
);
/* Where the tip of the bent toe presses on the insole: the corn sits in the skin of the tip, its
   lowest point about 0.3 mm above the insole line. */
const TIP = fb.dp([140, 14]);

const ROT1 = B.a1 - A.a1;
const ROT2 = B.a2 - A.a2 - ROT1;
const ROT3 = B.a3 - A.a3 - (B.a2 - A.a2);
const o = (p: P) => `${r1(p[0])}px ${r1(p[1])}px`;

const scene: XScene = {
  slug: 'hammertoes',
  kind: 'inside',
  view: [-60, 150, 1100, 560],
  tile: [320, 250, 555, 370],
  viewName: 'the second toe of the right foot from the outer side, inside a shoe cut away down the middle, skin see-through',
  states: { a: 'Healthy', b: 'Hammertoe' },
  alt: {
    a: 'The second toe lies almost flat on the insole under the toe box of the shoe. Its three small bones line up, with a tendon along the top and another underneath.',
    b: 'The toe bends down sharply at its middle joint, so the knuckle rises up against the toe box and the tip presses into the insole. An orange corn sits on top of the knuckle where it rubs the shoe, and a smaller one at the tip.',
  },
  labels: [
    { text: 'Long foot bone (metatarsal)', at: mt([-300, 0]), to: [-40, 205], anchor: 'start' },
    { text: 'Tendon on top (extensor)', at: mt([-170, -60]), to: [370, 205], anchor: 'start' },
    { text: 'Shoe', at: [872, 395], to: [890, 205], anchor: 'start' },
    { text: 'Tendon underneath (flexor)', at: mt([-200, 58]), to: [-40, 672], anchor: 'start' },
    { text: 'Toe bones (phalanges)', at: fa.pp([220, 0]), to: [520, 672], anchor: 'start', state: 'a' },
    { text: 'Middle joint', at: fa.PIP, to: [690, 262], anchor: 'start', state: 'a' },
    { text: 'Bent middle joint', at: fb.PIP, to: [690, 262], anchor: 'start', state: 'b' },
    { text: 'Corn', at: add(KNUCKLE, [-14, 4]), to: [520, 262], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: fa.pp([140, 0]), text: 'The second toe has three short bones, with a middle joint and an end joint. It meets the foot at the ball of the foot.' },
    { state: 'a', at: mt([-60, -66]), text: 'Tendons on top pull the toe straight and tendons underneath bend it down. When the two sides balance, the toe lies flat with room above it in the shoe.' },
    { state: 'b', at: fb.mp([55, 0]), text: 'In a hammertoe the middle joint bends down and stays bent, most often in the second, third or fourth toe. It is flexible at first and can stiffen over time.' },
    { state: 'b', at: add(KNUCKLE, [40, -34]), text: 'The raised knuckle rubs against the top of the shoe, and a corn forms on top of it.' },
    { state: 'b', at: add(TIP, [56, -4]), text: 'The tip of the toe presses down into the shoe, where a corn or callus can form too.' },
    { state: 'b', at: fb.pp([150, 66]), text: 'The tendons that bend the toe win over the ones that straighten it. Short or narrow shoes, high heels, a long second toe and a bunion can all play a part.' },
  ],
  sources: [
    'Coughlin MJ, Dorris J, Polk E. Operative repair of the fixed hammertoe deformity. Foot Ankle Int. 2000;21(2):94-104.',
    'Shirzad K, Kiesau CD, DeOrio JK, Parekh SG. Lesser toe deformities. J Am Acad Orthop Surg. 2011;19(8):505-514.',
  ],
  art: `
<path class="x-ground" d="M-200,602 L1200,602"/>
<path class="x-skin only-a" d="${skin(fa)}"/>
<path class="x-skin only-b" d="${skin(fb)}"/>
<path class="x-cut" d="${shoe}"/>
<path class="x-bone" d="${metatarsal}"/>
${cartMt}
<path class="x-tendon only-a" d="${extensor(fa)}"/>
<path class="x-tendon only-a" d="${flexor(fa)}"/>
<path class="x-tendon only-b" d="${extensor(fb)}"/>
<path class="x-tendon only-b" d="${flexor(fb)}"/>
<g class="x-move" style="--rot:${ROT1}deg;transform-origin:${o(H)}">
  <path class="x-bone" d="${ppBone()}"/>
  ${cartPp}
  <g class="x-move" style="--rot:${ROT2}deg;transform-origin:${o(fa.PIP)}">
    <path class="x-bone" d="${mpBone()}"/>
    ${cartMp}
    <g class="x-move" style="--rot:${ROT3}deg;transform-origin:${o(fa.DIP)}">
      <path class="x-bone" d="${dpBone()}"/>
      ${cartDp}
      <path class="x-nail" d="${nail()}"/>
    </g>
  </g>
</g>
<g class="only-b">
  <ellipse class="x-heat" cx="${r1(KNUCKLE[0])}" cy="${r1(KNUCKLE[1])}" rx="62" ry="44"/>
  <path class="x-fault" d="${ellipse(add(KNUCKLE, [-4, 2]), 38, 11, -6)}"/>
  <path class="x-fault" d="${ellipse(TIP, 22, 8, -10)}"/>
</g>
`,
};

export default scene;
