import type { XScene } from '../types';

/*
  A block of skin from the ball of the foot, cut straight through and seen from the side, with the
  person standing: the floor is at the bottom, so the skin's surface faces down and "inward" is up.
  Layers from the floor up: the hard outer layer (stratum corneum), the living cells of the outer skin
  (epidermis), the deeper skin (dermis) with its small blood vessels and a sweat gland, and the fat pad.
  On the sole the outer skin is about 1 mm thick, the dermis about 2 to 3 mm and the fat pad under the
  forefoot about 1 cm; the skin layers are drawn thicker than that so they can be seen.
  A plantar wart is a growth of the outer skin caused by HPV. Standing pushes it inward under a cap of
  hard skin; small blood vessels run up into it between its lobes and clot near the surface.
  Block 580 units wide (about 12 mm).
*/
const X0 = 300;
const X1 = 880;
const TOP = 80;
const FAT = 320; // fat above, dermis below
const CORN = 545; // living cells above, hard outer layer below
const FLOOR = 601;
const CX = 590; // centre of the wart
const r1 = (n: number) => Math.round(n * 10) / 10;

/** The wavy border between the outer skin and the dermis: dermal papillae point down to the surface. */
const junctionY = (x: number) => 497 + 12 * Math.cos((2 * Math.PI * (x - X0)) / 44);
/** The ridged skin surface on the floor. */
const surfaceY = (x: number) => 594 + 5 * Math.cos((2 * Math.PI * (x - X0 - 13)) / 26);

function wave(f: (x: number) => number, a: number, b: number, step = 4): string {
  let d = `M${a},${r1(f(a))}`;
  let x = a + step;
  for (; step > 0 ? x < b : x > b; x += step) d += ` L${x},${r1(f(x))}`;
  return d + ` L${b},${r1(f(b))}`;
}

/** Ranges of x that the wart (x 455 to 725) and the virus crack (x 372 to 392) replace in state b. */
const WART: [number, number] = [455, 725];
/** The wart's sides, where the border of the deeper skin meets it. */
const EDGE: [number, number] = [468, 712];
const CRACK: [number, number] = [372, 392];
/** Draw a texture line across the block; the parts under the wart or crack show in state a only. */
function split(f: (x: number) => number, cls: string, cuts: [number, number][]): string {
  const marks = [X0, ...cuts.flat(), X1];
  let out = '';
  for (let i = 0; i < marks.length - 1; i++) {
    const a = marks[i];
    const b = marks[i + 1];
    const inCut = i % 2 === 1;
    out += `<path class="${cls}${inCut ? ' only-a' : ''}" d="${wave(f, a, b)}"/>`;
  }
  return out;
}

// Small blood vessels: a loop down into every dermal papilla (the dermis dips towards the surface where
// junctionY is largest, at x = X0 + 44k); each loop turns inside the dermis, never in the outer skin.
function capillaries(): string {
  let out = '';
  for (let x = X0 + 44; x < X1 - 10; x += 44) {
    const hidden = x > EDGE[0] - 2 && x < EDGE[1] + 2;
    out += `<path class="x-artery${hidden ? ' only-a' : ''}" style="stroke-width:2.2" d="M${x - 4},448 C${x - 4},478 ${x - 5},496 ${x},${r1(junctionY(x) - 4)} C${x + 5},496 ${x + 4},478 ${x + 4},448"/>`;
  }
  return out;
}

// Living cells: a row of basal cells along the border, and a few rows above the hard layer.
function cells(): string {
  let out = '';
  for (let x = X0 + 8; x < X1 - 4; x += 11) {
    const hidden = (x > EDGE[0] - 5 && x < EDGE[1] + 5) || (x > CRACK[0] - 4 && x < CRACK[1] + 4);
    const y = junctionY(x) + 6;
    out += `<ellipse class="x-marrow${hidden ? ' only-a' : ''}" cx="${x}" cy="${r1(y)}" rx="4.5" ry="3.5"/>`;
  }
  for (const [y, off] of [
    [522, 0],
    [534, 7],
  ] as const) {
    for (let x = X0 + 10 + off; x < X1 - 6; x += 15) {
      if (junctionY(x) + 12 > y) continue;
      const hidden = (x > EDGE[0] - 7 && x < EDGE[1] + 7) || (x > CRACK[0] - 6 && x < CRACK[1] + 6);
      out += `<ellipse class="x-marrow${hidden ? ' only-a' : ''}" cx="${x}" cy="${y}" rx="6" ry="4"/>`;
    }
  }
  return out;
}

