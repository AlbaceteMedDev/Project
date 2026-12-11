/**
 * Where a scene's art is drawn, in each state: points sampled along the outline of every shape, after
 * its transforms (the `transform` attribute and, in state b, the x-move turn or shift). Pure string work,
 * like render.ts, so a crop can be fitted to the drawing at build time without a browser.
 *
 * It reads only what scene art uses (see types.ts): <g>, <path>, <circle>, <ellipse> and <rect>; path
 * commands M L H V C S Q T A Z in either case; transform functions translate, rotate, scale and matrix.
 * Stroke widths are left out: a crop adds its own margin.
 */
import type { XScene, XState } from './types';

export type Pt = [number, number];
type Mx = [number, number, number, number, number, number];

const ID: Mx = [1, 0, 0, 1, 0, 0];
const mul = (m: Mx, n: Mx): Mx => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const apply = (m: Mx, [x, y]: Pt): Pt => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const shift = (x: number, y: number): Mx => [1, 0, 0, 1, x, y];
const turn = (deg: number): Mx => {
  const t = (deg * Math.PI) / 180;
  return [Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0];
};
const grow = (x: number, y = x): Mx => [x, 0, 0, y, 0, 0];
const nums = (s: string) => (s.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) ?? []).map(Number);

/** The `transform` attribute: a list of translate, rotate, scale and matrix functions. */
function attrMatrix(s: string): Mx {
  let m = ID;
  for (const [, fn, args] of s.matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const a = nums(args);
    if (fn === 'translate') m = mul(m, shift(a[0] ?? 0, a[1] ?? 0));
    else if (fn === 'scale') m = mul(m, grow(a[0] ?? 1, a[1] ?? a[0] ?? 1));
    else if (fn === 'matrix' && a.length === 6) m = mul(m, a as Mx);
    else if (fn === 'rotate')
      m = a.length >= 3 ? mul(m, mul(shift(a[1], a[2]), mul(turn(a[0]), shift(-a[1], -a[2])))) : mul(m, turn(a[0] ?? 0));
  }
  return m;
}

/** An x-move group in state b: translate(--tx, --ty) rotate(--rot) scale(--sc) about its transform-origin. */
function moveMatrix(style: string): Mx {
  const v = (name: string, d: number) => {
    const hit = style.match(new RegExp(`--${name}\\s*:\\s*(-?[\\d.]+)`));
    return hit ? Number(hit[1]) : d;
  };
  const o = style.match(/transform-origin\s*:\s*(-?[\d.]+)px\s+(-?[\d.]+)px/);
  const [ox, oy] = o ? [Number(o[1]), Number(o[2])] : [0, 0];
  const t = mul(shift(v('tx', 0), v('ty', 0)), mul(turn(v('rot', 0)), grow(v('sc', 1))));
  return mul(shift(ox, oy), mul(t, shift(-ox, -oy)));
}

/** Points along a line, no more than `step` apart. */
function along(a: Pt, b: Pt, out: Pt[], step = 8) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
  for (let i = 1; i <= n; i++) out.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
}

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, out: Pt[]) {
  const n = 16;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
}

/** An elliptical arc, by its centre (SVG 1.1, appendix F.6.5). */
function arc(p0: Pt, rx0: number, ry0: number, phiDeg: number, large: boolean, sweep: boolean, p1: Pt, out: Pt[]) {
  let rx = Math.abs(rx0);
  let ry = Math.abs(ry0);
  if (!rx || !ry) return along(p0, p1, out);
  const phi = (phiDeg * Math.PI) / 180;
  const [c, s] = [Math.cos(phi), Math.sin(phi)];
  const dx = (p0[0] - p1[0]) / 2;
  const dy = (p0[1] - p1[1]) / 2;
  const x1 = c * dx + s * dy;
  const y1 = -s * dx + c * dy;
  const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lam > 1) {
    rx *= Math.sqrt(lam);
    ry *= Math.sqrt(lam);
  }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
  const cx1 = (k * rx * y1) / ry;
  const cy1 = (-k * ry * x1) / rx;
  const cx = c * cx1 - s * cy1 + (p0[0] + p1[0]) / 2;
  const cy = s * cx1 + c * cy1 + (p0[1] + p1[1]) / 2;
  const ang = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(4, Math.ceil(Math.abs(dt) / (Math.PI / 12)));
  for (let i = 1; i <= n; i++) {
    const t = t1 + (dt * i) / n;
    const ex = rx * Math.cos(t);
    const ey = ry * Math.sin(t);
    out.push([c * ex - s * ey + cx, s * ex + c * ey + cy]);
  }
}

