/**
 * Teaching helpers for the blocks below a service page's head: where the problem sits on the page's own
 * explainer scene (src/explain/scenes/<slug>.ts), boxes of that scene for the crops (SceneCrop.astro)
 * that every block draws as a <use> copy of the art ServiceArticle puts on the page once (sceneArt), and
 * what a crop carries: the self-check's pins, the load picture's arrows, the state a step shows, the line
 * a band sets large.
 *
 * Nothing here writes copy. A crop shows the scene's own art; its caption is the diagram line. Pins are
 * named with the scene's own labels; a band's line is a sentence the page already says, unchanged.
 */
import { artParts } from '../../explain/extent';
import { pointsOf, type Box } from '../../explain/render';
import type { XScene, XState } from '../../explain/types';

export type Pt = [number, number];
export type { Box };

const round = (n: number) => Math.round(n * 10) / 10;

/** The least margin, as a share of the box on each side, a crop keeps around the problem it frames. */
export const FRAME_PAD = 0.08;

/**
 * A box of the scene around some points: padded (a share of the view's width), at least `min` of the
 * view's width, at the given aspect (width / height), and kept inside the view where it fits.
 */
export function boxAround(scene: XScene, pts: Pt[], o: { aspect: number; min: number; pad: number }): Box {
  const [vx, vy, vw, vh] = scene.view;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const pad = o.pad * vw;
  const [x0, x1, y0, y1] = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad, Math.max(...ys) + pad];
  let w = Math.max(x1 - x0, o.min * vw);
  let h = Math.max(y1 - y0, w / o.aspect);
  w = Math.max(w, h * o.aspect);
  h = w / o.aspect;
  if (w > vw) {
    w = vw;
    h = w / o.aspect;
  }
  if (h > vh) {
    h = vh;
    w = h * o.aspect;
  }
  const place = (lo: number, hi: number, size: number, start: number, span: number) => {
    const c = (lo + hi) / 2;
    if (size >= span) return start + (span - size) / 2;
    return Math.min(Math.max(c - size / 2, start), start + span - size);
  };
  return [round(place(x0, x1, w, vx, vw)), round(place(y0, y1, h, vy, vh)), round(w), round(h)];
}

/** True when a point sits inside the box with at least `pad` of the box's size to spare on every side. */
export function frames(box: Box, p: Pt, pad = FRAME_PAD): boolean {
  const [x, y, w, h] = box;
  return p[0] >= x + w * pad && p[0] <= x + w * (1 - pad) && p[1] >= y + h * pad && p[1] <= y + h * (1 - pad);
}

/** True when a whole box sits inside another with at least `pad` of the outer box's size to spare on every side. */
export function framesBox(box: Box, inner: Box, pad = FRAME_PAD): boolean {
  const [x, y, w, h] = box;
  return inner[0] >= x + w * pad - 0.05 && inner[0] + inner[2] <= x + w * (1 - pad) + 0.05 && inner[1] >= y + h * pad - 0.05 && inner[1] + inner[3] <= y + h * (1 - pad) + 0.05;
}

/** The share of two boxes' combined area they have in common (0: apart, 1: the same box). */
export function overlapShare(a: Box, b: Box): number {
  const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  if (w <= 0 || h <= 0) return 0;
  const both = w * h;
  return both / (a[2] * a[3] + b[2] * b[3] - both);
}

/**
 * A crop that frames the problem as drawn: boxAround the points and the `focus` box (the problem's shape
 * and glow, problemBox), grown when needed so the whole focus fits with FRAME_PAD to spare on every
 * side. Where keeping the box inside the view would push the focus nearer an edge than that, the box
 * slides back over it (past the view's edge, where the art has already faded to the stage).
 */
export function cropAround(scene: XScene, pts: Pt[], o: { aspect: number; min: number; pad: number }, focus: Box = problemBox(scene, 'b')): Box {
  const corners: Pt[] = [
    [focus[0], focus[1]],
    [focus[0] + focus[2], focus[1] + focus[3]],
  ];
  let [x, y, w, h] = boxAround(scene, [...pts, ...corners], o);
  // Room for the whole focus, with the margin on both sides.
  const need = Math.max(w, focus[2] / (1 - 2 * FRAME_PAD), (focus[3] / (1 - 2 * FRAME_PAD)) * o.aspect);
  if (need > w) {
    const [cx, cy] = [x + w / 2, y + h / 2];
    w = need;
    h = w / o.aspect;
    x = cx - w / 2;
    y = cy - h / 2;
  }
  const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(Math.max(v, lo), hi));
  // The box's corner may sit anywhere that keeps the focus within [pad, 1 - pad] of each side.
  x = clamp(x, focus[0] + focus[2] - w * (1 - FRAME_PAD), focus[0] - w * FRAME_PAD);
  y = clamp(y, focus[1] + focus[3] - h * (1 - FRAME_PAD), focus[1] - h * FRAME_PAD);
  return [round(x), round(y), round(w), round(h)];
}

/** Where a point sits in a box, as percentages from the top left (for HTML markers over a crop). */
export function pctIn(box: Box, p: Pt): { left: string; top: string } {
  return { left: `${round(((p[0] - box[0]) / box[2]) * 100)}%`, top: `${round(((p[1] - box[1]) / box[3]) * 100)}%` };
}

/** Words that name no particular part, so they never decide which part of the diagram is the problem. */
const GENERIC = new Set(
  'the of a an and or in on to at for with by its it is from inner outer side bone bones part small long front back middle deep deeper living dead layer cells skin left right top under over area first second third upper lower main foot feet'.split(
    ' ',
  ),
);

export const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** A word that names a label word: the same word, its plural, or a compound ending in it (toenail, nail). */
export function names(word: string, token: string): boolean {
  if (word === token || word === `${token}s` || word === `${token}es` || token === `${word}s`) return true;
  return token.length >= 4 && word.length > token.length && word.endsWith(token);
}

/**
 * The problem's spot when the art draws no fault shape: a label drawn only in the second state that names
 * that state's head word ("Ulcer" for "Diabetic foot ulcer"), the one nearest the state's first point
 * when there are several; else that first point; else the middle of the view.
 */
function namedProblemAt(scene: XScene): Pt {
  const first = (pointsOf(scene, 'b')[0]?.at ?? [scene.view[0] + scene.view[2] / 2, scene.view[1] + scene.view[3] / 2]) as Pt;
  const head = words(scene.states.b)
    .filter((w) => w.length > 2 && !GENERIC.has(w))
    .slice(-1);
  const named = scene.labels
    .filter((l) => l.state === 'b' && words(l.text).some((w) => head.some((t) => names(w, t) || names(t, w))))
    .map((l) => l.at as Pt)
    .sort((p, q) => Math.hypot(p[0] - first[0], p[1] - first[1]) - Math.hypot(q[0] - first[0], q[1] - first[1]));
  return named[0] ?? first;
}

/* ------------------------------------------------------------------ where the problem is drawn */

/*
  The problem is drawn in every scene as fault shapes (x-fault, x-fault-line: orange, with a glow) and
  warm hazes (x-heat). Their outlines are read from the scene's own art at build time, so a crop can
  frame the whole highlighted shape, glow included, not just one point on it. Coordinates in the art are
  absolute; groups may carry a transform (rotate, translate, scale, matrix) and x-move groups shift and
  turn in the second state (--tx, --ty, --rot around their transform-origin), as explain.css draws them.
  A curve's box is taken from its control points, which hold the curve.
*/

type Mx = [number, number, number, number, number, number];
const ID: Mx = [1, 0, 0, 1, 0, 0];
const mul = (p: Mx, q: Mx): Mx => [
  p[0] * q[0] + p[2] * q[1],
  p[1] * q[0] + p[3] * q[1],
  p[0] * q[2] + p[2] * q[3],
  p[1] * q[2] + p[3] * q[3],
  p[0] * q[4] + p[2] * q[5] + p[4],
  p[1] * q[4] + p[3] * q[5] + p[5],
];
const apply = (m: Mx, p: Pt): Pt => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
const shift = (x: number, y: number): Mx => [1, 0, 0, 1, x, y];
const turn = (deg: number, cx = 0, cy = 0): Mx => {
  const r = (deg * Math.PI) / 180;
  return mul(shift(cx, cy), mul([Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0], shift(-cx, -cy)));
};
const nums = (s: string) => (s.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number);

