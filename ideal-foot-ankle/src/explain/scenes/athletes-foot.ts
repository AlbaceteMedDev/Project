import type { XScene } from '../types';

/*
  The tops of the second to fifth toes of a right foot, seen from above, toes up, spread a little so
  the web of skin between the fourth and little toes shows. About 8 units per millimetre: toes about
  14 to 15 mm wide; from the web to the tip the second toe is about 32 mm, the third 30 mm, the fourth
  26 mm and the little toe 20 mm (standard adult proportions, simplified).
  A magnified circle shows the skin of that web in a slice, surface up (not to scale): the dead outer
  layer of flat cells (stratum corneum), the living cells of the outer skin (epidermis), and the deeper
  skin (dermis) with small blood vessels that loop up into its folds. The fungi of athlete's foot
  (dermatophytes) need keratin to grow, so they live in the dead outer layer.
*/
type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;

/** A smooth line through the points (Catmull-Rom turned into cubic curves). */
function smooth(pts: P[]): string {
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)},${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)},${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return d;
}

// ---- The toes -------------------------------------------------------------------------------------
/** One toe seen from above: centre of its base at the web, its tip, its width. */
interface Toe {
  b: P;
  t: P;
  w: number;
}
const TOES: Toe[] = [
  { b: [250, 520], t: [244, 264], w: 120 }, // second
  { b: [394, 526], t: [384, 286], w: 116 }, // third
  { b: [530, 540], t: [516, 332], w: 112 }, // fourth
  { b: [682, 556], t: [656, 396], w: 108 }, // little
];
/** A point on a toe: k of the way from base to tip, on one side (-1 inner, 1 outer), wk of the half-width out. */
function along(o: Toe, k: number, side: number, wk: number): P {
  const L = Math.hypot(o.t[0] - o.b[0], o.t[1] - o.b[1]);
  const ux = (o.t[0] - o.b[0]) / L;
  const uy = (o.t[1] - o.b[1]) / L;
  const h = side * (o.w / 2) * wk;
  return [o.b[0] + ux * L * k - uy * h, o.b[1] + uy * L * k + ux * h];
}
// Narrower at the joints, fuller at the pad of the toe.
const SHAPE: [number, number][] = [
  [0, 0.94],
  [0.42, 0.86],
  [0.74, 0.98],
  [0.92, 0.72],
];
const sideOf = (o: Toe, s: number) => (s < 0 ? SHAPE : [...SHAPE].reverse()).map(([k, wk]) => along(o, k, s, wk));
/** The floor of the web between two toes, a little below their bases. */
const web = (a: Toe, b: Toe, depth: number): P => [(a.b[0] + a.w / 2 + b.b[0] - b.w / 2) / 2, Math.max(a.b[1], b.b[1]) + depth];
const [, , T4, T5] = TOES;
const W45 = web(T4, T5, 22);
const outline: P[] = [
  [120, 560],
  [176, 548],
  ...TOES.flatMap((o, i) => [...sideOf(o, -1), o.t, ...sideOf(o, 1), ...(i < TOES.length - 1 ? [web(o, TOES[i + 1], i === 2 ? 22 : 12)] : [])]),
  [748, 640],
  [758, 820],
];
const toesLine = smooth(outline);
const toesFill = `${toesLine} L120,820 Z`;
const nailOf = (o: Toe, s: number) => {
  const pts: P[] = [
    along(o, 0.6, -1, 0.5 * s),
    along(o, 0.85, -1, 0.56 * s),
    along(o, 0.97, -1, 0.3 * s),
    along(o, 0.97, 1, 0.3 * s),
    along(o, 0.85, 1, 0.56 * s),
    along(o, 0.6, 1, 0.5 * s),
  ];
  return `${smooth([...pts, pts[0]])} Z`;
};
const nails = TOES.map((o, i) => nailOf(o, i === 3 ? 0.8 : 1));
const creases = TOES.flatMap((o) =>
  [0.3, 0.55].map((k) => {
    const a = along(o, k, -1, 0.34);
    const b = along(o, k, 1, 0.34);
    return `M${r1(a[0])},${r1(a[1])} Q${r1((a[0] + b[0]) / 2)},${r1((a[1] + b[1]) / 2 + 5)} ${r1(b[0])},${r1(b[1])}`;
  }),
).join(' ');

