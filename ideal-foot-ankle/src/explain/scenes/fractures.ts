import { dorsal as d } from '../geometry.ts';
import type { XScene } from '../types';

/*
  The outer half of the front of a right foot, bones seen from above, toes up, little toe on the right.
  The shared dorsal bones (standard adult proportions, about 3.6 units per millimetre), enlarged 1.8
  times and cropped to the second to fifth rays and the midfoot behind them, so the scale here is about
  6.5 units per millimetre. The fifth metatarsal widens at its base into a knob (the tuberosity), where
  the peroneus brevis tendon attaches after running forward along the outer edge of the foot.
  Fracture sites drawn (Hatch et al. 2007; Bica et al. 2016): a hairline stress fracture across the
  shaft of the third metatarsal, a break across the base of the fifth metatarsal at the tuberosity,
  and a break in the first bone of the little toe.
*/

type P = [number, number];
const K = 1.8;
const O: P = [352, 168];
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

const bones = [
  ...[2, 3, 4, 5].map((n) => d.metatarsals[n as 2]),
  ...[2, 3, 4, 5].flatMap((n) => d.toes[n as 2] as readonly string[]),
  d.midfoot.intcun,
  d.midfoot.latcun,
  d.midfoot.cuboid,
  d.midfoot.navic,
  d.midfoot.fifthTuberosity,
]
  .map((p) => `<path class="x-bone" d="${zp(p)}"/>`)
  .join('\n');

/* Peroneus brevis: along the outer edge of the cuboid to the outer, back corner of the tuberosity. */
const tendon = zp(
  'M553,612 C560,606 568,604 572,612 C579,640 586,690 592,760 L577,760 C572,700 566,652 559,628 C557,622 555,617 553,612 Z',
);

/* Fracture lines, jagged where the bone has broken through. */
const stress: P[] = [[424.5, 452], [431, 449.5], [435.5, 452.5], [441, 449.5]];
const base: P[] = [[531, 607], [538, 600], [543, 603], [550, 594], [556, 597], [564, 588]];
const toe: P[] = [[557.5, 344], [564, 339], [569, 342.5], [575, 337], [579.5, 339]];

const scene: XScene = {
  slug: 'fractures',
  kind: 'inside',
  view: [0, 0, 880, 1030],
  tile: [50, 470, 450, 300],
  viewName: 'outer half of the front of the right foot, bones seen from above',
  states: { a: 'Healthy', b: 'Common fractures' },
  alt: {
    a: 'Bones of the outer half of the right foot seen from above: the smaller toes, the long bones behind them, and the knob at the base of the fifth long bone where a tendon from the outer side of the leg attaches.',
    b: 'Three glowing orange lines mark common breaks: a hairline crack across the shaft of the third long bone, a break across the base of the fifth where the tendon pulls, and a break in a bone of the little toe.',
  },
  labels: [
    { text: 'Toe bones (phalanges)', at: z([575, 290]), to: z([640, 262]) },
    { text: 'Metatarsals', at: z([570, 440]), to: z([640, 420]) },
    { text: 'Tendon (peroneus brevis)', at: z([582, 700]), to: z([622, 700]) },
    { text: 'Cuboid', at: z([520, 690]), to: z([622, 742]) },
    { text: 'Base of fifth metatarsal', at: z([562, 604]), to: z([622, 598]), state: 'a' },
    { text: 'Broken base', at: z([562, 590]), to: z([622, 598]), state: 'b' },
    { text: 'Stress fracture', at: z([441, 449.5]), to: z([640, 470]), state: 'b' },
    { text: 'Broken toe', at: z([579.5, 339]), to: z([640, 340]), state: 'b' },
  ],
  points: [
    { state: 'a', at: z([436, 520]), text: 'The long bones behind the toes, the metatarsals, take load with every step, and more with running and jumping.' },
    { state: 'a', at: z([520, 612]), text: 'On the outer edge, the base of the fifth metatarsal has a knob where a tendon from the outer side of the leg attaches.' },
    { state: 'a', at: z([548, 300]), text: 'Each toe is a short row of small bones, out in front where they are easily stubbed.' },
    { state: 'b', at: z([412, 450]), text: 'A stress fracture is a hairline crack that builds up when a bone is loaded again and again, as with a fast jump in running. It may not show on the first X-ray.' },
    { state: 'b', at: z([522, 618]), text: 'Rolling the ankle can pull on that tendon hard enough to break the base of the fifth metatarsal.' },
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
  <ellipse class="x-heat" cx="${z([433, 451])[0]}" cy="${z([433, 451])[1]}" rx="40" ry="56"/>
  <ellipse class="x-heat" cx="${z([548, 598])[0]}" cy="${z([548, 598])[1]}" rx="62" ry="50"/>
  <ellipse class="x-heat" cx="${z([568, 341])[0]}" cy="${z([568, 341])[1]}" rx="44" ry="40"/>
  <path class="x-fault-line" style="stroke-width:3.5" d="${line(stress)}"/>
  <path class="x-fault-line" d="${line(base)}"/>
  <path class="x-fault-line" d="${line(toe)}"/>
  <path class="x-arrow" d="${line([[600, 640], [606, 712]])}"/>
</g>
`,
};

export default scene;
