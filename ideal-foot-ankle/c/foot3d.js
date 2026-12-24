/* Ideal Foot & Ankle Group, Direction C: the 3D foot.
   Vanilla WebGL 1, no dependencies. c.js imports this only when the map comes near the screen, WebGL works,
   and the reader has not asked for less data. Until then (and whenever this fails) the page keeps its still
   render of the same foot and the same zone buttons, so nothing here is needed to use the page.

   mountFoot(canvas, { base, reduced, onFrame }) -> Promise<controller>
     controller.setProgress(p, s) p: 0..1, the camera's way from the step pose to the resting three-quarter view;
                                 s: 0..1, the gold line drawing the contours from the sole up (defaults to p)
     controller.setZone(id|null) fly to a zone and light it; 'skin' lights the whole foot
     controller.turn(rad)        rotate by a step (for the Turn buttons)
     controller.setPaused(bool)  stop the idle sway and the ripples (the reader's Pause motion)
     controller.setReduced(bool) reduced motion: instant camera moves, no sway, no ripples
     controller.destroy()
   onFrame(points) gets [{ id, x, y, front }] in CSS pixels after each drawn frame, for the HTML hotspot buttons. */

const PI = Math.PI;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const angDiff = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };

/* ---------- 4x4 matrices, column-major ---------- */
const perspective = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), r = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (n + f) * r, -1, 0, 0, 2 * n * f * r, 0]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lookAt = (e, c, up) => {
  const z = norm(sub(e, c)), x = norm(cross(up, z)), y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
};
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };

/* ---------- shaders ---------- */
const VS = `attribute vec3 aPos; attribute vec3 aNrm; attribute vec2 aUv;
uniform mat4 uVP; varying vec3 vPos; varying vec3 vN; varying vec2 vUv;
void main(){ vPos = aPos; vN = aNrm; vUv = aUv; gl_Position = uVP * vec4(aPos, 1.0); }`;

const FS = deriv => `${deriv ? '#extension GL_OES_standard_derivatives : enable\n#define DERIV 1' : ''}
precision highp float;
uniform sampler2D uTex; uniform vec3 uEye; uniform vec3 uKey; uniform vec3 uZone; uniform float uZoneR; uniform float uZoneOn;
uniform float uAll; uniform float uTime; uniform float uSweep; uniform vec2 uY; uniform float uMap; uniform float uShin;
varying vec3 vPos; varying vec3 vN; varying vec2 vUv;
float lineAt(float x, float w0){
#ifdef DERIV
  float w = max(fwidth(x) * 1.25, 1e-4);
#else
  float w = w0;
#endif
  float f = abs(fract(x + .5) - .5);
  return 1. - smoothstep(w * .35, w, f);
}
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(uEye - vPos); vec3 L = normalize(uKey);
  if (dot(N, V) < 0.) N = -N;
  vec3 base = pow(texture2D(uTex, vUv).rgb, vec3(2.2));
  base = mix(base, vec3(dot(base, vec3(.299, .587, .114))), .12);
  // the flat cut at the top of the shin reads as stone, like a sculpture on a plinth
  float cap = step(.96, normalize(vN).y) * step(uY.y - .02, vPos.y);
  base = mix(base, vec3(.80, .76, .66), cap);
  float key = max(dot(N, L), 0.);
  float fill = dot(N, normalize(vec3(-.5, .35, -.7))) * .5 + .5;
  float bounce = clamp(-N.y, 0., 1.) * .25;
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.), 48.) * .10;
  float fres = pow(1. - max(dot(N, V), 0.), 3.);
  vec3 col = base * (vec3(1.0, .93, .82) * key * 1.05 + vec3(.40, .45, .44) * fill * .55 + vec3(.55, .45, .30) * bounce)
           + vec3(1., .9, .75) * spec + vec3(.95, .78, .48) * fres * .30;
  vec3 gold = vec3(.90, .72, .40);
  // the map: height contours drawn from the sole upward as the map scrolls in
  float h = (vPos.y - uY.x) / (uY.y - uY.x);
  float reveal = smoothstep(uSweep * 1.15 - .12, uSweep * 1.15 - .02, h);
  float contour = lineAt(h * 26., .05) * (1. - reveal) * (1. - cap) * mix(1., 1. - smoothstep(.42, .62, h), uShin);
  float front = smoothstep(.06, 0., abs(h - (uSweep * 1.15 - .07))) * step(.001, uSweep) * step(uSweep, .999);
  col = mix(col, gold * 1.15, contour * uMap * .55 + front * .45);
  // the chosen zone: a warm glow and rings that open outward from it
  float d = distance(vPos, uZone);
  float near = smoothstep(uZoneR, uZoneR * .25, d) * uZoneOn;
  float rings = lineAt(d * 16. - uTime * .55, .06) * smoothstep(uZoneR * 1.6, uZoneR * .3, d) * uZoneOn;
  col = mix(col, col * vec3(1.18, 1.05, .82) + gold * .22, near);
  col = mix(col, gold * 1.3, rings * .65);
  col = mix(col, col * vec3(1.1, 1.02, .88) + gold * .08, uAll);
  col = pow(col, vec3(1. / 2.2));
  gl_FragColor = vec4(col, 1.);
}`;