/** An SVG transform attribute as one matrix. */
function transformOf(attr: string): Mx {
  let m = ID;
  for (const [, fn, args] of attr.matchAll(/(translate|rotate|scale|matrix)\s*\(([^)]*)\)/g)) {
    const a = nums(args!);
    const t: Mx =
      fn === 'translate'
        ? shift(a[0] ?? 0, a[1] ?? 0)
        : fn === 'rotate'
          ? turn(a[0] ?? 0, a[1] ?? 0, a[2] ?? 0)
          : fn === 'scale'
            ? [a[0] ?? 1, 0, 0, a[1] ?? a[0] ?? 1, 0, 0]
            : (a.slice(0, 6) as Mx);
    m = mul(m, t);
  }
  return m;
}

/** An x-move group's shift in the second state (explain.css: translate, rotate, scale around the origin). */
function moveOf(style: string): Mx {
  const v = (name: string, d: number) => {
    const m = new RegExp(`--${name}:\\s*(-?[\\d.]+)`).exec(style);
    return m ? Number(m[1]) : d;
  };
  const origin = /transform-origin:\s*(-?[\d.]+)px\s+(-?[\d.]+)px/.exec(style);
  const [ox, oy] = origin ? [Number(origin[1]), Number(origin[2])] : [0, 0];
  const sc = v('sc', 1);
  return mul(shift(ox, oy), mul(shift(v('tx', 0), v('ty', 0)), mul(turn(v('rot', 0)), mul([sc, 0, 0, sc, 0, 0], shift(-ox, -oy)))));
}

/** The points that hold a path: every end and control point (absolute or relative commands). */
function pathPoints(d: string): Pt[] {
  const out: Pt[] = [];
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? [];
  let cmd = 'M';
  let cur: Pt = [0, 0];
  let start: Pt = [0, 0];
  let i = 0;
  const num = () => Number(tokens[i++]);
  const per: Record<string, number> = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i]!)) cmd = tokens[i++]!;
    const up = cmd.toUpperCase();
    const rel = cmd !== up;
    if (up === 'Z') {
      cur = start;
      if (i < tokens.length && !/[A-Za-z]/.test(tokens[i]!)) break;
      continue;
    }
    const n = per[up];
    if (!n || i + n > tokens.length) break;
    const a = Array.from({ length: n }, num);
    const at = (x: number, y: number): Pt => (rel ? [cur[0] + x, cur[1] + y] : [x, y]);
    if (up === 'H') cur = [rel ? cur[0] + a[0]! : a[0]!, cur[1]];
    else if (up === 'V') cur = [cur[0], rel ? cur[1] + a[0]! : a[0]!];
    else if (up === 'A') cur = at(a[5]!, a[6]!);
    else {
      for (let k = 0; k + 1 < n - 2; k += 2) out.push(at(a[k]!, a[k + 1]!));
      cur = at(a[n - 2]!, a[n - 1]!);
    }
    out.push(cur);
    if (up === 'M') {
      start = cur;
      cmd = rel ? 'l' : 'L';
    }
  }
  return out;
}

const attrOf = (attrs: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(attrs)?.[1];

/** The outline points of one shape element. */
function shapePoints(tag: string, attrs: string): Pt[] {
  const n = (name: string) => Number(attrOf(attrs, name) ?? 0);
  const ring = (cx: number, cy: number, rx: number, ry: number): Pt[] =>
    Array.from({ length: 16 }, (_, k) => [cx + rx * Math.cos((k * Math.PI) / 8), cy + ry * Math.sin((k * Math.PI) / 8)] as Pt);
  if (tag === 'path') return pathPoints(attrOf(attrs, 'd') ?? '');
  if (tag === 'circle') return ring(n('cx'), n('cy'), n('r'), n('r'));
  if (tag === 'ellipse') return ring(n('cx'), n('cy'), n('rx'), n('ry'));
  if (tag === 'rect') return [[n('x'), n('y')], [n('x') + n('width'), n('y') + n('height')]];
  if (tag === 'line') return [[n('x1'), n('y1')], [n('x2'), n('y2')]];
  if (tag === 'polygon' || tag === 'polyline') {
    const v = nums(attrOf(attrs, 'points') ?? '');
    return v.flatMap((_, k) => (k % 2 ? [] : [[v[k]!, v[k + 1]!] as Pt]));
  }
  return [];
}

/** One drawn part of the problem: its box (glow included) and the states it shows in. */
export interface Fault {
  box: Box;
  states: XState[];
  /** 'fault' for an x-fault or x-fault-line shape, 'heat' for a warm haze. */
  kind: 'fault' | 'heat';
  /** The shape's outline points as drawn in its state (a line's points, for an x-fault-line). */
  pts: Pt[];
  /** True for an open line (x-fault-line), false for a closed shape. */
  line: boolean;
}

/** How far a shape's glow reaches past its outline, in scene units (the glow's blur is 7, the haze's 18). */
const GLOW = { fault: 15, line: 17, heat: 22 };

const faultCache = new WeakMap<XScene, Fault[]>();

/** The problem's shapes in the scene's art, each with its box (glow included) and the states it shows in. */
export function faultsOf(scene: XScene): Fault[] {
  const known = faultCache.get(scene);
  if (known) return known;
  const out: Fault[] = [];
  type Frame = { m: { a: Mx; b: Mx }; only?: XState };
  const stack: Frame[] = [{ m: { a: ID, b: ID } }];
  const re = /<(\/?)([a-z]+)\b([^>]*?)(\/?)>/gi;
  for (const [, closing, tag, attrs, self] of scene.art.matchAll(re)) {
    if (closing) {
      if (tag === 'g' && stack.length > 1) stack.pop();
      continue;
    }
    const top = stack.at(-1)!;
    const cls = ` ${attrOf(attrs!, 'class') ?? ''} `;
    const own = transformOf(attrOf(attrs!, 'transform') ?? '');
    const move = /\sx-move\s/.test(cls) ? moveOf(attrOf(attrs!, 'style') ?? '') : ID;
    const m = { a: mul(top.m.a, own), b: mul(mul(top.m.b, move), own) };
    const only: XState | undefined = /\sonly-a\s/.test(cls) ? 'a' : /\sonly-b\s/.test(cls) ? 'b' : top.only;
    if (tag === 'g') {
      if (!self) stack.push({ m, only });
      continue;
    }
    const kind = /\sx-fault-line\s/.test(cls) ? 'line' : /\sx-fault\s/.test(cls) ? 'fault' : /\sx-heat\s/.test(cls) ? 'heat' : null;
    if (!kind) continue;
    const pts = shapePoints(tag!, attrs!);
    if (!pts.length) continue;
    const width = Number(/stroke-width:\s*([\d.]+)/.exec(attrOf(attrs!, 'style') ?? '')?.[1] ?? (kind === 'line' ? 5 : 2));
    const reach = GLOW[kind] + (kind === 'line' ? width / 2 - 2.5 : 0);
    for (const state of (only ? [only] : ['a', 'b']) as XState[]) {
      const moved = pts.map((p) => apply(m[state], p));
      const xs = moved.map((p) => p[0]);
      const ys = moved.map((p) => p[1]);
      const box: Box = [Math.min(...xs) - reach, Math.min(...ys) - reach, 0, 0];
      box[2] = Math.max(...xs) + reach - box[0];
      box[3] = Math.max(...ys) + reach - box[1];
      out.push({ box: box.map(round) as Box, states: [state], kind: kind === 'heat' ? 'heat' : 'fault', pts: moved, line: kind === 'line' || tag === 'line' || tag === 'polyline' });
    }
  }
  faultCache.set(scene, out);
  return out;
}

/** The smallest box holding all the given boxes. */
export function unionBox(boxes: Box[]): Box | null {
  if (!boxes.length) return null;
  const x0 = Math.min(...boxes.map((b) => b[0]));
  const y0 = Math.min(...boxes.map((b) => b[1]));
  const x1 = Math.max(...boxes.map((b) => b[0] + b[2]));
  const y1 = Math.max(...boxes.map((b) => b[1] + b[3]));
  return [round(x0), round(y0), round(x1 - x0), round(y1 - y0)];
}

/** The fault shapes a state shows, else (a state that draws no part of the problem) those of any state. */
function faultsIn(scene: XScene, state: XState): Fault[] {
  const all = faultsOf(scene);
  for (const kind of ['fault', 'heat'] as const) {
    const here = all.filter((f) => f.kind === kind && f.states.includes(state));
    if (here.length) return here;
  }
  for (const kind of ['fault', 'heat'] as const) {
    const any = all.filter((f) => f.kind === kind);
    if (any.length) return any;
  }
  return [];
}

const area = (b: Box) => b[2] * b[3];
const gap = (a: Box, b: Box) =>
  Math.hypot(Math.max(0, a[0] - (b[0] + b[2]), b[0] - (a[0] + a[2])), Math.max(0, a[1] - (b[1] + b[3]), b[1] - (a[1] + a[3])));

/**
 * The problem as drawn in one state: the biggest fault shape the state shows, with the fault shapes that
 * sit near it (within an eighth of the view's width), glow included. A state that draws no part of the
 * problem (a treatment's result) takes the problem's place in the other state, which is where the care
 * acts. A scene that draws no fault at all gets a small box around namedProblemAt.
 */
export function problemBox(scene: XScene, state: XState = 'b'): Box {
  const faults = faultsIn(scene, state)
    .map((f) => f.box)
    .sort((p, q) => area(q) - area(p));
  if (!faults.length) {
    const p = namedProblemAt(scene);
    const r = scene.view[2] * 0.03;
    return [round(p[0] - r), round(p[1] - r), round(2 * r), round(2 * r)];
  }
  let cluster = faults[0]!;
  let rest = faults.slice(1);
  for (let grew = true; grew; ) {
    grew = false;
    const near = rest.filter((b) => gap(cluster, b) <= scene.view[2] / 8);
    if (near.length) {
      cluster = unionBox([cluster, ...near])!;
      rest = rest.filter((b) => !near.includes(b));
      grew = true;
    }
  }
  return cluster;
}

const centre = (b: Box): Pt => [round(b[0] + b[2] / 2), round(b[1] + b[3] / 2)];

/** True when a point lies inside a closed outline (even-odd). */
function inside(p: Pt, pts: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]!;
    const [xj, yj] = pts[j]!;
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** The distance from a point to the nearest segment of a line or outline. */
function toOutline(p: Pt, pts: Pt[], closed: boolean): number {
  let best = Infinity;
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % pts.length]!;
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const t = dx || dy ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))) : 0;
    best = Math.min(best, Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy)));
  }
  return best;
}

