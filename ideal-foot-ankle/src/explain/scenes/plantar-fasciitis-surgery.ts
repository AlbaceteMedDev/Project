import type { XScene } from '../types';

/*
  The sole of a right foot seen from below, skin see-through, heel on the left and toes on the right.
  Seen from below, the big toe and the arch (the inner side) are at the bottom of the picture and the
  little toe (the outer side) is at the top. Scale about 30 units per centimetre: heel to tip of the
  big toe 26 cm, heel 6.3 cm wide, forefoot 10 cm wide across the ball of the foot.

  The plantar fascia starts on the underside of the heel bone. Its thick central band starts on the
  inner (medial) knob of the heel bone and fans out into five slips, one to each toe; a narrower
  outer (lateral) band runs to the base of the fifth metatarsal; a thin inner band covers the muscle
  of the big toe. A partial release cuts the inner part of the band where it starts on the heel bone
  (here the inner band and the inner half of the central band) and leaves the outer part intact.
*/

/** A long bone seen from below: base, waisted shaft, rounded head. */
function longBone(x1: number, y1: number, x2: number, y2: number, wb: number, ws: number, wh: number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const p = (t: number, w: number) => {
    const x = x1 + ux * len * t + nx * w;
    const y = y1 + uy * len * t + ny * w;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };
  const tip = `${(x2 + ux * wh * 0.55).toFixed(1)},${(y2 + uy * wh * 0.55).toFixed(1)}`;
  return [
    `M${p(0, -wb / 2)}`,
    `C${p(0.18, -wb / 2)} ${p(0.28, -ws / 2)} ${p(0.45, -ws / 2)}`,
    `C${p(0.7, -ws / 2)} ${p(0.82, -wh / 2)} ${p(0.95, -wh / 2)}`,
    `Q${p(1.06, -wh / 2)} ${tip}`,
    `Q${p(1.06, wh / 2)} ${p(0.95, wh / 2)}`,
    `C${p(0.82, wh / 2)} ${p(0.7, ws / 2)} ${p(0.45, ws / 2)}`,
    `C${p(0.28, ws / 2)} ${p(0.18, wb / 2)} ${p(0, wb / 2)} Z`,
  ].join(' ');
}

const skin =
  'M110,300 C108,245 150,206 215,203 C320,198 440,190 540,182 C610,176 660,172 695,174 ' +
  'C730,170 775,172 792,186 C803,198 798,216 780,220 C762,224 745,222 735,226 ' +
  'C760,222 800,220 828,228 C848,236 850,264 830,272 C805,278 770,277 750,281 ' +
  'C785,276 830,276 858,284 C880,292 880,322 858,328 C830,334 790,332 758,335 ' +
  'C795,332 845,332 882,340 C902,348 902,378 880,384 C845,390 800,388 760,392 ' +
  'C800,386 860,386 895,400 C918,412 918,462 892,474 C860,484 800,484 740,478 ' +
  'C700,476 660,474 620,468 C540,455 450,432 370,425 C300,420 250,408 215,398 C150,396 110,355 110,300 Z';

