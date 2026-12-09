/* Offline renderer for the volumetric scan. Deterministic: every frame is a pure function of its
 * parameters. Driven by media/shoot.mjs through a headless browser (see media/README.md).
 *
 * Passes: (1) N jittered samples of the scene accumulated in a float buffer (anti-aliasing and
 * thin-lens depth of field), (2) bloom from a three-level blur pyramid, (3) tone map to the canvas.
 */

const VERT = `#version 300 es
in vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const SCENE = `#version 300 es
precision highp float; precision highp sampler3D;
uniform sampler3D uVol;
uniform vec3 uBMin, uBMax; uniform float uVoxel;
uniform vec2 uRes, uJitter, uLens;
uniform vec3 uEye, uRight, uUp, uFwd;
uniform float uTanHalf, uFocus, uWeight;
uniform float uSweep, uSweepOn, uSpacing, uLineW, uCutY, uFade0, uFade1, uFloor, uMode;
uniform float uYLines, uRing, uPulse, uBase, uThrough, uDebug, uHiGain;
uniform float uOrtho;      // half height of the frame in model units; 0 = perspective camera
uniform float uSky;        // scale of the room's ambient haze (0 on plain finder bases)
uniform float uBeam;       // strength of the light columns in the stage scene
uniform float uField;      // 1 = contour field on the floor instead of ring systems
uniform float uRings;      // strength of the ring systems in the stage scene
uniform float uCapRim, uCapRings;  // the cut face of a section: rim light and inner rings
uniform vec4 uHi;          // highlight centre xyz, radius (0 = off)
uniform vec3 uHiScale;     // per-axis stretch of the highlight
uniform vec4 uBk[40];      // bokeh: screen xy, radius, intensity
uniform vec3 uBkCol[40];
uniform int uBkN;
uniform vec3 uBeacon[3];   // xz + intensity, for the offices scene
uniform float uBeaconOn;
out vec4 o;

const vec3 COBALT = vec3(0.035, 0.17, 1.0);
const vec3 CYAN   = vec3(0.12, 0.78, 1.0);
const vec3 HOT    = vec3(0.80, 0.96, 1.0);

float vol(vec3 p){ return texture(uVol, (p - uBMin) / (uBMax - uBMin)).r; }
/* size of one pixel at distance t along the ray, in model units */
float pxAt(float t){ return (uOrtho > 0.0 ? uOrtho : t * uTanHalf) * 2.0 / uRes.y; }
float map(vec3 p){ return max(vol(p), p.y - uCutY); }
/* safe anywhere: distance grows outside the baked box */
float volFar(vec3 p){ vec3 q = clamp(p, uBMin + uVoxel, uBMax - uVoxel); return vol(q) + length(p - q); }

vec3 normalAt(vec3 p){
  float e = uVoxel * 1.25;
  vec3 n = vec3(vol(p + vec3(e,0,0)) - vol(p - vec3(e,0,0)),
                vol(p + vec3(0,e,0)) - vol(p - vec3(0,e,0)),
                vol(p + vec3(0,0,e)) - vol(p - vec3(0,0,e)));
  return normalize(n);
}

float march(vec3 ro, vec3 rd){
  vec3 inv = 1.0 / rd;
  vec3 a = (uBMin + uVoxel - ro) * inv, b = (uBMax - uVoxel - ro) * inv;
  vec3 mn = min(a, b), mx = max(a, b);
  float tn = max(max(mn.x, mn.y), mn.z), tf = min(min(mx.x, mx.y), mx.z);
  if (tn > tf || tf < 0.0) return -1.0;
  float t = max(tn, 0.0);
  float tp = t;
  for (int i = 0; i < 120; i++) {
    float d = map(ro + rd * t);
    if (d < 0.0004) {
      if (d < -0.0006 && t > tp) { // stepped through the surface: bisect back to it
        float a0 = tp, b0 = t;
        for (int k = 0; k < 7; k++) {
          float m = 0.5 * (a0 + b0);
          if (map(ro + rd * m) < 0.0) b0 = m; else a0 = m;
        }
        return 0.5 * (a0 + b0);
      }
      return t;
    }
    tp = t;
    t += min(d * 0.8, 0.06);
    if (t > tf) return -1.0;
  }
  return -1.0;
}

vec3 ramp(float I){
  vec3 c = mix(COBALT, CYAN, smoothstep(0.55, 1.5, I));
  return mix(c, HOT, smoothstep(1.5, 2.8, I));
}

