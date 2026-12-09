import { medial as m } from '../geometry.ts';
import type { XScene } from '../types';

/*
  The inner side of a standing right foot inside a shoe, the shoe cut away (the shared medial
  drawing, about 31 units per centimetre, heel to toe tip 26 cm), cropped below the ankle.
  The shoe is an outline only: a sole about 1 cm thick and a heel counter about 6 cm high, the floor
  moved down to y = 512 under it.

  State a: the shoe's own flat insole (about 2.5 mm). The inner arch stands clear of it, so in-shoe
  pressure gathers under the heel and the ball of the foot.
  State b: a custom insert in place of the flat insole, built up under the arch to meet the inner arch
  (about 1 cm at its highest), with a cupped heel, its firm shell ending just behind the ball of the
  foot and a thin cover running on to the toes. Compared with flat insoles, custom insoles lowered
  pressure under the heel and the first metatarsal head and raised it under the inner midfoot
  (Bus et al. 2004): the load is shared along more of the sole.
*/

/** The shoe's flat insole (state a). */
const flatInsole = 'M126,470 L958,470 L958,478 L120,478 Z';
/** The custom insert (state b): heel cup, arch fill, shell end behind the ball, thin cover to the toes. */
const insert =
  'M127,434 C131,458 150,470 185,471 L288,471 C336,458 400,442 470,440 C540,438 600,452 652,466 ' +
  'C686,470 716,471 738,472 L932,472 L934,478 L119,478 C114,462 116,446 121,434 Z';
/** Where the firm shell ends and the thin cover starts. */
const shellEnd = 'M738,472 C744,474 748,476 750,478';
const upper =
  'M119,478 C104,450 102,400 112,360 C118,336 126,312 136,296 C200,300 300,304 370,294 ' +
  'C420,286 462,256 486,232 C530,242 572,252 614,264 C670,286 730,312 780,336 C800,346 815,356 832,362 ' +
  'C860,370 880,375 904,380 C934,388 960,402 970,424 C978,444 976,466 966,478';
const outsole = 'M112,478 L968,478 C984,478 992,488 990,498 C988,508 980,512 968,512 L128,512 C114,512 104,504 104,494 C104,486 106,478 112,478 Z';
const up = (x: number, from: number) => `<path class="x-arrow" d="M${x},${from} L${x},524"/>`;

const scene: XScene = {
  slug: 'custom-orthotics',
  kind: 'how',
  view: [-90, 150, 1180, 520],
  tile: [250, 300, 480, 320],
  viewName: 'the inner side of the right foot in a shoe, the shoe cut away and the skin see-through',
  states: { a: 'Flat insole', b: 'Custom insert' },
  alt: {
    a: 'The foot stands on the flat insole of a shoe. The arch rises clear of the insole, and the heel and the ball of the foot glow orange, where long arrows show the pressure gathering.',
    b: 'A blue insert shaped to the foot fills the space under the arch and cups the heel. Six shorter arrows of similar length show the pressure shared along the whole sole.',
  },
  labels: [
    { text: 'Heel bone', at: [214, 372], to: [60, 318], anchor: 'end' },
    { text: 'Shoe, cut away', at: [780, 336], to: [850, 262] },
    { text: 'Ball of the foot', at: [800, 468], to: [880, 640] },
    { text: 'Flat insole', at: [396, 474], to: [396, 646], anchor: 'middle', state: 'a' },
    { text: 'Custom insert', at: [396, 462], to: [396, 646], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [250, 572], text: 'On a flat insole, most of the pressure under the foot gathers in two places: the heel and the ball of the foot.' },
    { state: 'a', at: [520, 455], text: 'The inner arch stands clear of a flat insole, so it shares little of the load.' },
    { state: 'a', at: [866, 446], text: 'Pressure that gathers there can bother a sore heel, a painful joint or an irritated nerve in the ball of the foot.' },
    { state: 'b', at: [600, 424], text: 'A custom insert is made from a cast or scan of your foot after an exam, so it follows the shape of your arch.' },
    { state: 'b', at: [522, 556], text: 'Touching more of the sole, it shares the load along the foot and can take pressure off the heel and the ball of the foot.' },
    { state: 'b', at: [76, 452], text: 'Firmer inserts are designed to guide how the foot moves and steady the heel. Softer ones cushion and spread pressure away from tender spots.' },
    { state: 'b', at: [1006, 440], text: 'It supports the foot only while you wear it and does not reshape it. It needs a shoe with room, ideally one with an insole you can take out.' },
  ],
  sources: [
    'Bus SA, Ulbrecht JS, Cavanagh PR. Pressure relief and load redistribution by custom-made insoles in diabetic patients with neuropathy and foot deformity. Clin Biomech (Bristol, Avon). 2004;19(6):629-638.',
    'Landorf KB, Keenan AM, Herbert RD. Effectiveness of foot orthoses to treat plantar fasciitis: a randomized trial. Arch Intern Med. 2006;166(12):1305-1310.',
  ],
  art: `
<path class="x-ground" d="M-90,514 L1090,514"/>
<path class="x-skin-fill" d="${m.skin}"/>
<path class="x-skin-line" d="${m.skinLine}"/>
<path class="x-skin-faint" d="${m.archEdge}"/>
<path class="x-tendon" d="${m.achilles}"/>
<path class="x-bone" d="${m.calcaneus}"/>
<path class="x-bone" d="${m.talus}"/>
<path class="x-bone" d="${m.tibia}"/>
<path class="x-cart" d="${m.ankleCartilage}"/>
<path class="x-bone" d="${m.navicular}"/>
<path class="x-bone" d="${m.medialCuneiform}"/>
<path class="x-bone" d="${m.metatarsal1}"/>
<path class="x-cart" d="${m.bigToeCartilage}"/>
<ellipse class="x-bone" cx="${m.sesamoid.cx}" cy="${m.sesamoid.cy}" rx="${m.sesamoid.rx}" ry="${m.sesamoid.ry}"/>
<path class="x-bone" d="${m.proximalPhalanx1}"/>
<path class="x-bone" d="${m.distalPhalanx1}"/>
<path class="x-nail" d="${m.nail}"/>
<path class="x-cut" d="${upper}"/>
<path class="x-cut" d="${outsole}"/>
<g class="only-a">
  <path class="x-cut" d="${flatInsole}"/>
  <ellipse class="x-heat" cx="222" cy="456" rx="74" ry="26"/>
  <ellipse class="x-heat" cx="796" cy="454" rx="62" ry="24"/>
  <path class="x-fault" d="M164,450 C196,460 252,463 300,460 C262,470 204,470 172,463 Z"/>
  <path class="x-fault" d="M744,456 C772,449 814,449 842,457 C814,467 772,467 744,462 Z"/>
  ${up(215, 612)}
  ${up(800, 612)}
</g>
<g class="only-b">
  <path class="x-tool" d="${insert}"/>
  <path class="x-tool" d="${shellEnd}"/>
  ${up(210, 588)}
  ${up(335, 580)}
  ${up(460, 580)}
  ${up(585, 580)}
  ${up(710, 580)}
  ${up(800, 588)}
</g>
`,
};

export default scene;