const bones = [
  // Heel bone (calcaneus) from below: broad heel, narrower front end toward the cuboid.
  'M130,300 C128,250 160,228 205,226 C260,224 300,234 340,238 C380,242 408,246 420,258 C430,276 428,306 414,322 C392,338 352,342 312,350 C272,358 240,372 205,372 C160,372 132,345 130,300 Z',
  // Cuboid, navicular and the three cuneiforms.
  'M426,252 C450,242 480,236 500,230 L512,290 C490,296 460,300 432,302 C424,286 422,266 426,252 Z',
  'M402,318 C418,310 440,312 450,322 L454,404 C448,420 428,428 414,420 C402,396 398,350 402,318 Z',
  'M458,302 L512,296 L512,334 L458,330 Z',
  'M458,334 L512,338 L512,364 L458,360 Z',
  'M458,366 L514,370 L516,426 C500,432 472,430 460,420 Z',
  // Metatarsals, first (inner, bottom) to fifth (outer, top).
  longBone(520, 398, 700, 440, 50, 26, 44),
  longBone(516, 352, 722, 360, 30, 16, 30),
  longBone(514, 318, 708, 304, 28, 15, 28),
  longBone(512, 282, 688, 250, 28, 14, 27),
  longBone(506, 238, 664, 196, 34, 14, 26),
  // Toe bones (phalanges). Big toe: proximal and distal.
  longBone(728, 446, 808, 440, 34, 22, 30),
  longBone(818, 440, 880, 438, 28, 22, 26),
  // Toes 2 to 4: proximal, middle and distal phalanges.
  longBone(744, 361, 800, 359, 20, 12, 18),
  longBone(810, 359, 836, 359, 14, 9, 11),
  longBone(842, 359, 868, 360, 11, 8, 9),
  longBone(728, 303, 780, 302, 18, 11, 17),
  longBone(790, 302, 814, 303, 13, 8, 10),
  longBone(820, 303, 845, 304, 10, 7, 8),
  longBone(708, 248, 758, 248, 17, 10, 16),
  longBone(766, 248, 788, 249, 12, 8, 9),
  longBone(794, 249, 815, 250, 9, 7, 7),
  // Little toe: proximal phalanx, then the middle and distal phalanges, which are often fused.
  longBone(686, 196, 730, 196, 16, 10, 14),
  longBone(738, 196, 772, 198, 13, 8, 11),
]
  .map((d) => `<path class="x-bone-far" d="${d}"/>`)
  .join('\n');

// Outer (lateral) band: outer knob of the heel bone to the base of the fifth metatarsal.
const lateralBand =
  'M182,250 C200,240 240,236 280,234 C360,230 440,224 500,222 L504,238 C440,242 360,250 282,256 C240,260 205,264 186,262 Z';

// Central band: top (outer) edge, then five slips that part near the middle of the metatarsals and
// taper to narrow ends at the base of each toe, then the bottom (inner) edge back to the heel.
const centralTop =
  'M180,282 C280,270 420,256 560,246 ' +
  'Q629.9,219.5 681,193.8 Q686.2,197.8 687,204.2 Q646.3,230.7 604,268 ' +
  'Q659.9,258.3 704,243.4 Q708.4,248.2 708,254.6 Q663,271.6 610,301 ' +
  'Q673.7,303.4 725.2,298 Q728.5,303.7 726.8,310 Q674.8,317.7 612,336 ' +
  'Q682.2,349.9 740.2,354 Q742.5,360.1 739.8,366 Q680.8,367 608,377 ' +
  'Q669.5,412.8 724.4,436.4 Q724.4,443.8 719.6,449.6 Q655.7,430.4 572,414 ' +
  'C450,396 350,380 296,371 ';
const centralA = `${centralTop}C282,368 266,366 250,363 C228,360 205,356 184,352 C170,340 168,292 180,282 Z`;
// The same band after the release: a wedge-shaped gap through its inner half, the cut ends drawn apart.
const centralB = `${centralTop}L268,316 L250,363 C228,360 205,356 184,352 C170,340 168,292 180,282 Z`;

// Thin inner (medial) band over the muscle of the big toe.
const medialA =
  'M192,360 L254,372 L296,381 C400,402 500,422 560,434 C600,444 640,456 668,466 L664,476 C630,468 590,458 556,447 C500,436 400,414 296,393 L254,384 L190,372 Z';
const medialB1 = 'M192,360 L248,371 L244,383 L190,372 Z';
const medialB2 =
  'M302,382 C400,402 500,422 560,434 C600,444 640,456 668,466 L664,476 C630,468 590,458 556,447 C500,436 400,414 306,394 Z';

