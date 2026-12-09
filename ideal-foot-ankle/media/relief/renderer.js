/*
 * Pressure relief renderer (offline). Driven by media/shoot.mjs (see media/README.md).
 *
 * Draws the plantar pressure field of a footprint as a relief of light: stacked contour lines,
 * a fine stipple, a scan bar, out-of-focus lights. Every frame is a pure function of the shot
 * description it is given, so a loop can be rendered frame by frame and encoded as video.
 *
 * WebGL2. Additive points into a half-float target, a thin-lens depth of field per point,
 * a five-level bloom, then a filmic curve. It is written for quality, not for frame rate:
 * the site never runs it; it only ships the frames this file produces.
 */
import * as foot from './foot.js';

/* ---------- deterministic random ---------- */
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Point kinds */
const K = { STIPPLE: 0, CONTOUR: 1, EDGE: 2, SOLE: 3, FLOOR: 4, DUST: 5, LIGHT: 6, BAR: 7, SLICE: 8 };

const BOX = { x0: -0.25, x1: 0.25, y0: -0.03, y1: 1.02 };
export const LEVEL_STEP = 0.0125;

/* ---------- geometry ---------- */

/** Marching squares over a scalar grid. Emits points spaced `ds` apart along every iso-line. */
function contourPoints(field, nx, ny, cell, levels, ds, rnd, emit) {
  const at = (i, j) => field[j * nx + i];
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
      const lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
      if (hi === lo) continue;
      for (const L of levels(lo, hi)) {
        const pts = [];
        const edge = (va, vb, xa, ya, xb, yb) => {
          if ((va < L) !== (vb < L)) {
            const t = (L - va) / (vb - va);
            pts.push([xa + (xb - xa) * t, ya + (yb - ya) * t]);
          }
        };
        edge(a, b, i, j, i + 1, j);
        edge(b, c, i + 1, j, i + 1, j + 1);
        edge(c, d, i + 1, j + 1, i, j + 1);
        edge(d, a, i, j + 1, i, j);
        for (let k = 0; k + 1 < pts.length; k += 2) {
          const [ax, ay] = pts[k], [bx, by] = pts[k + 1];
          const len = Math.hypot(bx - ax, by - ay) * cell;
          let n = len / ds;
          n = Math.floor(n) + (rnd() < n - Math.floor(n) ? 1 : 0);
          for (let q = 0; q < n; q++) {
            const t = rnd();
            emit(BOX.x0 + (ax + (bx - ax) * t) * cell, BOX.y0 + (ay + (by - ay) * t) * cell, L);
          }
        }
      }
    }
  }
}

