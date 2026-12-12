/**
 * The arch explorer's footprint: the standing pressure model (media/relief/foot.js, through
 * pressure.generated.ts) with the arch raised or lowered, traced as filled pressure bands.
 *
 * Used at build time for the three still figures and in the browser for the slider, so it holds plain
 * functions only. `t` runs from 0 (flat) through 0.5 (neutral, the model as drawn) to 1 (high).
 */
import { RELIEF } from './pressure.generated';
import { isolines, ringsToPath, simplify, smooth } from './contour';

type Ellipse = readonly [number, number, number, number, number];
type Capsule = readonly [number, number, number, number, number, number];

const { BODY, TOES, PEAKS, BASE, EDGE, SOLE, RELIEF_K } = RELIEF;

/* flat, neutral (as drawn), high */
const ARCH: readonly Ellipse[] = [[-0.27, 0.44, 0.1, 0.17, 0.05], BODY.arch, [-0.105, 0.445, 0.205, 0.255, 0.05]];
const MID: readonly Capsule[] = [[0.0, 0.205, 0.03, 0.6, 0.118, 0.128], BODY.mid, [0.07, 0.205, 0.125, 0.6, 0.052, 0.058]];
const MID_PEAK = [0.34, 0.16, 0.035];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
function between<T extends readonly number[]>(set: readonly T[], t: number): number[] {
  const s = Math.max(0, Math.min(1, t)) * 2;
  const i = Math.min(1, Math.floor(s));
  const k = s - i;
  const a = set[i]!;
  const b = set[i + 1]!;
  return a.map((v, j) => lerp(v, b[j]!, k));
}

const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
const rot = (x: number, y: number, a: number): [number, number] => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c * x + s * y, -s * x + c * y];
};
function sdEllipse(x: number, y: number, e: readonly number[]): number {
  let [px, py] = rot(x - e[0]!, y - e[1]!, e[4]!);
  px += 1e-6;
  py += 1e-6;
  const k0 = Math.hypot(px / e[2]!, py / e[3]!);
  const k1 = Math.hypot(px / (e[2]! * e[2]!), py / (e[3]! * e[3]!));
  return (k0 * (k0 - 1)) / k1;
}
const sdCircle = (x: number, y: number, c: readonly number[]) => Math.hypot(x - c[0]!, y - c[1]!) - c[2]!;
function sdCapsule(x: number, y: number, c: readonly number[]): number {
  const ex = c[2]! - c[0]!;
  const ey = c[3]! - c[1]!;
  const h = Math.min(1, Math.max(0, ((x - c[0]!) * ex + (y - c[1]!) * ey) / (ex * ex + ey * ey)));
  return Math.hypot(x - c[0]! - ex * h, y - c[1]! - ey * h) - (c[4]! + (c[5]! - c[4]!) * h);
}

/** Pressure (0..1, shaped as in the renderer) at a point, for arch position t. */
export function archPressure(x: number, y: number, t: number): number {
  const arch = between(ARCH, t);
  const mid = between(MID, t);
  const midPeak = t <= 0.5 ? lerp(MID_PEAK[0]!, MID_PEAK[1]!, t * 2) : lerp(MID_PEAK[1]!, MID_PEAK[2]!, t * 2 - 1);
  const B = BODY;
  let ball = sdEllipse(x, y, B.ball);
  ball = smin(ball, sdCircle(x, y, B.met1), B.kBall);
  ball = smin(ball, sdCircle(x, y, B.met5), B.kBall);
  let d = smin(sdEllipse(x, y, B.heel), sdCapsule(x, y, mid), B.k);
  d = smin(d, sdCircle(x, y, B.sty), 0.08);
  d = smin(d, ball, B.k);
  d = smax(d, -sdEllipse(x, y, arch), B.kArch);
  for (const toe of TOES) d = Math.min(d, sdEllipse(x, y, toe));
  if (d >= 0) return 0;
  let p = BASE;
  for (const k of PEAKS) {
    const dx = (x - k[0]) / k[2];
    const dy = (y - k[1]) / k[3];
    const amp = k[5] === 1 ? midPeak : k[4];
    p += amp * Math.exp(-(dx * dx + dy * dy));
  }
  p *= 1 - Math.exp(d / EDGE);
  return (1 - Math.exp(-RELIEF_K * p)) / (1 - Math.exp(-RELIEF_K));
}

