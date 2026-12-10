import type { XScene } from '../types';

/*
  The tops of the second to fifth toes of a right foot, seen from above, toes up, spread a little so
  the web of skin between the fourth and little toes shows. About 8 units per millimetre: toes about
  13 to 15 mm wide; from the web on its inner side to the tip the second toe is about 29 mm, the third
  27.5 mm, the fourth 24 mm and the little toe 19 mm (standard adult proportions, simplified).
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
  { b: [250, 520], t: [242, 300], w: 120 }, // second
  { b: [380, 526], t: [370, 318], w: 116 }, // third
  { b: [502, 540], t: [488, 360], w: 112 }, // fourth
  { b: [664, 562], t: [650, 432], w: 106 }, // little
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
  [0.4, 0.84],
  [0.72, 1],
  [0.9, 0.8],
];
const widthAt = (k: number) => {
  for (let i = 0; i < SHAPE.length - 1; i++) {
    const [k0, w0] = SHAPE[i];
    const [k1, w1] = SHAPE[i + 1];
    if (k <= k1) return w0 + ((w1 - w0) * (k - k0)) / (k1 - k0);
  }
  return SHAPE[SHAPE.length - 1][1];
};
const sideOf = (o: Toe, s: number) => (s < 0 ? SHAPE : [...SHAPE].reverse()).map(([k, wk]) => along(o, k, s, wk));
/** The floor of the web between two toes, a little below their bases. */
const web = (a: Toe, b: Toe, depth: number): P => [(a.b[0] + a.w / 2 + b.b[0] - b.w / 2) / 2, Math.max(a.b[1], b.b[1]) + depth];
const [, , T4, T5] = TOES;
const W45 = web(T4, T5, 22);
const outline: P[] = [
  [96, 230],
  [134, 330],
  [156, 440],
  [168, 516],
  [182, 538],
  ...TOES.flatMap((o, i) => [...sideOf(o, -1), o.t, ...sideOf(o, 1), ...(i < TOES.length - 1 ? [web(o, TOES[i + 1], i === 2 ? 22 : 12)] : [])]),
  [738, 650],
  [748, 830],
];
const toesLine = smooth(outline);
const toesFill = `${toesLine} L96,830 Z`;
const nailOf = (o: Toe, s: number) => {
  const pts: P[] = [
    along(o, 0.76, -1, 0.38 * s),
    along(o, 0.89, -1, 0.44 * s),
    along(o, 0.975, -1, 0.24 * s),
    along(o, 0.975, 1, 0.24 * s),
    along(o, 0.89, 1, 0.44 * s),
    along(o, 0.76, 1, 0.38 * s),
  ];
  return `${smooth([...pts, pts[0]])} Z`;
};
const nails = TOES.map((o, i) => nailOf(o, i === 3 ? 0.8 : 1));
const creases = TOES.flatMap((o) =>
  [0.28, 0.56].map((k) => {
    const a = along(o, k, -1, 0.34);
    const b = along(o, k, 1, 0.34);
    return `M${r1(a[0])},${r1(a[1])} Q${r1((a[0] + b[0]) / 2)},${r1((a[1] + b[1]) / 2 + 5)} ${r1(b[0])},${r1(b[1])}`;
  }),
).join(' ');

/** Points along a smooth line (the same curves as smooth()): segment i at t, for u = i + t. */
function onSmooth(pts: P[], u: number): P {
  const i = Math.min(pts.length - 2, Math.floor(u));
  const t = u - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(pts.length - 1, i + 2)];
  const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
  const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
  const m = 1 - t;
  const f = (a: number, b: number, c: number, d: number) => m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d;
  return [f(p1[0], c1[0], c2[0], p2[0]), f(p1[1], c1[1], c2[1], p2[1])];
}
const W45_I = outline.findIndex((p) => p[0] === W45[0] && p[1] === W45[1]);
/** The whole outline as a dense polyline, for finding where lines cross it. */
const OUTLINE_DENSE: P[] = [];
for (let u = 0; u <= outline.length - 1; u += 0.05) OUTLINE_DENSE.push(onSmooth(outline, u));

