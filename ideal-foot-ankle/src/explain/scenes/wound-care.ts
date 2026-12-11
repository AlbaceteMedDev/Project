import type { XScene } from '../types';

/*
  A block cut straight down through the skin and the tissue beneath it, seen from the side, skin
  surface at the top. Layers from the top: the outer skin (epidermis) with its wavy lower border, the
  deeper skin (dermis) with its small blood vessels, fat, a thin sheet of fascia, then muscle.
  Real thicknesses on the top of the foot or the shin: outer skin about 0.1 mm, dermis about 1 to 2 mm,
  fat a few millimetres. The outer skin is drawn much thicker so it can be seen; not to scale.
  The wound goes through both skin layers into the fat (a full-thickness wound).
  State b shows healing under way: the edges have drawn in, new tissue (granulation) fills from the
  base, new skin creeps in from each edge beneath the clot, and only a small gap is still open.
*/
const X0 = 200;
const X1 = 900;
const SURF = 200;
const C = 550; // centre of the wound
const FASCIA = 500;
const FASCIA2 = 507;
const BOTTOM = 620;
const r1 = (n: number) => Math.round(n * 10) / 10;
type F = (x: number) => number;

/** Border between outer skin and dermis: the outer skin dips down into ridges. */
const junction: F = (x) => 234 + 6 * Math.cos((2 * Math.PI * (x - X0)) / 36);
/** Border between dermis and fat. */
const dermBot: F = (x) => 332 + 5 * Math.sin((x - X0) / 47);
const flat = (y: number): F => () => y;

/** Depth of the wound bed (y) across the wound; above the surface outside it. */
function crater(hw: number, floor: number): F {
  return (x) => {
    const u = (x - C) / hw;
    if (Math.abs(u) >= 1) return SURF - 5;
    const tilt = 1 + 0.06 * u;
    return SURF + (floor - SURF) * tilt * Math.pow(1 - Math.pow(Math.abs(u), 3.2), 0.55);
  };
}
const holeA = crater(150, 432);
const holeB = crater(108, 432);

/** Closed shapes for the tissue between top(x) and bot(x), with the wound cut out of it. */
function region(top: F, bot: F, hole: F, a = X0, b = X1, step = 2): string {
  const pieces: [number, number, number][][] = [];
  let cur: [number, number, number][] | null = null;
  const t = (x: number) => Math.max(top(x), hole(x));
  const open = (x: number) => t(x) < bot(x) - 0.3;
  let prevX = a;
  for (let x = a; x <= b + 1e-6; x += step) {
    if (open(x)) {
      if (!cur) {
        cur = [];
        pieces.push(cur);
        if (x > a) {
          let lo = prevX;
          let hi = x;
          for (let i = 0; i < 24; i++) {
            const m = (lo + hi) / 2;
            if (open(m)) hi = m;
            else lo = m;
          }
          cur.push([hi, bot(hi), bot(hi)]);
        }
      }
      cur.push([x, t(x), bot(x)]);
    } else if (cur) {
      let lo = prevX;
      let hi = x;
      for (let i = 0; i < 24; i++) {
        const m = (lo + hi) / 2;
        if (open(m)) lo = m;
        else hi = m;
      }
      cur.push([lo, bot(lo), bot(lo)]);
      cur = null;
    }
    prevX = x;
  }
  return pieces
    .map(
      (p) =>
        'M' +
        p.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L') +
        ' L' +
        [...p]
          .reverse()
          .map(([x, , y]) => `${r1(x)},${r1(y)}`)
          .join(' L') +
        ' Z',
    )
    .join(' ');
}

/** A line y = f(x) across the block, broken where the wound is. */
function line(f: F, hole: F, a = X0, b = X1, step = 3): string {
  let d = '';
  let on = false;
  for (let x = a; x <= b + 1e-6; x += step) {
    const ok = hole(x) < f(x) - 3;
    if (ok) {
      d += `${on ? ' L' : ' M'}${r1(x)},${r1(f(x))}`;
      on = true;
    } else on = false;
  }
  return d.trim();
}