float hiAt(vec3 p){
  if (uHi.w <= 0.0) return 0.0;
  vec3 q = (p - uHi.xyz) / (uHi.w * uHiScale);
  return exp(-dot(q, q));
}

/* brightness of the contour system at a point */
float energy(vec3 p){
  float I = uBase;
  if (uSweepOn > 0.5) { float dz = (p.z - uSweep) / 0.115; I += 1.3 * exp(-dz * dz); }
  if (uHi.w > 0.0) I = I * 0.5 + uHiGain * hiAt(p);
  return I;
}

float lineOn(float coord, float g, float w, float px){
  float f = abs(fract(coord / uSpacing) - 0.5) * uSpacing;
  float d = f / max(g, 0.06);
  return 1.0 - smoothstep(w * 0.5, w * 0.5 + px * 1.1, d);
}
float lineGlow(float coord, float g, float w){
  float f = abs(fract(coord / uSpacing) - 0.5) * uSpacing;
  float d = f / max(g, 0.06);
  return exp(-d * d / (w * w * 9.0));
}

vec4 shadeFoot(vec3 p, vec3 rd, float t, bool refl){
  vec3 n = normalAt(p);
  bool cap = p.y > uCutY - uVoxel * 0.9;
  if (cap) n = vec3(0, 1, 0);
  vec3 v = -rd;
  float nv = clamp(dot(n, v), 0.0, 1.0);
  float fres = pow(1.0 - nv, 3.2);
  float px = pxAt(t);

  if (uMode > 0.5) { // clay preview
    float l = 0.25 + 0.75 * clamp(dot(n, normalize(uUp * 0.7 + uRight * 0.4 - uFwd * 0.6)), 0.0, 1.0);
    float gz = sqrt(max(1.0 - n.z * n.z, 0.0));
    float ln = lineOn(p.z, gz, uLineW, px);
    return vec4(mix(vec3(0.78, 0.8, 0.84) * l, vec3(0.05, 0.2, 0.9), ln * 0.8), 1.0);
  }

  // body: dark satin, top soft box, two rim strips behind the subject (camera-relative)
  vec3 base = vec3(0.008, 0.011, 0.020);
  float topl = 0.5 + 0.5 * n.y;
  vec3 col = base * (0.35 + 1.5 * topl * topl);
  vec3 Lr = normalize(uRight * 0.75 + uUp * 0.45 + uFwd * 0.55);
  vec3 Ll = normalize(-uRight * 0.85 + uUp * 0.25 + uFwd * 0.5);
  float rimR = pow(clamp(dot(n, Lr), 0.0, 1.0), 2.0);
  float rimL = pow(clamp(dot(n, Ll), 0.0, 1.0), 2.5);
  col += vec3(0.62, 0.80, 1.0) * (fres * (0.55 + 1.9 * rimR) + 0.05 * rimR);
  col += vec3(0.20, 0.42, 1.0) * (fres * 1.1 * rimL + 0.03 * rimL);
  // a large soft source, upper left of camera: gives the form a slow gradient
  vec3 Lk = normalize(-uRight * 0.55 + uUp * 0.75 - uFwd * 0.35);
  float kd = clamp(dot(n, Lk) * 0.5 + 0.5, 0.0, 1.0);
  col += vec3(0.014, 0.024, 0.052) * kd * kd * kd;
  vec3 hk = normalize(v + Lk);
  col += vec3(0.42, 0.6, 1.0) * pow(clamp(dot(n, hk), 0.0, 1.0), 18.0) * 0.07;
  // broad glossy highlight from the top box
  vec3 hv = normalize(v + normalize(uUp * 0.9 - uFwd * 0.25 + uRight * 0.2));
  col += vec3(0.5, 0.66, 1.0) * pow(clamp(dot(n, hv), 0.0, 1.0), 42.0) * 0.22;
  // grounding: darken close to the floor
  col *= mix(1.0, smoothstep(-0.01, 0.09, p.y) * 0.75 + 0.25, uFloor);

  // contour slices
  float I = energy(p);
  float gz = sqrt(max(1.0 - n.z * n.z, 0.0));
  float ln = lineOn(p.z, gz, uLineW, px);
  float gl = lineGlow(p.z, gz, uLineW);
  vec3 lc = ramp(I);
  float facing = 0.55 + 0.45 * nv;
  vec3 em = lc * I * (ln * 1.35 + gl * 0.16) * facing;
  if (uYLines > 0.0) {
    float gy = sqrt(max(1.0 - n.y * n.y, 0.0));
    float ly = lineOn(p.y + uSpacing * 0.5, gy, uLineW * 0.7, px);
    em += ramp(I * 0.7) * I * ly * uYLines * facing;
  }
  // the scan front: one hot section where the sheet cuts the surface
  if (uSweepOn > 0.5) {
    float ds = abs(p.z - uSweep) / max(gz, 0.06);
    float core = 1.0 - smoothstep(uLineW * 1.1, uLineW * 1.1 + px * 1.2, ds);
    em += HOT * (core * 3.2 + exp(-ds * ds / (uLineW * uLineW * 60.0)) * 0.55);
  }
  // highlight: the lit zone breathes light into the surface itself
  float hz = hiAt(p);
  em += CYAN * hz * (0.10 + 0.35 * fres);
  // contact patches glow when seen from below (floor off)
  if (uFloor < 0.5 && p.y < 0.0045 && n.y < -0.9) {
    em += mix(COBALT, CYAN, 0.6) * 0.42 + HOT * ln * 0.6;
  }
  if (cap) {
    // the cut face of a section: a bright rim, then the distance field drawn as faint rings
    float din = max(-vol(p), 0.0);
    float edge = exp(-din / 0.006);
    float rings = 1.0 - smoothstep(uLineW * 0.5, uLineW * 0.5 + px * 1.2, abs(fract(din / uSpacing + 0.5) - 0.5) * uSpacing);
    col = vec3(0.004, 0.006, 0.012);
    em = HOT * edge * uCapRim + ramp(uBase) * rings * uCapRings + COBALT * 0.03;
  }
  // the far wall of each slice, seen through the body
  if (!refl && !cap && uThrough > 0.0) {
    float tt = 0.006;
    bool out_ = false;
    for (int i = 0; i < 48; i++) {
      float d = map(p + rd * tt);
      if (d > 0.0) { out_ = true; break; }
      tt += max(-d, 0.0025) * 0.95;
    }
    if (out_) {
      vec3 q = p + rd * tt;
      vec3 nq = normalAt(q);
      float gq = sqrt(max(1.0 - nq.z * nq.z, 0.0));
      float Iq = energy(q);
      float lq = lineOn(q.z, gq, uLineW * 1.15, px * 1.6);
      float fq = 1.0 - smoothstep(uFade0, uFade1, q.y);
      float seen = exp(-tt * 2.2) * (0.35 + 0.65 * nv);
      em += ramp(Iq * 0.8) * Iq * lq * uThrough * seen * fq;
      if (uSweepOn > 0.5) {
        float ds = abs(q.z - uSweep) / max(gq, 0.06);
        em += HOT * (1.0 - smoothstep(uLineW * 1.1, uLineW * 1.1 + px * 2.0, ds)) * uThrough * seen * 1.6 * fq;
      }
    }
  }
  col += em;
  float alpha = 1.0 - smoothstep(uFade0, uFade1, p.y);
  if (refl) col *= 0.9;
  return vec4(col, alpha);
}