// The infected web (state b): one soggy strip of skin hugging the web, from halfway up the fourth toe's
// outer side to halfway up the little toe's inner side, broken by two narrow cracks, with thin slivers
// of skin peeling off its edge.
const BAND = 12;
const WEB_RUN: { p: P; n: P; s: number }[] = (() => {
  const pts: P[] = [];
  for (let u = W45_I - 2.35; u <= W45_I + 2.35; u += 0.02) pts.push(onSmooth(outline, u));
  let s = 0;
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (i > 0) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    // Into the skin (left of the direction of travel on screen).
    return { p, n: [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] as P, s };
  });
})();
const RUN_LEN = WEB_RUN[WEB_RUN.length - 1].s;
/** A point on the strip's skin edge (inset 0) or deep edge (inset BAND), at distance s along it. */
function runAt(s: number, inset: number): P {
  const i = WEB_RUN.findIndex((q) => q.s >= s);
  const q = WEB_RUN[i < 0 ? WEB_RUN.length - 1 : i];
  const w = inset * (1 + 0.12 * Math.sin(q.s / 9)); // a soft, uneven deep edge
  return [q.p[0] + q.n[0] * w, q.p[1] + q.n[1] * w];
}
// Cracks: narrow wedges, open at the skin edge and closing towards the deep edge.
const CRACKS = [RUN_LEN * 0.4, RUN_LEN * 0.74];
const piece = (a0: number, a1: number, b0: number, b1: number) => {
  const pts: P[] = [];
  for (let s = a0; s < a1; s += 2) pts.push(runAt(s, 0));
  pts.push(runAt(a1, 0));
  for (let s = b1; s > b0; s -= 2) pts.push(runAt(s, BAND));
  pts.push(runAt(b0, BAND));
  return `M${pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' L')} Z`;
};
const webFault = [
  piece(0, CRACKS[0] - 6, 0, CRACKS[0] - 1),
  piece(CRACKS[0] + 6, CRACKS[1] - 6, CRACKS[0] + 1, CRACKS[1] - 1),
  piece(CRACKS[1] + 6, RUN_LEN, CRACKS[1] + 1, RUN_LEN),
];
/** A thin sliver of skin lifting off the strip's edge at s, tilted towards the toe tip (dir). */
function sliver(s: number, dir: number, len: number, lift: number): string {
  const i = WEB_RUN.findIndex((q) => q.s >= s);
  const { p, n } = WEB_RUN[i];
  const nb = WEB_RUN[Math.min(WEB_RUN.length - 1, i + 1)].p;
  const pa = WEB_RUN[Math.max(0, i - 1)].p;
  // Along the edge towards the tip, turned by `lift` degrees out of the skin into the gap.
  const along0 = Math.atan2((nb[1] - pa[1]) * dir, (nb[0] - pa[0]) * dir);
  const out = Math.atan2(-n[1], -n[0]);
  let turn = out - along0;
  while (turn > Math.PI) turn -= 2 * Math.PI;
  while (turn < -Math.PI) turn += 2 * Math.PI;
  const ang = along0 + Math.sign(turn) * (lift * Math.PI) / 180;
  const deg = r1((ang * 180) / Math.PI);
  const cx = r1(p[0] + (Math.cos(ang) * len) / 2);
  const cy = r1(p[1] + (Math.sin(ang) * len) / 2);
  return `<ellipse class="x-fault" style="stroke-width:1" cx="${cx}" cy="${cy}" rx="${len / 2}" ry="2.6" transform="rotate(${deg} ${cx} ${cy})"/>`;
}
const webFlakes = [sliver(RUN_LEN * 0.14, -1, 22, 22), sliver(RUN_LEN * 0.3, -1, 17, 30), sliver(RUN_LEN * 0.9, 1, 20, 24)];

// ---- The magnified circle -------------------------------------------------------------------------
const RING = { x: W45[0], y: W45[1] - 16, r: 42 };
const CX = 1015;
const CY = 545;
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
      const p0: P = [RING.x - RING.r * nx, RING.y - RING.r * ny];
      const p1: P = [CX - R * nx, CY - R * ny];
      // Start where the line last crosses the outline of the toes, so it never cuts across a toe.
      let k = 0;
      for (let i = 0; i < OUTLINE_DENSE.length - 1; i++) {
        const [q0, q1] = [OUTLINE_DENSE[i], OUTLINE_DENSE[i + 1]];
        const ex = p1[0] - p0[0];
        const ey = p1[1] - p0[1];
        const fx = q1[0] - q0[0];
        const fy = q1[1] - q0[1];
        const den = ex * fy - ey * fx;
        if (Math.abs(den) < 1e-9) continue;
        const u = ((q0[0] - p0[0]) * fy - (q0[1] - p0[1]) * fx) / den;
        const v = ((q0[0] - p0[0]) * ey - (q0[1] - p0[1]) * ex) / den;
        if (u > 0 && u < 1 && v >= 0 && v <= 1) k = Math.max(k, u);
      }
      const s0: P = [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k];
      return `M${r1(s0[0])},${r1(s0[1])} L${r1(p1[0])},${r1(p1[1])}`;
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
  [X(10), SURF - 8, 10],
  [X(32), SURF - 5, 6],
  [X(176), SURF + 4, 6],
]
  .map(([x, y, s]) => `<path class="x-skin" d="M${x - s},${y + 6} Q${x - s},${y - s + 2} ${x},${y - s - 2} Q${x + s},${y - s + 2} ${x + s},${y + 6} Z"/>`)
  .join('');
