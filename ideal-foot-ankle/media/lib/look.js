/* The shared look, resolved from media/look.json into the numbers the shaders use.
 * Plain ES module: the renderer pages and Node both import it.
 *
 * Both renderers include BACKDROP_GLSL, so the room around the subject is drawn by one piece of
 * code: the haze along the horizon, the out-of-focus discs, the dark reflective floor and the pool
 * of light under the subject. Each renderer adds only its own subject and its own floor motif
 * (the scan's thin ring, the relief's sensor lattice). */

export const hexToSrgb = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
};
/** sRGB hex to linear light (display gamma 2.2, the curve both renderers finish with). */
export const hexToLinear = (hex) => hexToSrgb(hex).map((v) => Math.pow(v, 2.2));

/** Linear light that the tone curve maps onto an sRGB colour: black lands exactly on the stage. */
export const underTone = (srgb, exposure) => srgb.map((v) => -Math.log(1 - Math.pow(v, 2.2)) / exposure);

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Room lights seen out of focus: a few large, faint discs in the accent. Offsets and radius are in
 * frame half-heights (1 = half the height of the picture), so a disc is the same size in every shot
 * at a given output size. `core` marks the paler discs. */
export function bokehDiscs(look, seed) {
  const b = look.bokeh;
  const rnd = mulberry32(seed ?? b.seed ?? 7);
  const out = [];
  for (let i = 0; i < b.count; i++) {
    const a = (i / b.count) * Math.PI * 2 + rnd() * 1.1;
    const r = Math.sqrt(0.15 + 0.85 * rnd());
    out.push({
      dx: Math.cos(a) * r * b.spread,
      dy: Math.sin(a) * r * b.spread * 0.6,
      radius: b.size * (1 - b.sizeJitter * 0.5 + b.sizeJitter * rnd()),
      gain: b.intensity * (0.6 + 0.8 * rnd()),
      core: rnd() < b.coreShare,
    });
  }
  return out;
}

/** Everything a renderer needs, as numbers. */
export function resolveLook(json) {
  const deep = hexToLinear(json.accent.deep);
  const glow = hexToLinear(json.accent.glow);
  const core = hexToLinear(json.accent.core);
  return {
    ...json,
    stageSrgb: hexToSrgb(json.stage),
    deep,
    glow,
    core,
    /** linear light under everything, so that black lands on the stage colour */
    stageLinear: underTone(hexToSrgb(json.stage), json.exposure),
    hazeCol: glow.map((v) => v * 0.006 * json.floor.haze),
    poolCol: deep.map((v) => v * 0.02 * json.floor.pool),
  };
}

/* The accent ramp, in GLSL: u = 0 dim azure, 1 = the near-white core. Both renderers colour every
 * line with it, so the two media share one hue. */
export const ACCENT_GLSL = `
uniform vec3 uDeep, uGlow, uCore;
vec3 accent(float u){
  vec3 c0 = uDeep * 0.75, c1 = uGlow, c2 = mix(uGlow, uCore, 0.30), c3 = uCore;
  if (u < 0.30) return mix(c0, c1, u / 0.30);
  if (u < 0.62) return mix(c1, c2, (u - 0.30) / 0.32);
  return mix(c2, c3, clamp((u - 0.62) / 0.38, 0.0, 1.0));
}
`;

/** Set the accent uniforms (any program that includes ACCENT_GLSL). */
export function setAccent(gl, u, look) {
  if (u.uDeep) gl.uniform3fv(u.uDeep, look.deep);
  if (u.uGlow) gl.uniform3fv(u.uGlow, look.glow);
  if (u.uCore) gl.uniform3fv(u.uCore, look.core);
}

/* The room, in GLSL. Include ACCENT_GLSL first. Needs uRight, uUp, uFwd0 (camera axes in world space) and uTanHalf declared by
 * the including shader. World up is uWorldUp: (0, 1, 0) for the scan, (0, 0, 1) for the relief. */