uniform vec3 uFwd0; uniform float uHaze;
vec3 bokeh(vec3 rd){
  float z = dot(rd, uFwd0);
  if (z < 0.05) return vec3(0);
  vec2 uv = vec2(dot(rd, uRight), dot(rd, uUp)) / (z * uTanHalf);
  vec3 c = vec3(0);
  for (int i = 0; i < 40; i++) {
    if (i >= uBkN) break;
    vec4 b = uBk[i];
    float d = length(uv - b.xy);
    float disc = 1.0 - smoothstep(b.z * 0.93, b.z, d);
    float edge = smoothstep(b.z * 0.72, b.z * 0.95, d) * disc;
    c += uBkCol[i] * b.w * (disc * 0.7 + edge * 0.45);
  }
  return c;
}
vec3 sky(vec3 rd){
  float hz = exp(-abs(rd.y) * 16.0);
  return (vec3(0.0008, 0.0011, 0.0024) + vec3(0.003, 0.008, 0.026) * hz * uHaze) * uSky;
}
vec3 background(vec2 uv, vec3 rd){
  if (uMode > 0.5) return vec3(0.16, 0.17, 0.19);
  return sky(rd) + bokeh(rd);
}

float ringLine(float r, float R, float w, float px){
  return 1.0 - smoothstep(w * 0.5, w * 0.5 + px * 1.2, abs(r - R));
}

