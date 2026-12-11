/**
 * The finder's live foot: two WebGL layers over the stills, loaded only when the finder is near the
 * viewport (finder-element.ts).
 *
 *   LiveFoot.turn()       a point cloud of the scanned foot (foot-points.bin, made from
 *                         media/scan/foot-sdf.mjs by tools/build.mjs) turns from one view's camera to
 *                         another's. Its cameras are the parallel-ray cameras the stills were drawn with,
 *                         so the cloud starts and ends exactly over the pictures.
 *   LiveFoot.showPrint()  on the sole, the pressure print of the chosen zone (the field in
 *                         media/relief/foot.js) lights up as the weight shifts toward it.
 *
 * Nothing runs on its own. Each layer draws only while a turn or a print is under way, under a second
 * each, so there is nothing to pause; a turn that starts while the tab is hidden or the finder is off
 * screen jumps to its end (finder-element.ts). The pixel ratio is capped at 2. A lost context is
 * rebuilt in place when the browser restores it; until then the views change without the turn.
 * Colours come from the stylesheet's azure tokens.
 */
import type { ZoneId } from '../data/zones';
import { CAMERA_PIVOT, CROP, PX_PER_UNIT, viewCamera, type FinderView } from './views';
import { PRESSURE_GLSL, SOLE_ELLIPSES, SOLE_ZONES } from './pressure.generated';

/* zone numbers in the point file (ZONE_IDS in media/scan/foot-sdf.mjs) */
const CLOUD_ZONES = ['other', 'toes', 'toenails', 'big-toe-joint', 'ball', 'arch', 'heel', 'ankle', 'achilles', 'top'];
const BOX = { min: [-0.27, -0.01, -0.06], max: [0.25, 0.82, 1.06] };
const DEG = Math.PI / 180;
/* NDC units per model unit: the frame shows CROP.size base pixels across */
const NDC = (2 * PX_PER_UNIT) / CROP.size;
const TURN_MS = 820;
const PRINT_MS = 950;

/* weights for [heel, midfoot, forefoot, toes] as the print leans toward a zone */
const LEAN: Record<string, [number, number, number, number]> = {
  heel: [1.3, 0.9, 0.75, 0.7],
  arch: [1.0, 1.6, 0.9, 0.8],
  ball: [0.75, 0.9, 1.3, 1.0],
  'big-toe-joint': [0.75, 0.9, 1.35, 1.1],
  toes: [0.7, 0.85, 1.05, 1.45],
};

const CLOUD_VERT = `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute float aTag;
uniform vec3 uMin, uSize, uPivot, uR, uU, uO;
uniform float uNdc, uScale, uSel, uAll, uCutLo, uCutHi, uDpr;
uniform vec3 uDeep, uMid, uHot;
varying vec3 vCol;
void main() {
  vec3 p = uMin + aPos * uSize;
  vec3 d = p - uPivot;
  gl_Position = vec4(dot(d, uR) * uNdc, dot(d, uU) * uNdc, 0.0, 1.0);
  float kind = floor(aTag / 16.0);
  float zone = aTag - kind * 16.0;
  vec3 n = normalize(aNrm);
  float ndv = dot(n, uO);
  float front = smoothstep(-0.2, 0.25, ndv);
  float rim = pow(1.0 - abs(ndv), 2.0);
  float sel = max(uAll, 1.0 - step(0.5, abs(zone - uSel)));
  float hasSel = clamp(step(-0.5, uSel) + uAll, 0.0, 1.0);
  float line = 1.0 - step(0.5, kind);
  float leg = 1.0 - smoothstep(uCutLo, uCutHi, p.y);
  float e = mix(0.2, 1.0, front) * mix(0.42, 1.0, line);
  vec3 col = mix(uDeep, uMid, 0.25 + 0.75 * rim) * e * (0.5 + 1.1 * rim);
  col *= mix(1.0, 0.45, hasSel * (1.0 - sel));
  vec3 lit = mix(uMid, uHot, 0.35 + 0.65 * rim) * mix(0.3, 1.25, front) * mix(0.6, 1.0, line);
  col = mix(col, lit, sel * mix(1.0, 0.8, uAll));
  vCol = col * leg;
  float world = mix(0.015, 0.0105, line) * (1.0 + 0.25 * sel);
  gl_PointSize = max(1.6 * uDpr, world * uScale);
}`;

const CLOUD_FRAG = `
precision mediump float;
varying vec3 vCol;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float a = smoothstep(0.5, 0.08, length(d));
  gl_FragColor = vec4(vCol * a * 0.62, 1.0);
}`;

