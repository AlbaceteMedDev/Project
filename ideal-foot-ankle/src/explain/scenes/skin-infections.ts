import type { XScene } from '../types';

/*
  The outer side of a standing right foot and ankle, toes to the right, floor at y = 602, about
  3 units per millimetre (standard adult proportions, simplified: foot 26 cm long, top of the instep
  6 to 7 cm above the floor, leg cut 14 cm above the floor). No bones: the subject is the skin.
  A block of skin from the outer side of the foot, near the little toe, is lifted out and magnified
  (not to scale), surface up: the thin outer skin (epidermis), the deeper skin (dermis) with small
  blood vessels, a hair with its oil gland and a sweat gland, then the fat under the skin (subcutaneous fat).
  Cellulitis is a bacterial infection of the deep dermis and the fat beneath it; most cases with a
  known cause are due to streptococci and Staphylococcus aureus, round bacteria drawn here as dots
  in short chains and clusters.
*/
type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;

// ---- The foot -------------------------------------------------------------------------------------
const FLOOR = 602;
const footLine =
  'M165,190 C164,290 146,380 128,450 C110,500 96,530 100,560 C104,590 130,600 165,600 C260,600 330,598 400,596 C450,594 490,589 520,591 C560,595 600,600 660,600 L800,600 C840,600 872,598 884,588 C894,578 890,560 874,552 C840,540 790,530 740,512 C640,470 540,430 470,405 C430,392 400,378 384,352 C372,300 356,240 354,190';
const footFill = `${footLine} Z`;
const legCut = 'M165,190 L354,190';
const ankleBone = 'M226,334 C218,372 236,404 262,408 C290,410 302,382 296,344';
const toeNail = 'M852,553 C862,550 872,551 879,556 C878,562 870,564 860,563 C855,560 852,557 852,553 Z';
const toeSplit = 'M800,598 C806,584 812,566 822,548';
/** The crack on the foot (state b): a zigzag about 24 units long, inside the box. */
const CRACK_PTS: P[] = [
  [722, 551],
  [729, 556],
  [732, 551],
  [740, 559],
  [743, 555],
  [751, 564],
];
const CRACK_TIP: P = [751, 564]; // the crack's lower tip, where the label points
const BOX = { x: 713, y: 524, s: 50 };
// The red zone (state b): a haze over the outer side and top of the foot, and its spreading edge.
const zoneEdge =
  'M455,440 C520,462 640,506 713,530 C736,537 768,538 780,556 C790,574 770,586 720,587 C662,588 590,584 500,569 C450,560 415,542 403,510 C390,482 408,448 455,440 Z';

// ---- The magnified block of skin ------------------------------------------------------------------
const BX0 = 470;
const BX1 = 1090;
const SURF = 60; // skin surface
const JUNC = 100; // border of the outer skin and the deeper skin
const SPX = 124; // small vessels just under the outer skin
const PLEX = 216; // larger vessels at the bottom of the deeper skin
const FAT = 230;
const FASCIA = 356;
const BOTTOM = 372;
const CRACK = 770;
const junction = (x: number) => JUNC + 6 * Math.cos((2 * Math.PI * (x - BX0)) / 44);
function line(f: (x: number) => number, a = BX0, b = BX1, step = 5): string {
  let d = '';
  for (let x = a; x < b; x += step) d += `${d ? ' L' : 'M'}${r1(x)},${r1(f(x))}`;
  return `${d} L${b},${r1(f(b))}`;
}