/* A soft terrain for the contour-field stage scene: three hills and a slow ripple. */
float fieldH(vec2 p){
  vec2 a = p - vec2(-0.42, 0.06), b = p - vec2(0.50, -0.30), c = p - vec2(0.16, 0.62), d = p - vec2(-0.95, -0.55);
  float h = 0.95 * exp(-dot(a, a) / 0.15) + 0.72 * exp(-dot(b, b) / 0.10) + 0.58 * exp(-dot(c, c) / 0.21) + 0.5 * exp(-dot(d, d) / 0.3);
  return h + 0.07 * sin(p.x * 4.6 + 1.0) * sin(p.y * 3.9 - 0.5) * exp(-dot(p, p) / 1.2);
}

vec3 floorShade(vec3 p, vec3 rd, float t, vec2 uv){
  if (uMode > 0.5) return vec3(0.22, 0.23, 0.25) * (0.6 + 0.4 * smoothstep(0.0, 0.08, volFar(vec3(p.x, 0.02, p.z))));
  float px = pxAt(t) / max(-rd.y, 0.05);
  vec2 c0 = uBeaconOn > 0.5 ? vec2(0.0) : vec2(-0.01, 0.47);
  float r = length(p.xz - c0);
  float fall = exp(-r * r / 1.1);
  vec3 c = vec3(0.0022, 0.003, 0.006) * fall;
  // mirror: horizon haze, then the subject
  vec3 rr = vec3(rd.x, -rd.y, rd.z);
  float fr = 0.04 + 0.96 * pow(1.0 - clamp(-rd.y, 0.0, 1.0), 5.0);
  c += sky(rr) * fr * 0.8 + bokeh(rr) * (0.16 + 0.5 * fr);
  if (uBeaconOn < 0.5) {
    float tr = march(p + vec3(0, 0.0008, 0), rr);
    if (tr > 0.0) {
      vec3 q = p + rr * tr;
      vec4 s = shadeFoot(q, rr, t + tr, true);
      float k = (0.10 + 0.5 * fr) * exp(-q.y * 5.5) * s.a;
      c = mix(c, s.rgb, clamp(k, 0.0, 1.0));
    }
    // light the lines spill on the floor
    float d = volFar(vec3(p.x, 0.03, p.z));
    float I = energy(vec3(p.x, 0.03, p.z));
    c += ramp(I) * I * 0.05 * exp(-max(d, 0.0) * 13.0) * smoothstep(-0.03, 0.02, d);
    c *= 0.35 + 0.65 * smoothstep(-0.005, 0.07, d);
    if (uRing > 0.0) {
      float a1 = ringLine(r, 0.70, 0.0045, px);
      float a2 = ringLine(r, 0.755, 0.0016, px);
      float g1 = exp(-pow((r - 0.70) / 0.03, 2.0));
      c += (CYAN * a1 * 1.5 + COBALT * (a2 * 0.8 + g1 * 0.10)) * uRing;
    }
    if (uSweepOn > 0.5) {
      float ds = abs(p.z - uSweep);
      float ex = smoothstep(0.62, 0.30, abs(p.x + 0.01));
      c += HOT * (1.0 - smoothstep(0.0016, 0.0016 + px * 1.2, ds)) * ex * 0.9;
      c += CYAN * exp(-ds * ds / 0.0009) * ex * 0.05;
    }
  } else if (uField > 0.5) {
    // stage scene: a contour field, the iso-lines of a soft terrain drawn on the floor
    float e = 0.004;
    float f = fieldH(p.xz);
    vec2 g = vec2(fieldH(p.xz + vec2(e, 0.0)) - fieldH(p.xz - vec2(e, 0.0)), fieldH(p.xz + vec2(0.0, e)) - fieldH(p.xz - vec2(0.0, e))) / (2.0 * e);
    float gl = max(length(g), 0.02);
    float st = 0.05;
    float k = f / st;
    float dl = abs(fract(k + 0.5) - 0.5) * st / gl;
    float major = step(abs(fract(floor(k + 0.5) / 4.0 + 0.5) - 0.5), 0.126);
    float w = 0.0026 * (1.0 + 0.5 * major);
    float ln = 1.0 - smoothstep(w * 0.5, w * 0.5 + px * 1.2, dl);
    float halo = exp(-dl * dl / (w * w * 14.0));
    float I = 0.45 + 1.7 * f;
    float reach = exp(-dot(p.xz, p.xz) / 2.6);
    c += ramp(I) * (ln * (0.9 + 0.9 * major) + halo * 0.10) * (0.35 + 0.65 * smoothstep(0.02, 0.5, f)) * smoothstep(0.035, 0.11, f) * reach * uRings;
    c += COBALT * f * 0.012 * reach;
  } else {
    // stage scene: three beacons, each a set of expanding rings
    for (int i = 0; i < 3; i++) {
      vec3 b = uBeacon[i];
      float rb = length(p.xz - b.xy);
      float core = exp(-rb * rb / 0.0007);
      float rings = 0.0;
      for (int k = 1; k <= 5; k++) {
        float R = 0.085 * float(k) + uPulse * 0.085;
        float w = 0.0030;
        float fadeR = exp(-R * 2.6);
        rings += ringLine(rb, R, w, px) * fadeR + exp(-pow((rb - R) / 0.012, 2.0)) * 0.10 * fadeR;
      }
      vec3 bc = mix(COBALT, CYAN, 0.75);
      c += (HOT * core * 2.4 * uBeam + bc * rings * 1.6 * uRings + COBALT * exp(-rb * rb / 0.05) * 0.06) * b.z;
    }
  }
  return c;
}

