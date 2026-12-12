/*
 * Ideal Foot & Ankle Group: plantar pressure field of a standing right foot.
 *
 * One description, three consumers:
 *   1. the offline renderer (render/renderer.js compiles it into GLSL),
 *   2. the finder on the home page (hit-testing a tap against the sole),
 *   3. the build step (zone shapes for the SVG overlay).
 *
 * Foot space: y runs from the back of the heel (0) to the tip of the big toe (1).
 * x is across the foot. This is a RIGHT sole seen from above, through the plate,
 * so the big toe and the arch sit at negative x (medial).
 *
 * It is an illustration of typical standing pressure. It is not patient data.
 */

/* Contact body. Ellipses are [cx, cy, rx, ry, rot]; circles [cx, cy, r];
 * the lateral midfoot is a tapered capsule [ax, ay, bx, by, ra, rb]. */
export const BODY = {
  heel: [0.006, 0.150, 0.116, 0.150, 0.03],
  mid: [0.040, 0.205, 0.104, 0.600, 0.080, 0.088],
  ball: [-0.012, 0.712, 0.178, 0.094, -0.27],
  met1: [-0.118, 0.742, 0.076],
  met5: [0.136, 0.650, 0.056],
  sty: [0.104, 0.420, 0.050],
  arch: [-0.168, 0.440, 0.172, 0.215, 0.05],
  k: 0.07,
  kBall: 0.05,
  kArch: 0.075,
};

/* Five toe pads, hallux first. [cx, cy, rx, ry, rot] */
export const TOES = [
  [-0.128, 0.914, 0.056, 0.076, -0.07],
  [-0.030, 0.924, 0.031, 0.045, 0.0],
  [0.038, 0.900, 0.029, 0.041, 0.08],
  [0.098, 0.864, 0.027, 0.037, 0.16],
  [0.148, 0.816, 0.025, 0.033, 0.26],
];

/* Pressure peaks. [cx, cy, sx, sy, amplitude, group]
 * group: 0 heel, 1 midfoot, 2 forefoot, 3 toes (used to shift weight in the hero loop). */
export const PEAKS = [
  [0.004, 0.140, 0.074, 0.092, 0.82, 0],
  [0.016, 0.120, 0.040, 0.050, 0.12, 0],
  [0.094, 0.430, 0.046, 0.130, 0.16, 1],
  [-0.118, 0.744, 0.050, 0.046, 0.70, 2],
  [-0.040, 0.762, 0.040, 0.040, 0.84, 2],
  [0.022, 0.742, 0.038, 0.038, 0.66, 2],
  [0.080, 0.708, 0.036, 0.036, 0.46, 2],
  [0.132, 0.662, 0.036, 0.034, 0.38, 2],
  [-0.128, 0.916, 0.052, 0.070, 0.56, 3],
  [-0.030, 0.926, 0.040, 0.058, 0.20, 3],
  [0.038, 0.902, 0.038, 0.053, 0.17, 3],
  [0.098, 0.866, 0.035, 0.048, 0.14, 3],
  [0.148, 0.818, 0.032, 0.043, 0.11, 3],
];

export const BASE = 0.085; // resting pressure wherever the sole touches the plate
export const EDGE = 0.011; // how quickly pressure builds from the outline inward

/* Outline of the whole sole (contact area plus the lifted arch), for the faint silhouette. */
export const SOLE = {
  heel: [0.004, 0.150, 0.126, 0.160, 0.03],
  mid: [0.010, 0.300, 0.020, 0.640, 0.118, 0.150],
  ball: [-0.012, 0.712, 0.190, 0.106, -0.27],
};

/* Finder zones on the sole: rotated ellipses in right-foot space.
 * e = [cx, cy, rx, ry, rot]; label = where the callout dot sits. */
