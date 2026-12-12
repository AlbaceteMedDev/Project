/* The finishing pass both renderers share: one camera, one print.
 *
 * Takes a linear-light scene in a half-float texture and draws the finished frame to the canvas:
 *   1. bloom: a soft threshold, then a five-level blur pyramid, summed with the weights in the look;
 *   2. a pool of accent light under the subject and a thin haze along the horizon (the floor);
 *   3. vignette;
 *   4. the stage colour, added so that black lands exactly on it;
 *   5. the tone curve, display gamma, and fine grain.
 *
 * Every number comes from media/look.json unless a shot overrides it.
 */

const VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/* Separable blur into a smaller target. With uThresh > 0 the source is thresholded first. */
const FS_BLUR = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec2 uDir; uniform float uThresh;
vec3 pick(vec2 uv) {
  vec3 c = texture(uTex, uv).rgb;
  if (uThresh <= 0.0) return c;
  float l = max(c.r, max(c.g, c.b));
  return c * smoothstep(uThresh, uThresh * 2.5 + 0.001, l);
}
void main() {
  vec3 c = pick(vUv) * 0.227027;
  c += (pick(vUv + uDir * 1.384615) + pick(vUv - uDir * 1.384615)) * 0.316216;
  c += (pick(vUv + uDir * 3.230769) + pick(vUv - uDir * 3.230769)) * 0.070270;
  o = vec4(c, 1.0);
}`;

const FS_COMP = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uScene, uB1, uB2, uB3, uB4, uB5;
uniform float uLv[5];
uniform float uBloom, uExposure, uSeed, uAspect, uVignette, uGrain, uClay;
uniform vec3 uStage;      // linear light under everything: black lands on the stage colour
uniform vec4 uPool;       // centre x, y (0..1), radius in frame heights, strength
uniform vec3 uPoolCol;
uniform vec4 uHaze;       // world-up component of the camera's right, up and forward axes; strength
uniform vec4 uLens;       // tan(fov / 2), lens shift x, y, falloff
uniform vec3 uHazeCol;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec3 c = texture(uScene, vUv).rgb;
  if (uClay < 0.5) {
    c += (texture(uB1, vUv).rgb * uLv[0] + texture(uB2, vUv).rgb * uLv[1] + texture(uB3, vUv).rgb * uLv[2]
        + texture(uB4, vUv).rgb * uLv[3] + texture(uB5, vUv).rgb * uLv[4]) * uBloom;
    // the floor: a pool of light under the subject, falling off softly
    vec2 g = (vUv - uPool.xy) * vec2(uAspect, 1.0);
    c += uPoolCol * (uPool.w * exp(-dot(g, g) / (uPool.z * uPool.z)));
    // a thin haze where the floor meets the dark
    if (uHaze.w > 0.0) {
      vec2 d = ((vUv * 2.0 - 1.0) + uLens.yz) * vec2(uAspect, 1.0) * uLens.x;
      float up = (uHaze.z + d.x * uHaze.x + d.y * uHaze.y) / sqrt(1.0 + dot(d, d));
      c += uHazeCol * (uHaze.w * exp(-abs(up) * uLens.w));
    }
    vec2 q = (vUv - 0.5) * vec2(uAspect / 1.5, 1.0);
    c *= mix(1.0, smoothstep(1.0, 0.25, length(q)), uVignette);
    c += uStage;
    c = 1.0 - exp(-c * uExposure);
  }
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  c += (hash(gl_FragCoord.xy + uSeed) - 0.5) / 255.0 * uGrain;
  o = vec4(c, 1.0);
}`;

export function createPost(gl) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = (fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VS));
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
  const blur = program(FS_BLUR);
  const comp = program(FS_COMP);
  const vao = gl.createVertexArray(); // no attributes: the triangle comes from gl_VertexID

  const LEVELS = 5;
  let W = 0;
  let H = 0;
  let chain = [];
  const makeTarget = (w, h) => {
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
    return { tex, fbo, w, h };
  };
  const resize = (w, h) => {
    if (w === W && h === H) return;
    for (const l of chain) for (const t of [l.a, l.b]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); }
    W = w; H = h;
    chain = [];
    let cw = w;
    let ch = h;
    for (let i = 0; i < LEVELS; i++) {
      cw = Math.max(2, Math.round(cw / 2));
      ch = Math.max(2, Math.round(ch / 2));
      chain.push({ a: makeTarget(cw, ch), b: makeTarget(cw, ch) });
    }
  };

  /**
   * Finish a frame.
   * @param {WebGLTexture} scene  linear-light scene, w x h
   * @param {object} f  exposure, bloom, threshold, levels[5], vignette, grain, seed, stage (linear rgb),
   *                    pool {x, y, radius, strength, color}, haze {axes:[r,u,f], tan, shift:[x,y], falloff, strength, color}, clay
   */
  function render(scene, w, h, f) {
    resize(w, h);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(vao);
    gl.useProgram(blur.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(blur.u.uTex, 0);
    let src = scene;
    chain.forEach((lvl, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, lvl.a.fbo);
      gl.viewport(0, 0, lvl.a.w, lvl.a.h);
      gl.bindTexture(gl.TEXTURE_2D, src);
      gl.uniform1f(blur.u.uThresh, i === 0 ? f.threshold : 0);
      gl.uniform2f(blur.u.uDir, 1 / lvl.a.w, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, lvl.b.fbo);
      gl.bindTexture(gl.TEXTURE_2D, lvl.a.tex);
      gl.uniform1f(blur.u.uThresh, 0);
      gl.uniform2f(blur.u.uDir, 0, 1 / lvl.a.h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      src = lvl.b.tex;
    });

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(comp.p);
    [scene, ...chain.map((c) => c.b.tex)].forEach((tex, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(comp.u[['uScene', 'uB1', 'uB2', 'uB3', 'uB4', 'uB5'][i]], i);
    });
    const c = comp.u;
    gl.uniform1fv(c.uLv, new Float32Array(f.levels));
    gl.uniform1f(c.uBloom, f.bloom);
    gl.uniform1f(c.uExposure, f.exposure);
    gl.uniform1f(c.uSeed, f.seed ?? 0);
    gl.uniform1f(c.uAspect, w / h);
    gl.uniform1f(c.uVignette, f.vignette);
    gl.uniform1f(c.uGrain, f.grain);
    gl.uniform1f(c.uClay, f.clay ? 1 : 0);
    gl.uniform3fv(c.uStage, f.stage);
    const pool = f.pool ?? { x: 0.5, y: 0.5, radius: 1, strength: 0, color: [0, 0, 0] };
    gl.uniform4f(c.uPool, pool.x, pool.y, pool.radius, pool.strength);
    gl.uniform3fv(c.uPoolCol, pool.color);
    const haze = f.haze ?? { axes: [0, 0, 0], tan: 1, shift: [0, 0], falloff: 16, strength: 0, color: [0, 0, 0] };
    gl.uniform4f(c.uHaze, haze.axes[0], haze.axes[1], haze.axes[2], haze.strength);
    gl.uniform4f(c.uLens, haze.tan, haze.shift[0], haze.shift[1], haze.falloff);
    gl.uniform3fv(c.uHazeCol, haze.color);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);
    gl.finish();
  }

  return { render };
}