// The infected web (state b): strips of skin along the web with cracks between them, peeling edges.
const strip = (outer: P[], inner: P[]) => `${smooth(outer)} L${r1(inner[0][0])},${r1(inner[0][1])} ${smooth(inner).replace(/^M[^C]*/, '')} Z`;
const webFault = [
  strip(
    [along(T4, 0.42, 1, 0.86), along(T4, 0.2, 1, 0.9), along(T4, 0.03, 1, 0.95)],
    [along(T4, 0.03, 1, 0.66), along(T4, 0.2, 1, 0.62), along(T4, 0.42, 1, 0.6)],
  ),
  strip(
    [
      [W45[0] - 17, W45[1] - 5],
      [W45[0], W45[1]],
      [W45[0] + 15, W45[1] - 6],
    ],
    [
      [W45[0] + 22, W45[1] + 8],
      [W45[0], W45[1] + 15],
      [W45[0] - 24, W45[1] + 9],
    ],
  ),
  strip(
    [along(T5, 0.03, -1, 0.97), along(T5, 0.2, -1, 0.92), along(T5, 0.45, -1, 0.86)],
    [along(T5, 0.45, -1, 0.6), along(T5, 0.2, -1, 0.64), along(T5, 0.03, -1, 0.68)],
  ),
];
const flakeAt = (p: P, dx: number, dy: number) => `M${r1(p[0])},${r1(p[1])} l${dx},${dy} l${r1(-dx / 3)},${Math.abs(dy) + 7} z`;
const webFlakes = [
  flakeAt(along(T4, 0.32, 1, 0.88), 14, -8),
  flakeAt(along(T4, 0.14, 1, 0.92), 13, -4),
  flakeAt(along(T5, 0.34, -1, 0.88), -14, -8),
  flakeAt(along(T5, 0.14, -1, 0.95), -13, -4),
];

// ---- The magnified circle -------------------------------------------------------------------------
const RING = { x: W45[0], y: W45[1] - 18, r: 44 };
const CX = 1015;
const CY = 495;
const R = 245;
const inCircle = (x: number, y: number, m = 0) => (x - CX) ** 2 + (y - CY) ** 2 <= (R - m) ** 2;
const half = (y: number) => Math.sqrt(Math.max(0, R * R - (y - CY) ** 2));

/** The two outer tangent lines from the small ring on the toes to the magnified circle. */
function connectors(): string {
  const dx = CX - RING.x;
  const dy = CY - RING.y;
  const d = Math.hypot(dx, dy);
  const th = Math.atan2(dy, dx);
  const a = Math.acos((R - RING.r) / d);
  return [th + a, th - a]
    .map((t) => {
      const nx = Math.cos(t);
      const ny = Math.sin(t);
      return `M${r1(RING.x - RING.r * nx)},${r1(RING.y - RING.r * ny)} L${r1(CX - R * nx)},${r1(CY - R * ny)}`;
    })
    .join(' ');
}

const SURF = CY - 170; // the skin's surface
const ROW = 13; // one row of dead cells
const ROWS = 8;
const LIVE = SURF + 4 + ROWS * ROW; // top of the living cells
const junction = (x: number) => CY + 70 + 16 * Math.cos((2 * Math.PI * (x - CX)) / 84);
const PLEXUS = CY + 150; // small blood vessels running across the deeper skin

/** Skin inside the circle: from the surface down to the circle's lower edge. */
function skinFill(): string {
  const xl = r1(CX - half(SURF));
  const xr = r1(CX + half(SURF));
  return `M${xl},${SURF} L${xr},${SURF} A${R},${R} 0 1 1 ${xl},${SURF} Z`;
}

/** A line across the circle (f gives y for each x), stopping m short of the edge. */
function across(f: (x: number) => number, m = 2, step = 6): string {
  const h = half(f(CX)) - m;
  let d = '';
  for (let x = CX - h; x <= CX + h; x += step) d += `${d ? ' L' : 'M'}${r1(x)},${r1(f(x))}`;
  return d;
}

// The crack (state b): a V from the surface down to the living cells. Flakes lift off further right.
const CRACK = CX - 74;
const crackHalf = (y: number) => Math.max(0, 11 * (1 - (y - SURF) / (LIVE + 6 - SURF)));
const FLAKES: [number, number] = [CX + 44, CX + 140];

