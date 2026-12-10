import { dorsal as d } from '../geometry.ts';
import type { XScene } from '../types';

/*
  The outer half of the front of a right foot, bones seen from above, toes up, little toe on the right.
  The shared dorsal bones (standard adult proportions, about 3.6 units per millimetre), enlarged 1.5
  times and cropped to the second to fifth rays and the midfoot behind them, so the scale here is about
  5.4 units per millimetre. The fifth metatarsal widens at its base into a knob (the tuberosity), where
  the peroneus brevis tendon attaches after running forward along the outer edge of the foot.
  Fracture sites drawn (Hatch et al. 2007; Bica et al. 2016): a hairline stress fracture across the
  shaft of the third metatarsal, a break across the base of the fifth metatarsal at the tuberosity,
  and a break in the first bone of the little toe.
*/

type P = [number, number];
const K = 1.5;
const O: P = [350, 150];
const r1 = (n: number) => Math.round(n * 10) / 10;
/** Shared-geometry point to this scene's enlarged coordinates. */
const z = ([x, y]: P): P => [r1((x - O[0]) * K), r1((y - O[1]) * K)];
const zp = (path: string) => path.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => z([+x, +y]).join(','));
const line = (pts: P[]) => 'M' + pts.map((p) => z(p).join(',')).join(' L');

/* The shared skin outline has a small kink beside the fifth metatarsal base; smooth it out here. */
const skinParts = d.skin.split(/(?=[MCLZ])/);
const skin = [
  ...skinParts.slice(0, 20),
  'C600.6,622 595.8,607 592.6,597.5 ',
  'C589.6,588 583,574 577.5,564 ',
  'C575,559.5 573.6,557 573.9,554.1 ',
  ...skinParts.slice(28),
].join('');

/** Smooth open path through points (Catmull-Rom as cubic Beziers); the first and last points only steer. */
function through(pts: P[]): string {
  let out = '';
  for (let i = 1; i < pts.length - 2; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6].map(r1);
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6].map(r1);
    out += `C${c1.join(',')} ${c2.join(',')} ${p2.map(r1).join(',')} `;
  }
  return out;
}

/* The fifth metatarsal as one bone: the shared shaft, with its base flaring out toward the little-toe
   side and back into the knob (tuberosity), which reaches past the outer corner of the cuboid. */
const mt5Parts = d.metatarsals[5].split(/(?=[MCLZ])/);
const fifth = [
  ...mt5Parts.slice(0, 18),
  through([
    [554.8, 489.9], [549.3, 529.6], [549.2, 552], [552.5, 569], [559, 582], [565, 593], [567.5, 602],
    [565.5, 610], [559.5, 614.5], [551.5, 613.5], [544, 608], [536, 602.5], [527, 600], [519.4, 598.6],
    [502, 592.2],
  ]),
  ...mt5Parts.slice(22),
].join('');

const bones = [
  ...[2, 3, 4].map((n) => d.metatarsals[n as 2]),
  fifth,
  ...[2, 3, 4, 5].flatMap((n) => d.toes[n as 2] as readonly string[]),
  d.midfoot.intcun,
  d.midfoot.latcun,
  d.midfoot.cuboid,
]
  .map((p) => `<path class="x-bone" d="${zp(p)}"/>`)
  .join('\n');

/* Peroneus brevis: along the outer edge of the cuboid to the outer, back corner of the tuberosity,
   its end following the outline of the knob so it meets the bone instead of running under it. */
const tendon = zp(
  'M553,614 C557,615.5 563,613 565.6,610 C567,608 567.6,605 567.6,603 C570,607 572,611 573,616 C579,642 586,690 592,760 L577,760 C572,700 566,652 559,628 C557,622 554.5,617 553,614 Z',
);

/* Fracture lines, jagged where the bone has broken through. */
const stress: P[] = [[424.5, 471], [431, 468.5], [435.5, 471.5], [441, 468.5]];
const base: P[] = [[539.5, 606.5], [545, 600], [549, 602], [553.5, 594.5], [557.5, 596], [562, 587]];
const toe: P[] = [[557.5, 344], [564, 339], [569, 342.5], [575, 337], [579.5, 339]];