/**
 * A point on a fault shape itself: the middle of its box when that lies inside the shape; else (a curved
 * band, whose box's middle falls beside it) the inside point nearest the middle among the thickest parts
 * of the shape; on a line, the point of the line nearest the middle of its box.
 */
function onShape(f: Fault): Pt {
  const c = centre(f.box);
  if (f.pts.length < 2) return c;
  if (f.line) {
    let best: Pt = f.pts[0]!;
    for (let i = 0; i + 1 < f.pts.length; i++) {
      const [a, b] = [f.pts[i]!, f.pts[i + 1]!];
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const t = dx || dy ? Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / (dx * dx + dy * dy))) : 0;
      const q: Pt = [a[0] + t * dx, a[1] + t * dy];
      if (Math.hypot(q[0] - c[0], q[1] - c[1]) < Math.hypot(best[0] - c[0], best[1] - c[1])) best = q;
    }
    return [round(best[0]), round(best[1])];
  }
  if (f.pts.length < 3 || inside(c, f.pts)) return c;
  const xs = f.pts.map((p) => p[0]);
  const ys = f.pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const cells: { p: Pt; depth: number }[] = [];
  for (let i = 0; i <= 24; i++)
    for (let j = 0; j <= 24; j++) {
      const p: Pt = [x0 + ((x1 - x0) * i) / 24, y0 + ((y1 - y0) * j) / 24];
      if (inside(p, f.pts)) cells.push({ p, depth: toOutline(p, f.pts, true) });
    }
  if (!cells.length) return c;
  const deepest = Math.max(...cells.map((x) => x.depth));
  const best = cells.filter((x) => x.depth >= deepest * 0.6).sort((a, b) => Math.hypot(a.p[0] - c[0], a.p[1] - c[1]) - Math.hypot(b.p[0] - c[0], b.p[1] - c[1]))[0]!;
  return [round(best.p[0]), round(best.p[1])];
}

/**
 * The problem on the diagram (the condition, the treatment at work): a point on the biggest fault shape
 * the second state draws (else the first state's, the place the care acts on), in its middle (onShape).
 */
export function problemAt(scene: XScene): Pt {
  const main = faultsIn(scene, 'b').sort((p, q) => area(q.box) - area(p.box))[0];
  return main ? onShape(main) : namedProblemAt(scene);
}

/** True when the problem sits in the left half of the view: a block puts its picture on that side. */
export function problemOnLeft(scene: XScene): boolean {
  return problemAt(scene)[0] < scene.view[0] + scene.view[2] / 2;
}

/** The caption of a small crop. Larger crops carry DIAGRAM_NOTE (src/explain/render.ts). */
export const DIAGRAM_SHORT = 'Diagram, not to scale.';

/* ------------------------------------------------------------------ signs → pins on the diagram */

/**
 * Words for a whole region or a whole kind of tissue: never enough on their own to tie a sign to one part
 * (a sign that says "ankle" is not about the ankle bone the scene labels).
 */
const DENY = new Set(['toe', 'toes', 'foot', 'feet', 'heel', 'bone', 'bones', 'joint', 'skin', 'ankle', 'leg', 'sole', 'arch', 'ball', 'muscle', 'tissue']);

/**
 * Place words a label's name may end on and still stand for that one part: a scene that labels "Spur at
 * the back" names that spur by where it sits. Every other word in GENERIC never decides a pin.
 */
const PLACE_HEADS = new Set(['back', 'front']);

/** A sign about pain, soreness or tenderness. */
const PAIN = /\b(pain|painful|ache|aches|aching|sore|soreness|tender|tenderness|hurts?|hurting|throbbing|stabbing)\b/i;

/** A label that names a bone, and the words that name one. */
const BONE = /\b(bones?|calcaneus|talus|tibia|fibula|metatarsals?|phalanx|phalanges|sesamoids?|navicular|cuboid|cuneiforms?)\b/i;

/**
 * Words just before a part's name that make the sign about a place beside the part, not the part itself:
 * "at the base of the big toe" is about the joint, "redness beside the nail" about the skin.
 */
const NEAR =
  /\b(beside|near|around|under|underneath|beneath|below|above|over|behind|along|between|toward|towards|next to|close to|base of|side of|sides of|edge of|edges of|top of|bottom of|front of|back of|tip of|end of|ball of|meets|meet|joins|attaches to|into)\s+(?:(?:the|a|an|your|one|both|each|its)\s+)?$/i;

/**
 * Words for a place on the foot or leg. When the signs name places the problem's name does not, they
 * spread over the foot, and one marker on the problem would claim they all sit there (see signPins).
 */
const PLACES = /\b(toes?|toenails?|nails?|heels?|ankles?|soles?|ball of the foot|arch|arches|calf|calves|legs?|shins?|knees?)\b/gi;

/**
 * The words of a label that can stand for it alone: the last word of its name, or of each part of a name
 * joined by "and" or "or" ("Fungus and debris"). Never a describing word ("Swollen, winding vein" is not
 * named by "swollen").
 */
const headWords = (name: string) =>
  name
    .split(/\s+(?:and|or)\s+/i)
    .map((part) => words(part).at(-1) ?? '')
    .filter(Boolean);