/** The wound bed as one curve from the skin surface on one rim to the surface on the other. */
function bed(hole: F, hw: number): string {
  const pts: string[] = [`${C - hw},${SURF}`];
  for (let x = C - hw + 1; x <= C + hw - 1; x += 3) pts.push(`${r1(x)},${r1(hole(x))}`);
  pts.push(`${C + hw},${SURF}`);
  return 'M' + pts.join(' L');
}

/** Fat lobules that the wound does not cut. */
function lobules(hole: F): string {
  const out: string[] = [];
  const rows = [372, 416, 460];
  rows.forEach((cy, i) => {
    for (let cx = X0 + 34 + (i % 2) * 30; cx < X1 - 24; cx += 60) {
      const rx = 27;
      const ry = 19;
      let clear = true;
      for (let x = cx - rx - 6; x <= cx + rx + 6; x += 3) if (hole(x) > cy - ry + 2) clear = false;
      if (clear) out.push(`<ellipse class="x-soft" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`);
    }
  });
  return out.join('');
}

/** Small loops of blood vessel that rise from the deep dermis towards the outer skin. */
function loops(hole: F): string {
  const out: string[] = [];
  for (let x = X0 + 18; x < X1 - 10; x += 72) {
    if (hole(x - 14) > SURF || hole(x + 14) > SURF) continue;
    out.push(`<path class="x-artery" d="M${x - 8},318 L${x - 8},262 C${x - 8},248 ${x + 8},248 ${x + 8},262 L${x + 8},318"/>`);
  }
  return out.join('');
}

/** Collagen bundles of the dermis: a few wavy lines. */
function collagen(hole: F): string {
  return [262, 286, 306]
    .map((y, i) => `<path class="x-marrow" d="${line((x) => y + 4 * Math.sin((x - X0) / 19 + i * 1.7), hole)}"/>`)
    .join('');
}

/** Tissue of one state: skin, dermis, fat with the wound cut out. */
function tissue(hole: F): string {
  return [
    `<path class="x-skin-fill" d="${region(junction, dermBot, hole)}"/>`,
    collagen(hole),
    `<path class="x-soft" d="${region(dermBot, flat(FASCIA), hole)}"/>`,
    lobules(hole),
    `<path class="x-skin-faint" d="${line(dermBot, hole)}"/>`,
    `<path class="x-artery" d="${line(flat(322), hole)}"/>`,
    loops(hole),
    `<path class="x-skin" d="${region(flat(SURF), junction, hole)}"/>`,
  ].join('\n');
}

// State b: new tissue fills the wound from the base, bumpy on top.
const gTop: F = (x) => 246 - 7 * Math.cos((2 * Math.PI * (x - C)) / 30);
const granulation = region(gTop, holeB, () => 0, C - 108, C + 108, 1.5);
/** New skin creeping in over the new tissue from each edge: thick at the rim, thin at the tip. */
function tongue(side: -1 | 1): string {
  // Start where the wound wall drops below the top of the new tissue.
  let rim = C + side * 108;
  while (holeB(rim) < gTop(rim) + 2) rim -= side;
  const tip = C + side * 36;
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const x = rim + ((tip - rim) * i) / 24;
    const k = 1 - i / 24;
    const base = gTop(x) - 1;
    pts.push([x, base - 3 - 26 * Math.pow(k, 1.1), base]);
  }
  return (
    'M' +
    pts.map(([x, t]) => `${r1(x)},${r1(t)}`).join(' L') +
    ' L' +
    [...pts]
      .reverse()
      .map(([x, , b]) => `${r1(x)},${r1(b)}`)
      .join(' L') +
    ' Z'
  );
}
// Small loops of new blood vessel sprouting from the cut vessels and rising into the bumps.
const newVessels =
  `<path class="x-artery" d="M${C - 96},322 L${C + 96},322"/>` +
  [-66, -40, 40, 66]
    .map((dx) => {
      const x = C + dx;
      const t = gTop(x) + 9 + (Math.abs(dx) < 50 ? 6 : 0);
      return `<path class="x-artery" d="M${x - 7},322 L${x - 7},${r1(t + 10)} C${x - 7},${r1(t)} ${x + 7},${r1(t)} ${x + 7},${r1(t + 10)} L${x + 7},322"/>`;
    })
    .join('');