const scene: XScene = {
  slug: 'fractures',
  kind: 'inside',
  view: [0, -25, 735, 910],
  tile: [10, 420, 435, 290],
  viewName: 'outer half of the front of the right foot, bones seen from above',
  states: { a: 'Healthy', b: 'Common fractures' },
  alt: {
    a: 'Bones of the outer half of the right foot seen from above: the smaller toes, the long bones behind them, and the knob at the base of the fifth long bone where a tendon from the outer side of the leg attaches.',
    b: 'Three glowing orange lines mark common breaks: a hairline crack across the shaft of the third long bone, a break across the base of the fifth where the tendon pulls, and a break in a bone of the little toe.',
  },
  labels: [
    { text: 'Toe bones (phalanges)', at: z([575, 290]), to: z([640, 262]) },
    { text: 'Metatarsals', at: z([570, 440]), to: z([640, 420]), state: 'a' },
    { text: 'Tendon (peroneus brevis)', at: z([582, 700]), to: z([622, 700]) },
    { text: 'Cuboid', at: z([506, 696]), to: z([512, 738]), anchor: 'middle' },
    { text: 'Base of fifth metatarsal', at: z([560, 601]), to: z([622, 598]), state: 'a' },
    { text: 'Broken base', at: z([557.5, 596]), to: z([622, 598]), state: 'b' },
    { text: 'Stress fracture', at: z([441, 470]), to: z([640, 470]), state: 'b' },
    { text: 'Broken toe', at: z([579.5, 339]), to: z([640, 340]), state: 'b' },
  ],
  points: [
    { state: 'a', at: z([436, 540]), text: 'The long bones behind the toes, the metatarsals, take load with every step, and more with running and jumping.' },
    { state: 'a', at: z([520, 612]), text: 'On the outer edge, the base of the fifth metatarsal has a knob where a tendon from the outer side of the leg attaches.' },
    { state: 'a', at: z([548, 300]), text: 'Each toe is a short row of small bones, out in front where they are easily stubbed.' },
    { state: 'b', at: z([410, 470]), text: 'A stress fracture is a hairline crack that builds up when a bone is loaded again and again, as with a fast increase in running or walking. It may not show on the first X-ray.' },
    { state: 'b', at: z([524, 588]), text: 'Rolling the ankle can pull on the tendon attached there hard enough to break the base of the fifth metatarsal.' },
    { state: 'b', at: z([546, 320]), text: 'A hard stub or a heavy object dropped on the foot can break a toe. A broken small toe is often taped to the toe beside it.' },
  ],
  sources: [
    'Hatch RL, Alsobrook JA, Clugston JR. Diagnosis and management of metatarsal fractures. Am Fam Physician. 2007;76(6):817-826.',
    'Bica D, Sprouse RA, Armen J. Diagnosis and management of common foot fractures. Am Fam Physician. 2016;93(3):183-191.',
  ],
  art: `
<path class="x-skin" d="${zp(skin)}"/>
<path class="x-tendon" d="${tendon}"/>
<g class="x-bones">
${bones}
</g>
<g class="only-b">
  <ellipse class="x-heat" cx="${z([433, 470])[0]}" cy="${z([433, 470])[1]}" rx="40" ry="56"/>
  <ellipse class="x-heat" cx="${z([548, 598])[0]}" cy="${z([548, 598])[1]}" rx="62" ry="50"/>
  <ellipse class="x-heat" cx="${z([568, 341])[0]}" cy="${z([568, 341])[1]}" rx="44" ry="40"/>
  <path class="x-fault-line" style="stroke-width:3.5" d="${line(stress)}"/>
  <path class="x-fault-line" d="${line(base)}"/>
  <path class="x-fault-line" d="${line(toe)}"/>
  <path class="x-arrow" d="${line([[567, 628], [578, 690]])}"/>
</g>
`,
};

export default scene;