const crackEdge = `M${CRACK - 11},${SURF + 1} L${CRACK - 2},${LIVE + 2} Q${CRACK},${LIVE + 8} ${CRACK + 2},${LIVE + 2} L${CRACK + 11},${SURF + 1}`;

const scene: XScene = {
  slug: 'athletes-foot',
  kind: 'inside',
  view: [150, 190, 1460, 620],
  tile: [490, 330, 540, 360],
  // The magnified skin in its round lens: a crop holds the whole lens, stays inside the square within it, or leaves it out.
  panels: [{ frame: [CX - R - 4, CY - R - 4, 2 * R + 8, 2 * R + 8], picture: [r1(CX - R / Math.SQRT2), r1(CY - R / Math.SQRT2), r1(R * Math.SQRT2), r1(R * Math.SQRT2)] }],
  viewName: 'the tops of the toes of the right foot, with the skin between the fourth and little toes magnified',
  states: { a: 'Healthy skin', b: "Athlete's foot" },
  alt: {
    a: 'The tops of the second to little toes of a right foot, with the web of skin between the fourth and little toes circled. A magnified circle shows that skin in layers: flat dead cells on the surface, living cells beneath, and the deeper skin with small blood vessels.',
    b: 'The web between the fourth and little toes glows orange, with cracks and peeling edges. In the magnified circle, orange fungal threads run through the dead outer layer only, sweat sits on the surface, flakes of dead skin lift off and a crack runs down to the living skin.',
  },
  labels: [
    { text: 'Third toe', at: along(TOES[1], 0.86, 1, 0), to: [372, 272], anchor: 'middle' },
    { text: 'Fourth toe', at: along(T4, 0.86, 1, 0), to: [490, 314], anchor: 'middle' },
    { text: 'Little toe', at: along(T5, 0.86, 1, 0), to: [664, 352], anchor: 'middle' },
    { text: 'Web space', at: [W45[0], W45[1] + 2], to: [470, 730], anchor: 'middle', state: 'a' },
    { text: 'Soggy, cracked skin', at: [W45[0], W45[1] + 6], to: [470, 730], anchor: 'middle', state: 'b' },
    { text: 'Dead outer layer', at: [X(190), SURF + 36], to: [1290, CY - 145] },
    { text: 'Living skin cells', at: [X(206), LIVE + 50], to: [1290, CY - 15] },
    { text: 'Deeper skin', at: [X(180), PLEXUS - 30], to: [1290, CY + 105] },
    { text: 'Blood vessel', at: [X(120), PLEXUS], to: [1290, CY + 185], state: 'a' },
    { text: 'Fungal threads', at: [X(146), g(5)], to: [1290, CY - 75], state: 'b' },
    { text: 'Peeling flakes', at: [X(122), SURF - 6], to: [1290, CY - 205], state: 'b' },
    { text: 'Crack', at: [CRACK, SURF + 40], to: [CRACK - 60, CY - 225], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: [W45[0] - 4, 668], text: 'Between the fourth and little toes the skin folds into a narrow web space, where warmth and sweat get trapped inside a closed shoe.' },
    { state: 'a', at: [X(-150), SURF + 50], text: 'The surface of the skin is a layer of flat, dead cells (stratum corneum) that are worn away and replaced from below.' },
    { state: 'a', at: [X(-120), LIVE + 90], text: 'Living cells underneath keep making new skin, fed by small blood vessels in the deeper skin.' },
    { state: 'b', at: [X(-30), g(3)], text: 'A fungus grows as fine threads through the dead outer layer and lives on it. Doctors call this infection tinea pedis.' },
    { state: 'b', at: [X(-44), SURF - 34], text: 'With the fungus and trapped sweat, the skin between the toes turns soft, white and soggy, and the outer layer itches, peels and flakes away.' },
    { state: 'b', at: [CRACK + 40, LIVE + 30], text: 'Cracks can open down to the living skin. They can be raw and sore, and they can let bacteria in.' },
    { state: 'b', at: [W45[0] - 4, 668], text: 'It often starts between the smallest toes and can spread across the sole, up the sides of the foot and to the toenails.' },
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
  ${webFlakes.join('')}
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