export function buildGeometry(quality = 1) {
  const rnd = mulberry32(20261209);
  const out = [];
  const push = (x, y, z, kind, r1, r2, w) => out.push(x, y, z, kind, r1, r2, w);

  /* pressure and outline sampled on a grid */
  const cell = 0.0011;
  const nx = Math.ceil((BOX.x1 - BOX.x0) / cell) + 1;
  const ny = Math.ceil((BOX.y1 - BOX.y0) / cell) + 1;
  const P = new Float32Array(nx * ny);
  const D = new Float32Array(nx * ny);
  const S = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = BOX.x0 + i * cell, y = BOX.y0 + j * cell;
      P[j * nx + i] = foot.relief(foot.pressure(x, y));
      D[j * nx + i] = foot.sdf(x, y);
      S[j * nx + i] = foot.soleSdf(x, y);
    }
  }

  /* 1. contour lines every LEVEL_STEP; every fourth is a major line */
  const ds = 0.00055 / quality;
  contourPoints(P, nx, ny, cell, function* (lo, hi) {
    for (let n = Math.ceil(lo / LEVEL_STEP); n * LEVEL_STEP <= hi; n++) if (n > 0) yield n * LEVEL_STEP;
  }, ds, rnd, (x, y, L) => {
    const n = Math.round(L / LEVEL_STEP);
    push(x, y, n % 8 === 0 ? 1 : n % 2 === 0 ? 0.25 : 0, K.CONTOUR, rnd(), rnd(), L);
  });

  /* 2. the contact outline and the outline of the whole sole, on the plate */
  contourPoints(D, nx, ny, cell, function* (lo, hi) { if (lo < 0 && hi >= 0) yield 0; }, ds * 0.8, rnd,
    (x, y) => push(x, y, 0, K.EDGE, rnd(), rnd(), 0));
  contourPoints(S, nx, ny, cell, function* (lo, hi) { if (lo < 0 && hi >= 0) yield 0; }, ds * 1.6, rnd,
    (x, y) => push(x, y, 0, K.SOLE, rnd(), rnd(), 0));

  /* 3. stipple on the surface */
  const sp = 0.0021 / Math.sqrt(quality);
  for (let y = BOX.y0; y < BOX.y1; y += sp) {
    for (let x = BOX.x0; x < BOX.x1; x += sp) {
      const px = x + (rnd() - 0.5) * sp, py = y + (rnd() - 0.5) * sp;
      if (foot.sdf(px, py) < -0.001) push(px, py, 0, K.STIPPLE, rnd(), rnd(), 0);
    }
  }

  /* 4. transverse slices: the profile of the terrain every 1/64 of the foot (drawn only by some shots) */
  for (let s = 0; s <= 66; s++) {
    const y = -0.015 + s / 64;
    for (let x = BOX.x0; x < BOX.x1; x += ds * 1.2) {
      const px = x + rnd() * ds;
      if (foot.sdf(px, y) < 0) push(px, y, 0, K.SLICE, rnd(), rnd(), s);
    }
  }
  const footCount = out.length / 7;

  /* 5. sensor lattice on the plate, fading with distance from the sole */
  const pitch = 0.02;
  for (let y = -1.2; y <= 2.2; y += pitch) {
    for (let x = -1.4; x <= 1.4; x += pitch) {
      const d = foot.soleSdf(Math.max(-0.4, Math.min(0.4, x)), Math.max(-0.2, Math.min(1.2, y)));
      const dd = Math.max(0, d) + Math.hypot(x - Math.max(-0.4, Math.min(0.4, x)), y - Math.max(-0.2, Math.min(1.2, y)));
      push(x, y, 0, K.FLOOR, rnd(), rnd(), dd);
    }
  }
  /* 6. scan bar: a line across the plate, positioned by the shader */
  for (let i = 0; i < 5200; i++) push((rnd() * 2 - 1) * 1.3, 0, 0, K.BAR, rnd(), rnd(), 0);

  /* 7. dust in the air */
  for (let i = 0; i < 620; i++) {
    push((rnd() * 2 - 1) * 1.1, -0.9 + rnd() * 2.8, 0.01 + rnd() * rnd() * 0.75, K.DUST, rnd(), rnd(), rnd());
  }
  const stageCount = out.length / 7 - footCount;
  return { data: new Float32Array(out), footCount, stageCount };
}

/* ---------- shaders ---------- */

