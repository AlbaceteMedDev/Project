import type { XScene } from '../types';

/*
  A close-up of the big toe joint from the inner side, toes to the right and the top of the foot up, as
  in the shared inner-side drawing, skin see-through. Scale 8 units per millimetre.
  Proportions from standard adult measurements: first metatarsal head about 20 mm tall (drawn as a
  circle of 10 mm radius, the centre the toe turns about), the shaft about 14 mm tall and tilted down
  20 degrees toward the toes; the joint space about 2 mm; first bone of the big toe (proximal phalanx)
  about 30 mm long and its base about 15 mm tall; end bone (distal phalanx) about 23 mm long; a
  sesamoid about 12 by 7 mm under the head; skin about 4 to 5 mm over the top of the joint; under the
  ball of the foot about 25 mm from the centre of the head to the skin, which leaves about 8 mm of soft
  tissue under the sesamoid.
  Healthy: the toe bent up about 70 degrees from the line of the metatarsal. Stiff joint (hallux
  rigidus, Coughlin and Shurnas 2003): the cartilage worn thin, mostly on top of the head; a spur on the
  top edge of the metatarsal head and a smaller one on the top of the toe bone's base; the toe bent up
  only about 30 degrees before the two meet.
*/

type P = [number, number];
const J: P = [430, 430]; // centre of the metatarsal head, the point the toe turns about
const A = -52; // toe direction when it bends up freely (degrees; 0 = straight ahead, negative = up)
const TURN = 40; // how far less the stiff toe bends
const r1 = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;
const pol = (deg: number, r: number, c: P = J): P => [c[0] + r * Math.cos(rad(deg)), c[1] + r * Math.sin(rad(deg))];
/** A point given in a frame turned by deg about J, with its origin at J. */
const frame =
  (deg: number) =>
  ([x, y]: P): P => [J[0] + x * Math.cos(rad(deg)) - y * Math.sin(rad(deg)), J[1] + x * Math.sin(rad(deg)) + y * Math.cos(rad(deg))];
const arc = (a0: number, a1: number, r0: number, r1_: number, n = 10, c: P = J): P[] =>
  Array.from({ length: n + 1 }, (_, i) => pol(a0 + ((a1 - a0) * i) / n, r0 + ((r1_ - r0) * i) / n, c));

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

/* First metatarsal, drawn along its own axis (head at the origin, shaft to the left), then tilted. */
const mtFrame = frame(20);
const metatarsal = smooth(
  [
    [-680, -60], [-460, -57], [-300, -52], [-180, -50], [-110, -56],
    ...arc(-128, 112, 80, 82, 14).map(([x, y]): P => [x - J[0], y - J[1]]),
    [-90, 70], [-180, 58], [-300, 60], [-460, 64], [-680, 68],
  ].map((p) => mtFrame(p as P)),
);
/* Cartilage on the head, in the angles of the picture (the toe's frame is 20 degrees off the shaft). */
const headCart = (a0: number, a1: number) => smooth(arc(a0, a1, 82.5, 82.5, 12), false);

/* The toe, drawn along its own axis from the joint centre; turned to angle A in the picture. */
const toeFrame = frame(A);
const pp: P[] = [
  [120, -52], [200, -38], [272, -40], [306, -37], [332, -22], [339, 0], [332, 22], [306, 38],
  [272, 42], [200, 41], [120, 54], [101, 61.5], [90, 62.5], [83.5, 58.5], [81, 51.5],
  [84, 43.5], [91.5, 21], [93.5, 0], [91.5, -21], [84, -43.5], [81, -51.5], [83.5, -58.5], [90, -62.5], [101, -61.5],
];
const dp: P[] = [
  [331, -36], [362, -38], [400, -28], [442, -23], [482, -26], [506, -19], [515, 0], [506, 18], [482, 25],
  [442, 22], [400, 26], [362, 38], [331, 36],
  [339, 22], [343, 10], [344.5, 0], [343, -10], [339, -22],
];
const nail: P[] = [[404, -44], [470, -51], [522, -48], [542, -36], [538, -33], [518, -42], [470, -45], [406, -38]];
const phalanxSpur: P[] = [[84, -61], [83, -71], [90, -77], [104, -73], [118, -55]];