function deadCells(): string {
  let out = '';
  for (let j = 0; j < ROWS; j++) {
    const y = SURF + 10 + j * ROW;
    for (let x = CX - 288 + (j % 2) * 32; x < CX + 288; x += 64) {
      if (!inCircle(x - 30, y, 6) || !inCircle(x + 30, y, 6)) continue;
      const a = x - 29;
      const b = x + 29;
      const flake = j < 2 && x > FLAKES[0] && x < FLAKES[1];
      const cl = CRACK - crackHalf(y) - 3;
      const cr = CRACK + crackHalf(y) + 3;
      const cracked = a < cr && b > cl;
      const only = flake || cracked ? ' only-a' : '';
      out += `<ellipse class="x-skin${only}" style="stroke-width:1.2" cx="${x}" cy="${y}" rx="29" ry="4.5"/>`;
      if (cracked && !flake) {
        // In state b the crack splits the cell in two.
        for (const [p, q] of [
          [a, cl],
          [cr, b],
        ]) {
          if (q - p > 6) out += `<ellipse class="x-skin only-b" style="stroke-width:1.2" cx="${r1((p + q) / 2)}" cy="${y}" rx="${r1((q - p) / 2)}" ry="4.5"/>`;
        }
      }
    }
  }
  return out;
}

function livingCells(): string {
  let out = '';
  // Flattened cells just under the dead layer.
  for (let x = CX - 260; x < CX + 260; x += 34) {
    const y = LIVE + 9;
    if (!inCircle(x - 16, y, 6) || !inCircle(x + 16, y, 6)) continue;
    const only = Math.abs(x - CRACK) < 20 ? ' only-a' : '';
    out += `<ellipse class="x-marrow${only}" cx="${x}" cy="${y}" rx="15" ry="5.5"/>`;
  }
  // Rounder cells with a nucleus.
  for (let j = 0; j < 5; j++) {
    const y = LIVE + 32 + j * 24;
    for (let x = CX - 270 + (j % 2) * 17; x < CX + 270; x += 34) {
      if (!inCircle(x - 15, y, 6) || !inCircle(x + 15, y + 10, 6)) continue;
      if (y + 11 > Math.min(junction(x), junction(x - 14), junction(x + 14)) - 22) continue;
      out += `<ellipse class="x-marrow" cx="${x}" cy="${y}" rx="14" ry="10"/><circle class="x-marrow" cx="${x}" cy="${y}" r="3"/>`;
    }
  }
  // Tall cells along the border with the deeper skin.
  for (let x = CX - 260; x < CX + 260; x += 14) {
    const y = junction(x) - 11;
    if (!inCircle(x, y - 10, 8) || !inCircle(x, y + 10, 8)) continue;
    out += `<ellipse class="x-marrow" cx="${x}" cy="${r1(y)}" rx="6" ry="9.5"/>`;
  }
  return out;
}

function vessels(): string {
  let out = `<path class="x-artery" style="stroke-width:2.5" d="${across(() => PLEXUS, 4)}"/>`;
  for (let x = CX - 42 - 84 * 2; x < CX + 260; x += 84) {
    const top = junction(x) + 12;
    if (!inCircle(x, PLEXUS, 8)) continue;
    out += `<path class="x-artery" style="stroke-width:2.2" d="M${x - 5},${PLEXUS} L${x - 5},${r1(top + 5)} Q${x},${r1(top - 4)} ${x + 5},${r1(top + 5)} L${x + 5},${PLEXUS}"/>`;
  }
  return out;
}