/** Points along a path's `d`. */
function pathPoints(d: string): Pt[] {
  const out: Pt[] = [];
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  let i = 0;
  let cmd = '';
  let cur: Pt = [0, 0];
  let start: Pt = [0, 0];
  let ctrl: Pt | null = null;
  let qctrl: Pt | null = null;
  const n = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    const at = (x: number, y: number): Pt => (rel ? [cur[0] + x, cur[1] + y] : [x, y]);
    if (C === 'Z') {
      along(cur, start, out);
      cur = start;
      ctrl = qctrl = null;
      continue;
    }
    if (i >= tokens.length || /[a-zA-Z]/.test(tokens[i])) continue;
    if (C === 'M') {
      cur = start = at(n(), n());
      out.push(cur);
      cmd = rel ? 'l' : 'L';
      ctrl = qctrl = null;
    } else if (C === 'L') {
      const p = at(n(), n());
      along(cur, p, out);
      cur = p;
      ctrl = qctrl = null;
    } else if (C === 'H') {
      const x = n();
      const p: Pt = [rel ? cur[0] + x : x, cur[1]];
      along(cur, p, out);
      cur = p;
      ctrl = qctrl = null;
    } else if (C === 'V') {
      const y = n();
      const p: Pt = [cur[0], rel ? cur[1] + y : y];
      along(cur, p, out);
      cur = p;
      ctrl = qctrl = null;
    } else if (C === 'C' || C === 'S') {
      const c1: Pt = C === 'C' ? at(n(), n()) : ctrl ? [2 * cur[0] - ctrl[0], 2 * cur[1] - ctrl[1]] : cur;
      const c2 = at(n(), n());
      const p = at(n(), n());
      cubic(cur, c1, c2, p, out);
      ctrl = c2;
      qctrl = null;
      cur = p;
    } else if (C === 'Q' || C === 'T') {
      const q: Pt = C === 'Q' ? at(n(), n()) : qctrl ? [2 * cur[0] - qctrl[0], 2 * cur[1] - qctrl[1]] : cur;
      const p = at(n(), n());
      const c1: Pt = [cur[0] + ((q[0] - cur[0]) * 2) / 3, cur[1] + ((q[1] - cur[1]) * 2) / 3];
      const c2: Pt = [p[0] + ((q[0] - p[0]) * 2) / 3, p[1] + ((q[1] - p[1]) * 2) / 3];
      cubic(cur, c1, c2, p, out);
      qctrl = q;
      ctrl = null;
      cur = p;
    } else if (C === 'A') {
      const [rx, ry, rot, large, sweep] = [n(), n(), n(), n(), n()];
      const p = at(n(), n());
      arc(cur, rx, ry, rot, !!large, !!sweep, p, out);
      ctrl = qctrl = null;
      cur = p;
    } else i++;
  }
  return out;
}

function ellipsePoints(cx: number, cy: number, rx: number, ry: number): Pt[] {
  const out: Pt[] = [];
  for (let k = 0; k < 32; k++) out.push([cx + rx * Math.cos((k * Math.PI) / 16), cy + ry * Math.sin((k * Math.PI) / 16)]);
  return out;
}

const attr = (s: string, name: string) => s.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];

interface Frame {
  m: Record<XState, Mx>;
  only?: XState;
  tool?: boolean;
}

/** Instruments, waves and arrows: drawn things that may run off the edge of a crop. */
const TOOL = / x-(?:tool|wave|arrow|arrowhead) /;
/**
 * Hairlines and washes too faint to read as drawing at phone size: faint skin and soft-tissue outlines,
 * marrow lines and bare tint fills (see explain.css). (Cut edges, guide lines and inset frames, x-cut,
 * keep their on-screen weight on a phone: see Explainer.astro.)
 */