/* Skin: the forefoot stays put; the toe's skin turns with it, joined over and under the joint. */
const top: P[] = [[-200, 150], [-40, 176], [80, 200], [200, 226], [300, 262], [355, 300]];
const sole: P[] = [[300, 630], [170, 625], [40, 608], [-80, 586], [-200, 566]];
const toeSkin: P[] = [
  [150, -82], [260, -68], [360, -62], [440, -59], [512, -54], [548, -32], [562, 0], [552, 32], [516, 58],
  [440, 86], [360, 92], [270, 96], [210, 103], [168, 118],
];
const TOP_END = -112; // where the forefoot's skin meets the joint, in degrees about J
const BALL = 100; // the ball of the foot, under the sesamoid (angle about J; the skin there is 200 from J)
/* Over the spur (state b only, toe at angle B) the skin rises in one smooth hump about 4 mm over the
   spur, then runs level into the toe's own skin, so the two join without a step. */
const HUMP: P[] = [[386, 295], [414, 287], [440, 283], [464, 287], [487, 300], [512, 314]];
function skin(dir: number, spur: boolean): string {
  const ps = 42 + dir; // where the toe's own skin ends underneath
  const overTop = spur ? HUMP : [pol(TOP_END, 118)];
  const under = Array.from({ length: 13 }, (_, i) => pol(ps + ((BALL - ps) * i) / 12, 200 + 5 * (1 - i / 12) ** 2));
  return smooth([...top, ...overTop, ...toeSkin.map(frame(dir)), ...under, ...sole]);
}

/* The spur on top of the metatarsal head. Its base lies on the head's outline (the radii are measured
   from the outline drawn above, so no part of it sits inside the bone), from the neck to the edge of the
   joint surface; it tapers into the neck behind and rises as a ridge whose crest leans forward, toward
   the toe base it blocks. */
const OUTLINE: [number, number][] = [
  [-65, 80.3], [-68, 80.3], [-72, 80.3], [-76, 80.3], [-80, 80.2], [-84, 80.2], [-88, 80.1], [-92, 79.9],
  [-96, 78.5], [-100, 77.7], [-104, 77.9], [-108, 79.6], [-112, 82.8], [-116, 86.5],
];
const spur = smooth([
  ...OUTLINE.map(([a, r]) => pol(a, r)),
  ...[[-113, 89], [-107, 94], [-100, 101], [-93, 107.5], [-87, 112.5], [-81, 116.5], [-76, 117], [-72, 112], [-69.5, 104], [-68, 95], [-66.5, 87]].map(
    ([a, r]) => pol(a, r),
  ),
]);
/** An ellipse centred at c, tilted by deg. */
const ellipse = (c: P, rx: number, ry: number, deg: number) =>
  smooth(
    Array.from({ length: 18 }, (_, i): P => {
      const t = rad(i * 20);
      const [x, y] = [rx * Math.cos(t), ry * Math.sin(t)];
      return [c[0] + x * Math.cos(rad(deg)) - y * Math.sin(rad(deg)), c[1] + x * Math.sin(rad(deg)) + y * Math.cos(rad(deg))];
    }),
  );
const SES: P = [J[0] - 8, J[1] + 104]; // the near (inner) sesamoid, under the head

const toePath = (pts: P[]) => smooth(pts.map(toeFrame));
const B = A + TURN; // the stiff toe's direction
const toeA = toeFrame;
const toeB = frame(B);
const R = 610; // radius of the arrow that shows how far the toe bends