// The clot over the gap: red cells caught in strands of fibrin.
const clotStrands = [
  [496, 214, 556, 236],
  [506, 206, 584, 232],
  [522, 232, 598, 206],
  [494, 228, 556, 206],
  [552, 236, 606, 214],
  [538, 204, 604, 228],
  [590, 236, 516, 216],
  [500, 222, 602, 220],
]
  .map(([a, b, c, d]) => `M${a},${b} L${c},${d}`)
  .join(' ');
const clotCells = [
  [504, 222],
  [520, 211],
  [532, 228],
  [550, 215],
  [566, 228],
  [582, 213],
  [596, 225],
  [540, 202],
  [566, 203],
  [552, 234],
]
  .map(([x, y]) => `<circle class="x-artery" cx="${x}" cy="${y}" r="2.5"/>`)
  .join('');
// A faint outline round the clot, so the cells and strands read as one plug resting on the new tissue.
const clotEdge =
  'M488,224 C486,208 514,195 550,194 C588,193 614,205 612,221 C611,232 600,238 588,241 C568,245 532,245 512,241 C498,238 489,232 488,224 Z';
// The part still open: new tissue not yet covered by new skin.
const gapPts: string[] = [];
for (let x = C - 40; x <= C + 40; x += 2) gapPts.push(`${x},${r1(gTop(x) - 1)}`);
const gapBack: string[] = [];
for (let x = C + 40; x >= C - 40; x -= 2) gapBack.push(`${x},${r1(gTop(x) + 7)}`);
const gap = `M${gapPts.join(' L')} L${gapBack.join(' L')} Z`;

// State a: blood from the cut vessels.
const wallA = (y: number, side: -1 | 1) => {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (holeA(C + side * 150 * m) > y) lo = m;
    else hi = m;
  }
  return C + side * 150 * lo;
};
const cutL = wallA(322, -1);
const cutR = wallA(322, 1);
const drops = [
  [cutL + 10, 340],
  [cutL + 16, 366],
  [cutR - 12, 344],
  [cutR - 20, 372],
  [C - 40, holeA(C - 40) - 8],
  [C - 14, holeA(C - 14) - 9],
  [C + 14, holeA(C + 14) - 9],
  [C + 40, holeA(C + 40) - 8],
  [C - 26, holeA(C - 26) - 22],
  [C + 2, holeA(C + 2) - 23],
  [C + 28, holeA(C + 28) - 22],
]
  .map(([x, y]) => `<circle class="x-artery" cx="${r1(x)}" cy="${r1(y)}" r="2.5"/>`)
  .join('');