const FAINT = / x-(?:skin-faint|marrow|soft|skin-fill) /;

/**
 * Guide strokes: dashed cut-away and guide outlines, ground lines and the corners of an image field
 * (x-cut, x-ground, x-frame). They place the drawing but are not part of it: a crop that holds only these
 * shows empty stage.
 */
const GUIDE = / x-(?:cut|ground|frame) /;

export interface ArtParts {
  /** The body: anatomy, the problem and everything else that is not an instrument, wave or arrow. */
  body: Record<XState, Pt[]>;
  /** Instruments, waves and arrows (x-tool, x-wave, x-arrow). */
  tool: Record<XState, Pt[]>;
  /** Faint hairlines and tint fills (FAINT), which a crop may cut or leave as an empty-looking band. */
  faint: Record<XState, Pt[]>;
  /** The body without its guide strokes (GUIDE): the drawn structure a crop's fill is measured on. */
  structure: Record<XState, Pt[]>;
  /**
   * What each state alone draws (only-a, only-b), faint lines and guides left out: a picture captioned with
   * a state's name shows some of it, or the caption names something the picture does not show.
   */
  own: Record<XState, Pt[]>;
}

const cache = new WeakMap<XScene, ArtParts>();

/** Points along every shape of the scene's art, as drawn in each state (before any crop or fade). */
export function artPoints(scene: XScene): Record<XState, Pt[]> {
  const { body, tool, faint } = artParts(scene);
  return { a: [...body.a, ...tool.a, ...faint.a], b: [...body.b, ...tool.b, ...faint.b] };
}

/** The points of `artPoints`, split into the body, the instruments, waves and arrows, and faint lines. */
export function artParts(scene: XScene): ArtParts {
  const hit = cache.get(scene);
  if (hit) return hit;
  const out: ArtParts = { body: { a: [], b: [] }, tool: { a: [], b: [] }, faint: { a: [], b: [] }, structure: { a: [], b: [] }, own: { a: [], b: [] } };
  const stack: Frame[] = [{ m: { a: ID, b: ID } }];
  for (const [, close, tag, rest, self] of scene.art.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*?)(\/?)>/g)) {
    if (close) {
      if (tag === 'g' && stack.length > 1) stack.pop();
      continue;
    }
    const top = stack[stack.length - 1];
    const cls = ` ${attr(rest, 'class') ?? ''} `;
    const style = attr(rest, 'style') ?? '';
    const only: XState | undefined = cls.includes(' only-a ') ? 'a' : cls.includes(' only-b ') ? 'b' : top.only;
    const own = attrMatrix(attr(rest, 'transform') ?? '');
    // In state b the stylesheet's transform on an x-move element takes the place of its attribute.
    const m: Record<XState, Mx> = {
      a: mul(top.m.a, own),
      b: mul(top.m.b, cls.includes(' x-move ') ? moveMatrix(style) : own),
    };
    const tool = top.tool || TOOL.test(cls);
    if (tag === 'g') {
      if (!self) stack.push({ m, only, tool });
      continue;
    }
    if (/(?:^|;)\s*opacity\s*:\s*0(?:\.0*)?\s*(?:;|$)/.test(style)) continue;
    const num = (k: string) => Number(attr(rest, k) ?? 0);
    let pts: Pt[] = [];
    if (tag === 'path') pts = pathPoints(attr(rest, 'd') ?? '');
    else if (tag === 'circle') pts = ellipsePoints(num('cx'), num('cy'), num('r'), num('r'));
    else if (tag === 'ellipse') pts = ellipsePoints(num('cx'), num('cy'), num('rx'), num('ry'));
    else if (tag === 'rect') {
      const [x, y, w, h] = [num('x'), num('y'), num('width'), num('height')];
      const corners: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
      pts = [corners[0]];
      for (let k = 1; k < corners.length; k++) along(corners[k - 1], corners[k], pts);
    }
    const into = tool ? out.tool : FAINT.test(cls) ? out.faint : out.body;
    const drawn = into === out.body && !GUIDE.test(cls);
    const mine = Boolean(only) && into !== out.faint && !GUIDE.test(cls);
    for (const s of ['a', 'b'] as XState[])
      if (!only || only === s)
        for (const p of pts) {
          const q = apply(m[s], p);
          into[s].push(q);
          if (drawn) out.structure[s].push(q);
          if (mine) out.own[s].push(q);
        }
  }
  cache.set(scene, out);
  return out;
}

