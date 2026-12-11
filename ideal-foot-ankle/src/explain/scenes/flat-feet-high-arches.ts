import type { XScene } from '../types';

/*
  The lower right leg and heel seen from behind, standing: inner side (medial) on the left, outer
  side on the right, floor at y = 620, about 28 units per centimetre. Drawn fresh for this view.
  Standard adult proportions: leg about 10 cm wide at the top of the view (21 cm above the floor),
  about 7 cm at its narrowest; heel about 6.4 cm wide; inner ankle bone (medial malleolus, the lower
  end of the tibia) tip about 7.5 cm and outer ankle bone (lateral malleolus, the lower end of the
  fibula) tip about 6.5 cm above the floor; ankle joint about 9 cm up; Achilles tendon about 1.6 cm
  wide at its narrowest, widening to about 3 cm where it attaches to the back of the heel bone,
  2 to 4 cm above the floor; heel fat pad about 1.5 cm thick.
  The posterior tibial tendon runs down behind the inner ankle bone, turns under its tip and runs
  forward to the inner side of the midfoot (here it disappears into the depth).

  State b, a flexible flat foot as in posterior tibial tendon dysfunction (Johnson and Strom 1989;
  Kohls-Gatzoulis et al. 2004): the heel bone tilts outward under the ankle bone (drawn at 12 degrees),
  turning about a point inside the heel bone, below the joint under the talus (subtalar joint). That
  joint is drawn as two matching arcs centred on the same point, the heel bone's top convex as its
  posterior facet is, so the heel bone slides under the talus without a gap opening or the bones
  overlapping. The soft heel and the lower Achilles tendon lean with it, the arch sags so the inner
  side of the midfoot bulges, and more of the outer toes show beyond the heel. A high arch tends the other way,
  with the heel tipped inward (Manoli and Graham 2005).
*/

const r1 = (n: number) => Math.round(n * 10) / 10;
const TILT = 12; // degrees of outward heel tilt in state b
const PIVOT: [number, number] = [500, 560]; // inside the heel bone: centre of the subtalar joint arcs
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** Lean of the soft heel in state b, about the same PIVOT as the heel bone: nothing above the ankle,
 *  full tilt below the top of the heel bone. */
const lean = (x: number, y: number): [number, number] => [
  x + Math.tan((TILT * Math.PI) / 180) * (y - PIVOT[1]) * smooth((y - 420) / 80),
  y,
];
/** Apply a point transform to every coordinate pair of a path written as "M x,y C x,y x,y x,y ...". */
const mapPath = (d: string, f: (x: number, y: number) => [number, number]) =>
  d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => f(+x, +y).map(r1).join(','));

const skinA =
  'M362,30 C368,130 398,230 414,300 C418,326 408,356 408,380 C408,404 418,424 418,446 ' +
  'C418,468 410,492 410,516 C410,566 416,604 444,614 C470,622 530,622 556,614 ' +
  'C584,604 590,566 590,516 C590,492 588,474 596,458 C608,440 620,424 620,398 ' +
  'C620,370 612,334 614,300 C620,230 632,130 638,30';
const skinB = mapPath(skinA, lean);
const achillesA =
  'M465,30 C468,180 478,330 478,400 C478,450 462,490 458,540 C470,552 530,552 542,540 ' +
  'C538,490 522,450 522,400 C522,330 532,180 535,30 Z';
const achillesB = mapPath(achillesA, lean);
const muscles = [
  'M404,30 L466,30 C468,90 471,150 474,204 C448,160 416,100 404,30 Z',
  'M596,30 L534,30 C532,90 529,150 526,204 C552,160 584,100 596,30 Z',
];
const tibia =
  'M456,30 L532,30 C533,150 536,240 546,300 C552,330 552,356 546,372 L470,372 C470,388 466,404 456,412 ' +
  'C446,418 432,414 426,402 C418,384 418,350 426,320 C436,270 452,150 456,30 Z';