// Fat lobules with thin walls between them.
function fat(): string {
  let out = '';
  const rows = [
    [116, 30, 0],
    [178, 30, 37],
    [240, 30, 0],
    [294, 22, 37],
  ] as const;
  for (const [y, ry, off] of rows) {
    for (let x = X0 + 38 + off; x + 34 <= X1; x += 74) out += `<ellipse class="x-soft" cx="${x}" cy="${y}" rx="34" ry="${ry}"/>`;
  }
  return out;
}

// The wart: lobes of thickened outer skin pushed up into the dermis, with papillae between them.
const wTop = (x: number) => 540 - 150 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 120) ** 2));
const callusTop = (x: number) => 522 + 23 * ((x - CX) / 135) ** 2;
const SLITS = [522, 556, 590, 624, 658];
function wart(): string {
  let d = `M470,541 L470,${r1(wTop(472) - 6)}`;
  const lobes: [number, number][] = [];
  let a = 470;
  for (const s of SLITS) {
    lobes.push([a, s - 5]);
    a = s + 5;
  }
  lobes.push([a, 710]);
  lobes.forEach(([la, lb], i) => {
    const mid = (la + lb) / 2;
    const yb = i === lobes.length - 1 ? 535 : wTop(lb);
    d += ` Q${mid},${r1(wTop(mid) - 22)} ${lb},${r1(yb)}`;
    if (i < lobes.length - 1) {
      const s = lb + 5;
      const bot = callusTop(s) - 12;
      d += ` L${lb},${r1(bot)} Q${s},${r1(bot + 9)} ${lb + 10},${r1(bot)} L${lb + 10},${r1(wTop(lb + 10))}`;
    }
  });
  d += ' L710,541 Q590,503 470,541 Z';
  return d;
}
/** The deeper artery across the dermis (the cubic curves drawn in the art), y at x. */
const ARTERY: [number, number][][] = [
  [
    [X0, 366],
    [430, 360],
    [570, 372],
    [710, 364],
  ],
  [
    [710, 364],
    [790, 360],
    [846, 366],
    [X1, 364],
  ],
];
function arteryY(x: number): number {
  const seg = x < 710 ? ARTERY[0] : ARTERY[1];
  let lo = 0;
  let hi = 1;
  const at = (t: number, i: number) => (1 - t) ** 3 * seg[0][i] + 3 * (1 - t) ** 2 * t * seg[1][i] + 3 * (1 - t) * t * t * seg[2][i] + t ** 3 * seg[3][i];
  for (let n = 0; n < 30; n++) {
    const t = (lo + hi) / 2;
    if (at(t, 0) < x) lo = t;
    else hi = t;
  }
  return at(lo, 1);
}
/** Vessels from the deeper artery down between the wart's lobes, ending in clots near the surface: the
 * small dark dots the page describes (x-clot, near black). */
function wartVessels(): string {
  let out = '';
  for (const s of SLITS) {
    const bot = callusTop(s) - 14;
    const top = arteryY(s) + 1;
    out += `<path class="x-artery" style="stroke-width:2" d="M${s - 2},${r1(top)} L${s - 2},${r1(bot)} M${s + 2},${r1(top)} L${s + 2},${r1(bot)}"/>`;
    out += `<circle class="x-clot" cx="${s}" cy="${r1(bot)}" r="5.6"/>`;
  }
  return out;
}