export type Box = [number, number, number, number];

const toolCache = new WeakMap<XScene, Record<XState, Box[]>>();

/**
 * The instruments a scene draws in each state (x-tool shapes: a probe, a needle, a tape strip, a screen),
 * each as the box of its outline after its transforms. Shapes that touch or nearly touch (within TOUCH)
 * are one instrument: a probe and its cable, a syringe and its needle, a row of drops from one needle.
 */
const TOUCH = 30;

export function toolsOf(scene: XScene): Record<XState, Box[]> {
  const hit = toolCache.get(scene);
  if (hit) return hit;
  const out: Record<XState, Box[]> = { a: [], b: [] };
  const stack: Frame[] = [{ m: { a: ID, b: ID } }];
  for (const [, close, tag, rest, self] of scene.art.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*?)(\/?)>/g)) {
    if (close) {
      if (tag === 'g' && stack.length > 1) stack.pop();
      continue;
    }
    const top = stack[stack.length - 1];
    const cls = ` ${attr(rest, 'class') ?? ''} `;
    const style = attr(rest, 'style') ?? '';
    const only: XState | undefined = cls.includes(' only-a ') ? 'a' : cls.includes(' only-b ') ? 'b' : top.only;
    const own = attrMatrix(attr(rest, 'transform') ?? '');
    const m: Record<XState, Mx> = { a: mul(top.m.a, own), b: mul(top.m.b, cls.includes(' x-move ') ? moveMatrix(style) : own) };
    const tool = top.tool || / x-tool /.test(cls);
    if (tag === 'g') {
      if (!self) stack.push({ m, only, tool });
      continue;
    }
    if (!tool || / x-(?:wave|arrow|arrowhead) /.test(cls)) continue;
    if (/(?:^|;)\s*opacity\s*:\s*0(?:\.0*)?\s*(?:;|$)/.test(style)) continue;
    const num = (k: string) => Number(attr(rest, k) ?? 0);
    let pts: Pt[] = [];
    if (tag === 'path') pts = pathPoints(attr(rest, 'd') ?? '');
    else if (tag === 'circle') pts = ellipsePoints(num('cx'), num('cy'), num('r'), num('r'));
    else if (tag === 'ellipse') pts = ellipsePoints(num('cx'), num('cy'), num('rx'), num('ry'));
    else if (tag === 'rect') pts = [[num('x'), num('y')], [num('x') + num('width'), num('y') + num('height')]];
    if (!pts.length) continue;
    for (const s of ['a', 'b'] as XState[]) {
      if (only && only !== s) continue;
      const q = pts.map((p) => apply(m[s], p));
      const xs = q.map((p) => p[0]);
      const ys = q.map((p) => p[1]);
      out[s].push([Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]);
    }
  }
  const touch = (a: Box, b: Box) => a[0] <= b[0] + b[2] + TOUCH && b[0] <= a[0] + a[2] + TOUCH && a[1] <= b[1] + b[3] + TOUCH && b[1] <= a[1] + a[3] + TOUCH;
  const join = (a: Box, b: Box): Box => {
    const [x0, y0] = [Math.min(a[0], b[0]), Math.min(a[1], b[1])];
    return [x0, y0, Math.max(a[0] + a[2], b[0] + b[2]) - x0, Math.max(a[1] + a[3], b[1] + b[3]) - y0];
  };
  const round = (b: Box) => b.map((v) => Math.round(v * 10) / 10) as Box;
  for (const s of ['a', 'b'] as XState[]) {
    const boxes = out[s];
    for (let merged = true; merged; ) {
      merged = false;
      for (let i = 0; i < boxes.length && !merged; i++)
        for (let j = i + 1; j < boxes.length && !merged; j++)
          if (touch(boxes[i], boxes[j])) {
            boxes[i] = join(boxes[i], boxes[j]);
            boxes.splice(j, 1);
            merged = true;
          }
    }
    out[s] = boxes.map(round);
  }
  toolCache.set(scene, out);
  return out;
}