const PRINT_VERT = `
attribute vec2 aXY;
varying vec2 vUV;
void main() {
  vUV = aXY * 0.5 + 0.5;
  gl_Position = vec4(aXY, 0.0, 1.0);
}`;

const ellipseGlsl = SOLE_ELLIPSES.map(
  (e, i) => `  { vec2 q = p - vec2(${e[0].toFixed(4)}, ${e[1].toFixed(4)}); float c = cos(${e[4].toFixed(4)}), s = sin(${e[4].toFixed(4)});
    q = vec2(c * q.x + s * q.y, -s * q.x + c * q.y) / vec2(${e[2].toFixed(4)}, ${e[3].toFixed(4)});
    float k = length(q); if (k < best) { best = k; id = ${i === SOLE_ELLIPSES.length - 1 ? '0.0' : `${i}.0`}; } }`,
).join('\n');

const PRINT_FRAG = `
precision highp float;
varying vec2 vUV;
uniform vec4 uW;
uniform float uSel, uT, uCrop0, uCropSize, uPx;
uniform vec3 uDeep, uMid, uHot;
${PRESSURE_GLSL}
float zoneOf(vec2 p) {
  float best = 1e9; float id = -1.0;
${ellipseGlsl}
  return id;
}
void main() {
  float px = uCrop0 + vUV.x * uCropSize;
  float py = uCrop0 + (1.0 - vUV.y) * uCropSize;
  vec2 p = vec2((px - 1000.0) / uPx, 0.5 - (py - 1000.0) / uPx);
  if (soleSdf(p) > 0.0) { gl_FragColor = vec4(0.0); return; }
  float on = 1.0 - step(0.5, abs(zoneOf(p) - uSel));
  float h = footHeight(p, uW);
  float bands = fract(h * 7.0 - uT * 1.5);
  float ring = smoothstep(0.86, 0.97, bands) * (1.0 - smoothstep(0.97, 1.0, bands));
  vec3 col = (mix(uDeep, uMid, h) * h * 0.55 + uHot * ring * h * 0.9) * on * smoothstep(0.0, 0.25, uT + 0.05);
  // premultiplied light: over the picture it adds its colour and dims what is under it by as much
  gl_FragColor = vec4(min(col, 1.0), min(1.0, max(col.r, max(col.g, col.b))));
}`;

type GL = WebGLRenderingContext;
type RGB = [number, number, number];

interface Palette {
  deep: RGB;
  mid: RGB;
  hot: RGB;
}

/** The stage's accent and link colours, read from the stylesheet; deep is the accent at half strength. */
function readPalette(el: Element): Palette {
  const style = getComputedStyle(el);
  const ctx = document.createElement('canvas').getContext('2d');
  const read = (name: string): RGB | null => {
    const raw = style.getPropertyValue(name).trim();
    if (!ctx || !raw) return null;
    ctx.fillStyle = '#000';
    ctx.fillStyle = raw;
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(ctx.fillStyle));
    return m ? [parseInt(m[1]!, 16) / 255, parseInt(m[2]!, 16) / 255, parseInt(m[3]!, 16) / 255] : null;
  };
  const mid = read('--accent') ?? [0.23, 0.64, 1];
  const hot = read('--link') ?? mid;
  return { deep: [mid[0] * 0.45, mid[1] * 0.45, mid[2] * 0.6], mid, hot };
}

