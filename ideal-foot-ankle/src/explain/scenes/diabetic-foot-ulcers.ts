import type { XScene } from '../types';

/*
  A slice straight across the ball of a standing right foot, through the five metatarsal heads, seen
  from the front (from the toes), so the big toe side is on the right and the little toe side on the
  left. Floor at y = 600. Scale 8 units per millimetre.
  Approximate adult sizes used: forefoot about 9 cm wide at the metatarsal heads; first metatarsal
  head about 18 mm wide and 17 mm tall, resting on two sesamoid bones; lesser heads about 10 mm wide
  and 11 mm tall; about 9 mm of fat pad and flexor tendon between the lesser heads and the floor; sole
  skin about 2 mm thick. The plantar digital nerves and arteries run between the heads, beneath the
  deep transverse metatarsal ligament that ties the heads together.
  State b: callus under the second metatarsal head, and beneath it an ulcer through the skin into the
  fat (the first of the three depth grades: skin and fat, muscle or tendon, bone).
*/

const skin =
  'M240,598 L850,598 C884,596 906,570 910,530 C914,490 908,440 888,404 C866,366 830,346 790,344 C730,342 690,376 638,386 C590,394 560,392 524,394 C470,398 440,402 412,406 C360,412 330,414 302,420 C250,432 214,456 204,494 C194,540 200,592 240,598 Z';
const fat =
  'M212,548 C240,540 270,548 302,552 C360,552 400,546 440,544 C500,542 560,540 600,538 C640,538 680,544 720,556 C760,566 820,568 880,556 C896,552 902,566 898,580 C890,588 876,590 860,590 L232,590 C216,588 206,566 212,548 Z';

// Metatarsal heads, little toe side first: [cx, cy, rx, ry].
const heads: [number, number, number, number][] = [
  [302, 494, 36, 38],
  [412, 484, 36, 40],
  [524, 476, 38, 42],
  [638, 470, 40, 44],
  [790, 444, 72, 68],
];
// Plantar digital nerve and artery in each gap, and beside the first and fifth heads: nerve [x, y], artery [x, y].
const bundles: [[number, number], [number, number]][] = [
  [[250, 562], [262, 556]],
  [[354, 556], [367, 550]],
  [[465, 552], [478, 546]],
  [[578, 548], [591, 542]],
  [[690, 548], [704, 542]],
  [[872, 560], [884, 553]],
];

const bones = heads
  .map(([cx, cy, rx, ry]) => `<ellipse class="x-bone" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><ellipse class="x-marrow" cx="${cx}" cy="${cy + 2}" rx="${Math.round(rx * 0.62)}" ry="${Math.round(ry * 0.62)}"/>`)
  .join('');
// Flexor tendons under the lesser heads, extensor tendons over every head.
const tendons =
  heads
    .slice(0, 4)
    .map(([cx, cy, , ry]) => `<ellipse class="x-tendon" cx="${cx}" cy="${cy + ry + 10}" rx="16" ry="8"/>`)
    .join('') +
  heads.map(([cx, cy, , ry]) => `<ellipse class="x-tendon" cx="${cx}" cy="${cy - ry - 12}" rx="${cx > 700 ? 16 : 12}" ry="6"/>`).join('') +
  '<ellipse class="x-tendon" cx="792" cy="549" rx="12" ry="8"/>';
// Deep transverse metatarsal ligament between neighbouring heads, above the nerves.
const ligament = [
  [338, 522, 376, 518],
  [448, 516, 486, 512],
  [562, 510, 598, 508],
  [678, 508, 736, 516],
]
  .map(([x1, y1, x2, y2]) => `<path class="x-lig" d="M${x1},${y1} L${x2},${y2} L${x2},${y2 + 9} L${x1},${y1 + 9} Z"/>`)
  .join('');
const nervesA = bundles.map(([[x, y]]) => `<circle class="x-nerve-fill only-a" cx="${x}" cy="${y}" r="7"/>`).join('');
const nervesB = bundles
  .map(([[x, y]]) => `<circle class="x-nerve only-b" style="stroke-width:2;stroke-dasharray:3 3" cx="${x}" cy="${y}" r="6"/>`)
  .join('');
const arteries = bundles.map(([, [x, y]]) => `<circle class="x-artery" style="stroke-width:3" cx="${x}" cy="${y}" r="3.5"/>`).join('');

