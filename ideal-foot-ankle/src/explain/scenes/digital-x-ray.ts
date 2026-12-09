import { medial as m } from '../geometry.ts';
import type { XScene } from '../types';

/*
  Two pictures in one frame.

  How the picture is made: a standing side view of the right foot, set up as it is for a weight-bearing
  side X-ray, seen from the front. The person stands on a low platform; the flat digital detector
  stands upright in a slot along the inner side of the foot (between the feet), and the X-ray tube
  sits on the outer side, so the beam crosses the foot from outer to inner side (Lampignano and
  Kendrick 2018). Front view, viewer facing the person, so the outer side of the right foot is on the
  left. About 30 units per centimetre: ankle about 6 cm wide above the ankle bones, inner ankle bone
  tip about 7.5 cm and outer ankle bone tip about 6.5 cm above the floor, forefoot about 10 cm wide.

  What it shows: the side picture that results, drawn from the shared medial drawing (about 31 units
  per centimetre). In an X-ray all the bones overlap: the outer leg bone (fibula) over the back of the
  shin bone and the ankle, the cube-shaped bone and the smaller long foot bones over the big-toe side.
  Bone is drawn bright, soft tissue only as a faint outline, and tendons, the plantar fascia and joint
  cartilage are left out because they barely show; each joint appears as a gap. The shin bone is lifted
  3 mm so the ankle joint shows as the gap it is on an X-ray. A spur on the underside of the heel
  bone is shown as an example finding (associated with heel pain; McMillan et al. 2009).
*/

const r1 = (n: number) => Math.round(n * 10) / 10;
const tf = (d: string, f: (x: number, y: number) => [number, number]) =>
  d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, a: string, b: string) => {
    const [x, y] = f(+a, +b);
    return `${r1(x)},${r1(y)}`;
  });

/* ---------- How the picture is made: front view ---------- */
const FLOOR = 560;
const legSkin =
  'M432,60 C440,140 462,220 470,280 C472,300 456,316 450,340 C446,362 448,380 440,400 C430,430 420,470 412,500 C406,520 402,536 404,552 ' +
  'C410,544 420,540 430,546 C436,538 446,536 456,544 C462,534 474,532 484,540 C490,530 506,528 520,536 C528,526 548,524 566,532 ' +
  'C578,516 610,510 650,512 C690,514 712,526 714,548 C716,520 712,480 700,446 C690,418 680,396 676,372 C674,350 680,330 676,308 ' +
  'C668,280 652,220 660,140 C664,110 676,80 688,60';
const legFill = `${legSkin} L${FLOOR > 0 ? 714 : 0},${FLOOR} L404,${FLOOR} Z`;
const toesOutline = 'M404,552 L404,560 L714,560 L714,548';
const tibiaF =
  'M546,60 L622,60 C622,140 626,220 640,270 C650,290 664,300 668,318 C672,334 664,348 652,350 C640,350 632,340 630,322 L630,306 C600,300 560,300 526,306 C518,296 516,280 524,264 C536,220 544,140 546,60 Z';
const fibulaF =
  'M472,60 L496,60 C494,140 494,220 500,280 C506,310 508,350 500,374 C494,390 476,392 466,380 C454,362 456,330 462,300 C468,240 472,140 472,60 Z';
const talusF = 'M528,318 C556,310 604,310 626,318 C634,340 632,370 620,388 C596,398 556,398 532,390 C520,370 518,338 528,318 Z';
const calcaneusF = 'M484,404 C510,394 600,394 624,404 C636,430 634,480 620,512 C600,524 510,524 492,512 C474,484 472,432 484,404 Z';
const navicularF = 'M612,398 C636,392 666,398 678,410 C684,428 676,446 660,452 C640,456 620,450 612,438 Z';
const cuboidF = 'M446,436 C466,428 500,430 512,440 C516,458 512,478 500,486 C482,490 458,488 448,478 C440,464 440,448 446,436 Z';
const toeBones = [
  [420, 548, 9, 7], [462, 546, 10, 8], [502, 544, 11, 8], [546, 542, 12, 9], [650, 534, 24, 14],
]
  .map(([cx, cy, rx, ry]) => `<ellipse class="x-bone" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`)
  .join('');
const metHeads = [
  [424, 528, 10, 8], [464, 524, 11, 9], [504, 520, 12, 9], [548, 516, 13, 10], [646, 508, 20, 13],
]
  .map(([cx, cy, rx, ry]) => `<ellipse class="x-bone-far" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`)
  .join('');