function program(gl: GL, vert: string, frag: string): WebGLProgram | null {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const v = make(gl.VERTEX_SHADER, vert);
  const f = make(gl.FRAGMENT_SHADER, frag);
  const p = gl.createProgram();
  if (!v || !f || !p) return null;
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

function uniforms(gl: GL, p: WebGLProgram, names: string[]): Record<string, WebGLUniformLocation | null> {
  return Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
}

/** Camera basis for [azimuth, elevation]: right, up and toward the viewer. */
function basis(az: number, el: number): { R: RGB; U: RGB; O: RGB } {
  const a = az * DEG;
  const e = el * DEG;
  const O: RGB = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  const R: RGB = [Math.cos(a), 0, -Math.sin(a)];
  const U: RGB = [O[1] * R[2] - O[2] * R[1], O[2] * R[0] - O[0] * R[2], O[0] * R[1] - O[1] * R[0]];
  return { R, U, O };
}

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/* ---------------------------------------------------------------------------------------------- */

class CloudLayer {
  gl: GL | null = null;
  ready = false;
  private prog: WebGLProgram | null = null;
  private buf: WebGLBuffer | null = null;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private a = { pos: -1, nrm: -1, tag: -1 };
  private count = 0;
  zone = -1;
  all = 0;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly data: ArrayBuffer,
    private readonly palette: Palette,
  ) {
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.ready = false;
    });
    canvas.addEventListener('webglcontextrestored', () => this.init());
    this.init();
  }

  init(): void {
    const gl = this.canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    this.gl = gl;
    if (!gl) return;
    const prog = program(gl, CLOUD_VERT, CLOUD_FRAG);
    if (!prog) return;
    this.prog = prog;
    this.u = uniforms(gl, prog, ['uMin', 'uSize', 'uPivot', 'uR', 'uU', 'uO', 'uNdc', 'uScale', 'uSel', 'uAll', 'uCutLo', 'uCutHi', 'uDpr', 'uDeep', 'uMid', 'uHot']);
    this.a = { pos: gl.getAttribLocation(prog, 'aPos'), nrm: gl.getAttribLocation(prog, 'aNrm'), tag: gl.getAttribLocation(prog, 'aTag') };
    this.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, this.data, gl.STATIC_DRAW);
    this.count = Math.floor(this.data.byteLength / 10);
    this.ready = true;
  }

  draw(az: number, el: number): void {
    const gl = this.gl;
    if (!gl || !this.ready || !this.prog || gl.isContextLost()) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    if (this.canvas.width !== size || this.canvas.height !== size) {
      this.canvas.width = size;
      this.canvas.height = size;
    }
    gl.viewport(0, 0, size, size);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(this.prog);
    const { R, U, O } = basis(az, el);
    const u = this.u;
    const s = Math.max(0, Math.min(1, el / 90));
    gl.uniform3fv(u.uMin!, BOX.min);
    gl.uniform3f(u.uSize!, BOX.max[0]! - BOX.min[0]!, BOX.max[1]! - BOX.min[1]!, BOX.max[2]! - BOX.min[2]!);
    gl.uniform3fv(u.uPivot!, CAMERA_PIVOT as unknown as number[]);
    gl.uniform3fv(u.uR!, R);
    gl.uniform3fv(u.uU!, U);
    gl.uniform3fv(u.uO!, O);
    gl.uniform1f(u.uNdc!, NDC);
    gl.uniform1f(u.uScale!, (size / 2) * NDC);
    gl.uniform1f(u.uSel!, this.zone);
    gl.uniform1f(u.uAll!, this.all);
    // the leg fades toward the top of the side views and is cut at the ankle from above, as in the stills
    gl.uniform1f(u.uCutLo!, 0.62 + (0.4 - 0.62) * s);
    gl.uniform1f(u.uCutHi!, 0.8 + (0.42 - 0.8) * s);
    gl.uniform1f(u.uDpr!, dpr);
    gl.uniform3fv(u.uDeep!, this.palette.deep);
    gl.uniform3fv(u.uMid!, this.palette.mid);
    gl.uniform3fv(u.uHot!, this.palette.hot);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.enableVertexAttribArray(this.a.pos);
    gl.enableVertexAttribArray(this.a.nrm);
    gl.enableVertexAttribArray(this.a.tag);
    gl.vertexAttribPointer(this.a.pos, 3, gl.UNSIGNED_SHORT, true, 10, 0);
    gl.vertexAttribPointer(this.a.nrm, 3, gl.BYTE, true, 10, 6);
    gl.vertexAttribPointer(this.a.tag, 1, gl.UNSIGNED_BYTE, false, 10, 9);
    gl.drawArrays(gl.POINTS, 0, this.count);
  }
}