// Callus: thick layered hard skin on either side of the ulcer's mouth.
const callus = `
<path class="x-skin" d="M552,598 C568,580 600,573 629,577 L631,598 Z"/>
<path class="x-skin" d="M645,598 L648,577 C680,573 710,580 726,598 Z"/>
<path class="x-skin-line" style="stroke-width:1" d="M566,590 C584,582 606,579 630,582 M580,595 C596,589 612,587 630,589 M646,582 C670,579 694,582 712,590 M646,589 C664,587 680,589 698,595"/>`;
const ulcer = 'M631,598 L629,586 C608,581 598,566 612,556 C626,547 654,547 667,557 C679,568 671,582 649,586 L645,598 Z';

const scene: XScene = {
  slug: 'diabetic-foot-ulcers',
  kind: 'inside',
  view: [40, 220, 1060, 500],
  tile: [452, 396, 360, 240],
  viewName: 'a slice across the ball of the right foot through the ends of the long foot bones, seen from the front',
  states: { a: 'Healthy', b: 'Diabetic foot ulcer' },
  alt: {
    a: 'A slice across the ball of the foot: five rounded bone ends in a row, the big one on the right resting on two small bones, with a cushion of fat and skin between them and the floor. Small yellow nerves and red arteries run in the gaps between the bones.',
    b: 'Under the second bone end the skin has thickened into a layered callus, and beneath it an orange sore has broken through the skin into the fat. The nerves are drawn faded, and arrows show the bone pressing down and the floor pressing up on that one spot.',
  },
  labels: [
    { text: 'Metatarsal heads', at: [524, 452], to: [470, 300], anchor: 'middle' },
    { text: 'Big toe side', at: [880, 420], to: [960, 330] },
    { text: 'Sesamoid bones', at: [830, 532], to: [960, 470] },
    { text: 'Fat pad', at: [420, 572], to: [330, 670], anchor: 'end' },
    { text: 'Nerve', at: [465, 552], to: [470, 670], anchor: 'middle', state: 'a' },
    { text: 'Damaged nerve', at: [465, 552], to: [470, 670], anchor: 'middle', state: 'b' },
    { text: 'Callus', at: [700, 588], to: [800, 670], state: 'b' },
    { text: 'Ulcer', at: [612, 566], to: [560, 670], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [638, 470], text: 'Under the ball of the foot, the ends of the long foot bones (metatarsal heads) press down toward the floor with every step.' },
    { state: 'a', at: [540, 566], text: 'A pad of fat and thick skin cushions the bone ends from the floor.' },
    { state: 'a', at: [690, 548], text: 'Small nerves between the bones carry feeling, which warns you when one spot is under too much pressure.' },
    { state: 'b', at: [354, 556], text: 'Diabetes can damage these nerves (peripheral neuropathy). Without that warning, pressure on one spot goes on unnoticed, and many ulcers do not hurt.' },
    { state: 'b', at: [700, 576], text: 'The skin thickens into callus, which raises the pressure further. Dark blood under a callus can mean the skin beneath has already broken down.' },
    { state: 'b', at: [612, 530], text: 'The tissue beneath breaks down into an open sore (ulcer). This one reaches through the skin into the fat; deeper ones reach tendon or bone.' },
    { state: 'b', at: [690, 646], text: 'Taking pressure off the ulcer is a core part of care. For many ulcers under the ball of the foot, guidelines name a knee-high cast or a sealed boot first.' },
  ],
  sources: [
    'Schaper NC, van Netten JJ, Apelqvist J, et al. Practical guidelines on the prevention and management of diabetes-related foot disease (IWGDF 2023 update). Diabetes Metab Res Rev. 2024;40(3):e3657.',
    'Bus SA, Armstrong DG, Crews RT, et al. Guidelines on offloading foot ulcers in persons with diabetes (IWGDF 2023 update). Diabetes Metab Res Rev. 2024;40(3):e3647.',
    'Armstrong DG, Boulton AJM, Bus SA. Diabetic foot ulcers and their recurrence. N Engl J Med. 2017;376(24):2367-2375.',
  ],
  art: `
<path class="x-ground" d="M-100,602 L1200,602"/>
<path class="x-skin" d="${skin}"/>
<path class="x-soft" d="${fat}"/>
<path class="x-skin-faint" d="M214,560 C222,580 236,584 260,584 L846,584 C870,584 888,578 896,560"/>
${tendons}
${bones}
<ellipse class="x-bone" cx="758" cy="532" rx="30" ry="24"/>
<ellipse class="x-bone" cx="826" cy="530" rx="34" ry="26"/>
${ligament}
${arteries}
${nervesA}
${nervesB}
<g class="only-b">
  <ellipse class="x-heat" cx="638" cy="572" rx="70" ry="34"/>
  ${callus}
  <path class="x-fault" d="${ulcer}"/>
  <path class="x-arrow" d="M638,236 L638,368"/>
  <path class="x-arrow" d="M638,712 L638,614"/>
</g>
`,
};

export default scene;