const VS_POINTS = (field) => `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec4 aMeta;   // kind, random, random, level or weight
uniform mat4 uVP, uV;
uniform vec3 uCam;
uniform mat3 uFoot;                 // foot space to world, in the plane
uniform vec4 uW;                    // weight on heel, midfoot, forefoot, toes
uniform float uH;                   // relief height
uniform float uFocus, uAperture, uPx, uRes, uT, uGhost, uFade, uSoft, uZRef, uFall, uBare;
uniform vec4 uScan;                 // y, direction, trail length, strength
uniform vec4 uGainA;                // contour, stipple, edge, sole
uniform vec4 uGainB;                // floor, dust, lights, bar
uniform vec4 uGainC;                // slices, major-line boost, rim, floor radius
uniform vec4 uSpot;                 // highlight: x, y, radius, strength (foot space)
uniform vec3 uLights[48];
uniform vec4 uLightCol[48];
out vec3 vCol;
out float vBokeh;
${field}
vec3 ramp(float p) {
  vec3 c0 = vec3(0.020, 0.110, 0.470), c1 = vec3(0.030, 0.330, 0.980);
  vec3 c2 = vec3(0.260, 0.660, 1.000), c3 = vec3(0.880, 0.960, 1.000);
  if (p < 0.30) return mix(c0, c1, p / 0.30);
  if (p < 0.62) return mix(c1, c2, (p - 0.30) / 0.32);
  return mix(c2, c3, clamp((p - 0.62) / 0.38, 0.0, 1.0));
}
void main() {
  float kind = aMeta.x;
  vec3 wp = vec3(0.0);
  vec3 col = vec3(0.0);
  float base = 1.5;                 // point diameter in pixels at 900 lines
  float minCoc = 0.0;
  if (kind < 3.5 || kind > 7.5) {
    vec2 p = aPos.xy;
    float P = 0.0;
    vec3 n = vec3(0.0, 0.0, 1.0);
    if (kind < 1.5 || kind > 7.5) {
      P = footHeight(p, uW);
      float e = 0.004;
      float gx = (footHeight(p + vec2(e, 0.0), uW) - footHeight(p - vec2(e, 0.0), uW)) / (2.0 * e);
      float gy = (footHeight(p + vec2(0.0, e), uW) - footHeight(p - vec2(0.0, e), uW)) / (2.0 * e);
      n = normalize(vec3(-abs(uH) * gx, -abs(uH) * gy, 1.0));
    }
    vec2 xy = (uFoot * vec3(p, 1.0)).xy;
    wp = vec3(xy, uH * P + 0.0015 * sign(uH));
    minCoc = uSoft * (1.0 + 40.0 * abs(uH) * P);
    n.xy = mat2(uFoot) * n.xy;
    vec3 v = normalize(uCam - wp);
    float rr = max(0.0, 1.0 - abs(dot(n, v)));   // never hand pow() a negative base
    float rim = rr * rr;
    float ld = (p.y - uScan.x) / 0.006;
    float line = exp(-ld * ld);
    float behind = (uScan.x - p.y) * uScan.y;
    float trail = behind > 0.0 ? exp(-behind / max(uScan.z, 1e-4)) : 0.0;
    float scan = uScan.w * (1.4 * line + 0.9 * trail);
    float spot = uSpot.w * exp(-dot(p - uSpot.xy, p - uSpot.xy) / (uSpot.z * uSpot.z));
    vec3 hue = ramp(P);
    if (kind < 0.5) {               // stipple
      col = hue * (0.22 + 0.16 * P + uGainC.z * rim) * uGainA.y * (1.0 + 0.7 * scan + spot);
      base = 1.25;
    } else if (kind < 1.5) {        // contour line
      float major = aPos.z;
      col = mix(hue, vec3(0.80, 0.92, 1.0), 0.25 * major) * (0.44 + 0.14 * P + 0.5 * uGainC.z * rim) * uGainA.x
          * (1.0 + major * uGainC.y) * (1.0 + scan + spot);
      base = 1.35 + 0.35 * major;
    } else if (kind < 2.5) {        // contact outline
      col = vec3(0.10, 0.50, 1.0) * 0.55 * uGainA.z * (1.0 + 0.8 * scan + spot);
      base = 1.5;
    } else if (kind < 3.5) {        // outline of the whole sole
      col = vec3(0.06, 0.34, 0.95) * 0.30 * uGainA.w * (1.0 + 0.8 * scan);
      base = 1.3;
    } else {                        // transverse slice
      col = mix(hue, vec3(0.85, 0.95, 1.0), 0.2) * (0.30 + 0.6 * P) * uGainC.x * (1.0 + scan + spot);
      base = 1.35;
    }
    col *= uFade;
  } else if (kind < 4.5) {          // sensor lattice
    wp = vec3(aPos.xy, 0.0);
    float fall = exp(-aMeta.w / uGainC.w);
    float tw = 0.75 + 0.25 * sin(6.2832 * (uT + aMeta.y));
    col = vec3(0.07, 0.30, 0.85) * 0.34 * fall * tw * uGainB.x;
    base = 1.7;
  } else if (kind < 5.5) {          // dust
    vec3 d = vec3(sin(6.2832 * (uT + aMeta.y)), cos(6.2832 * (uT + aMeta.z)), sin(6.2832 * (uT * 2.0 + aMeta.w)));
    wp = aPos + d * vec3(0.035, 0.035, 0.02);
    col = mix(vec3(0.30, 0.60, 1.0), vec3(0.85, 0.93, 1.0), aMeta.z) * (0.25 + 0.75 * aMeta.w) * 0.55 * uGainB.y;
    base = 1.6;
  } else if (kind < 6.5) {          // far lights, positions from uniforms
    int i = int(aPos.x);
    wp = uLights[i];
    col = uLightCol[i].rgb * uGainB.z;
    base = uLightCol[i].a;
    minCoc = uLightCol[i].a * 2.4;
  } else {                          // scan bar: a line of light across the plate, draped over the relief
    vec2 p = vec2(aPos.x, uScan.x);
    float P = footHeight(p, uW) * (1.0 - uBare);   // a bare stage has no relief to drape over
    vec2 xy = (uFoot * vec3(p, 1.0)).xy;
    wp = vec3(xy, uH * P + 0.002);
    float on = step(1e-4, P);
    col = mix(vec3(0.20, 0.58, 1.0) * 0.50, vec3(0.80, 0.93, 1.0) * 1.9, on) * exp(-aPos.x * aPos.x / 0.20) * uScan.w * uGainB.w * uFade;
    base = 1.5 + 0.5 * on;
  }
  vec4 vp = uV * vec4(wp, 1.0);
  float z = max(0.02, -vp.z);
  float coc = minCoc * uRes + uAperture * abs(z - uFocus) / z * uPx;   // blur diameter in pixels
  float d0 = base * uRes;
  float size = d0 + coc;
  float cap = 150.0 * uRes;
  if (size > cap) { coc = cap - d0; size = cap; }
  float energy = (d0 * d0) / max(size * size, 1e-4);   // an unused lamp slot has no size: never divide by it
  vBokeh = smoothstep(2.5 * uRes, 9.0 * uRes, coc);
  bool air = kind > 3.5 && kind < 6.5;
  // light from the relief keeps its total when it blurs; dust and lamps get a lift so their discs still read
  float e2 = air ? mix(energy, pow(energy, 0.80), vBokeh) : energy;
  // lines and points crowd together with distance: hold the brightness of the surface roughly level
  float att = air ? 1.0 : clamp(pow(uZRef / z, kind < 0.5 ? uFall + 0.6 : uFall), 0.08, 3.0);
  vCol = col * e2 * att * uGhost;
  gl_Position = uVP * vec4(wp, 1.0);
  gl_PointSize = size;
  if (size < 1e-3) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vCol = vec3(0.0); }   // nothing to draw: park it off screen
}`;