export const BACKDROP_GLSL = `
uniform vec4 uBk[12];      // disc centre (frame half-heights, unshifted camera), radius, gain
uniform vec3 uBkCol[12];
uniform int uBkN;
uniform vec3 uWorldUp;
uniform vec3 uHazeCol, uPoolCol;
uniform float uHazeFall, uPoolR, uMirror, uBkFloor;
vec3 bokeh(vec3 rd){
  float z = dot(rd, uFwd0);
  if (z < 0.05 || uBkN == 0) return vec3(0);
  vec2 uv = vec2(dot(rd, uRight), dot(rd, uUp)) / (z * uTanHalf);
  vec3 c = vec3(0);
  for (int i = 0; i < 12; i++) {
    if (i >= uBkN) break;
    vec4 b = uBk[i];
    float d = length(uv - b.xy);
    float disc = 1.0 - smoothstep(b.z * 0.9, b.z, d);
    float edge = smoothstep(b.z * 0.62, b.z * 0.97, d) * disc;
    c += uBkCol[i] * b.w * (disc * 0.75 + edge * 0.5);
  }
  return c;
}
/* a thin haze where the floor meets the dark */
vec3 sky(vec3 rd){ return uHazeCol * exp(-abs(dot(rd, uWorldUp)) * uHazeFall); }
/* what the dark glossy floor shows at a point: the pool of light under the subject (q is the distance
 * on the floor from the subject's centre, in model units) and a dim mirror image of the room */
vec3 floorRoom(vec3 rd, float q){
  float u = clamp(-dot(rd, uWorldUp), 0.0, 1.0);
  vec3 rr = rd + 2.0 * u * uWorldUp;
  float fr = 0.04 + 0.96 * pow(1.0 - u, 5.0);
  vec3 c = uPoolCol * exp(-q * q / (uPoolR * uPoolR));
  c += (sky(rr) * fr * 0.8 + bokeh(rr) * (0.12 + 0.45 * fr)) * uMirror;
  c += bokeh(rd) * uBkFloor;   // lamps behind the subject, seen where the floor is the background
  return c;
}
`;

/**
 * Set the backdrop uniforms on a program.
 * @param {object} o  right, up, fwd: camera axes (world); tanHalf; worldUp;
 *                    centre: [x, y] in frame half-heights of the screen point the disc cluster sits
 *                    on (0, 0 is the middle of the picture); offset: [x, y], the unshifted-camera
 *                    coordinates of the middle of the picture; bokeh (false to switch off),
 *                    bokehGain, mirror (1 = the look's floor reflection), haze (scale), pool (scale)
 */
export function setBackdrop(gl, u, look, o) {
  const discs = o.bokeh === false ? [] : bokehDiscs(look, o.seed);
  const bk = new Float32Array(48);
  const bc = new Float32Array(36);
  const [cx, cy] = o.centre ?? [-0.55, 0.4];
  const [ox, oy] = o.offset ?? [0, 0];
  discs.slice(0, 12).forEach((d, i) => {
    bk.set([ox + cx + d.dx, oy + cy + d.dy, d.radius, d.gain * (o.bokehGain ?? 1)], i * 4);
    bc.set(d.core ? look.glow.map((v, k) => v * 0.7 + look.core[k] * 0.3) : look.glow, i * 3);
  });
  gl.uniform4fv(u.uBk, bk);
  gl.uniform3fv(u.uBkCol, bc);
  gl.uniform1i(u.uBkN, discs.length);
  gl.uniform3fv(u.uWorldUp, o.worldUp);
  gl.uniform3fv(u.uHazeCol, look.hazeCol.map((v) => v * (o.haze ?? 1)));
  gl.uniform1f(u.uHazeFall, look.floor.hazeFalloff);
  gl.uniform3fv(u.uPoolCol, look.poolCol.map((v) => v * (o.pool ?? 1)));
  gl.uniform1f(u.uPoolR, look.floor.poolRadius);
  gl.uniform1f(u.uMirror, (o.mirror ?? 1) * look.floor.reflection);
  gl.uniform1f(u.uBkFloor, o.bokehFloor === false ? 0 : 0.85);
  setAccent(gl, u, look);
}

/** The finishing pass's numbers for a shot: one bloom, one vignette, one grain for both media. */
export function finish(look, s, seed = 0) {
  return {
    exposure: s.exposure ?? look.exposure,
    bloom: (s.bloomScale ?? 1) * look.bloom.strength,
    threshold: look.bloom.threshold,
    levels: look.bloom.levels,
    vignette: s.vignette ?? look.vignette,
    grain: s.grain ?? look.grain,
    seed,
    stage: underTone(s.stage ?? hexToSrgb(look.stage), s.exposure ?? look.exposure),
    clay: !!s.clay,
  };
}

/** Line weight in output pixels for a frame of height h. */
export const linePx = (look, h) => look.line.weight * (h / 900);