/** Cells of the outer skin: flat ones near the surface, rounder ones below. */
function cells(): string {
  let out = '';
  for (const [dy, rx, ry, step, off] of [
    [6, 10, 2.6, 20, 0],
    [14, 9, 3.2, 18, 9],
    [23, 7.5, 4, 15, 0],
    [32, 6.5, 4.4, 14, 7],
  ] as const) {
    const y = SURF + dy;
    for (let x = BX0 + 10 + off; x < BX1 - 8; x += step) {
      if (y + ry > junction(x) - 1 || y + ry > junction(x - rx) - 1 || y + ry > junction(x + rx) - 1) continue;
      const cut = Math.abs(x - CRACK) < 14 ? ' only-a' : '';
      out += `<ellipse class="x-marrow${cut}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
    }
  }
  return out;
}

function fatLobules(): string {
  let out = '';
  for (const [y, ry, off] of [
    [FAT + 32, 28, 0],
    [FAT + 92, 30, 36],
  ] as const) {
    for (let x = BX0 + 36 + off; x + 34 <= BX1; x += 72) out += `<ellipse class="x-soft" cx="${x}" cy="${y}" rx="34" ry="${ry}"/>`;
  }
  return out;
}

const HX = BX1 - 62; // where the hair leaves the skin

function vessels(): string {
  let out = `<path class="x-artery" style="stroke-width:2" d="M${BX0},${SPX} L${BX1},${SPX}"/>`;
  for (let x = BX0 + 22; x < BX1; x += 44) {
    if (Math.abs(x - CRACK) < 12 || Math.abs(x - HX) < 16) continue;
    out += `<path class="x-artery" style="stroke-width:1.8" d="M${x - 3},${SPX} L${x - 3},${r1(junction(x) + 7)} Q${x},${r1(junction(x) + 1)} ${x + 3},${r1(junction(x) + 7)} L${x + 3},${SPX}"/>`;
  }
  out += `<path class="x-vein" style="stroke-width:5" d="M${BX0},${PLEX - 6} C650,${PLEX - 11} 860,${PLEX - 1} ${BX1},${PLEX - 7}"/>`;
  out += `<path class="x-artery" style="stroke-width:3.5" d="M${BX0},${PLEX + 5} C670,${PLEX} 880,${PLEX + 9} ${BX1},${PLEX + 4}"/>`;
  out += `<path class="x-artery" style="stroke-width:1.8" d="M${BX0 + 92},${PLEX + 2} C${BX0 + 94},180 ${BX0 + 96},150 ${BX0 + 98},${SPX} M${BX1 - 160},${PLEX + 6} C${BX1 - 162},180 ${BX1 - 164},150 ${BX1 - 166},${SPX}"/>`;
  return out;
}

const hair = `
<path class="x-skin" style="stroke-width:1.5" d="M${HX - 12},${SURF} C${HX - 18},110 ${HX - 30},160 ${HX - 46},196 C${HX - 52},210 ${HX - 34},218 ${HX - 26},206 C${HX - 12},170 ${HX},110 ${HX + 12},${SURF} Z"/>
<path class="x-skin-line" style="stroke-width:2" d="M${HX - 36},202 C${HX - 22},168 ${HX - 10},110 ${HX},${SURF} L${HX + 22},10"/>
<ellipse class="x-soft" cx="${HX + 6}" cy="138" rx="12" ry="9"/>`;
const GX = BX0 + 46; // sweat gland
const sweatGland = `
<path class="x-skin-line" style="stroke-width:2" d="M${GX - 14},${FAT - 6} c12,-6 24,5 13,13 c-13,7 -26,-4 -15,-13 c11,-8 26,0 21,10 c-4,7 -15,7 -17,0"/>
<path class="x-skin-line" style="stroke-width:1.6" d="M${GX},${FAT - 13} C${GX + 2},180 ${GX - 4},140 ${GX + 1},${JUNC + 8} c4,-5 -4,-7 0,-12 c4,-5 -4,-7 0,-12 c4,-5 -4,-7 0,-12 L${GX + 1},${SURF}"/>`;

// Bacteria (state b): round germs in short chains and small clusters, at the crack and spreading
// through the deeper skin and the fat in a widening fan. A fixed pseudo-random sequence keeps the
// drawing the same on every build.
let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
function bacteria(): string {
  const groups: P[] = [
    [CRACK - 24, SURF - 10],
    [CRACK + 16, SURF - 16],
    [CRACK - 2, SURF + 12],
    [CRACK + 1, SURF + 28],
  ];
  for (let i = 0; i < 40; i++) {
    const depth = 0.1 + 0.9 * rand(); // 0 at the crack, 1 at the fascia
    const y = JUNC + 10 + depth * (FASCIA - JUNC - 24);
    const spread = 36 + depth * 250;
    const x = CRACK + (rand() * 2 - 1) * spread;
    if (x < BX0 + 14 || x > BX1 - 14) continue;
    groups.push([x, y]);
  }
  let out = '';
  groups.forEach(([x, y], i) => {
    const kind = i % 3;
    const a = rand() * Math.PI;
    const pts: P[] =
      kind === 2
        ? [
            [x, y],
            [x + 6.5, y],
            [x + 3.2, y - 5.5],
            [x + 3.2, y + 5.5],
          ]
        : [0, 1, 2, 3].slice(0, kind === 0 ? 4 : 3).map((k) => [x + Math.cos(a) * 7 * k, y + Math.sin(a) * 7 * k]);
    for (const [px, py] of pts) out += `<circle class="x-fault" style="stroke-width:1" cx="${r1(px)}" cy="${r1(py)}" r="3"/>`;
  });
  return out;
}
const crackEdge = `M${CRACK - 10},${SURF} L${CRACK - 1},${JUNC + 2} L${CRACK + 1},${JUNC + 2} L${CRACK + 10},${SURF}`;

/** Connectors from the small box on the foot to the bottom corners of the magnified block. */
const connectors = `M${BOX.x},${BOX.y} L${BX0},${BOTTOM} M${BOX.x + BOX.s},${BOX.y} L${BX1},${BOTTOM}`;

const scene: XScene = {
  slug: 'skin-infections',
  kind: 'inside',
  view: [30, -16, 1300, 706],
  tile: [290, 36, 840, 560],
  // The magnified block of skin, with the hair above it: a crop holds all of it, stays inside it, or leaves it out;
  // inside it, a crop holds the hair and its root whole or leaves them out.
  panels: [{ frame: [BX0 - 14, 0, BX1 - BX0 + 28, BOTTOM + 14], picture: [BX0, 0, BX1 - BX0, BOTTOM], whole: [[HX - 54, 8, 78, 214]] }],
  viewName: 'the outer side of the right foot and ankle, with a block of skin lifted out and magnified',
  states: { a: 'Healthy skin', b: 'Cellulitis' },
  alt: {
    a: 'The outer side of a right foot and ankle standing on the floor. Above it, a magnified block of skin shows the thin outer skin, the deeper skin with small blood vessels, a hair and a sweat gland, and a layer of fat underneath.',
    b: 'Bacteria have got in through a small crack near the little toe and, in the magnified block, spread down through the deeper skin and the fat in a widening, glowing orange fan. On the foot, an orange zone of redness with a dashed edge spreads back toward the ankle.',
  },
  labels: [
    { text: 'Hair', at: [HX + 18, 18], to: [1110, 14] },
    { text: 'Outer skin', at: [BX1 - 14, SURF + 20], to: [1110, 74] },
    { text: 'Deeper skin', at: [BX1 - 14, 168], to: [1110, 152] },
    { text: 'Blood vessels', at: [BX1 - 14, PLEX + 4], to: [1110, 226] },
    { text: 'Fat', at: [BX1 - 20, FAT + 92], to: [1110, 310] },
    { text: 'Bacteria', at: [CRACK + 16, SURF - 16], to: [CRACK + 70, 16], state: 'b' },
    { text: 'Outer ankle bone', at: [262, 380], to: [200, 664], anchor: 'middle' },
    { text: 'Small crack', at: CRACK_TIP, to: [900, 640], state: 'b' },
    { text: 'Spreading redness', at: [470, 520], to: [520, 664], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [BX0 + 110, SURF + 20], text: 'Healthy skin is a barrier. Its tightly packed outer layer keeps germs on the surface out.' },
    { state: 'a', at: [880, 168], text: 'Beneath it lie the deeper skin (dermis), with small blood vessels, hair roots and sweat glands, and a layer of fat.' },
    { state: 'a', at: [560, 520], text: 'Feet spend hours in warm, damp shoes and take friction with every step, so small cuts and cracks are common and easy to miss.' },
    { state: 'b', at: [CRACK - 60, SURF - 24], text: "Bacteria get in through a small break in the skin, such as a cut, a crack, a blister or skin opened up by athlete's foot." },
    { state: 'b', at: [CRACK, 318], text: 'They can spread through the deeper skin and the fat beneath it. This is called cellulitis.' },
    { state: 'b', at: [612, 538], text: 'The area becomes warm, swollen and tender, red or darker than the skin around it, and it tends to grow.' },
    { state: 'b', at: [396, 528], text: 'Spreading redness needs prompt care. Red streaks up the leg, or a fever or chills with a red, swollen foot, need emergency care.' },
  ],
  sources: [
    'Raff AB, Kroshinsky D. Cellulitis: a review. JAMA. 2016;316(3):325-337.',
    'Stevens DL, Bisno AL, Chambers HF, et al. Practice guidelines for the diagnosis and management of skin and soft tissue infections: 2014 update by the Infectious Diseases Society of America. Clin Infect Dis. 2014;59(2):e10-e52.',
  ],
  art: `
<path class="x-ground" d="M40,${FLOOR} L960,${FLOOR}"/>
<path class="x-skin-fill" d="${footFill}"/>
<g class="only-b">
  <ellipse class="x-heat" cx="592" cy="524" rx="135" ry="42" transform="rotate(20 592 524)"/>
  <ellipse class="x-heat" cx="478" cy="500" rx="68" ry="40"/>
</g>
<path class="x-skin-line" d="${footLine}"/>
<path class="x-cut" d="${legCut}"/>
<path class="x-skin-faint" d="${ankleBone}"/>
<path class="x-skin-faint" d="${toeSplit}"/>
<path class="x-nail" d="${toeNail}"/>
<g class="only-b">
  <path class="x-fault-line" style="stroke-width:2.5;stroke-dasharray:10 8" d="${zoneEdge}"/>
  <path class="x-fault-line" style="stroke-width:3;stroke-linejoin:round" d="M${CRACK_PTS.map((p) => p.join(',')).join(' L')}"/>
  <path class="x-arrow" d="M432,468 L362,434"/>
</g>
<rect class="x-cut" x="${BOX.x}" y="${BOX.y}" width="${BOX.s}" height="${BOX.s}"/>
<path class="x-cut" d="${connectors}"/>
<rect class="x-skin-fill" x="${BX0}" y="${SURF}" width="${BX1 - BX0}" height="${BOTTOM - SURF}"/>
${fatLobules()}
<path class="x-skin-faint" d="${line((x) => 152 + 3 * Math.sin((x - BX0) / 22))}"/>
<path class="x-skin-faint" d="${line((x) => 180 + 3 * Math.sin((x - BX0) / 18))}"/>
${vessels()}
${sweatGland}
${hair}
${cells()}
<path class="x-skin-line only-a" d="${line(junction)}"/>
<path class="x-skin-line only-b" d="${line(junction, BX0, CRACK - 4)} M${CRACK + 4},${r1(junction(CRACK + 4))} ${line(junction, CRACK + 4, BX1).replace(/^M[^L]*/, '')}"/>
<path class="x-skin-line only-a" d="M${BX0},${SURF} L${BX1},${SURF}"/>
<path class="x-skin-line only-b" d="M${BX0},${SURF} L${CRACK - 9},${SURF} M${CRACK + 9},${SURF} L${BX1},${SURF}"/>
<path class="x-skin-faint" d="M${BX0},${FASCIA} L${BX1},${FASCIA}"/>
<path class="x-cut" d="M${BX0},${SURF} L${BX0},${BOTTOM} L${BX1},${BOTTOM} L${BX1},${SURF}"/>
<g class="only-b">
  <ellipse class="x-heat" cx="${CRACK}" cy="250" rx="230" ry="92"/>
  <path class="x-skin-line" d="${crackEdge}"/>
  ${bacteria()}
  <path class="x-arrow" d="M${CRACK - 130},300 L${CRACK - 230},318"/>
  <path class="x-arrow" d="M${CRACK + 130},300 L${CRACK + 230},318"/>
</g>
`,
};

export default scene;