// Tube on the outer side; detector upright along the inner side; platform under the foot.
const FOCUS: [number, number] = [196, 420];
const PLATE = 770;
const tube = `
<path class="x-tool" d="M40,356 C40,346 48,338 58,338 L150,338 C160,338 168,346 168,356 L168,484 C168,494 160,502 150,502 L58,502 C48,502 40,494 40,484 Z"/>
<path class="x-tool" d="M168,392 L${FOCUS[0]},400 L${FOCUS[0]},440 L168,448 Z"/>
<circle class="x-tool" cx="104" cy="420" r="26"/>`;
const plate = `<path class="x-tool" d="M${PLATE},190 L${PLATE + 18},190 L${PLATE + 18},${FLOOR + 30} L${PLATE},${FLOOR + 30} Z"/>`;
const platform = `<path class="x-ground" d="M340,${FLOOR} L840,${FLOOR} L840,${FLOOR + 40} L340,${FLOOR + 40} Z"/>`;
const beam = `<path class="x-tool" d="M${FOCUS[0]},${FOCUS[1]} L${PLATE},214 L${PLATE},${FLOOR - 4} Z"/>`;
const rays = [236, 300, 364, 428, 492]
  .map((y) => `<path class="x-wave" d="M${FOCUS[0] + 4},${FOCUS[1]} L${PLATE - 4},${y}"/>`)
  .join('');

/* ---------- What it shows: the side picture ---------- */
const X = (d: string, dy = 0) => tf(d, (x, y) => [x - 60, y + 80 + dy]);
const fibulaL = 'M300,0 L345,0 C346,80 350,170 352,220 C356,262 340,298 318,302 C298,304 286,286 284,262 C282,200 292,100 300,0 Z';
const cuboidL = 'M478,326 C500,318 540,322 560,330 C572,350 570,384 556,398 C530,404 500,402 482,394 C474,372 472,346 478,326 Z';
const lateralCuneiformL = 'M548,276 C570,270 600,272 614,280 L618,330 C600,336 570,336 552,330 Z';
const metatarsals234L =
  'M612,282 C660,290 720,316 770,346 C790,350 806,362 806,378 C806,392 792,398 778,394 C740,380 690,350 614,330 Z';
const metatarsal5L =
  'M552,392 C548,404 558,416 572,416 C640,424 700,432 746,442 C760,446 770,442 770,432 C770,420 760,414 746,414 C700,406 640,398 580,388 C570,384 556,384 552,392 Z';
const lesserToesL = 'M812,370 C840,368 870,374 892,382 C902,390 898,402 886,404 C860,402 836,396 814,392 Z';
const spurL = 'M210,431 C234,430 258,426 284,420 C264,417 244,417 224,420 Z';