const fibula =
  'M566,30 L600,30 C600,150 602,250 604,320 C608,360 610,400 600,426 C594,438 580,442 570,436 ' +
  'C558,428 550,400 550,372 C550,340 556,300 558,250 C562,160 566,90 566,30 Z';
/** Talus: its underside a concave arc of radius 90 about PIVOT. */
const talus =
  'M470,374 C490,368 528,368 546,374 C552,396 556,420 558,442 C558,458 552,472 541,480 ' +
  'A90,90 0 0,0 465,477 C458,472 454,452 456,430 C458,410 462,390 470,374 Z';
/** Heel bone: its top a convex arc of radius 84 about PIVOT (a 6-unit joint space), the inner shelf
 *  (sustentaculum tali) on the left. */
const calcaneus =
  'M448,494 A84,84 0 0,1 562,503 C566,524 568,548 562,566 C556,584 530,590 500,590 ' +
  'C470,590 446,584 440,566 C436,548 436,532 440,522 C432,516 428,506 432,500 C435,495 441,493 448,494 Z';
const fatPad = 'M440,572 C456,594 544,594 562,572 C568,596 562,610 540,614 C514,617 484,616 462,610 C444,604 434,592 440,572 Z';
const ptt =
  'M450,30 C449,160 447,260 444,356 C441,384 438,404 432,420 C428,436 424,448 420,468 ' +
  'L434,472 C434,464 436,456 438,448 C446,428 454,400 457,356 C460,260 463,160 464,30 Z';
const pttSore =
  'M444,356 C441,384 438,404 432,420 C428,436 424,448 420,468 L434,472 C434,464 436,456 438,448 C446,428 454,400 457,356 Z';
/** The inner border of the foot, beyond the heel: the arch, then the ball of the big toe on the floor. */
const archA = 'M410,452 C400,482 394,530 392,570 C391,596 388,612 382,620';
const archB = 'M412,450 C380,470 352,504 350,548 C349,584 356,608 366,620';
/** The outer toes, beyond the heel. */
const toesA = 'M590,594 C600,588 612,592 614,604 C615,612 612,618 606,620';
const toesB =
  'M612,588 C624,580 638,584 642,596 C652,590 666,594 668,606 C678,602 690,608 690,616 C690,620 686,621 680,621';