const SVS = `attribute vec2 aQ; uniform mat4 uVP; uniform vec3 uC; uniform vec2 uS; varying vec2 vQ;
void main(){ vQ = aQ; gl_Position = uVP * vec4(uC.x + aQ.x * uS.x, uC.y, uC.z + aQ.y * uS.y, 1.); }`;
const SFS = `precision mediump float; varying vec2 vQ; uniform float uA;
void main(){ float r = dot(vQ, vQ); gl_FragColor = vec4(.03, .07, .06, 1.) * exp(-r * 3.2) * uA; }`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  });
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}

const loadImage = src => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
const canWebp = () => { try { return document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp'); } catch (e) { return false; } };

export async function mountFoot(canvas, opt = {}) {
  const base = opt.base || './';
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL is not available');
  const deriv = gl.getExtension('OES_standard_derivatives');
  const get = (u, kind) => fetch(base + u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r[kind](); });
  const [meta, bin, img] = await Promise.all([get('foot.json', 'json'), get('foot.bin', 'arrayBuffer'), loadImage(base + 'foot-tex.' + (canWebp() ? 'webp' : 'jpg'))]);
  if (meta.u32 && !gl.getExtension('OES_element_index_uint')) throw new Error('32-bit indices are not available');

  const prog = program(gl, VS, FS(!!deriv)), sh = program(gl, SVS, SFS);
  const buf = (target, data) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
  const V = meta.v, o = meta.off;
  const bPos = buf(gl.ARRAY_BUFFER, new Int16Array(bin, o[0], V * 3));
  const bNrm = buf(gl.ARRAY_BUFFER, new Int8Array(bin, o[1], V * 3));
  const bUv = buf(gl.ARRAY_BUFFER, new Uint16Array(bin, o[2], V * 2));
  const bIdx = buf(gl.ELEMENT_ARRAY_BUFFER, meta.u32 ? new Uint32Array(bin, o[3], meta.i) : new Uint16Array(bin, o[3], meta.i));
  const bQuad = buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  const pow2 = (img.width & (img.width - 1)) === 0 && (img.height & (img.height - 1)) === 0;
  if (pow2) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pow2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  // positions are stored -1..1 of the largest half-extent; anchors and views in meta use the same units
  const S = meta.scale, lo = meta.min.map(v => v / S), hi = meta.max.map(v => v / S);
  const views = meta.views, anchors = meta.anchors || {};
  const anchorOf = id => (id && Object.prototype.hasOwnProperty.call(anchors, id)) ? anchors[id] : null;
  const center = [0, mix(lo[1], hi[1], .42), 0];
  const target = center.slice(), tgoal = center.slice();
  const cam = { ...views.start }, goal = { ...views.start };
  const st = { p: 0, sweep: 0, zone: null, zoneOn: 0, zoneGoal: 0, all: 0, allGoal: 0, zc: [0, 0, 0], zr: .3, paused: false, reduced: !!opt.reduced,
    drag: null, user: false, t0: performance.now(), last: 0, visible: true, raf: 0, w: 1, h: 1, dead: false };

  const resize = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    st.dpr = dpr;
    st.w = Math.max(1, r.width); st.h = Math.max(1, r.height);
    canvas.width = Math.round(st.w * dpr); canvas.height = Math.round(st.h * dpr);
    kick();
  };
  const eyeOf = c => [target[0] + c.dist * Math.cos(c.pitch) * Math.sin(c.yaw), target[1] + c.dist * Math.sin(c.pitch), target[2] + c.dist * Math.cos(c.pitch) * Math.cos(c.yaw)];

  function viewForProgress() {
    const a = anchorOf(st.zone);
    if (a) return a.view;
    const e = ease(clamp(st.p, 0, 1));
    return { yaw: mix(views.start.yaw, views.rest.yaw, e), pitch: mix(views.start.pitch, views.rest.pitch, e), dist: mix(views.start.dist, views.rest.dist, e) };
  }

  function frame(now) {
    st.raf = 0;
    if (st.dead) return;
    // backstop for browsers that change devicePixelRatio without a media-query event
    if (Math.min(devicePixelRatio || 1, 2) !== st.dpr) resize();
    const dt = Math.min(.05, (now - (st.last || now)) / 1000); st.last = now;
    const k = st.reduced ? 1 : 1 - Math.exp(-dt * 5);
    if (!st.drag && !st.user) Object.assign(goal, viewForProgress());
    const a = anchorOf(st.zone), e0 = ease(clamp(st.p, 0, 1)), t0 = views.start.t || center;
    for (let i = 0; i < 3; i++) { tgoal[i] = a ? mix(center[i], a.p[i], .85) : mix(t0[i], center[i], e0); target[i] += (tgoal[i] - target[i]) * k; }
    const still = st.paused || st.reduced;
    const sway = (!still && !st.drag && !st.zone && st.p > .98) ? Math.sin((now - st.t0) / 4200) * .16 : 0;
    cam.yaw += angDiff(cam.yaw, goal.yaw + sway) * k;
    cam.pitch += (goal.pitch - cam.pitch) * k;
    cam.dist += (goal.dist - cam.dist) * k;
    st.zoneOn += (st.zoneGoal - st.zoneOn) * (st.reduced ? 1 : 1 - Math.exp(-dt * 6));
    st.all += (st.allGoal - st.all) * (st.reduced ? 1 : 1 - Math.exp(-dt * 6));
    draw(now);
    const moving = Math.hypot(tgoal[0] - target[0], tgoal[1] - target[1], tgoal[2] - target[2]) > 1e-4 || Math.abs(angDiff(cam.yaw, goal.yaw + sway)) > 1e-4 || Math.abs(goal.pitch - cam.pitch) > 1e-4 || Math.abs(goal.dist - cam.dist) > 1e-4
      || Math.abs(st.zoneGoal - st.zoneOn) > .002 || Math.abs(st.allGoal - st.all) > .002;
    const living = !still && (sway !== 0 || st.zoneOn > .01);
    if (st.visible && (moving || living)) kick();
  }
  const kick = () => { if (!st.raf && !st.dead) st.raf = requestAnimationFrame(frame); };

  function draw(now) {
    const asp = st.w / st.h, eye = eyeOf(cam);
    // a narrow screen gets a wider lens so the whole foot stays in frame
    const fov = asp < 1 ? 2 * Math.atan(Math.tan(.30) / Math.max(asp, .6)) : .60;
    const VP = mul(perspective(fov, asp, .05, 20), lookAt(eye, target, [0, 1, 0]));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // soft contact shadow under the sole
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(sh.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, bQuad);
    const aQ = gl.getAttribLocation(sh.p, 'aQ'); gl.enableVertexAttribArray(aQ); gl.vertexAttribPointer(aQ, 2, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(sh.u.uVP, false, VP);
    gl.uniform3f(sh.u.uC, (lo[0] + hi[0]) / 2, lo[1] + .004, (lo[2] + hi[2]) / 2);
    gl.uniform2f(sh.u.uS, (hi[0] - lo[0]) * .62, (hi[2] - lo[2]) * .75);
    gl.uniform1f(sh.u.uA, .55 * clamp((cam.pitch + .05) / .2, 0, 1));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(aQ);
    // the foot
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(prog.p);
    const attr = (name, b, n, type, normd) => { const l = gl.getAttribLocation(prog.p, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, type, normd, 0, 0); return l; };
    const ls = [attr('aPos', bPos, 3, gl.SHORT, true), attr('aNrm', bNrm, 3, gl.BYTE, true), attr('aUv', bUv, 2, gl.UNSIGNED_SHORT, true)];
    gl.uniformMatrix4fv(prog.u.uVP, false, VP);
    gl.uniform3fv(prog.u.uEye, eye);
    // the key light follows the camera a little, so turning the foot keeps it lit from the upper left like the street scene
    gl.uniform3f(prog.u.uKey, Math.sin(cam.yaw - .9) * .8, .9, Math.cos(cam.yaw - .9) * .8);
    gl.uniform3fv(prog.u.uZone, st.zc);
    gl.uniform1f(prog.u.uZoneR, st.zr);
    gl.uniform1f(prog.u.uZoneOn, st.zoneOn);
    gl.uniform1f(prog.u.uAll, st.all);
    gl.uniform1f(prog.u.uTime, (st.paused || st.reduced) ? 0 : (now - st.t0) / 1000);
    gl.uniform1f(prog.u.uSweep, clamp(st.sweep * 1.05, 0, 1));
    gl.uniform2f(prog.u.uY, lo[1], hi[1]);
    const rest = clamp((st.p - .85) / .15, 0, 1);
    gl.uniform1f(prog.u.uMap, mix(1, .42, rest) * (1 - .55 * Math.max(st.zoneOn, st.all)));
    gl.uniform1f(prog.u.uShin, rest);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(prog.u.uTex, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
    gl.drawElements(gl.TRIANGLES, meta.i, meta.u32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
    ls.forEach(l => gl.disableVertexAttribArray(l));
    if (opt.onFrame) {
      const pts = Object.entries(anchors).map(([id, a]) => {
        const p = a.p, c = [0, 1, 2, 3].map(r => VP[r] * p[0] + VP[4 + r] * p[1] + VP[8 + r] * p[2] + VP[12 + r]);
        const front = dot(a.n, norm(sub(eye, p)));
        return { id, x: (c[0] / c[3] * .5 + .5) * st.w, y: (1 - (c[1] / c[3] * .5 + .5)) * st.h, front };
      });
      opt.onFrame(pts);
    }
  }

  // drag to turn: horizontal drags turn the foot; vertical touch drags still scroll the page (touch-action: pan-y)
  const down = e => { if (e.button > 0) return; st.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; };
  const move = e => {
    const d = st.drag; if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) { d.moved = true; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} }
    d.x = e.clientX; d.y = e.clientY; st.user = true;
    goal.yaw -= dx * .0075;
    if (e.pointerType === 'mouse') goal.pitch = clamp(goal.pitch + dy * .005, -.25, 1.25);
    kick();
  };
  const up = e => { if (st.drag && st.drag.id === e.pointerId) st.drag = null; kick(); };
  canvas.addEventListener('pointerdown', down);
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerup', up); addEventListener('pointercancel', up);

  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(es => { st.visible = es[es.length - 1].isIntersecting; if (st.visible) kick(); }); io.observe(canvas);
  const lost = e => { e.preventDefault(); st.dead = true; opt.onLost && opt.onLost(); };
  canvas.addEventListener('webglcontextlost', lost);
  // a new devicePixelRatio (another monitor, or zoom while the stage is width-capped) needs a sharper backing store
  let dprMq = null;
  const onDpr = () => { resize(); watchDpr(); };
  const watchDpr = () => { try { if (dprMq) dprMq.removeEventListener('change', onDpr); dprMq = matchMedia(`(resolution: ${devicePixelRatio || 1}dppx)`); dprMq.addEventListener('change', onDpr); } catch (x) { dprMq = null; } };
  watchDpr();
  resize();

  return {
    setProgress(p, s) { st.p = clamp(p, 0, 1); st.sweep = clamp(s == null ? p : s, 0, 1); kick(); },
    setZone(id) {
      st.zone = id; st.user = false;
      const a = anchorOf(id);
      if (a) { st.zc = a.p; st.zr = a.r; st.zoneGoal = 1; st.allGoal = 0; }
      else { st.zoneGoal = 0; st.allGoal = id === 'skin' ? 1 : 0; }
      kick();
    },
    turn(rad) { st.user = true; goal.yaw += rad; kick(); },
    reset() { st.user = false; kick(); },
    setPaused(v) { st.paused = !!v; kick(); },
    setReduced(v) { st.reduced = !!v; kick(); },
    destroy() {
      st.dead = true; ro.disconnect(); io.disconnect();
      if (st.raf) cancelAnimationFrame(st.raf);
      try { if (dprMq) dprMq.removeEventListener('change', onDpr); } catch (x) {}
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('webglcontextlost', lost);
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    },
    meta,
  };
}