// Fungal threads (state b), running between the rows of dead cells and branching.
const g = (k: number) => SURF + 10 + k * ROW + ROW / 2; // the gap below row k
const X = (dx: number) => CX + dx;
const threads = [
  `M${X(-42)},${g(1)} L${X(0)},${g(1)} L${X(8)},${g(2)} L${X(56)},${g(2)} L${X(64)},${g(3)} L${X(112)},${g(3)} L${X(120)},${g(4)} L${X(160)},${g(4)}`,
  `M${X(0)},${g(1)} L${X(6)},${g(0)} L${X(36)},${g(0)}`,
  `M${X(56)},${g(2)} L${X(62)},${g(1)} L${X(88)},${g(1)}`,
  `M${X(112)},${g(3)} L${X(118)},${g(4)} L${X(118)},${g(5)} L${X(146)},${g(5)}`,
  `M${X(-38)},${g(5)} L${X(4)},${g(5)} L${X(12)},${g(4)} L${X(46)},${g(4)}`,
  `M${X(4)},${g(5)} L${X(12)},${g(6)} L${X(60)},${g(6)} L${X(68)},${g(5)} L${X(100)},${g(5)}`,
  `M${X(60)},${g(6)} L${X(66)},${g(7) - 2} L${X(94)},${g(7) - 2}`,
  `M${X(-158)},${g(2)} L${X(-120)},${g(2)} L${X(-112)},${g(3)} L${X(-90)},${g(3)}`,
  `M${X(-120)},${g(2)} L${X(-114)},${g(1)} L${X(-94)},${g(1)}`,
  `M${X(-164)},${g(5)} L${X(-128)},${g(5)} L${X(-120)},${g(6)} L${X(-92)},${g(6)}`,
].join(' ');
const spores = [
  [X(164), g(4)],
  [X(150), g(5)],
  [X(40), g(0)],
  [X(98), g(7) - 2],
  [X(-86), g(3)],
  [X(-88), g(6)],
]
  .map(([x, y]) => `<circle class="x-fault" cx="${x}" cy="${y}" r="3.5"/>`)
  .join('');

// Flakes of dead skin lifting off (state b), and sweat on the surface.
const flake = (cx: number, cy: number, rx: number, rot: number, px: number, py: number) =>
  `<ellipse class="x-skin" style="stroke-width:1.2" cx="${cx}" cy="${cy}" rx="${rx}" ry="4.5" transform="rotate(${rot} ${px} ${py})"/>`;
const flakes = [
  flake(X(74), SURF + 2, 29, -16, X(46), SURF + 9),
  flake(X(72), SURF + 15, 29, -7, X(44), SURF + 19),
  flake(X(122), SURF - 6, 27, -26, X(98), SURF + 6),
  flake(X(128), SURF + 16, 24, -11, X(108), SURF + 20),
  flake(X(92), SURF - 36, 20, 10, X(92), SURF - 36),
].join('');
const sweat = [
  [X(-150), SURF - 7, 9],
  [X(-128), SURF - 5, 6],
  [X(-10), SURF - 8, 10],
  [X(14), SURF - 5, 6],
  [X(176), SURF + 4, 6],
]
  .map(([x, y, s]) => `<path class="x-skin" d="M${x - s},${y + 6} Q${x - s},${y - s + 2} ${x},${y - s - 2} Q${x + s},${y - s + 2} ${x + s},${y + 6} Z"/>`)
  .join('');
const crackEdge = `M${CRACK - 11},${SURF + 1} L${CRACK - 2},${LIVE + 2} Q${CRACK},${LIVE + 8} ${CRACK + 2},${LIVE + 2} L${CRACK + 11},${SURF + 1}`;