export const ZONES = {
  toenails: { e: [0.000, 0.966, 0.205, 0.030, -0.33], label: [-0.128, 0.972] },
  toes: { e: [0.006, 0.882, 0.196, 0.046, -0.33], label: [0.040, 0.896] },
  'big-toe-joint': { e: [-0.122, 0.742, 0.074, 0.078, 0.0], label: [-0.122, 0.742] },
  ball: { e: [0.052, 0.706, 0.118, 0.072, -0.27], label: [0.050, 0.716] },
  arch: { e: [-0.058, 0.445, 0.100, 0.160, 0.0], label: [-0.060, 0.445] },
  heel: { e: [0.006, 0.148, 0.126, 0.156, 0.0], label: [0.006, 0.148] },
};

/* Zones that are not on the sole. Drawn beside, behind or across the print as a soft marker. */
export const OFF_SOLE = {
  ankle: { e: [[-0.176, 0.230, 0.050, 0.100, 0.0], [0.196, 0.230, 0.050, 0.100, 0.0]] },
  achilles: { e: [[0.006, -0.062, 0.070, 0.040, 0.0]] },
  top: { e: [[0.030, 0.520, 0.112, 0.170, 0.12]] },
  skin: { e: [[0.004, 0.500, 0.250, 0.560, 0.0]] },
};

/* ---------- maths ---------- */

export const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const smax = (a, b, k) => -smin(-a, -b, k);

const rot = (x, y, a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c * x + s * y, -s * x + c * y];
};

const sdEllipse = (x, y, e) => {
  let [px, py] = rot(x - e[0], y - e[1], e[4]);
  px += 1e-6;
  py += 1e-6;
  const k0 = Math.hypot(px / e[2], py / e[3]);
  const k1 = Math.hypot(px / (e[2] * e[2]), py / (e[3] * e[3]));
  return (k0 * (k0 - 1)) / k1;
};
const sdCircle = (x, y, c) => Math.hypot(x - c[0], y - c[1]) - c[2];
const sdCapsule = (x, y, c) => {
  const ex = c[2] - c[0];
  const ey = c[3] - c[1];
  const h = Math.min(1, Math.max(0, ((x - c[0]) * ex + (y - c[1]) * ey) / (ex * ex + ey * ey)));
  return Math.hypot(x - c[0] - ex * h, y - c[1] - ey * h) - (c[4] + (c[5] - c[4]) * h);
};

/** Signed distance to the contact outline. Negative inside. */
export function sdf(x, y) {
  const B = BODY;
  let ball = sdEllipse(x, y, B.ball);
  ball = smin(ball, sdCircle(x, y, B.met1), B.kBall);
  ball = smin(ball, sdCircle(x, y, B.met5), B.kBall);
  let d = smin(sdEllipse(x, y, B.heel), sdCapsule(x, y, B.mid), B.k);
  d = smin(d, sdCircle(x, y, B.sty), 0.08);
  d = smin(d, ball, B.k);
  d = smax(d, -sdEllipse(x, y, B.arch), B.kArch);
  for (const t of TOES) d = Math.min(d, sdEllipse(x, y, t));
  return d;
}

/** Signed distance to the outline of the whole sole, arch included. */
export function soleSdf(x, y) {
  const S = SOLE;
  let d = smin(sdEllipse(x, y, S.heel), sdCapsule(x, y, S.mid), 0.08);
  d = smin(d, sdEllipse(x, y, S.ball), 0.08);
  d = smin(d, sdCircle(x, y, BODY.met1) - 0.008, 0.05);
  d = smin(d, sdCircle(x, y, BODY.met5) - 0.008, 0.05);
  return Math.min(d, sdf(x, y));
}

/** Pressure 0..~1 at a point. w = weights for [heel, midfoot, forefoot, toes]. */
export function pressure(x, y, w) {
  const d = sdf(x, y);
  if (d >= 0) return 0;
  let p = BASE;
  for (const k of PEAKS) {
    const dx = (x - k[0]) / k[2];
    const dy = (y - k[1]) / k[3];
    p += k[4] * (w ? w[k[5]] : 1) * Math.exp(-(dx * dx + dy * dy));
  }
  return p * (1 - Math.exp(d / EDGE));
}