void main(){
  vec2 uv = (gl_FragCoord.xy + uJitter - 0.5 * uRes) / (0.5 * uRes.y);
  vec3 ro, rd;
  if (uOrtho > 0.0) { // parallel rays: the finder bases, so pixels map to model units exactly
    ro = uEye + (uv.x * uRight + uv.y * uUp) * uOrtho;
    rd = normalize(uFwd0);
  } else {
    vec3 dir = uFwd + uv.x * uTanHalf * uRight + uv.y * uTanHalf * uUp;
    vec3 pf = uEye + dir * uFocus;
    ro = uEye + uLens.x * uRight + uLens.y * uUp;
    rd = normalize(pf - ro);
  }

  float tFoot = uBeaconOn > 0.5 ? -1.0 : march(ro, rd);
  float tFloor = (uFloor > 0.5 && rd.y < -1e-4 && ro.y > 0.0) ? -ro.y / rd.y : -1.0;
  vec3 col;
  float tHit = 1e5;
  vec3 behind;
  if (tFloor > 0.0) behind = floorShade(ro + rd * tFloor, rd, tFloor, uv);
  else behind = background(uv, rd);
  if (uBeaconOn > 0.5 && uField < 0.5 && uBeam > 0.0 && tFloor > 0.0) {
    // beams of light standing on each beacon
    for (int i = 0; i < 3; i++) {
      vec3 b = uBeacon[i];
      vec2 oc = ro.xz - b.xy; vec2 d2 = rd.xz;
      float tt = -dot(oc, d2) / dot(d2, d2);
      vec3 q = ro + rd * tt;
      float dist = length(q.xz - b.xy);
      if (tt > 0.0 && q.y > 0.0) behind += mix(CYAN, HOT, 0.5) * exp(-dist * dist / 0.000018) * exp(-q.y * 5.0) * 1.3 * b.z * uBeam;
    }
  }
  if (tFoot > 0.0 && (tFloor < 0.0 || tFoot < tFloor)) {
    vec3 p = ro + rd * tFoot;
    vec4 s = shadeFoot(p, rd, tFoot, false);
    col = mix(behind, s.rgb, s.a);
    tHit = tFoot;
  } else {
    col = behind;
    if (tFloor > 0.0) tHit = tFloor;
  }
  // the light sheet, seen edge-on in the air around the subject
  if (uSweepOn > 0.5 && uMode < 0.5 && abs(rd.z) > 1e-4) {
    float ts = (uSweep - ro.z) / rd.z;
    if (ts > 0.0 && ts < tHit) {
      vec3 q = ro + rd * ts;
      if (q.y > 0.0 || uFloor < 0.5) {
        float d = volFar(q);
        float m = exp(-max(d, 0.0) * 16.0) * (1.0 - smoothstep(uFade0, uFade1, q.y));
        col += CYAN * m * 0.16 + COBALT * exp(-max(d, 0.0) * 24.0) * 0.06 * (1.0 - smoothstep(0.3, 0.7, q.y));
      }
    }
  }
  o = vec4(col * uWeight, 1.0);
}`;

const DOWN = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec2 uTexel; uniform float uThresh;
out vec4 o;
vec3 pre(vec3 c){ float l = max(c.r, max(c.g, c.b)); return c * smoothstep(uThresh, uThresh * 2.5 + 0.001, l); }
void main(){
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec3 c = pre(texture(uTex, uv + uTexel * vec2(-0.5, -0.5)).rgb) + pre(texture(uTex, uv + uTexel * vec2(0.5, -0.5)).rgb)
         + pre(texture(uTex, uv + uTexel * vec2(-0.5, 0.5)).rgb) + pre(texture(uTex, uv + uTexel * vec2(0.5, 0.5)).rgb);
  o = vec4(c * 0.25, 1.0);
}`;