const scene: XScene = {
  slug: 'stiff-big-toe-joint',
  kind: 'inside',
  view: [-10, -60, 1100, 750],
  tile: [220, 190, 420, 280],
  viewName: 'the big toe joint from the inner side, close up, skin see-through',
  states: { a: 'Healthy', b: 'Stiff big toe joint' },
  alt: {
    a: 'The big toe is bent sharply upward at the joint where it meets the first metatarsal. Smooth cartilage lines the rounded end of the metatarsal and the cupped base of the toe bone.',
    b: 'The toe bends up only partway. The cartilage is worn thin, and an orange spur of extra bone sticks up from the top of the metatarsal head, with a smaller one on the toe bone, where the two meet.',
  },
  labels: [
    { text: 'First metatarsal', at: mtFrame([-420, 0]), to: [70, 90], anchor: 'start' },
    { text: 'Big toe joint', at: pol(12, 88), to: [700, 520] },
    { text: 'Sesamoid', at: SES, to: [300, 674], anchor: 'end' },
    { text: 'Big toe', at: toeA([200, 0]), to: [790, 150], state: 'a' },
    { text: 'Big toe', at: toeB([200, 0]), to: [790, 150], state: 'b' },
    { text: 'Cartilage', at: pol(55, 82.5), to: [700, 592], state: 'a' },
    { text: 'Worn cartilage', at: pol(-50, 82.5), to: [560, 190], state: 'b' },
    { text: 'Bone spur', at: pol(-86, 104), to: [330, 190], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: pol(-102, 168), text: 'The big toe joint has to bend upward every time you push off to take a step.' },
    { state: 'a', at: pol(28, 138), text: 'Smooth cartilage covers the ends of both bones, so they glide over each other easily.' },
    { state: 'b', at: pol(-62, 44), text: 'In a stiff big toe joint (hallux rigidus) the cartilage wears thin, usually from wear-and-tear arthritis, and bending becomes painful.' },
    { state: 'b', at: pol(-124, 124), text: 'The body lays down extra bone along the edges of the joint. A spur on top forms a hard bump that can rub inside shoes.' },
    { state: 'b', at: pol(-2, R), text: 'The spur and the worn joint stop the toe bending up as far. Pushing off, squatting and shoes with a heel tend to hurt first.' },
  ],
  sources: [
    'Coughlin MJ, Shurnas PS. Hallux rigidus: demographics, etiology, and radiographic assessment. Foot Ankle Int. 2003;24(10):731-743.',
    'Coughlin MJ, Shurnas PS. Hallux rigidus: grading and long-term results of operative treatment. J Bone Joint Surg Am. 2003;85(11):2072-2088.',
  ],
  art: `
<path class="x-skin only-a" d="${skin(A, false)}"/>
<path class="x-skin only-b" d="${skin(B, true)}"/>
<path class="x-bone-far" d="${ellipse([J[0] + 10, J[1] + 100], 44, 27, 0)}"/>
<path class="x-bone" d="${ellipse(SES, 46, 28, 12)}"/>
<path class="x-bone" d="${metatarsal}"/>
<path class="x-cart only-a" d="${headCart(-104, 98)}"/>
<g class="only-b">
  <path class="x-cart" style="stroke-width:2" d="${headCart(-22, 12)}"/>
  <path class="x-cart" style="stroke-width:2" d="${headCart(34, 94)}"/>
  <path class="x-fault-line" style="stroke-width:3" d="${headCart(-63, -32)}"/>
  <path class="x-fault" d="${spur}"/>
</g>
<g class="x-move" style="--rot:${TURN}deg;--tx:-5px;--ty:1px;transform-origin:${J[0]}px ${J[1]}px">
  <path class="x-bone" d="${toePath(pp)}"/>
  <path class="x-bone" d="${toePath(dp)}"/>
  <path class="x-nail" d="${toePath(nail)}"/>
  <path class="x-cart" d="${smooth(arc(-40, 40, 41, 41, 8, [300, 0]).map(toeFrame), false)}"/>
  <path class="x-cart only-a" d="${smooth(arc(-30, 30, 91, 91, 10, [0, 0]).map(toeFrame), false)}"/>
  <path class="x-cart only-b" style="stroke-width:2" d="${smooth(arc(4, 30, 91, 91, 6, [0, 0]).map(toeFrame), false)}"/>
  <path class="x-fault only-b" d="${toePath(phalanxSpur)}"/>
</g>
<path class="x-arrow only-a" d="${smooth(arc(20, A + 4, R, R, 14), false)}"/>
<path class="x-arrow only-b" d="${smooth(arc(20, B + 4, R, R, 7), false)}"/>
`,
};

export default scene;