const scene: XScene = {
  slug: 'digital-x-ray',
  kind: 'shows',
  view: [0, 30, 1200, 600],
  tile: [20, 150, 600, 400],
  viewName: 'the right foot standing for a side X-ray, seen from the front, and the side picture it makes',
  states: { a: 'How the picture is made', b: 'What it shows' },
  alt: {
    a: 'Seen from the front, a person stands with the right foot on a low platform. An X-ray tube on the outer side sends a fan-shaped beam across the ankle and foot to a flat digital plate standing upright along the inner side of the foot.',
    b: 'The resulting side picture of the foot and ankle: the bones show bright and overlap one another, each joint shows as a gap, the skin is only a faint outline, and a small spur on the underside of the heel bone glows orange.',
  },
  labels: [
    { text: 'X-ray tube', at: [104, 360], to: [104, 300], anchor: 'middle', state: 'a' },
    { text: 'Digital plate', at: [PLATE + 18, 260], to: [850, 230], state: 'a' },
    { text: 'Shin bone (tibia)', at: [584, 120], to: [850, 110], state: 'a' },
    { text: 'Outer side', at: [436, 120], to: [380, 110], anchor: 'end', state: 'a' },
    { text: 'Inner side', at: [676, 300], to: [850, 340], state: 'a' },
    { text: 'Platform', at: [810, FLOOR + 20], to: [850, 470], state: 'a' },
    { text: 'Shin bone', at: [300, 130], to: [520, 100], state: 'b' },
    { text: 'Outer leg bone (fibula)', at: [240, 200], to: [40, 100], anchor: 'start', state: 'b' },
    { text: 'Heel bone (calcaneus)', at: [150, 440], to: [40, 600], anchor: 'start', state: 'b' },
    { text: 'Skin, faint', at: [866, 498], to: [930, 600], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [244, 404], text: 'The tube sends a brief, small dose of X-rays across the foot. For this side view the plate stands beside the foot; for others the foot rests on it.' },
    { state: 'a', at: [590, 250], text: 'Bone absorbs more of the X-rays than soft tissue does, so less reaches the plate behind bone. Bone shows white, soft tissue grey or dark.' },
    { state: 'a', at: [560, FLOOR + 20], text: 'You stand so the picture shows how the bones line up under your weight, and hold still for a moment for each picture.' },
    { state: 'b', at: [640, 380], text: 'Bone shows white, and overlapping bones brighter. Most breaks in the toes, foot and ankle show as a line through the bone.' },
    { state: 'b', at: [302, 282], text: 'Cartilage does not show, so each joint looks like a gap between bones. A narrowed gap with bone spurs is a sign of arthritis.' },
    { state: 'b', at: [212, 532], text: 'Bony growths show clearly, such as this spur on the underside of the heel bone.' },
    { state: 'b', at: [92, 300], text: 'Tendons, ligaments and nerves barely show, so a normal X-ray does not rule out a soft-tissue injury. An ultrasound or MRI may be suggested.' },
  ],
  sources: [
    'Lampignano JP, Kendrick LE. Bontrager’s Textbook of Radiographic Positioning and Related Anatomy. 9th ed. St. Louis: Elsevier; 2018.',
    'Bushberg JT, Seibert JA, Leidholdt EM Jr, Boone JM. The Essential Physics of Medical Imaging. 3rd ed. Philadelphia: Lippincott Williams & Wilkins; 2012.',
    'McMillan AM, Landorf KB, Barrett JT, Menz HB, Bird AR. Diagnostic imaging for chronic plantar heel pain: a systematic review and meta-analysis. J Foot Ankle Res. 2009;2:32.',
  ],
  art: `
<g class="only-a">
  ${platform}
  ${beam}
  <path class="x-skin-fill" d="${legFill}"/>
  <path class="x-skin-line" d="${legSkin}"/>
  <path class="x-skin-line" d="${toesOutline}"/>
  <path class="x-cut" d="M432,60 L688,60"/>
  <path class="x-bone-far" d="${calcaneusF}"/>
  <path class="x-bone-far" d="${cuboidF}"/>
  <path class="x-bone-far" d="${navicularF}"/>
  ${metHeads}
  <path class="x-bone" d="${fibulaF}"/>
  <path class="x-bone" d="${talusF}"/>
  <path class="x-bone" d="${tibiaF}"/>
  ${toeBones}
  ${rays}
  ${tube}
  ${plate}
</g>
<g class="only-b">
  <path class="x-cut" d="M20,60 L940,60 L940,580 L20,580 Z"/>
  <path class="x-skin-faint" d="${X(m.skinLine)}"/>
  <path class="x-bone" d="${X(m.calcaneus)}"/>
  <path class="x-bone" d="${X(m.talus)}"/>
  <path class="x-bone" d="${X(m.tibia, -9)}"/>
  <path class="x-bone" d="${X(fibulaL, -6)}"/>
  <path class="x-bone" d="${X(cuboidL)}"/>
  <path class="x-bone" d="${X(m.navicular)}"/>
  <path class="x-bone" d="${X(lateralCuneiformL)}"/>
  <path class="x-bone" d="${X(m.medialCuneiform)}"/>
  <path class="x-bone" d="${X(metatarsals234L)}"/>
  <path class="x-bone" d="${X(metatarsal5L)}"/>
  <path class="x-bone" d="${X(m.metatarsal1)}"/>
  <path class="x-bone" d="${X(lesserToesL)}"/>
  <path class="x-bone" d="${X(m.proximalPhalanx1)}"/>
  <path class="x-bone" d="${X(m.distalPhalanx1)}"/>
  <ellipse class="x-bone" cx="${m.sesamoid.cx - 60}" cy="${m.sesamoid.cy + 80}" rx="${m.sesamoid.rx}" ry="${m.sesamoid.ry}"/>
  <ellipse class="x-heat" cx="190" cy="508" rx="56" ry="22"/>
  <path class="x-fault" d="${X(spurL)}"/>
</g>
`,
};

export default scene;