const GAUSS = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec2 uStep;
out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy / vec2(textureSize(uTex, 0));
  vec3 c = texture(uTex, uv).rgb * 0.1964825501511404;
  c += (texture(uTex, uv + uStep * 1.411764705882353).rgb + texture(uTex, uv - uStep * 1.411764705882353).rgb) * 0.2969069646728344;
  c += (texture(uTex, uv + uStep * 3.2941176470588234).rgb + texture(uTex, uv - uStep * 3.2941176470588234).rgb) * 0.09447039785044732;
  c += (texture(uTex, uv + uStep * 5.176470588235294).rgb + texture(uTex, uv - uStep * 5.176470588235294).rgb) * 0.010381362401148057;
  o = vec4(c, 1.0);
}`;

const FINAL = `#version 300 es
precision highp float;
uniform sampler2D uTex, uB1, uB2, uB3; uniform vec2 uRes; uniform float uExposure, uBloom, uVignette, uMode, uGrain;
uniform vec3 uStage;   // light added under everything so that black lands exactly on the stage colour
out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 c = texture(uTex, uv).rgb;
  if (uMode < 0.5) {
    vec3 b = texture(uB1, uv).rgb * 0.5 + texture(uB2, uv).rgb * 0.8 + texture(uB3, uv).rgb * 1.0;
    c += b * uBloom;
    vec2 q = uv - 0.5; q.x *= uRes.x / uRes.y * 0.72;
    c *= mix(1.0, smoothstep(0.95, 0.25, length(q)), uVignette);
    c += uStage;
    c = 1.0 - exp(-c * uExposure);
  }
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * uGrain;
  o = vec4(c, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n'));
  return s;
}
function program(gl, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    const name = info.name.replace(/\[0\]$/, '');
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

const halton = (i, b) => {
  let f = 1;
  let r = 0;
  while (i > 0) {
    f /= b;
    r += f * (i % b);
    i = Math.floor(i / b);
  }
  return r;
};
const norm = (v) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* Background lights: fixed in the room, so they drift across the frame as the camera moves. */
function bokehField(seed = 7) {
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const out = [];
  // a ring array of lamps, like an out-of-focus theatre light, high behind the subject
  const addCluster = (az, el, n, spread, size, inten, warm) => {
    for (let i = 0; i < n; i++) {
      const ring = i < n * 0.4 ? 0.45 : 1;
      const a = (i / n) * Math.PI * 2 * (ring < 1 ? 2.5 : 1) + rnd() * 0.5;
      const dAz = Math.cos(a) * spread * ring * (0.8 + rnd() * 0.3);
      const dEl = Math.sin(a) * spread * 0.62 * ring * (0.8 + rnd() * 0.3);
      const A = ((az + dAz) * Math.PI) / 180;
      const E = ((el + dEl) * Math.PI) / 180;
      const w = rnd();
      const col = w < warm ? [1.0, 0.5, 0.16] : w < warm + 0.3 ? [0.45, 0.8, 1.0] : [0.12, 0.34, 1.0];
      out.push({ dir: [Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)], size: size * (0.7 + rnd() * 0.7), inten: inten * (0.45 + rnd() * 0.9), col });
    }
  };
  return { addCluster, out };
}