class PrintLayer {
  gl: GL | null = null;
  ready = false;
  private prog: WebGLProgram | null = null;
  private buf: WebGLBuffer | null = null;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private aXY = -1;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly palette: Palette,
  ) {
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.ready = false;
    });
    canvas.addEventListener('webglcontextrestored', () => this.init());
    this.init();
  }

  init(): void {
    const gl = this.canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    this.gl = gl;
    if (!gl) return;
    const prog = program(gl, PRINT_VERT, PRINT_FRAG);
    if (!prog) return;
    this.prog = prog;
    this.u = uniforms(gl, prog, ['uW', 'uSel', 'uT', 'uCrop0', 'uCropSize', 'uPx', 'uDeep', 'uMid', 'uHot']);
    this.aXY = gl.getAttribLocation(prog, 'aXY');
    this.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.ready = true;
  }

  draw(zone: number, weights: number[], t: number): void {
    const gl = this.gl;
    if (!gl || !this.ready || !this.prog || gl.isContextLost()) return;
    // the field is smooth; half the device pixels are plenty
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * 0.75;
    const size = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    if (this.canvas.width !== size || this.canvas.height !== size) {
      this.canvas.width = size;
      this.canvas.height = size;
    }
    gl.viewport(0, 0, size, size);
    gl.useProgram(this.prog);
    const u = this.u;
    gl.uniform4fv(u.uW!, weights);
    gl.uniform1f(u.uSel!, zone);
    gl.uniform1f(u.uT!, t);
    gl.uniform1f(u.uCrop0!, CROP.x);
    gl.uniform1f(u.uCropSize!, CROP.size);
    gl.uniform1f(u.uPx!, PX_PER_UNIT);
    gl.uniform3fv(u.uDeep!, this.palette.deep);
    gl.uniform3fv(u.uMid!, this.palette.mid);
    gl.uniform3fv(u.uHot!, this.palette.hot);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.enableVertexAttribArray(this.aXY);
    gl.vertexAttribPointer(this.aXY, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

/* ---------------------------------------------------------------------------------------------- */

export class LiveFoot {
  private raf = 0;
  private printRaf = 0;
  private reduce = matchMedia('(prefers-reduced-motion: reduce)');

  private constructor(
    private readonly cloud: CloudLayer,
    private readonly print: PrintLayer | null,
  ) {}

  /** Null when WebGL or the point file is not available; the stills then do the whole job. */
  static async create({
    canvas,
    print,
    url,
    palette,
  }: {
    canvas: HTMLCanvasElement;
    print: HTMLCanvasElement | null;
    url: string;
    palette: Element;
  }): Promise<LiveFoot | null> {
    const probe = document.createElement('canvas').getContext('webgl');
    if (!probe) return null;
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.arrayBuffer();
    const colours = readPalette(palette);
    const cloud = new CloudLayer(canvas, data, colours);
    if (!cloud.ready) return null;
    const printLayer = print ? new PrintLayer(print, colours) : null;
    return new LiveFoot(cloud, printLayer?.ready ? printLayer : null);
  }

  get ready(): boolean {
    return this.cloud.ready;
  }

  setZone(zone: ZoneId | null): void {
    this.cloud.zone = zone && zone !== 'skin' ? CLOUD_ZONES.indexOf(zone) : -1;
    this.cloud.all = zone === 'skin' ? 1 : 0;
  }

  /** Turn the cloud from one view's camera to another's. Resolves when the turn is done. */
  turn(from: FinderView, to: FinderView, zone: ZoneId | null): Promise<void> {
    cancelAnimationFrame(this.raf);
    this.setZone(zone);
    const [az0, el0] = viewCamera[from];
    const [az1, el1] = viewCamera[to];
    if (!this.cloud.ready || (az0 === az1 && el0 === el1)) return Promise.resolve();
    const canvas = this.cloud.canvas;
    this.cloud.draw(az0, el0);
    canvas.classList.add('is-on');
    return new Promise((resolve) => {
      const t0 = performance.now();
      const step = (now: number) => {
        // a hidden tab gets no frames; finish at once if it was hidden mid-turn
        const k = document.hidden ? 1 : Math.min(1, (now - t0) / TURN_MS);
        const e = ease(k);
        this.cloud.draw(az0 + (az1 - az0) * e, el0 + (el1 - el0) * e);
        if (k < 1) this.raf = requestAnimationFrame(step);
        else resolve();
      };
      this.raf = requestAnimationFrame(step);
    });
  }

  hide(): void {
    cancelAnimationFrame(this.raf);
    this.cloud.canvas.classList.remove('is-on');
  }

  /** On the sole: light the chosen zone's print as the weight leans toward it. Null clears it. */
  showPrint(zone: ZoneId | null): void {
    cancelAnimationFrame(this.printRaf);
    const layer = this.print;
    if (!layer) return;
    const index = zone ? SOLE_ZONES.indexOf(zone as (typeof SOLE_ZONES)[number]) : -1;
    if (index < 0 || !layer.ready) {
      layer.canvas.classList.remove('is-on');
      return;
    }
    const lean = LEAN[zone as string] ?? [1, 1, 1, 1];
    const at = (k: number) => lean.map((w) => 1 + (w - 1) * k);
    layer.canvas.classList.add('is-on');
    if (this.reduce.matches || document.hidden) {
      layer.draw(index, at(1), 1);
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const k = document.hidden ? 1 : Math.min(1, (now - t0) / PRINT_MS);
      const e = ease(k);
      layer.draw(index, at(e), e);
      if (k < 1) this.printRaf = requestAnimationFrame(step);
    };
    this.printRaf = requestAnimationFrame(step);
  }
}