const scene: XScene = {
  slug: 'athletes-foot',
  kind: 'inside',
  view: [150, 190, 1460, 620],
  tile: [520, 300, 540, 360],
  viewName: 'the tops of the toes of the right foot, with the skin between the fourth and little toes magnified',
  states: { a: 'Healthy skin', b: "Athlete's foot" },
  alt: {
    a: 'The tops of the second to little toes of a right foot, with the web of skin between the fourth and little toes circled. A magnified circle shows that skin in layers: flat dead cells on the surface, living cells beneath, and the deeper skin with small blood vessels.',
    b: 'The web between the fourth and little toes glows orange, with cracks and peeling edges. In the magnified circle, orange fungal threads run through the dead outer layer only, sweat sits on the surface, flakes of dead skin lift off and a crack runs down to the living skin.',
  },
  labels: [
    { text: 'Third toe', at: [384, 360], to: [384, 238], anchor: 'middle' },
    { text: 'Fourth toe', at: [516, 400], to: [516, 288], anchor: 'middle' },
    { text: 'Little toe', at: [656, 450], to: [660, 352], anchor: 'middle' },
    { text: 'Web space', at: [W45[0], W45[1] + 2], to: [470, 730], anchor: 'middle', state: 'a' },
    { text: 'Soggy, cracked skin', at: [W45[0], W45[1] + 6], to: [470, 730], anchor: 'middle', state: 'b' },
    { text: 'Dead outer layer', at: [X(190), SURF + 36], to: [1290, 350] },
    { text: 'Living skin cells', at: [X(206), LIVE + 50], to: [1290, 480] },
    { text: 'Deeper skin', at: [X(180), PLEXUS - 30], to: [1290, 600] },
    { text: 'Blood vessel', at: [X(120), PLEXUS], to: [1290, 680], state: 'a' },
    { text: 'Fungal threads', at: [X(146), g(5)], to: [1290, 420], state: 'b' },
    { text: 'Peeling flakes', at: [X(122), SURF - 6], to: [1290, 280], state: 'b' },
    { text: 'Crack', at: [CRACK, SURF + 40], to: [CRACK - 60, 260], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: [W45[0], 650], text: 'Between the fourth and little toes the skin folds into a narrow web space, where warmth and sweat get trapped inside a closed shoe.' },
    { state: 'a', at: [X(-150), SURF + 50], text: 'The surface of the skin is a layer of flat, dead cells (stratum corneum) that are worn away and replaced from below.' },
    { state: 'a', at: [X(-120), LIVE + 90], text: 'Living cells underneath keep making new skin, fed by small blood vessels in the deeper skin.' },
    { state: 'b', at: [X(196), SURF + 58], text: 'A fungus grows as fine threads through the dead outer layer and lives on it. Doctors call this infection tinea pedis.' },
    { state: 'b', at: [X(-70), SURF - 40], text: 'Trapped sweat leaves the skin soft, white and soggy, and the outer layer itches, peels and flakes away.' },
    { state: 'b', at: [CRACK + 40, LIVE + 30], text: 'Cracks can open down to the living skin. They can be raw and sore, and they can let bacteria in.' },
    { state: 'b', at: [W45[0], 650], text: 'It often starts between the smallest toes and can spread across the sole, up the sides of the foot and to the toenails.' },
  ],
  sources: [
    'Ely JW, Rosenfeld S, Seabury Stone M. Diagnosis and management of tinea infections. Am Fam Physician. 2014;90(10):702-710.',
    'Hainer BL. Dermatophyte infections. Am Fam Physician. 2003;67(1):101-108.',
  ],
  art: `
<path class="x-skin-fill" d="${toesFill}"/>
<path class="x-cut" d="${connectors()}"/>
<path class="x-skin-line" d="${toesLine}"/>
${nails.map((d) => `<path class="x-nail" d="${d}"/>`).join('')}
<path class="x-skin-faint" d="${creases}"/>
<g class="only-b">
  <ellipse class="x-heat" cx="${W45[0]}" cy="${W45[1] - 28}" rx="54" ry="66"/>
  ${webFault.map((d) => `<path class="x-fault" d="${d}"/>`).join('')}
  ${webFlakes.map((d) => `<path class="x-fault" style="stroke-width:1" d="${d}"/>`).join('')}
</g>
<circle class="x-cut" cx="${RING.x}" cy="${RING.y}" r="${RING.r}"/>
<path class="x-skin-fill" d="${skinFill()}"/>
${deadCells()}
${livingCells()}
<path class="x-skin-line" d="${across(junction, 3, 4)}"/>
<path class="x-skin-faint" d="${across((x) => CY + 105 + 4 * Math.sin((x - CX) / 30), 4)}"/>
<path class="x-skin-faint" d="${across((x) => CY + 190 + 4 * Math.sin((x - CX) / 26), 6)}"/>
${vessels()}
<path class="x-skin-line only-a" style="stroke-width:1.5" d="${across(() => SURF, 2)}"/>
<path class="x-skin-line only-b" style="stroke-width:1.5" d="M${r1(CX - half(SURF) + 2)},${SURF} L${CRACK - 11},${SURF} M${CRACK + 11},${SURF} L${r1(CX + half(SURF) - 2)},${SURF}"/>
<g class="only-b">
  <path class="x-skin-line" d="${crackEdge}"/>
  ${flakes}
  ${sweat}
  <path class="x-fault-line" style="stroke-width:3" d="${threads}"/>
  ${spores}
</g>
<circle class="x-cut" cx="${CX}" cy="${CY}" r="${R}"/>
`,
};

export default scene;