/** True when a position in a text falls inside round brackets. */
const bracketed = (text: string, at: number) => text.lastIndexOf('(', at) > text.lastIndexOf(')', at);

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A label's name as a sign may say it: without the bracketed term and without a leading article. */
export const plainName = (text: string) =>
  text
    .replace(/\s*\([^)]*\)/g, ' ')
    .replace(/^\s*(the|a|an)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();

export interface Pin {
  /** The letter on the picture and beside each sign that names this spot; empty for the one marker. */
  key: string;
  /** The scene's own label for the spot, or the second state's name for the one marker. */
  name: string;
  at: Pt;
  /** True for the one marker on the problem itself. */
  problem: boolean;
}

export interface SignPins {
  /** The spots the signs name, lettered A, B... in the order the signs first name them; or the one marker. */
  pins: Pin[];
  /** The pin key of each sign, in order; undefined for a sign that names no spot (it takes no letter). */
  pinOf: (string | undefined)[];
  /** No sign names a spot: one lit marker on the problem, no letters. */
  one: boolean;
  /**
   * No sign names a spot, and the signs spread over places the problem does not sit on (or the list is
   * sorted by place or by shape): one marker would claim they all sit there, so there is no marker, and
   * the self-check draws no picture.
   */
  spread: boolean;
  /** For review: each sign, the spot it names and why, or 'none' when it names none. */
  audit: { sign: string; pin: string; how: 'name' | 'word' | 'none' }[];
}

/**
 * Pins on the diagram for a list of signs. A sign takes a letter only when it names a part the scene
 * labels (in the second state, or in both): it says the label's full name (without the bracketed term),
 * or the word the label's name ends on when that word has four letters or more, no other label uses it,
 * and it is neither a word for a whole region or kind of tissue (toe, foot, heel, bone, joint, skin,
 * ankle, muscle...) nor a general word ("part", "area"; "back" and "front" may name a part by where it
 * sits). The name must not follow a word that places the sign beside the part ("around", "under", "base
 * of", "where it meets"), nor sit in brackets, and a bone's label never takes a sign about pain, soreness
 * or tenderness unless the sign names that bone. When a sign names more than one part, the part it names
 * first wins. A scene whose second-state notes open with a place ("Back of the heel: ...") offers those
 * places too, by their full name only.
 *
 * A sign that names no part takes no letter: a letter means only that the sign names that spot. When no
 * sign names one, the picture carries one lit marker on the problem, named with the second state's name
 * (`one`), unless the signs spread (`spread`): they name places on the foot the problem's name does not
 * ("between the toes" beside a marker on the leg), the list is sorted by place ("Where it forms", from
 * `groups`, the labels of groupsOf), or its signs open with two or more shapes ("Flat feet: ...", "High
 * arches: ..."). Then there is no marker.
 */
export function signPins(scene: XScene, items: string[], groups: (string | undefined)[] = []): SignPins {
  const seen = new Set<string>();
  // The scene's labels (second state or both), then the places its second-state notes open with
  // ("Back of the heel: ..."): both are the scene's own words for a spot.
  const places = pointsOf(scene, 'b')
    .map((p) => ({ text: /^([A-Z][A-Za-z ,'’-]{2,30}):\s/.exec(p.text)?.[1] ?? '', at: p.at, state: 'b' as XState }))
    .filter((p) => p.text && p.text.split(/\s+/).length <= 5);
  const labels = [...scene.labels, ...places].filter((l) => l.state !== 'a' && !seen.has(l.text) && seen.add(l.text));
  const placeCount = places.filter((p) => labels.includes(p)).length;
  const plain = labels.map((l) => plainName(l.text));
  const tokens = plain.map((n) => [...new Set(words(n))]);
  const heads = plain.map(headWords);
  const df = new Map<string, number>();
  for (const ts of tokens) for (const t of ts) df.set(t, (df.get(t) ?? 0) + 1);
  const pins: Pin[] = [];
  const pinAt = (name: string, at: Pt) => {
    let pin = pins.find((p) => p.at[0] === at[0] && p.at[1] === at[1]);
    if (!pin) {
      pin = { key: String.fromCharCode(65 + pins.length), name, at, problem: false };
      pins.push(pin);
    }
    return pin.key;
  };
  const audit: SignPins['audit'] = [];
  const pinOf = items.map((item) => {
    const pain = PAIN.test(item);
    let best: { i: number; at: number; how: 'name' | 'word' } | undefined;
    for (let i = 0; i < labels.length; i++) {
      const isBone = BONE.test(labels[i]!.text);
      const hits: { at: number; how: 'name' | 'word'; namesBone: boolean }[] = [];
      const full = new RegExp(`(^|[^a-z])(${escRe(plain[i]!)}(?:s|es)?)(?![a-z])`, 'i').exec(item);
      if (full && plain[i]!.length >= 3) hits.push({ at: full.index + full[1]!.length, how: 'name', namesBone: true });
      for (const t of i < labels.length - placeCount ? heads[i]! : []) {
        if (t.length < 4 || DENY.has(t) || (GENERIC.has(t) && !PLACE_HEADS.has(t)) || df.get(t) !== 1) continue;
        const m = new RegExp(`(^|[^a-z])(${escRe(t)}(?:s|es)?)(?![a-z])`, 'i').exec(item);
        if (m) hits.push({ at: m.index + m[1]!.length, how: 'word', namesBone: BONE.test(t) });
      }
      for (const h of hits) {
        if (NEAR.test(item.slice(0, h.at))) continue;
        // A bracketed term glosses the words before it; it is not what the sign is about.
        if (bracketed(item, h.at)) continue;
        if (isBone && pain && !h.namesBone) continue;
        if (!best || h.at < best.at || (h.at === best.at && h.how === 'name' && best.how === 'word')) best = { i, at: h.at, how: h.how };
      }
    }
    if (!best) {
      audit.push({ sign: item, pin: '', how: 'none' });
      return undefined;
    }
    const label = labels[best.i]!;
    audit.push({ sign: item, pin: label.text, how: best.how });
    return pinAt(label.text, label.at as Pt);
  });
  if (pins.length) return { pins, pinOf, one: false, spread: false, audit };

  // No sign names a spot: one marker on the problem, unless the signs spread over other places. The
  // problem's own words are the second state's name and the labels drawn on the problem.
  const p = problemAt(scene);
  const own = words(
    [scene.states.b, ...scene.labels.filter((l) => l.state !== 'a' && Math.hypot(l.at[0] - p[0], l.at[1] - p[1]) <= scene.view[2] * 0.08).map((l) => l.text)].join(' '),
  ).join(' ');
  const stem = (w: string) => w.toLowerCase().replace(/ of the foot$/, '').replace(/(es|s)$/, '');
  const elsewhere = items.some((item) => [...item.matchAll(PLACES)].some((m) => !own.includes(stem(m[1]!))));
  const shapes = new Set(items.map((item) => /^([A-Z][A-Za-z ’'-]{2,24}):\s/.exec(item)?.[1]).filter(Boolean));
  const byPlace = groups.some((g) => g !== undefined && /^where\b/i.test(g));
  if (elsewhere || shapes.size >= 2 || byPlace) return { pins: [], pinOf, one: false, spread: true, audit };
  return { pins: [{ key: '', name: scene.states.b, at: p, problem: true }], pinOf, one: true, spread: false, audit };
}

/**
 * Pin positions in a crop (percentages, from pctIn) pushed apart where two would overlap: a pin is about a
 * tenth of the side-by-side crop's width across, so two nearer than `min` percent of the width move apart
 * along the line between them.
 */
export function spreadPins(at: { left: string; top: string }[], box: Box, min = 11): { left: string; top: string }[] {
  // Work in units of the box's width on both axes, so distances are true distances.
  const pts = at.map((q) => [parseFloat(q.left), (parseFloat(q.top) * box[3]) / box[2]] as [number, number]);
  for (let pass = 0; pass < 24; pass++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i]!;
        const b = pts[j]!;
        let dx = b[0] - a[0];
        let dy = b[1] - a[1];
        let d = Math.hypot(dx, dy);
        if (d >= min) continue;
        if (d < 0.01) [dx, dy, d] = [1, 0, 1];
        const push = (min - d) / 2 + 0.01;
        a[0] -= (dx / d) * push;
        a[1] -= (dy / d) * push;
        b[0] += (dx / d) * push;
        b[1] += (dy / d) * push;
        moved = true;
      }
    if (!moved) break;
  }
  return pts.map(([x, y]) => ({ left: `${round(x)}%`, top: `${round((y * box[2]) / box[3])}%` }));
}

/* ------------------------------------------------------------------ causes → the load picture */

export interface Tail {
  n: number;
  at: Pt;
  /** Dashed: an item about the day (shoes, activity, germs), drawn from the right. */
  dashed: boolean;
}

/**
 * The load picture: one arrow per item, each ending at the ring round the problem. `left` arrows come
 * from the left edge, `right` arrows from the right edge, numbered on from the left ones. Their heads
 * spread round the ring (the left ones over its left side, the right ones over its right side, top to
 * bottom in number order), so many arrows never meet in one spot. Right arrows are dashed when `dashed`
 * is set (a list grouped into body and day); an ungrouped list draws every arrow alike. The heads are a
 * small marker of the picture's own (`id`), not the scene's larger one. Returns the SVG (in scene units)
 * and where each arrow starts, for its number.
 */
export function loadArrows(box: Box, target: Pt, left: number, right: number, dashed: boolean, id: string): { svg: string; tails: Tail[] } {
  const [bx, by, bw, bh] = box;
  const sw = round(bw * 0.0075);
  const ring = round(bw * 0.05);
  // The heads stop just outside the ring: its radius, half its stroke, and a hair of air.
  const reach = ring + sw * 1.5;
  const tails: Tail[] = [];
  const lines: string[] = [];
  const side = (count: number, fromLeft: boolean, first: number) => {
    // The arc of the ring the heads share: wider with more arrows, never past the ring's top or bottom.
    const spread = count === 1 ? 0 : Math.min(150, 26 * (count - 1));
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : 0.12 + (0.76 * i) / (count - 1);
      const start: Pt = [round(fromLeft ? bx + bw * 0.06 : bx + bw * 0.94), round(by + bh * t)];
      const share = count === 1 ? 0.5 : i / (count - 1);
      const deg = fromLeft ? 180 + spread / 2 - spread * share : -spread / 2 + spread * share;
      const rad = (deg * Math.PI) / 180;
      const end: Pt = [round(target[0] + Math.cos(rad) * reach), round(target[1] + Math.sin(rad) * reach)];
      const dx = end[0] - start[0];
      const dy = end[1] - start[1];
      const d = Math.hypot(dx, dy) || 1;
      const from: Pt = [round(start[0] + (dx / d) * bw * 0.04), round(start[1] + (dy / d) * bw * 0.04)];
      const dash = !fromLeft && dashed ? `;stroke-dasharray:${round(sw * 3)} ${round(sw * 2.2)}` : '';
      lines.push(
        `<path class="x-arrow arc-load__arrow${dash ? ' arc-load__arrow--dashed' : ''}" d="M${from[0]},${from[1]} L${end[0]},${end[1]}" style="stroke-width:${sw}px;marker-end:url(#${id})${dash}"/>`,
      );
      tails.push({ n: first + i, at: start, dashed: Boolean(dash) });
    }
  };
  side(left, true, 1);
  side(right, false, left + 1);
  const head = `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="x-arrowhead arc-load__head"/></marker></defs>`;
  const circle = `<circle class="arc-load__target" cx="${target[0]}" cy="${target[1]}" r="${ring}" style="stroke-width:${sw}px"/>`;
  return { svg: head + circle + lines.join(''), tails };
}

/* ------------------------------------------------------------------ steps, fit and notes */

/** The scene state a step shows, when the first word of the step's title is the first word of the state's name. */
export function stateForStep(scene: XScene, title: string): XState | null {
  const first = (s: string) => words(s)[0] ?? '';
  const t = first(title);
  if (!t) return null;
  if (first(scene.states.a) === t) return 'a';
  if (first(scene.states.b) === t) return 'b';
  return null;
}

/**
 * The state a "who it may help" picture shows: a treatment's first state when it shows the problem before
 * care, else the second state (a condition or wound page, or a first state that is a step of the process
 * or the healthy reference).
 */
export function fitState(scene: XScene): XState {
  return scene.kind === 'how' && !/^(preparing|enough|healthy|how|flat)\b/i.test(scene.states.a) ? 'a' : 'b';
}

/** The points of one state of the scene. */
export const statePoints = (scene: XScene, state: XState): Pt[] => pointsOf(scene, state).map((p) => p.at as Pt);

/** The problem and the second state's points near it (within a third of the view's width). */
export function nearProblem(scene: XScene): Pt[] {
  const p = problemAt(scene);
  return [p, ...statePoints(scene, 'b').filter((q) => q !== p && Math.hypot(q[0] - p[0], q[1] - p[1]) <= scene.view[2] / 3)];
}

/** The problem as drawn in either state: where a picture of both states (the pair band) must look. */
export const problemBoth = (scene: XScene): Box => unionBox([problemBox(scene, 'a'), problemBox(scene, 'b')])!;

/** The notes strip: as wide as the drawing's own card crop (where the art is), through the problem and what it sits in. */
export function stripAround(scene: XScene): Box {
  const [tx, ty, tw, th] = scene.tile;
  const cy = ty + th / 2;
  return cropAround(scene, [...nearProblem(scene), [tx, cy], [tx + tw, cy]], { aspect: 3, min: 0.5, pad: 0.02 }, problemBox(scene, 'b'));
}

/* ------------------------------------------------------------------ the band's line */

/** Words that lean on the sentence before; a sentence that starts with one does not stand alone. */
const LEANS =
  /^(that|this|these|those|it|its|it's|they|their|them|both|either|neither|but|and|so|then|later|still|even so|once|with|without|left|most|many|some|despite|exactly|until|when|if|your|the name|doctors call|other|others|the other|another|such|here|there|each|one|after|before|over time|early on|during|in most cases|on most|together|a level)\b/i;
/** Words inside a sentence that point back at the one before, or forward to a list that follows it. */
const POINTS =
  /\b(though|however|instead|then|them|for each|differently|separate matter|a second|whether one|also(?! called| known))\b|\b(this|these|that|those) (point|phases?|stages?|ways?|steps?|cause)\b|\b(two|three|four|a few|several)( \w+)? (ways|forms|jobs|situations|things|kinds|types|groups|phases|parts|stages)\b|\b(less|more) often\.?$|^\w+ ones\b/i;

const sentences = (paragraph: string) =>
  paragraph
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.?!])\s+(?=["“A-Z])/)
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * The line a band sets large: a sentence the page's body already says, or one of its At a glance lines,
 * unchanged. It stands on its own and reads well large: 30 to 120 characters, no figures, no practice
 * name, no colon, semicolon, bracket or quotation, and no word that leans on the sentence before. The
 * first such sentence of a paragraph comes first, then the rest, then At a glance. Never the body's
 * opening sentence (it opens the page, set as its lead) nor the first At a glance line (the head shows
 * it): a band repeats neither a line the reader has just read. Null when none fits.
 */
export function bandLine(body: string, atAGlance: string[]): string | null {
  return bandLines(body, atAGlance)[0] ?? null;
}

/** Every sentence that may stand on a band (bandLine), best first. */
export function bandLines(body: string, atAGlance: string[]): string[] {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p && !/^[#\-|*>]/.test(p));
  const ok = (s: string) =>
    s.length >= 30 && s.length <= 120 && !/\d/.test(s) && !/Ideal Foot/i.test(s) && !LEANS.test(s) && !POINTS.test(s) && !/[:;("“*_[\]]/.test(s);
  const opening = sentences(paragraphs[0] ?? '')[0];
  const seen = new Set([opening, atAGlance[0]].filter(Boolean));
  const byParagraph = paragraphs.map((p) => sentences(p).filter((x) => ok(x) && !seen.has(x)));
  const firsts = byParagraph.map((list) => list[0]).filter((s): s is string => Boolean(s));
  const rest = byParagraph.flatMap((list) => list.slice(1));
  const glance = atAGlance.slice(1).filter((s) => s.length >= 30 && s.length <= 100 && !/\d/.test(s) && !/[:;(]/.test(s) && !LEANS.test(s) && !POINTS.test(s));
  return [...new Set([...firsts, ...rest, ...glance])];
}

/**
 * The spots a band's line names: the scene's labels (in the second state, or in both) that the line says,
 * by the self-check's rule (signPins): a label's full name, or the distinctive word its name ends on. A
 * line band must show each spot its line names: a sentence about the arch does not stand beside a crop
 * of the heel.
 */
export function lineSpots(scene: XScene, line: string): Pt[] {
  const named = signPins(scene, [line]);
  return named.one || named.spread ? [] : named.pins.map((p) => p.at);
}

/* ------------------------------------------------------------------ the boxes each block crops */

/*
  Every box below frames the problem as drawn in the state its crop shows (problemBox: the fault shape
  and its glow), with FRAME_PAD of the box to spare on every side (cropAround). The blocks frame it at
  different scales, so the pictures on one page differ: the self-check a square close-up around its
  pins, the load picture a wide view with room for the arrows, who it may help a tall view of the first
  state, good to know a wide strip of the care at work, a step a small view of its state's points, the
  pair band a 3:2 view taking in both states, the line band a 16:9 close-up.
*/

/** The self-check's crop: square, around its pins and the problem. */
export const checkBox = (scene: XScene, pins: Pt[]): Box => cropAround(scene, pins, { aspect: 1, min: 0.42, pad: 0.07 }, problemBox(scene, 'b'));

/**
 * The load picture's crop: wide, around the problem, with room at both sides for the arrows' tails. A
 * scene drawn upright (taller than wide) is cropped nearer square and wider, so the picture still shows
 * the foot around the problem.
 */
export const loadBox = (scene: XScene, most: number): Box => {
  const upright = scene.view[3] > scene.view[2];
  return cropAround(scene, [problemAt(scene)], { aspect: upright ? 1.15 : most >= 6 ? 1.45 : 1.7, min: upright ? 0.85 : 0.56, pad: 0.12 }, problemBox(scene, 'b'));
};

/** The fit crop: tall, around the problem as the state it shows draws it. */
export const fitBox = (scene: XScene, state: XState): Box => cropAround(scene, [], { aspect: 4 / 5, min: 0.36, pad: 0.06 }, problemBox(scene, state));

/**
 * A card's crop, in a side-by-side pair: full width over the card, at one aspect for both cards (fit and
 * good to know), around the problem as the state it shows draws it.
 */
export const CARD_ASPECT = 2;
export const cardBox = (scene: XScene, state: XState): Box =>
  cropAround(scene, [], { aspect: CARD_ASPECT, min: 0.5, pad: 0.04 }, problemBox(scene, state));

/**
 * The scales a crop can take, as its least width in shares of the view's width: from a wide view of the
 * foot with the problem small in it, to as close as the problem allows (page-plan.ts, picturesOf).
 */
export const SCALES = [0.85, 0.72, 0.6, 0.5, 0.42, 0.35, 0.29, 0.24, 0.2, 0.16, 0.13];

/**
 * Where a state of the scene draws its art, as a grid of cells over the view (COVER_CELLS across): a
 * cell is drawn when it lies inside the drawing's outline along its row and along its column (between
 * the first and last shape the row crosses, and the same down the column). Only drawn structure counts:
 * the faint hairlines and tint washes read as empty stage at a crop's size, and dashed guide outlines,
 * ground lines and the corners of an image field place the drawing without being part of it (extent.ts
 * ArtParts.structure).
 */
const COVER_CELLS = 96;
const coverCache = new WeakMap<XScene, Record<XState, { cell: number; cols: number; rows: number; on: Uint8Array }>>();

function coverGrid(scene: XScene, state: XState) {
  let known = coverCache.get(scene);
  if (!known) {
    const parts = artParts(scene);
    const [vx, vy, vw, vh] = scene.view;
    const cell = vw / COVER_CELLS;
    const cols = COVER_CELLS;
    const rows = Math.max(1, Math.ceil(vh / cell));
    const grid = (s: XState) => {
      const ink = new Uint8Array(cols * rows);
      for (const [x, y] of [...parts.structure[s], ...parts.tool[s]]) {
        const c = Math.floor((x - vx) / cell);
        const r = Math.floor((y - vy) / cell);
        if (c >= 0 && c < cols && r >= 0 && r < rows) ink[r * cols + c] = 1;
      }
      const rowSpan = Array.from({ length: rows }, (_, r) => {
        let lo = -1;
        let hi = -1;
        for (let c = 0; c < cols; c++) if (ink[r * cols + c]) (lo < 0 && (lo = c), (hi = c));
        return [lo, hi] as const;
      });
      const colSpan = Array.from({ length: cols }, (_, c) => {
        let lo = -1;
        let hi = -1;
        for (let r = 0; r < rows; r++) if (ink[r * cols + c]) (lo < 0 && (lo = r), (hi = r));
        return [lo, hi] as const;
      });
      const on = new Uint8Array(cols * rows);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const [a, b] = rowSpan[r]!;
          const [p, q] = colSpan[c]!;
          if (a >= 0 && c >= a && c <= b && p >= 0 && r >= p && r <= q) on[r * cols + c] = 1;
        }
      return { cell, cols, rows, on };
    };
    known = { a: grid('a'), b: grid('b') };
    coverCache.set(scene, known);
  }
  return known[state];
}

const artBoxCache = new WeakMap<XScene, Record<XState, Box>>();

/**
 * Where a state of the scene draws its art, as one box inside the view: the body, the instruments, waves
 * and arrows, without the faint hairlines and tints (extent.ts). What a reader takes in as the drawing.
 */
export function artBox(scene: XScene, state: XState): Box {
  let known = artBoxCache.get(scene);
  if (!known) {
    const parts = artParts(scene);
    const [vx, vy, vw, vh] = scene.view;
    const one = (s: XState): Box => {
      const pts = [...parts.body[s], ...parts.tool[s]].filter(([x, y]) => x >= vx && x <= vx + vw && y >= vy && y <= vy + vh);
      if (!pts.length) return scene.view;
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
      return [round(x0), round(y0), round(Math.max(...xs) - x0), round(Math.max(...ys) - y0)];
    };
    known = { a: one('a'), b: one('b') };
    artBoxCache.set(scene, known);
  }
  return known[state];
}

/** The share of `inner` that lies inside `outer` (0 when they do not meet). */
export function heldIn(inner: Box, outer: Box): number {
  const w = Math.min(inner[0] + inner[2], outer[0] + outer[2]) - Math.max(inner[0], outer[0]);
  const h = Math.min(inner[1] + inner[3], outer[1] + outer[3]) - Math.max(inner[1], outer[1]);
  return w <= 0 || h <= 0 ? 0 : (w * h) / (inner[2] * inner[3]);
}

/** The state's drawn structure and instruments as points sorted by x (emptyBand). */
const clouds = new WeakMap<XScene, Record<XState, { xs: Float64Array; ys: Float64Array }>>();
function drawnCloud(scene: XScene, state: XState) {
  let known = clouds.get(scene);
  if (!known) {
    const parts = artParts(scene);
    const make = (s: XState) => {
      const pts = [...parts.structure[s], ...parts.tool[s]].sort((p, q) => p[0] - q[0]);
      return { xs: Float64Array.from(pts, (p) => p[0]), ys: Float64Array.from(pts, (p) => p[1]) };
    };
    known = { a: make('a'), b: make('b') };
    clouds.set(scene, known);
  }
  return known[state];
}

/**
 * The largest band of a box, across or down, that no line of the state's drawn structure crosses (guide
 * outlines, ground lines and image-field corners do not count: ArtParts.structure), as a share of the
 * box's height or width (the larger of the two). A crop with a wide band of bare stage at one side reads
 * as empty, however much of the drawing's outline it holds elsewhere.
 */
export function emptyBand(scene: XScene, state: XState, box: Box, n = 48): number {
  const { xs, ys } = drawnCloud(scene, state);
  const rows = new Uint8Array(n);
  const cols = new Uint8Array(n);
  const [x, y, w, h] = box;
  // The points sorted by x: only those across the box are looked at.
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (xs[m]! < x) lo = m + 1;
    else hi = m;
  }
  for (let i = lo; i < xs.length && xs[i]! <= x + w; i++) {
    const py = ys[i]!;
    if (py < y || py > y + h) continue;
    rows[Math.min(n - 1, Math.floor(((py - y) / h) * n))] = 1;
    cols[Math.min(n - 1, Math.floor(((xs[i]! - x) / w) * n))] = 1;
  }
  const run = (a: Uint8Array) => {
    let best = 0;
    let now = 0;
    for (const v of a) best = Math.max(best, (now = v ? 0 : now + 1));
    return best / n;
  };
  return Math.max(run(rows), run(cols));
}

/** The widest band of bare stage a crop may show (emptyBand), across or down. */
export const MAX_EMPTY = 0.35;

/**
 * True when a box cuts through a picture within the scene's picture (XScene.panels): it meets the frame
 * but neither holds the whole frame nor stays inside the picture it frames. Such a crop shows a stub of
 * the frame and part of the picture. A box inside the picture also cuts it when it slices one of the
 * parts the panel keeps whole (`whole`: a hair, a gland), holding some of it but not all.
 */
export function cutsPanel(scene: XScene, box: Box): boolean {
  const inside = (a: Box, b: Box) => a[0] >= b[0] - 0.5 && a[1] >= b[1] - 0.5 && a[0] + a[2] <= b[0] + b[2] + 0.5 && a[1] + a[3] <= b[1] + b[3] + 0.5;
  return (scene.panels ?? []).some(({ frame, picture, whole }) => {
    if (heldIn(box, frame) <= 0 || inside(frame, box)) return false;
    if (!inside(box, picture)) return true;
    return (whole ?? []).some((part) => heldIn(part, box) > 0 && !inside(part, box));
  });
}

/** The share of a box that the state's art fills (0: empty stage, 1: drawn throughout); beyond the view is empty. */
export function artCover(scene: XScene, state: XState, box: Box): number {
  const { cell, cols, rows, on } = coverGrid(scene, state);
  const [vx, vy] = scene.view;
  const c0 = Math.floor((box[0] - vx) / cell);
  const c1 = Math.ceil((box[0] + box[2] - vx) / cell);
  const r0 = Math.floor((box[1] - vy) / cell);
  const r1 = Math.ceil((box[1] + box[3] - vy) / cell);
  let all = 0;
  let drawn = 0;
  for (let r = r0; r < r1; r++)
    for (let c = c0; c < c1; c++) {
      all += 1;
      if (r >= 0 && r < rows && c >= 0 && c < cols && on[r * cols + c]) drawn += 1;
    }
  return all ? drawn / all : 0;
}

/** One framing of a crop: its box, the scale it was made at (SCALES), and where the focus sits in it. */
export interface Framing {
  box: Box;
  scale: number;
  /** 0.5 across and down: the focus in the middle (as cropAround sets it); 0 or 1: at that side. */
  at: [number, number];
  /** The share of the box the art fills (artCover). */
  cover: number;
}

/** The least share of a crop the drawn structure must fill: a crop that is mostly empty stage shows too little. */
export const MIN_COVER = 0.4;

/**
 * Where the problem sits in a crop: the middle of the problem as each state it shows draws it lies in the
 * centre third of the box, across and down, give or take CENTRE_REACH of the box (near the centre third).
 * A crop with the problem at its edge reads as a crop of something else.
 */
export const CENTRE_REACH = 0.05;
export function centred(box: Box, focus: Box[]): boolean {
  const lo = 1 / 3 - CENTRE_REACH;
  const hi = 2 / 3 + CENTRE_REACH;
  return focus.every((f) => {
    const u = (f[0] + f[2] / 2 - box[0]) / box[2];
    const v = (f[1] + f[3] / 2 - box[1]) / box[3];
    return u >= lo && u <= hi && v >= lo && v <= hi;
  });
}

/**
 * The framings of a crop at one aspect, around `focus` (and `pts`, when the crop must hold them, with
 * `room` of the box to spare), more varied than `framings`: at each scale, the box with the focus in the
 * middle, then the boxes with the focus toward each side and corner (`across` and `down`: where along
 * the room FRAME_PAD and the view leave, 0 to 1), so two crops of one page can show the problem from
 * different sides as well as at different sizes. Boxes that come out nearly the same are listed once.
 * A box is left out when the drawn structure of a state it shows fills less than MIN_COVER of it, leaves
 * an empty band (emptyBand) wider than MAX_EMPTY, or the problem as a state draws it (`centres`, by
 * default problemBox) sits away from its centre third (centred); and when it cuts through a picture
 * within the picture (cutsPanel). With `inside`, every box stays within that box (a panel's picture).
 */
export function framingsAround(
  scene: XScene,
  states: XState[],
  aspect: number,
  focus: Box,
  o: { pts?: Pt[]; room?: number; pad?: number; least?: number; across?: number[]; down?: number[]; centres?: Box[]; inside?: Box } = {},
): Framing[] {
  const out: Framing[] = [];
  const pts = o.pts ?? [];
  const room = o.room ?? 0.04;
  const centres = o.centres ?? states.map((st) => problemBox(scene, st));
  const holds = (a: Box, b: Box) => b[0] >= a[0] - 0.5 && b[1] >= a[1] - 0.5 && b[0] + b[2] <= a[0] + a[2] + 0.5 && b[1] + b[3] <= a[1] + a[3] + 0.5;
  const add = (box: Box, scale: number, at: [number, number]) => {
    const b = box.map(round) as Box;
    if (!framesBox(b, focus) || pts.some((p) => !frames(b, p, room))) return;
    if (o.inside && !holds(o.inside, b)) return;
    if (out.some((f) => overlapShare(f.box, b) > 0.85)) return;
    if (!fills(scene, states, b, centres)) return;
    out.push({ box: b, scale, at, cover: Math.min(...states.map((st) => artCover(scene, st, b))) });
  };
  // Where a box of this size may start along one axis: the focus framed with FRAME_PAD and the points
  // inside with `room`; within the view where the box fits there.
  const range = (size: number, f0: number, f1: number, ps: number[], v0: number, span: number): [number, number] | null => {
    let lo = Math.max(f1 - size * (1 - FRAME_PAD), ...ps.map((p) => p - size * (1 - room)));
    let hi = Math.min(f0 - size * FRAME_PAD, ...ps.map((p) => p - size * room));
    if (lo > hi + 0.01) return null;
    const inLo = Math.max(lo, v0);
    const inHi = Math.min(hi, v0 + span - size);
    if (inLo <= inHi) [lo, hi] = [inLo, inHi];
    return [lo, Math.max(lo, hi)];
  };
  // Where the boxes are kept: within the view, and within any picture within the picture that holds the
  // focus (XScene.panels), so a crop can stay inside it rather than cut through its frame.
  const within: Box[] = o.inside ? [o.inside] : [scene.view, ...(scene.panels ?? []).map((p) => p.picture).filter((p) => holds(p, focus))];
  for (const min of SCALES.filter((m) => m >= (o.least ?? 0))) {
    const base = cropAround(scene, pts, { aspect, min, pad: o.pad ?? 0.03 }, focus);
    add(base, min, [0.5, 0.5]);
    const [, , w, h] = base;
    for (const [bx, by, bw, bh] of within) {
      const rx = range(w, focus[0], focus[0] + focus[2], pts.map((p) => p[0]), bx, bw);
      const ry = range(h, focus[1], focus[1] + focus[3], pts.map((p) => p[1]), by, bh);
      if (!rx || !ry) continue;
      for (const ax of o.across ?? [0, 0.35, 0.5, 0.65, 1])
        for (const ay of o.down ?? [0, 0.35, 0.5, 0.65, 1]) {
          if (ax === 0.5 && ay === 0.5 && !o.inside) continue;
          // ax 0 starts the box as far right as it may go, so the focus sits toward its left side.
          add([rx[1] - ax * (rx[1] - rx[0]), ry[1] - ay * (ry[1] - ry[0]), w, h], min, [ax, ay]);
        }
    }
  }
  return out;
}

/**
 * A part of the problem (one fault shape or haze, glow included) smaller than SMALL_PART of a crop across
 * and down is in the crop or out of it: the crop holds at least PART_IN of its box or at most PART_OUT. A
 * glow sliced at the crop's edge reads as a stray stain, not as a part of the problem.
 */
export const SMALL_PART = 0.5;
export const PART_IN = 0.9;
export const PART_OUT = 0.1;

/**
 * A picture shown under its states' names (the pair band's two tiles) shows, for each state that draws
 * anything of its own (ArtParts.own), at least OWN_HELD of that drawing's points, or half of them when it
 * draws fewer. Else a caption names a step the tile does not show: 'Preparing the PRP' under a tile that
 * holds only the tendon.
 */
export const OWN_HELD = 12;
export function showsStates(scene: XScene, states: XState[], box: Box): boolean {
  const own = artParts(scene).own;
  return states.every((s) => {
    const pts = own[s];
    return !pts.length || pts.filter((p) => frames(box, p, 0)).length >= Math.min(OWN_HELD, pts.length / 2);
  });
}

/** True when a crop slices a small part of the problem in a state it shows (SMALL_PART). */
export function cutsFault(scene: XScene, states: XState[], box: Box): boolean {
  return faultsOf(scene).some((f) => {
    if (!states.some((st) => f.states.includes(st))) return false;
    if (f.box[2] >= SMALL_PART * box[2] || f.box[3] >= SMALL_PART * box[3]) return false;
    const held = heldIn(f.box, box);
    return held > PART_OUT && held < PART_IN;
  });
}

/**
 * True when a crop is well filled and composed in every state it shows: the drawn structure covers at
 * least MIN_COVER of it, no empty band is wider than MAX_EMPTY, the problem (`centres`, one box per state)
 * sits near its centre third, it slices no small part of the problem (cutsFault), and it cuts through no
 * picture within the picture nor a part of one (cutsPanel).
 */
export function fills(scene: XScene, states: XState[], box: Box, centres: Box[] = states.map((st) => problemBox(scene, st))): boolean {
  if (!centred(box, centres) || cutsPanel(scene, box) || cutsFault(scene, states, box)) return false;
  return states.every((st) => artCover(scene, st, box) >= MIN_COVER) && states.every((st) => emptyBand(scene, st, box) <= MAX_EMPTY);
}

/** A picture within the picture (XScene.panels). */
export type Panel = NonNullable<XScene['panels']>[number];

/**
 * The problem as a picture within the picture draws it (XScene.panels): of the fault shapes whose middle
 * lies in the panel's picture (the state's, else any state's, as problemBox takes them; fault shapes
 * before haze), one close group. Among the small shapes (none longer than half the picture's shorter
 * side), the one with the most others whose middles lie within a sixth of that side, with those others;
 * a panel that draws only large shapes, the largest with the shapes beside it. One part of the problem
 * the panel shows, as one box kept inside the picture; null when the panel draws none. A crop inside the
 * panel frames this, so it shows that part larger than the explainer does.
 */
export function panelFocus(scene: XScene, panel: Panel, state: XState): Box | null {
  const [px, py, pw, ph] = panel.picture;
  const inPanel = (f: Fault) => {
    const [cx, cy] = centre(f.box);
    return cx >= px && cx <= px + pw && cy >= py && cy <= py + ph;
  };
  const all = faultsOf(scene).filter(inPanel);
  const side = Math.min(pw, ph);
  const reach = side / 6;
  const clip = (u: Box): Box => {
    const x0 = Math.max(u[0], px);
    const y0 = Math.max(u[1], py);
    return [round(x0), round(y0), round(Math.min(u[0] + u[2], px + pw) - x0), round(Math.min(u[1] + u[3], py + ph) - y0)];
  };
  for (const pick of [(f: Fault) => f.states.includes(state), () => true]) {
    for (const kind of ['fault', 'heat'] as const) {
      const here = all.filter((f) => f.kind === kind && pick(f));
      if (!here.length) continue;
      const small = here.filter((f) => Math.max(f.box[2], f.box[3]) <= side / 2);
      if (small.length) {
        const near = (f: Fault) => small.filter((g) => Math.hypot(centre(f.box)[0] - centre(g.box)[0], centre(f.box)[1] - centre(g.box)[1]) <= reach);
        const best = small.reduce((a, b) => (near(b).length > near(a).length ? b : a));
        return clip(unionBox(near(best).map((f) => f.box))!);
      }
      const big = [...here].sort((a, b) => area(b.box) - area(a.box))[0]!;
      return clip(unionBox(here.filter((g) => gap(big.box, g.box) <= reach).map((f) => f.box))!);
    }
  }
  return null;
}

/**
 * Detail crops inside the pictures within the picture (XScene.panels) that draw the problem: around the
 * problem as the panel draws it, kept within the panel's picture. A page whose whole drawing is the
 * problem can still show a part of it the explainer draws small.
 */
export function panelFramings(scene: XScene, states: XState[], aspect: number, o: Parameters<typeof framingsAround>[4] = {}): Framing[] {
  return (scene.panels ?? []).flatMap((panel) => {
    const per = states.map((st) => panelFocus(scene, panel, st));
    if (per.some((f) => !f)) return [];
    const focus = unionBox(per as Box[])!;
    return framingsAround(scene, states, aspect, focus, { ...o, centres: per as Box[], inside: panel.picture });
  });
}

/**
 * The problem a crop frames: as the states it shows draw it (problemBox, both states' for a pair), or,
 * for a crop inside a picture within the picture, as that panel draws it (panelFocus). Null when it
 * frames neither.
 */
export function framedFocus(scene: XScene, box: Box, states: XState[]): Box[] | null {
  const main = states.length > 1 ? problemBoth(scene) : problemBox(scene, states[0]!);
  if (framesBox(box, main)) return states.map((st) => problemBox(scene, st));
  const inside = (a: Box, b: Box) => b[0] >= a[0] - 0.5 && b[1] >= a[1] - 0.5 && b[0] + b[2] <= a[0] + a[2] + 0.5 && b[1] + b[3] <= a[1] + a[3] + 0.5;
  for (const panel of scene.panels ?? []) {
    if (!inside(panel.picture, box)) continue;
    const per = states.map((st) => panelFocus(scene, panel, st));
    if (per.every((f): f is Box => Boolean(f)) && framesBox(box, unionBox(per)!)) return per;
  }
  return null;
}

/** A stop's small crop: around the points of the state its title names, and the problem as that state draws it. */
export const stopBox = (scene: XScene, state: XState): Box =>
  cropAround(scene, statePoints(scene, state), { aspect: 4 / 3, min: 0.46, pad: 0.07 }, problemBox(scene, state));

/**
 * The band's crop: 3:2 tiles for the pair (taking in the problem as both states draw it), a 16:9
 * close-up for the line. Both take in the points near the problem, so the close-up shows what the
 * problem sits in, not just the spot itself.
 */
export const bandBox = (scene: XScene, kind: 'pair' | 'line'): Box =>
  kind === 'pair'
    ? cropAround(scene, nearProblem(scene), { aspect: 3 / 2, min: 0.5, pad: 0.1 }, problemBoth(scene))
    : cropAround(scene, nearProblem(scene), { aspect: 16 / 9, min: 0.55, pad: 0.1 }, problemBox(scene, 'b'));

/** True when the art draws part of the problem (a fault shape or a warm haze) in this state. */
export const litIn = (scene: XScene, state: XState): boolean => faultsOf(scene).some((f) => f.states.includes(state));