const scene: XScene = {
  slug: 'plantar-fasciitis-surgery',
  kind: 'how',
  view: [-150, 90, 1200, 520],
  tile: [96, 150, 570, 380],
  // On a phone the long, low sole is drawn toes up, as soles are usually shown, so it is not too thin.
  compactTurn: -90,
  viewName: 'the sole of the right foot, seen from below, skin see-through',
  states: { a: 'Before', b: 'After a partial release' },
  alt: {
    a: 'Seen from below, the plantar fascia starts on the heel bone and fans out in bands to the base of each toe. Where it starts on the heel it is thick and glowing orange.',
    b: 'A thin instrument enters through a small cut on the inner side of the heel. The inner part of the band has been cut through near the heel bone and its cut ends have drawn apart, while the outer part of the band is left whole.',
  },
  labels: [
    { text: 'Heel bone', at: [140, 300], to: [70, 308], anchor: 'end' },
    { text: 'Plantar fascia', at: [540, 300], to: [540, 150], anchor: 'middle' },
    { text: 'Little toe', at: [778, 198], to: [850, 140] },
    { text: 'Big toe', at: [890, 440], to: [960, 400] },
    { text: 'Inner side (arch)', at: [470, 437], to: [520, 548], state: 'a' },
    { text: 'Cut inner part', at: [272, 352], to: [180, 548], anchor: 'end', state: 'b' },
    { text: 'Outer part left whole', at: [320, 282], to: [300, 160], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: [282, 316], text: 'In long-lasting plantar fasciitis the band is thick and sore where it starts on the heel bone. Surgery is considered only after many months of well-followed care.' },
    { state: 'a', at: [566, 334], text: 'From the heel the band (plantar fascia) fans out to the base of every toe and helps hold up the arch.' },
    { state: 'b', at: [318, 348], text: 'The surgeon cuts part of the band near the heel bone, usually its inner part, to ease the tension on the sore tissue.' },
    { state: 'b', at: [420, 262], text: 'Only part is released, because the fascia helps hold up the arch.' },
    { state: 'b', at: [316, 452], text: 'This is done through a small open cut, or through tiny cuts with a thin camera (endoscope). A large heel spur may be removed too.' },
    { state: 'b', at: [600, 190], text: 'Afterward the arch can sit a little lower, and some people ache along the outer side of the foot.' },
  ],
  sources: [
    'Johannsen F, Konradsen L, Hansen P, et al. The effect of endoscopic partial plantar fasciotomy on morphologic and functional properties of the foot. Foot Ankle Int. 2023;44(5):415-423.',
    'Cheung JT, An KN, Zhang M. Consequences of partial and total plantar fascia release: a finite element study. Foot Ankle Int. 2006;27(2):125-132.',
    'Moraes do Carmo CC, Fonseca de Almeida Melão LI, Valle de Lemos Weber MF, et al. Anatomical features of plantar aponeurosis: cadaveric study using ultrasonography and magnetic resonance imaging. Skeletal Radiol. 2008;37(10):929-935.',
  ],
  art: `
<path class="x-skin" d="${skin}"/>
${bones}
<ellipse class="x-bone-far" cx="694" cy="424" rx="11" ry="13"/>
<ellipse class="x-bone-far" cx="694" cy="456" rx="11" ry="13"/>
<path class="x-fascia" d="${lateralBand}"/>
<path class="x-fascia only-a" d="${centralA}"/>
<path class="x-fascia only-a" d="${medialA}"/>
<g class="only-b">
  <path class="x-fascia" d="${centralB}"/>
  <path class="x-fascia" d="${medialB1}"/>
  <path class="x-fascia" d="${medialB2}"/>
</g>
<ellipse class="x-heat" cx="212" cy="318" rx="50" ry="42"/>
<path class="x-fault" d="M181,286 C196,276 222,280 244,292 C252,306 250,332 240,350 C224,357 204,356 187,351 C172,338 170,298 181,286 Z"/>
<g class="only-b">
  <path class="x-tool" d="M266,640 L266,384 L274,366 L282,384 L282,640 Z"/>
</g>
`,
};

export default scene;