export async function createRenderer(canvas, { volume = '../.cache/foot-vol' } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, alpha: false });
  if (!gl) throw new Error('WebGL2 unavailable');
  const floatOK = !!gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('OES_texture_float_linear');
  const meta = await (await fetch(`${volume}.json`)).json();
  const data = new Float32Array(await (await fetch(`${volume}.bin`)).arrayBuffer());
  const vol = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, vol);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R16F, meta.n[0], meta.n[1], meta.n[2], 0, gl.RED, gl.FLOAT, data);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, v);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const scene = program(gl, SCENE);
  const down = program(gl, DOWN);
  const gauss = program(gl, GAUSS);
  const fin = program(gl, FINAL);

  let targets = null;
  const makeTarget = (w, h) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, floatOK ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, floatOK ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h };
  };
  const ensureTargets = (w, h) => {
    if (targets && targets.w === w && targets.h === h) return;
    targets = { w, h, acc: makeTarget(w, h), lv: [] };
    for (let i = 1; i <= 3; i++) {
      const lw = Math.max(1, w >> i);
      const lh = Math.max(1, h >> i);
      targets.lv.push({ a: makeTarget(lw, lh), b: makeTarget(lw, lh) });
    }
  };

  function render(P) {
    const w = P.w || 1600;
    const h = P.h || 900;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ensureTargets(w, h);
    const az = ((P.az ?? 40) * Math.PI) / 180;
    const el = ((P.el ?? 14) * Math.PI) / 180;
    const dist = P.dist ?? 3.4;
    const target = P.target ?? [0, 0.26, 0.47];
    const eye = [target[0] + dist * Math.sin(az) * Math.cos(el), target[1] + dist * Math.sin(el), target[2] + dist * Math.cos(az) * Math.cos(el)];
    const fwd = norm([target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]]);
    let upRef = P.up ?? [0, 1, 0];
    let right = norm(cross(fwd, upRef));
    let up = cross(right, fwd);
    if (P.roll) {
      const c = Math.cos((P.roll * Math.PI) / 180);
      const s = Math.sin((P.roll * Math.PI) / 180);
      const r2 = right.map((x, i) => x * c + up[i] * s);
      up = up.map((x, i) => x * c - right[i] * s);
      right = r2;
    }
    const tanHalf = Math.tan((((P.fov ?? 26) * Math.PI) / 180) * 0.5);
    // optional lens shift: move the subject off-centre without changing perspective
    const shift = P.shift ?? [0, 0];
    const fwdS = [0, 1, 2].map((i) => fwd[i] + shift[0] * tanHalf * right[i] + shift[1] * tanHalf * up[i]);
    const focus = P.focus ?? dist;
    const aperture = P.aperture ?? 0;
    const N = P.samples ?? 8;

    gl.useProgram(scene.p);
    const u = scene.u;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_3D, vol);
    gl.uniform1i(u.uVol, 0);
    gl.uniform3fv(u.uBMin, meta.min);
    gl.uniform3fv(u.uBMax, meta.max);
    gl.uniform1f(u.uVoxel, meta.h);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform3fv(u.uEye, eye);
    gl.uniform3fv(u.uRight, right);
    gl.uniform3fv(u.uUp, up);
    gl.uniform3fv(u.uFwd, fwdS);
    gl.uniform3fv(u.uFwd0, fwd);
    gl.uniform1f(u.uHaze, P.haze ?? 1);
    gl.uniform1f(u.uOrtho, P.ortho ?? 0);
    gl.uniform1f(u.uSky, P.sky ?? 1);
    gl.uniform1f(u.uBeam, P.beam ?? 1);
    gl.uniform1f(u.uField, P.field ? 1 : 0);
    gl.uniform1f(u.uRings, P.rings ?? 1);
    gl.uniform1f(u.uCapRim, P.capRim ?? 1.6);
    gl.uniform1f(u.uCapRings, P.capRings ?? 0);
    gl.uniform1f(u.uTanHalf, tanHalf);
    gl.uniform1f(u.uFocus, focus);
    gl.uniform1f(u.uWeight, 1 / N);
    gl.uniform1f(u.uSweep, P.sweep ?? 0.5);
    gl.uniform1f(u.uSweepOn, P.sweepOn === false ? 0 : 1);
    gl.uniform1f(u.uSpacing, P.spacing ?? 0.022);
    gl.uniform1f(u.uLineW, P.lineW ?? 0.0025);
    gl.uniform1f(u.uCutY, P.cutY ?? 2);
    gl.uniform1f(u.uFade0, P.fade0 ?? 0.5);
    gl.uniform1f(u.uFade1, P.fade1 ?? 0.8);
    gl.uniform1f(u.uFloor, P.floor === false ? 0 : 1);
    gl.uniform1f(u.uMode, P.mode ?? 0);
    gl.uniform1f(u.uYLines, P.yLines ?? 0);
    gl.uniform1f(u.uRing, P.ring ?? 1);
    gl.uniform1f(u.uPulse, P.pulse ?? 0);
    gl.uniform1f(u.uBase, P.base ?? 0.74);
    gl.uniform1f(u.uDebug, P.debug ?? 0);
    gl.uniform1f(u.uHiGain, P.hiGain ?? 3.2);
    gl.uniform1f(u.uThrough, P.through ?? 0.3);
    const hi = P.hi ?? [0, 0, 0, 0];
    gl.uniform4fv(u.uHi, hi);
    gl.uniform3fv(u.uHiScale, P.hiScale ?? [1, 1, 1]);
    // beacons
    gl.uniform1f(u.uBeaconOn, P.beacons || P.field ? 1 : 0);
    const bc = new Float32Array(9);
    if (P.beacons) P.beacons.forEach((b, i) => bc.set(b, i * 3));
    gl.uniform3fv(u.uBeacon, bc);
    // bokeh
    const bk = new Float32Array(160);
    const bkc = new Float32Array(120);
    let n = 0;
    if (P.bokeh !== false) {
      const field = bokehField(P.bokehSeed ?? 7);
      const va = P.bokehAz ?? (P.az ?? 40) - 52;
      for (const c of P.bokehClusters ?? DEFAULT_CLUSTERS) field.addCluster(c[0] + va, ...c.slice(1));
      for (const b of field.out) {
        const z = dot(b.dir, fwd);
        if (z < 0.2 || n >= 40) continue;
        const x = dot(b.dir, right) / z / tanHalf;
        const y = dot(b.dir, up) / z / tanHalf;
        if (Math.abs(x - shift[0]) > (w / h) * 1.5 || Math.abs(y - shift[1]) > 1.6) continue;
        bk.set([x, y, b.size / tanHalf / 4, b.inten * (P.bokehGain ?? 1)], n * 4);
        bkc.set(b.col, n * 3);
        n++;
      }
    }
    gl.uniform4fv(u.uBk, bk);
    gl.uniform3fv(u.uBkCol, bkc);
    gl.uniform1i(u.uBkN, n);

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.acc.fb);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = 0; i < N; i++) {
      const jx = N > 1 ? halton(i + 1, 2) - 0.5 : 0;
      const jy = N > 1 ? halton(i + 1, 3) - 0.5 : 0;
      const r = Math.sqrt(halton(i + 1, 5)) * aperture;
      const a = halton(i + 1, 7) * Math.PI * 2;
      gl.uniform2f(u.uJitter, jx, jy);
      gl.uniform2f(u.uLens, N > 1 ? r * Math.cos(a) : 0, N > 1 ? r * Math.sin(a) : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);

    // bloom pyramid
    let src = targets.acc;
    for (let i = 0; i < 3; i++) {
      const L = targets.lv[i];
      gl.useProgram(down.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, L.a.fb);
      gl.viewport(0, 0, L.a.w, L.a.h);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform1i(down.u.uTex, 0);
      gl.uniform2f(down.u.uTexel, 1 / L.a.w, 1 / L.a.h);
      gl.uniform1f(down.u.uThresh, i === 0 ? (P.bloomThresh ?? 0.55) : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(gauss.p);
      for (let pass = 0; pass < (i === 2 ? 2 : 1); pass++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, L.b.fb);
        gl.bindTexture(gl.TEXTURE_2D, L.a.tex);
        gl.uniform1i(gauss.u.uTex, 0);
        gl.uniform2f(gauss.u.uStep, 1 / L.a.w, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, L.a.fb);
        gl.bindTexture(gl.TEXTURE_2D, L.b.tex);
        gl.uniform2f(gauss.u.uStep, 0, 1 / L.a.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      src = L.a;
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(fin.p);
    const f = fin.u;
    [targets.acc.tex, targets.lv[0].a.tex, targets.lv[1].a.tex, targets.lv[2].a.tex].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    });
    gl.uniform1i(f.uTex, 0);
    gl.uniform1i(f.uB1, 1);
    gl.uniform1i(f.uB2, 2);
    gl.uniform1i(f.uB3, 3);
    gl.uniform2f(f.uRes, w, h);
    const exposure = P.exposure ?? 1.25;
    // P.stage: an sRGB colour (0..1) that pure black must land on after the tone curve
    gl.uniform3fv(f.uStage, (P.stage ?? [0, 0, 0]).map((v) => -Math.log(1 - Math.pow(v, 2.2)) / exposure));
    gl.uniform1f(f.uGrain, P.grain ?? 1);
    gl.uniform1f(f.uExposure, exposure);
    gl.uniform1f(f.uBloom, P.bloom ?? 0.42);
    gl.uniform1f(f.uVignette, P.vignette ?? 0.6);
    gl.uniform1f(f.uMode, P.mode ?? 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  }

  return { render, gl, floatOK, meta };
}

/* az, el (degrees, world), count, spread (degrees), size, intensity, warm share */
export const DEFAULT_CLUSTERS = [
  [-128, 3.2, 9, 5, 0.05, 0.045, 0.16],
  [-150, 2.4, 6, 6, 0.04, 0.035, 0.1],
  [-100, 2.8, 6, 6, 0.045, 0.035, 0.1],
  [-172, 3, 6, 6, 0.045, 0.04, 0.16],
  [-76, 2.6, 6, 6, 0.04, 0.035, 0.1],
  [-125, 14, 8, 10, 0.07, 0.05, 0.12],
  [-160, 12, 6, 9, 0.06, 0.04, 0.1],
  [-92, 13, 6, 9, 0.06, 0.04, 0.1],
];