/** The outline of the whole sole, arch included, which does not change with the arch. */
function soleDistance(x: number, y: number): number {
  let d = smin(sdEllipse(x, y, SOLE.heel), sdCapsule(x, y, SOLE.mid), 0.08);
  d = smin(d, sdEllipse(x, y, SOLE.ball), 0.08);
  d = smin(d, sdCircle(x, y, BODY.met1) - 0.008, 0.05);
  d = smin(d, sdCircle(x, y, BODY.met5) - 0.008, 0.05);
  for (const toe of TOES) d = Math.min(d, sdEllipse(x, y, toe));
  return d;
}

/* The figure: x from -0.27 to 0.27, y from -0.03 to 1.03, drawn at 1000 units per foot length. */
export const ARCH_VIEW = { x0: -0.27, x1: 0.27, y0: -0.03, y1: 1.03, scale: 1000 } as const;
export const ARCH_VIEWBOX = `0 0 ${Math.round((ARCH_VIEW.x1 - ARCH_VIEW.x0) * ARCH_VIEW.scale)} ${Math.round((ARCH_VIEW.y1 - ARCH_VIEW.y0) * ARCH_VIEW.scale)}`;
/** Pressure levels of the bands, lightest first. The first is the edge of contact. */
export const ARCH_LEVELS = [0.02, 0.2, 0.38, 0.56, 0.74] as const;

const STEP = 0.006;
const W = Math.round((ARCH_VIEW.x1 - ARCH_VIEW.x0) / STEP) + 1;
const H = Math.round((ARCH_VIEW.y1 - ARCH_VIEW.y0) / STEP) + 1;
const toPath = (field: Float32Array, level: number) => {
  const rings = isolines(field, W, H, level)
    .map((r) => smooth(simplify(r, 0.25), 1))
    .map((r) => r.map(([i, j]) => [i * STEP * ARCH_VIEW.scale, j * STEP * ARCH_VIEW.scale] as [number, number]));
  return ringsToPath(rings, 0);
};

/** SVG path data for each band at arch position t, and the sole outline. */
export function archPaths(t: number): { bands: string[]; sole: string } {
  const field = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    const y = ARCH_VIEW.y1 - j * STEP;
    for (let i = 0; i < W; i++) field[j * W + i] = archPressure(ARCH_VIEW.x0 + i * STEP, y, t);
  }
  return { bands: ARCH_LEVELS.map((level) => toPath(field, level)), sole: archSole() };
}

let soleCache: string | undefined;
function archSole(): string {
  if (soleCache) return soleCache;
  const field = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    const y = ARCH_VIEW.y1 - j * STEP;
    for (let i = 0; i < W; i++) field[j * W + i] = -soleDistance(ARCH_VIEW.x0 + i * STEP, y);
  }
  soleCache = toPath(field, 0);
  return soleCache;
}

/** The three named shapes, and the words for every position of the slider. */
export const ARCH_SHAPES = [
  { t: 0, name: 'Flat arch', text: 'Most of the sole touches the ground, including the inner edge.' },
  { t: 0.5, name: 'Neutral arch', text: 'The middle of the inner edge lifts clear of the ground.' },
  { t: 1, name: 'High arch', text: 'Only the heel, the outer edge and the forefoot touch the ground.' },
] as const;

export function describeArch(t: number): { name: string; text: string } {
  const [flat, neutral, high] = ARCH_SHAPES;
  if (t <= 0.2) return flat;
  if (t < 0.4) return { name: 'Between flat and neutral', text: 'The inner edge of the midfoot only just lifts; the print is wide through the middle.' };
  if (t <= 0.6) return neutral;
  if (t < 0.8) return { name: 'Between neutral and high', text: 'More of the inner edge lifts; the band along the outer edge narrows.' };
  return high;
}