const callus = `M455,545 Q590,499 725,545 L725,598 L455,598 Z`;
const callusLines = [0.25, 0.45, 0.65, 0.82]
  .map((k) => {
    const y0 = 545 + k * 53;
    const yc = 522 + k * 76;
    return `<path class="x-marrow" d="M459,${r1(y0)} Q590,${r1(2 * yc - y0)} 721,${r1(y0)}"/>`;
  })
  .join('');

// Virus particles entering through a tiny crack and reaching the living cells.
const virus = [
  [382, 592],
  [383, 578],
  [381, 563],
  [379, 548],
  [376, 533],
  [372, 518],
  [364, 510],
  [378, 506],
]
  .map(([x, y]) => `<circle class="x-fault" cx="${x}" cy="${y}" r="3.6"/>`)
  .join('');

const scene: XScene = {
  slug: 'plantar-warts',
  kind: 'inside',
  view: [-40, -10, 1260, 700],
  tile: [416, 362, 348, 232],
  viewName: 'a block of skin from the ball of the foot, cut through and seen from the side, standing on the floor',
  states: { a: 'Healthy skin', b: 'Plantar wart' },
  alt: {
    a: 'Skin of the sole in layers above the floor: a hard outer layer with fine ridges, living skin cells, the deeper skin with small blood vessels looping down toward the surface, and a cushion of fat on top.',
    b: 'A wart, glowing orange, has grown from the outer skin up into the deeper skin, pushed in by the floor below, under a cap of thick hard skin. Small blood vessels run down between its lobes and end in clotted dots, and to one side virus particles enter through a tiny crack.',
  },
  labels: [
    { text: 'Fat', at: [338, 178], to: [270, 196], anchor: 'end' },
    { text: 'Deeper skin', at: [336, 400], to: [270, 400], anchor: 'end' },
    { text: 'Living skin cells', at: [330, 522], to: [270, 500], anchor: 'end' },
    { text: 'Hard outer skin', at: [330, 572], to: [270, 578], anchor: 'end' },
    { text: 'Sweat gland', at: [822, 306], to: [910, 260] },
    { text: 'Small blood vessels', at: [788, 470], to: [910, 470], state: 'a' },
    { text: 'Floor', at: [862, 601], to: [910, 652] },
    { text: 'Body weight', at: [CX + 3, 30], to: [640, 40], state: 'b' },
    { text: 'Wart', at: [672, 452], to: [910, 380], state: 'b' },
    { text: 'Clotted vessels', at: [658, 515], to: [910, 470], state: 'b' },
    { text: 'Thick hard skin', at: [700, 578], to: [910, 566], state: 'b' },
    { text: 'Virus (HPV)', at: [383, 578], to: [270, 652], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: [560, 576], text: 'The outer skin of the sole is thick and tough, made to take pressure. Fine skin lines run across its surface.' },
    { state: 'a', at: [630, 470], text: 'Tiny blood vessels loop down close to the surface to feed the living skin cells.' },
    { state: 'a', at: [596, 208], text: 'Above the skin, a cushion of fat spreads the load of each step.' },
    { state: 'b', at: [494, 512], text: 'A virus (HPV) makes skin cells grow into a wart. On the sole, standing and walking push it inward, so it can feel like a pebble in your shoe.' },
    { state: 'b', at: [520, 573], text: 'Hard skin builds up over the wart, and the wart interrupts the fine lines of the skin. Your podiatrist may gently trim the hard skin.' },
    { state: 'b', at: [607, 540], text: 'Tiny blood vessels inside the wart clot and show as small dark dots, a sign that helps tell a wart from a corn or callus.' },
    { state: 'b', at: [422, 576], text: 'The virus gets in through tiny cuts or cracks, often from damp shared floors, and can spread to nearby skin.' },
  ],
  sources: [
    'Witchey DJ, Witchey NB, Roth-Kauffman MM, Kauffman MK. Plantar warts: epidemiology, pathophysiology, and clinical management. J Am Osteopath Assoc. 2018;118(2):92-105.',
    "Sterling JC, Gibbs S, Haque Hussain SS, Mohd Mustapa MF, Handfield-Jones SE. British Association of Dermatologists' guidelines for the management of cutaneous warts 2014. Br J Dermatol. 2014;171(4):696-712.",
  ],
  art: `
<path class="x-ground" d="M250,${FLOOR} L940,${FLOOR}"/>
<rect class="x-skin-fill" x="${X0}" y="${FAT}" width="${X1 - X0}" height="${CORN - FAT}"/>
<path class="x-skin-fill" d="M${X0},${CORN} L${X1},${CORN} ${wave(surfaceY, X1, X0, -4).replace('M', 'L')} Z"/>
${fat()}
<path class="x-skin-faint" d="M${X0},${FAT} L${X1},${FAT}"/>
<path class="x-skin-faint" d="M${X0},380 C420,372 520,390 640,380 C740,372 820,388 ${X1},380"/>
<path class="x-skin-faint" d="M${X0},420 C400,412 540,428 660,418 C760,412 830,424 ${X1},418"/>
<path class="x-vein" style="stroke-width:5" d="M${X0},352 C440,346 560,358 700,350 C780,346 840,352 ${X1},350"/>
<path class="x-artery" style="stroke-width:4" d="M${ARTERY[0][0]} C${ARTERY[0].slice(1).join(' ')} C${ARTERY[1].slice(1).join(' ')}"/>
<path class="x-artery" style="stroke-width:2.5" d="M${X0},448 L${WART[0]},448 M${WART[1]},448 L${X1},448"/>
<path class="x-artery only-a" style="stroke-width:2.5" d="M${WART[0]},448 L${WART[1]},448"/>
<path class="x-artery" style="stroke-width:2.5" d="M420,366 C424,400 428,430 432,448 M760,364 C756,400 752,430 748,448"/>
${capillaries()}
<path class="x-skin-line" style="stroke-width:2.5" d="M808,298 c14,-4 22,8 12,14 c-12,6 -26,-4 -16,-14 c10,-8 26,2 20,12 c-6,8 -22,6 -22,-4"/>
<path class="x-skin-line" style="stroke-width:2.5" d="M810,314 C808,360 816,410 811,470 C808,486 812,494 813,505 c6,6 -6,10 0,16 c6,6 -6,10 0,16 c6,6 -6,10 0,16 c6,6 -6,10 0,16 c6,6 -6,10 0,16 c4,4 -2,6 0,${r1(surfaceY(813) - 585)}"/>
${split(junctionY, 'x-skin-line', [EDGE])}
${cells()}
${split(() => CORN, 'x-skin-line', [CRACK, WART])}
${split((x) => 555 + 0.3 * (surfaceY(x) - 594), 'x-marrow', [CRACK, WART])}
${split((x) => 566 + 0.6 * (surfaceY(x) - 594), 'x-marrow', [CRACK, WART])}
${split((x) => 577 + 0.85 * (surfaceY(x) - 594), 'x-marrow', [CRACK, WART])}
${split(surfaceY, 'x-skin-line', [CRACK, WART])}
<path class="x-cut" d="M${X0},${TOP} L${X1},${TOP} M${X0},${TOP} L${X0},598 M${X1},${TOP} L${X1},598"/>
<g class="only-b">
  <path class="x-skin-line" d="M${CRACK[0]},${r1(surfaceY(CRACK[0]))} L380,596 L384,560 L386,596 L${CRACK[1]},${r1(surfaceY(CRACK[1]))} M372,${CORN} L376,${CORN} M388,${CORN} L392,${CORN}"/>
  <path class="x-marrow" d="M372,555 L379,555 M386,555 L392,555 M372,566 L379,566 M386,566 L392,566 M372,577 L379,577 M386,577 L392,577"/>
  <path class="x-skin" d="${callus}"/>
  ${callusLines}
  <ellipse class="x-heat" cx="${CX}" cy="470" rx="140" ry="90"/>
  <path class="x-fault" d="${wart()}"/>
  ${wartVessels()}
  ${virus}
  <path class="x-arrow" d="M${CX},676 L${CX},616"/>
  <path class="x-arrow" d="M${CX},6 L${CX},64"/>
</g>
`,
};

export default scene;