const scene: XScene = {
  slug: 'wound-care',
  kind: 'inside',
  view: [-200, 96, 1400, 600],
  tile: [355, 135, 390, 260],
  viewName: 'a slice down through the skin and the tissue under it, with a wound',
  states: { a: 'Fresh wound', b: 'Healing' },
  alt: {
    a: 'A cut-away block of tissue: the thin outer skin, the deeper skin with its small blood vessels, fat and muscle. A wound breaks through both skin layers into the fat; its bed glows orange and blood from the cut vessels collects in it.',
    b: 'The same wound, healing. The edges have drawn in, red bumpy new tissue full of tiny blood vessels fills it from the bottom, new skin creeps in from each edge under a clot, and only a small gap, glowing orange, is still open.',
  },
  labels: [
    { text: 'Outer skin (epidermis)', at: [260, 214], to: [170, 150], anchor: 'end' },
    { text: 'Deeper skin (dermis)', at: [260, 296], to: [170, 278], anchor: 'end' },
    { text: 'Fat', at: [244, 416], to: [170, 420], anchor: 'end' },
    { text: 'Muscle', at: [260, 566], to: [170, 570], anchor: 'end' },
    { text: 'Open wound', at: [C, 400], to: [930, 470], state: 'a' },
    { text: 'Cut blood vessel', at: [r1(cutR), 322], to: [930, 300], state: 'a' },
    { text: 'Clot', at: [606, 214], to: [930, 150], state: 'b' },
    { text: 'New skin', at: [C + 70, 236], to: [930, 236], state: 'b' },
    { text: 'New tissue', at: [C + 44, 380], to: [930, 400], state: 'b' },
  ],
  points: [
    { state: 'a', at: [326, 300], text: 'Skin has two layers: a thin outer layer, and a tougher, deeper layer full of small blood vessels. Fat and muscle lie below.' },
    { state: 'a', at: [C, 300], text: 'A wound is a break in the skin. This one goes through both skin layers into the fat.' },
    { state: 'a', at: [r1(cutL - 34), 352], text: 'Cut blood vessels bleed into the wound. Right away they tighten and the blood starts to clot.' },
    { state: 'b', at: [C, 168], text: 'The clot seals the wound. Over the first few days, white blood cells move in to kill germs and clear away damaged tissue.' },
    { state: 'b', at: [C - 44, 380], text: 'From a few days in, new tissue (granulation) fills the wound from the bottom up: red, moist and bumpy, full of tiny new blood vessels.' },
    { state: 'b', at: [360, 170], text: 'New skin creeps across from the edges, and the edges pull inward (contraction), so the open area shrinks.' },
    { state: 'b', at: [C, 288], text: 'Until new skin covers it, part of the wound is still open. Pressure, poor blood flow or infection can stall healing at any step.' },
  ],
  sources: [
    'Gonzalez AC, Costa TF, Andrade ZA, Medrado AR. Wound healing: a literature review. An Bras Dermatol. 2016;91(5):614-620.',
    'Guo S, DiPietro LA. Factors affecting wound healing. J Dent Res. 2010;89(3):219-229.',
  ],
  art: `
<path class="x-muscle" d="M${X0},${FASCIA2} L${X1},${FASCIA2} L${X1},${BOTTOM} L${X0},${BOTTOM} Z"/>
${[530, 552, 574, 596].map((y) => `<path class="x-muscle" d="M${X0 + 6},${y} L${X1 - 6},${y + 2}"/>`).join('')}
<path class="x-fascia" d="M${X0},${FASCIA} L${X1},${FASCIA} L${X1},${FASCIA2} L${X0},${FASCIA2} Z"/>
<g class="only-a">
${tissue(holeA)}
<ellipse class="x-heat" cx="${C}" cy="372" rx="96" ry="46"/>
<path class="x-fault-line" d="${bed(holeA, 150)}"/>
${drops}
</g>
<g class="only-b">
${tissue(holeB)}
<path class="x-bed" d="${granulation}"/>
<path class="x-bed" d="${granulation}"/>
<path class="x-bed" d="${granulation}"/>
${newVessels}
<path class="x-skin" d="${tongue(-1)}"/>
<path class="x-skin" d="${tongue(1)}"/>
<ellipse class="x-heat" cx="${C}" cy="246" rx="44" ry="16"/>
<path class="x-fault" d="${gap}"/>
<path class="x-marrow" d="${clotEdge}"/>
<path class="x-marrow" d="${clotStrands}"/>
${clotCells}
<path class="x-arrow" d="M392,170 L436,170"/>
<path class="x-arrow" d="M708,170 L664,170"/>
</g>
<path class="x-cut" d="M${X0},${SURF} L${X0},${BOTTOM} M${X1},${SURF} L${X1},${BOTTOM} M${X0},${BOTTOM} L${X1},${BOTTOM}"/>
`,
};

export default scene;