const FS_POINTS = `#version 300 es
precision highp float;
in vec3 vCol;
in float vBokeh;
out vec4 o;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r = length(q);
  if (r > 1.0) discard;
  float g = exp(-r * r * 3.2) * 1.35;
  float disc = smoothstep(1.0, 0.86, r) * (0.34 + 0.16 * r * r);
  o = vec4(vCol * mix(g, disc, vBokeh), 1.0);
}`;

const VS_MESH = (field) => `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
uniform mat4 uVP; uniform mat3 uFoot; uniform vec4 uW; uniform float uH;
out float vP;
${field}
void main() {
  float P = footHeight(aPos, uW);
  vP = P;
  vec2 xy = (uFoot * vec3(aPos, 1.0)).xy;
  gl_Position = uVP * vec4(xy, uH * P, 1.0);
}`;
const FS_MESH = `#version 300 es
precision highp float; in float vP; out vec4 o; void main() { if (vP <= 0.004) discard; o = vec4(0.0); }`;

const VS_FULL = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FS_BLUR = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec2 uDir;
void main() {
  vec3 c = texture(uTex, vUv).rgb * 0.227027;
  c += (texture(uTex, vUv + uDir * 1.384615).rgb + texture(uTex, vUv - uDir * 1.384615).rgb) * 0.316216;
  c += (texture(uTex, vUv + uDir * 3.230769).rgb + texture(uTex, vUv - uDir * 3.230769).rgb) * 0.070270;
  o = vec4(c, 1.0);
}`;

const FS_COMP = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uScene, uB1, uB2, uB3, uB4, uB5;
uniform float uBloom, uExposure, uSeed, uAspect, uVignette, uAmbient, uGrain;
uniform vec3 uStage;     // light added under everything so that black lands exactly on the stage colour
uniform vec4 uGlow;      // centre x, y (0..1), radius, strength
uniform vec3 uTint;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec3 c = texture(uScene, vUv).rgb;
  vec3 b = texture(uB1, vUv).rgb * 0.50 + texture(uB2, vUv).rgb * 0.40 + texture(uB3, vUv).rgb * 0.30
         + texture(uB4, vUv).rgb * 0.22 + texture(uB5, vUv).rgb * 0.20;
  c += b * uBloom;
  // stage: near black, a little cooler toward the pool of light under the subject
  vec2 g = (vUv - uGlow.xy) * vec2(uAspect, 1.0);
  float pool = exp(-dot(g, g) / (uGlow.z * uGlow.z));
  vec3 bg = vec3(0.0016, 0.0022, 0.0040) + uTint * (0.0050 * pool * uGlow.w) + vec3(0.0, 0.0003, 0.0010) * (1.0 - vUv.y);
  c += bg * uAmbient;
  vec2 q = (vUv - 0.5) * vec2(uAspect / 1.6, 1.0);
  c *= mix(1.0, smoothstep(1.05, 0.25, length(q)), uVignette);
  c += uStage;
  // filmic shoulder, then display gamma
  c = 1.0 - exp(-c * uExposure);
  c = pow(c, vec3(1.0 / 2.2));
  c += (hash(gl_FragCoord.xy + uSeed) - 0.5) / 255.0 * 1.6 * uGrain;
  o = vec4(c, 1.0);
}`;