/* Relief: how pressure becomes height. A soft shoulder, so the pads read as domes, not cones. */
export const RELIEF_K = 1.9;
export const relief = (p) => (1 - Math.exp(-RELIEF_K * p)) / (1 - Math.exp(-RELIEF_K));

/** Which sole zone holds this right-foot-space point? Null when off the print. */
export function zoneAt(x, y) {
  let best = null;
  let bestScore = Infinity;
  for (const id of Object.keys(ZONES)) {
    const e = ZONES[id].e;
    const [qx, qy] = rot(x - e[0], y - e[1], e[4]);
    const score = Math.hypot(qx / e[2], qy / e[3]);
    if (score < bestScore) {
      best = id;
      bestScore = score;
    }
  }
  if (bestScore >= 1 && soleSdf(x, y) > 0.02) return null;
  if (best === 'toenails' || best === 'toes') {
    const tip = TOES.some((t) => y > t[1] + t[3] * 0.25 && Math.abs(x - t[0]) < t[2] * 1.7);
    best = tip ? 'toenails' : 'toes';
  }
  return best;
}

/* ---------- GLSL: the same field for the renderer ---------- */

const f = (n) => {
  const s = Number(n).toFixed(5);
  return s.includes('.') ? s : s + '.0';
};
const ell = (e) => `sdEll(p, vec2(${f(e[0])},${f(e[1])}), vec2(${f(e[2])},${f(e[3])}), ${f(e[4])})`;
const cir = (c) => `(length(p - vec2(${f(c[0])},${f(c[1])})) - ${f(c[2])})`;
const cap = (c) => `sdCap(p, vec2(${f(c[0])},${f(c[1])}), vec2(${f(c[2])},${f(c[3])}), ${f(c[4])}, ${f(c[5])})`;

export function glslField() {
  const B = BODY;
  const S = SOLE;
  return /* glsl */ `
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float sdEll(vec2 p, vec2 c, vec2 r, float a) {
  p -= c; float s = sin(a), co = cos(a);
  p = vec2(co * p.x + s * p.y, -s * p.x + co * p.y) + 1e-6;
  float k0 = length(p / r); float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}
float sdCap(vec2 p, vec2 a, vec2 b, float ra, float rb) {
  vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}
float footSdf(vec2 p) {
  float ball = ${ell(B.ball)};
  ball = smin(ball, ${cir(B.met1)}, ${f(B.kBall)});
  ball = smin(ball, ${cir(B.met5)}, ${f(B.kBall)});
  float d = smin(${ell(B.heel)}, ${cap(B.mid)}, ${f(B.k)});
  d = smin(d, ${cir(B.sty)}, 0.08);
  d = smin(d, ball, ${f(B.k)});
  d = smax(d, -${ell(B.arch)}, ${f(B.kArch)});
${TOES.map((t) => `  d = min(d, ${ell(t)});`).join('\n')}
  return d;
}
float soleSdf(vec2 p) {
  float d = smin(${ell(S.heel)}, ${cap(S.mid)}, 0.08);
  d = smin(d, ${ell(S.ball)}, 0.08);
  d = smin(d, ${cir(B.met1)} - 0.008, 0.05);
  d = smin(d, ${cir(B.met5)} - 0.008, 0.05);
  return min(d, footSdf(p));
}
float footPressure(vec2 p, vec4 w) {
  float d = footSdf(p);
  if (d >= 0.0) return 0.0;
  float v = ${f(BASE)};
${PEAKS.map((k) => `  { vec2 q = (p - vec2(${f(k[0])},${f(k[1])})) / vec2(${f(k[2])},${f(k[3])}); v += ${f(k[4])} * w[${k[5]}] * exp(-dot(q, q)); }`).join('\n')}
  return v * (1.0 - exp(d / ${f(EDGE)}));
}
float relief(float p) { return (1.0 - exp(-${f(RELIEF_K)} * p)) / (1.0 - exp(-${f(RELIEF_K)})); }
float footHeight(vec2 p, vec4 w) { return relief(footPressure(p, w)); }
`;
}