const scene: XScene = {
  slug: 'flat-feet-high-arches',
  kind: 'inside',
  view: [60, 10, 900, 680],
  tile: [280, 335, 441, 294],
  viewName: 'the lower right leg and heel from behind, standing, skin see-through',
  states: { a: 'Typical arch', b: 'Flat foot' },
  alt: {
    a: 'Seen from behind, the heel bone sits straight under the ankle: a dashed line through the heel continues the line of the leg, and the Achilles tendon runs straight down. A tendon curves behind the inner ankle bone toward the arch.',
    b: 'The heel bone and the soft heel lean outward, so the line through the heel tilts away from the line of the leg and the Achilles tendon bends. The inner side of the foot bulges and sags, more outer toes show, and the tendon behind the inner ankle bone glows orange.',
  },
  labels: [
    { text: 'Shin bone (tibia)', at: [465, 232], to: [340, 196], anchor: 'end' },
    { text: 'Arch tendon', at: [455, 300], to: [340, 290], anchor: 'end' },
    { text: 'Inner ankle bone', at: [424, 376], to: [340, 396], anchor: 'end' },
    { text: 'Arch, inner side', at: [391, 560], to: [340, 640], anchor: 'end', state: 'a' },
    { text: 'Arch, inner side', at: [351, 548], to: [330, 640], anchor: 'end', state: 'b' },
    { text: 'Outer leg bone (fibula)', at: [584, 200], to: [662, 150] },
    { text: 'Achilles tendon', at: [524, 300], to: [662, 260] },
    { text: 'Outer ankle bone', at: [604, 410], to: [662, 380] },
    { text: 'Heel bone (calcaneus)', at: [550, 560], to: [662, 520], state: 'a' },
    { text: 'Heel bone (calcaneus)', at: [548, 560], to: [662, 520], state: 'b' },
    { text: 'Outer toes', at: [664, 604], to: [720, 660], state: 'b' },
  ],
  points: [
    { state: 'a', at: [520, 604], text: 'Seen from behind, the heel bone usually sits nearly straight under the leg, and the Achilles tendon runs straight down to it.' },
    { state: 'a', at: [412, 236], text: 'The arch tendon (posterior tibial tendon) runs behind the inner ankle bone and under the foot to the arch. It helps hold up the arch.' },
    { state: 'a', at: [372, 520], text: 'Arch height varies a great deal from person to person. Many flat or high-arched feet cause no trouble at all.' },
    { state: 'b', at: [556, 604], text: 'In a flat foot the heel bone tilts outward under the ankle, and the lower Achilles tendon bends with it.' },
    { state: 'b', at: [334, 500], text: 'The arch sags toward the floor and the inner side of the foot bulges, so most of the sole touches the ground.' },
    { state: 'b', at: [398, 424], text: 'This can strain the tendons and ligaments on the inside of the ankle. An arch that falls in adult life, often on one side, can mean this tendon is weakening.' },
    { state: 'b', at: [704, 596], text: 'More of the outer toes show from behind. A high arch tends the other way: the heel tips inward and more weight falls on the heel and the ball of the foot.' },
  ],
  sources: [
    'Johnson KA, Strom DE. Tibialis posterior tendon dysfunction. Clin Orthop Relat Res. 1989;(239):196-206.',
    'Kohls-Gatzoulis J, Angel JC, Singh D, et al. Tibialis posterior dysfunction: a common and treatable cause of adult acquired flatfoot. BMJ. 2004;329(7478):1328-1333.',
    'Manoli A 2nd, Graham B. The subtle cavus foot, "the underpronator". Foot Ankle Int. 2005;26(3):256-263.',
  ],
  art: `
<path class="x-ground" d="M80,622 L940,622"/>
<path class="x-cut" d="M362,30 L638,30"/>
<path class="x-skin-faint only-a" d="${archA}"/>
<path class="x-skin-faint only-b" d="${archB}"/>
<path class="x-skin-faint only-a" d="${toesA}"/>
<path class="x-skin-faint only-b" d="${toesB}"/>
<path class="x-skin-fill only-a" d="${skinA} Z"/>
<path class="x-skin-line only-a" d="${skinA}"/>
<path class="x-skin-fill only-b" d="${skinB} Z"/>
<path class="x-skin-line only-b" d="${skinB}"/>
${muscles.map((d) => `<path class="x-muscle" d="${d}"/>`).join('')}
<path class="x-bone" d="${fibula}"/>
<path class="x-bone" d="${tibia}"/>
<path class="x-marrow" d="M494,60 C494,160 496,260 500,340"/>
<path class="x-bone" d="${talus}"/>
<path class="x-cart" d="M472,372 C495,367 525,367 546,372"/>
<g class="x-move" style="--rot:${-TILT}deg;transform-origin:${PIVOT[0]}px ${PIVOT[1]}px">
  <path class="x-bone" d="${calcaneus}"/>
  <path class="x-soft" d="${fatPad}"/>
</g>
<path class="x-tendon only-a" d="${achillesA}"/>
<path class="x-tendon only-b" d="${achillesB}"/>
<path class="x-tendon" d="${ptt}"/>
<path class="x-cut" d="M500,250 L500,452"/>
<g class="x-move" style="--rot:${-TILT}deg;transform-origin:${PIVOT[0]}px ${PIVOT[1]}px">
  <path class="x-cut" d="M500,480 L500,654"/>
</g>
<g class="only-b">
  <ellipse class="x-heat" cx="440" cy="418" rx="40" ry="62"/>
  <path class="x-fault" d="${pttSore}"/>
</g>
`,
};

export default scene;