/* ---------- small matrix kit (column-major) ---------- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function lookAt(eye, at, up) {
  const f = norm(sub(at, eye)), s = norm(cross(f, up)), u = cross(s, f);
  return [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1];
}
function perspective(fovy, aspect, near, far, sx = 0, sy = 0) {
  const f = 1 / Math.tan(fovy / 2);
  // sx, sy: lens shift in NDC, to slide the subject across the frame without turning the camera
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
}
/* Parallel projection: hh is half the frame height in model units. Used for the finder base. */
function orthographic(hh, aspect, near, far) {
  return [1 / (hh * aspect), 0, 0, 0, 0, 1 / hh, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1];
}
function mul4(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}
const xf = (m, p) => [
  m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
  m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
  m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
];

/* ---------- renderer ---------- */

export function createRenderer(canvas, { quality = 1 } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL2 is not available');
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('float targets are not available');

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n'));
    return s;
  };
  const program = (vs, fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, '');
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };

  const field = foot.glslField();
  const pPoints = program(VS_POINTS(field), FS_POINTS);
  const pMesh = program(VS_MESH(field), FS_MESH);
  const pBlur = program(VS_FULL, FS_BLUR);
  const pComp = program(VS_FULL, FS_COMP);

  /* points */
  const geo = buildGeometry(quality);
  const LIGHTS = 48;
  const lightIdx = new Float32Array(LIGHTS * 7);
  for (let i = 0; i < LIGHTS; i++) { lightIdx[i * 7] = i; lightIdx[i * 7 + 3] = K.LIGHT; }
  const all = new Float32Array(geo.data.length + lightIdx.length);
  all.set(geo.data, 0);
  all.set(lightIdx, geo.data.length);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
  const stageCount = geo.stageCount + LIGHTS;

  /* depth mesh over the footprint box */
  const MX = 200, MY = 420;
  const mv = new Float32Array((MX + 1) * (MY + 1) * 2);
  for (let j = 0; j <= MY; j++) for (let i = 0; i <= MX; i++) {
    mv[(j * (MX + 1) + i) * 2] = BOX.x0 + ((BOX.x1 - BOX.x0) * i) / MX;
    mv[(j * (MX + 1) + i) * 2 + 1] = BOX.y0 + ((BOX.y1 - BOX.y0) * j) / MY;
  }
  const mi = new Uint32Array(MX * MY * 6);
  let q = 0;
  for (let j = 0; j < MY; j++) for (let i = 0; i < MX; i++) {
    const a = j * (MX + 1) + i, b = a + 1, c = a + MX + 1, d = c + 1;
    mi[q++] = a; mi[q++] = b; mi[q++] = c; mi[q++] = b; mi[q++] = d; mi[q++] = c;
  }
  const mvao = gl.createVertexArray();
  gl.bindVertexArray(mvao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mv, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mi, gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  /* targets */
  let W = 0, H = 0, scene = null, chain = [];
  const makeTarget = (w, h, depth) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (depth) {
      const rb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    }
    return { tex, fbo, w, h };
  };
  const resize = (w, h) => {
    if (w === W && h === H) return;
    W = w; H = h;
    canvas.width = w; canvas.height = h;
    scene = makeTarget(w, h, true);
    chain = [];
    let cw = w, ch = h;
    for (let i = 0; i < 5; i++) {
      cw = Math.max(2, Math.round(cw / 2)); ch = Math.max(2, Math.round(ch / 2));
      chain.push({ a: makeTarget(cw, ch, false), b: makeTarget(cw, ch, false) });
    }
  };

  const set = (prog, name, ...v) => {
    const loc = prog.u[name];
    if (loc == null) return;
    if (v.length === 1 && typeof v[0] === 'number') gl.uniform1f(loc, v[0]);
    else if (v.length === 1 && v[0].length === 16) gl.uniformMatrix4fv(loc, false, v[0]);
    else if (v.length === 1 && v[0].length === 9) gl.uniformMatrix3fv(loc, false, v[0]);
    else if (v.length === 1 && v[0].length === 4) gl.uniform4fv(loc, v[0]);
    else if (v.length === 1 && v[0].length === 3) gl.uniform3fv(loc, v[0]);
    else if (v.length === 1 && v[0].length === 2) gl.uniform2fv(loc, v[0]);
  };

  /** Draw one frame. `s` is a full shot description (see shots.js). */
  function render(s, w, h) {
    resize(w, h);
    const aspect = w / h;
    const az = (s.az * Math.PI) / 180, el = (s.el * Math.PI) / 180;
    const eye = [
      s.target[0] - s.dist * Math.sin(az) * Math.cos(el),
      s.target[1] - s.dist * Math.cos(az) * Math.cos(el),
      s.target[2] + s.dist * Math.sin(el),
    ];
    const fov = (s.fov * Math.PI) / 180;
    // looking straight down, 'up' on screen is the direction the camera faces on the plan
    const V = lookAt(eye, s.target, s.el > 89.5 ? [Math.sin(az), Math.cos(az), 0] : [0, 0, 1]);
    const Pm = s.ortho ? orthographic(s.ortho, aspect, 0.02, 60) : perspective(fov, aspect, 0.02, 60, s.shift?.[0] ?? 0, s.shift?.[1] ?? 0);
    const VP = mul4(Pm, V);
    const focus = -xf(V, s.focusAt)[2];
    const px = s.ortho ? 0 : (0.5 * h) / Math.tan(fov / 2);
    const res = h / 900;

    /* far lights: fixed in the room; the shot lists them */
    const lp = new Float32Array(LIGHTS * 3), lc = new Float32Array(LIGHTS * 4);
    (s.lights ?? []).slice(0, LIGHTS).forEach((L, i) => {
      lp.set(L.p, i * 3);
      lc.set([L.c[0] * L.i, L.c[1] * L.i, L.c[2] * L.i, L.size ?? 6], i * 4);
    });

    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fbo);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clearDepth(1);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const feet = s.bare ? [] : (s.feet ?? [{}]);
    const first = feet[0] ?? {};
    const footMat = (f) => {
      const r = ((f.rot ?? 0) * Math.PI) / 180, m = f.mirror ? -1 : 1, c = Math.cos(r), sn = Math.sin(r);
      // foot (x, y) -> mirror -> rotate about the heel -> translate
      return [c * m, sn * m, 0, -sn, c, 0, f.x ?? 0, f.y ?? 0, 1];
    };

    /* depth of the solid terrain */
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.BLEND);
    gl.colorMask(false, false, false, false);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 2.0);
    gl.useProgram(pMesh.p);
    gl.bindVertexArray(mvao);
    set(pMesh, 'uVP', VP);
    set(pMesh, 'uH', s.height);
    for (const f of feet) {
      set(pMesh, 'uFoot', footMat(f));
      set(pMesh, 'uW', f.weights ?? s.weights);
      gl.drawElements(gl.TRIANGLES, mi.length, gl.UNSIGNED_INT, 0);
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.colorMask(true, true, true, true);

    /* light */
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(pPoints.p);
    gl.bindVertexArray(vao);
    set(pPoints, 'uVP', VP); set(pPoints, 'uV', V); set(pPoints, 'uCam', eye);
    set(pPoints, 'uH', s.height);
    set(pPoints, 'uFocus', focus); set(pPoints, 'uAperture', s.aperture); set(pPoints, 'uPx', px); set(pPoints, 'uRes', res);
    set(pPoints, 'uT', s.t ?? 0);
    set(pPoints, 'uZRef', s.zref ?? s.dist);
    set(pPoints, 'uFall', s.falloff ?? 1.25);
    const g = s.gain;
    set(pPoints, 'uGainA', [g.contour, g.stipple, g.edge, g.sole]);
    set(pPoints, 'uGainB', [g.floor, g.dust, g.lights, g.bar]);
    set(pPoints, 'uGainC', [g.slices, g.major, g.rim, g.floorRadius]);
    set(pPoints, 'uSpot', s.spot ?? [0, 0, 1, 0]);
    gl.uniform3fv(pPoints.u.uLights, lp);
    gl.uniform4fv(pPoints.u.uLightCol, lc);

    for (const f of feet) {
      set(pPoints, 'uFoot', footMat(f));
      set(pPoints, 'uW', f.weights ?? s.weights);
      set(pPoints, 'uScan', f.scan ?? s.scan);
      set(pPoints, 'uFade', f.fade ?? 1);
      gl.depthFunc(gl.LEQUAL);
      set(pPoints, 'uGhost', 1);
      gl.drawArrays(gl.POINTS, 0, geo.footCount);
      if (s.ghost > 0) {
        gl.depthFunc(gl.GREATER);
        set(pPoints, 'uGhost', s.ghost);
        gl.drawArrays(gl.POINTS, 0, geo.footCount);
      }
      if (s.mirror > 0) {
        // the plate is glossy: a dim, softer copy of the relief below it
        gl.disable(gl.DEPTH_TEST);
        set(pPoints, 'uH', -s.height);
        set(pPoints, 'uGhost', s.mirror);
        set(pPoints, 'uSoft', 3.0);
        gl.drawArrays(gl.POINTS, 0, geo.footCount);
        set(pPoints, 'uH', s.height);
        set(pPoints, 'uSoft', 0.0);
        gl.enable(gl.DEPTH_TEST);
      }
    }
    /* the stage: lattice, bar, dust, far lights (identity transform; the bar follows the first foot) */
    set(pPoints, 'uFoot', footMat(first));
    set(pPoints, 'uScan', first.scan ?? s.scan);
    set(pPoints, 'uW', first.weights ?? s.weights);
    set(pPoints, 'uBare', s.bare ? 1 : 0);
    set(pPoints, 'uFade', 1);
    set(pPoints, 'uGhost', 1);
    gl.depthFunc(gl.LEQUAL);
    gl.drawArrays(gl.POINTS, geo.footCount, stageCount);

    /* bloom */
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    gl.useProgram(pBlur.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(pBlur.u.uTex, 0);
    let src = scene;
    for (const lvl of chain) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, lvl.a.fbo);
      gl.viewport(0, 0, lvl.a.w, lvl.a.h);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform2f(pBlur.u.uDir, 1 / lvl.a.w, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, lvl.b.fbo);
      gl.bindTexture(gl.TEXTURE_2D, lvl.a.tex);
      gl.uniform2f(pBlur.u.uDir, 0, 1 / lvl.a.h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      src = lvl.b;
    }

    /* composite */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(pComp.p);
    const texs = [scene.tex, ...chain.map((c) => c.b.tex)];
    ['uScene', 'uB1', 'uB2', 'uB3', 'uB4', 'uB5'].forEach((name, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texs[i]);
      gl.uniform1i(pComp.u[name], i);
    });
    set(pComp, 'uBloom', s.bloom);
    set(pComp, 'uExposure', s.exposure);
    set(pComp, 'uSeed', s.seed ?? 0);
    set(pComp, 'uAspect', aspect);
    set(pComp, 'uVignette', s.vignette ?? 0.55);
    set(pComp, 'uAmbient', s.ambient ?? 1);
    set(pComp, 'uGrain', s.grain ?? 1);
    // s.stage: an sRGB colour (0..1) that pure black must land on after the tone curve
    set(pComp, 'uStage', (s.stage ?? [0, 0, 0]).map((v) => -Math.log(1 - Math.pow(v, 2.2)) / s.exposure));
    const gp = xf(VP, s.glowAt ?? s.target);
    const gw = VP[3] * (s.glowAt ?? s.target)[0] + VP[7] * (s.glowAt ?? s.target)[1] + VP[11] * (s.glowAt ?? s.target)[2] + VP[15];
    set(pComp, 'uGlow', [0.5 + (0.5 * gp[0]) / gw, 0.5 + (0.5 * gp[1]) / gw, s.glowRadius ?? 0.45, s.glow ?? 1]);
    set(pComp, 'uTint', [0.10, 0.36, 1.0]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  }

  return { render, points: all.length / 7 };
}
