/* Shared pieces for the modality simulators: phantom loading, tissue classes and their physical
 * properties per modality, seeded noise, plane geometry, small image filters and PNG output.
 *
 * Units: model units (foot length L = 1 = 260 mm) for positions, millimetres for physical sizes.
 */
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, '..'); // media/imaging
export const L_MM = 260;
export const MM = 1 / L_MM; // one millimetre in model units

const require = createRequire(join(ROOT, '..', '..', 'package.json'));
export const sharp = require('sharp');

/* ---------- phantom ---------- */

export const PHANTOM_REAL = join(ROOT, 'phantom', 'index.mjs');

/** Path of the phantom module (IMAGING_PHANTOM overrides it, e.g. for a test phantom). */
export function phantomPath() {
  if (process.env.IMAGING_PHANTOM) return process.env.IMAGING_PHANTOM;
  if (!existsSync(PHANTOM_REAL)) throw new Error(`phantom not found at ${PHANTOM_REAL}`);
  return PHANTOM_REAL;
}

const phantomCache = new Map();
/** Load the phantom module and build the phantom for a state (memoised per state). */
export async function loadPhantom(state = {}) {
  const path = phantomPath();
  const mod = await import(pathToFileURL(path).href);
  const key = path + '|' + stableStringify(state);
  if (!phantomCache.has(key)) phantomCache.set(key, mod.makePhantom(state));
  return { mod, phantom: phantomCache.get(key), path, tissues: tissueTable(mod.TISSUES) };
}

export function stableStringify(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
}

/* ---------- tissue classes ---------- */

/** Canonical tissue classes the simulators know. Phantom tissue names are mapped onto these. */
export const CLASSES = [
  'air', 'skin', 'fat', 'fatpad', 'muscle', 'tendon', 'ligament', 'fascia', 'cortical', 'cancellous',
  'cartilage', 'fluid', 'nerve', 'artery', 'vein', 'nailplate', 'nailbed', 'nailmatrix', 'nailfold',
  'marrowedema', 'edema', 'tendinosis', 'neuroma', 'bursa', 'osteophyte', 'fracture', 'callusimm',
  'callusmat', 'metal', 'scar', 'septum', 'plate', 'marrow', 'sheath', 'bursanormal', 'keratin', 'granulation',
  'slough', 'eschar', 'pus',
];

const PATTERNS = [
  ['air', /^(air|background|outside|none|gas)$/],
  ['marrowedema', /marrow.?edema|bone.?edema|bme|osteomyel/],
  ['sheath', /sheath/],
  ['bursanormal', /^bursa$/],
  ['keratin', /hyperkerat|keratin|callosit/],
  ['granulation', /granulation/],
  ['slough', /slough/],
  ['eschar', /eschar/],
  ['pus', /^pus$|abscess|sinus.?tract/],
  ['skin', /macerat|epithel/],
  ['vein', /lymph/],
  ['callusimm', /callus.*(immature|soft|early)|immature.*callus|soft.?callus/],
  ['callusmat', /callus/],
  ['fracture', /fracture/],
  ['osteophyte', /osteophyte|spur/],
  ['metal', /metal|screw|wire|pin|hardware|implant/],
  ['tendinosis', /tendinosis|tendinopathy/],
  ['neuroma', /neuroma/],
  ['bursa', /burs/],
  ['edema', /edema|oedema|soft.?tissue.?fluid|effusion/],
  ['scar', /scar|granulation/],
  ['nailplate', /nail.?plate/],
  ['nailbed', /nail.?bed|hyponych/],
  ['nailmatrix', /matrix/],
  ['nailfold', /nail.?fold|eponych|cuticle|perionych/],
  ['plate', /plantar.?plate|volar.?plate/],
  ['cortical', /cortic|cortex|compact/],
  ['marrow', /^marrow$|medull|yellow.?marrow/],
  ['cancellous', /cancell|trabec|marrow|spongy|medulla/],
  ['cartilage', /cartilage|chondr/],
  ['fluid', /fluid|synov/],
  ['fatpad', /fat.?pad|plantar.?fat|heel.?pad|kager/],
  ['septum', /septa|septum/],
  ['fat', /fat|adipose|subcut/],
  ['fascia', /fascia|aponeur|retinac/],
  ['ligament', /ligament|capsule/],
  ['tendon', /tendon/],
  ['muscle', /muscle/],
  ['nerve', /nerve/],
  ['artery', /arter/],
  ['vein', /vein|venous/],
  ['artery', /vessel|vascular/],
  ['skin', /skin|epiderm|derm|cutis/],
  ['cortical', /bone/],
  ['nailplate', /nail/],
];

export function classifyTissueName(name) {
  const n = String(name).toLowerCase();
  for (const [cls, re] of PATTERNS) if (re.test(n)) return cls;
  return 'muscle';
}

/** Normalise the phantom's TISSUES export (object map, array of names or array of objects). */
export function tissueTable(T) {
  const names = [];
  const set = (id, name) => { names[id] = name; };
  if (Array.isArray(T)) {
    T.forEach((t, i) => {
      if (typeof t === 'string') set(i, t);
      else if (t && typeof t === 'object') set(t.id ?? i, t.name ?? t.key ?? String(i));
    });
  } else if (T && typeof T === 'object') {
    for (const [k, v] of Object.entries(T)) {
      if (typeof v === 'number') set(v, k);
      else if (v && typeof v === 'object' && typeof v.id === 'number') set(v.id, v.name ?? k);
    }
  }
  const n = Math.max(names.length, 1);
  const cls = new Array(256).fill('muscle');
  for (let i = 0; i < n; i++) if (names[i] !== undefined) cls[i] = classifyTissueName(names[i]);
  cls[0] = names[0] === undefined ? 'air' : cls[0];
  const byName = {};
  names.forEach((nm, i) => { if (nm !== undefined) byName[nm] = i; });
  return { names, cls, byName, count: n };
}

/** Build a 256-entry Float32 lookup from a {class: value} table. */
export function lut(table, tissues, fallback = 0) {
  const out = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const c = tissues.cls[i];
    out[i] = c in table ? table[c] : fallback;
  }
  return out;
}

/* ---------- physical properties ---------- */

/** Linear attenuation at an effective ~35 keV (foot technique, 55-60 kVp), per cm. */
export const XRAY_MU = {
  air: 0, skin: 0.36, fat: 0.21, fatpad: 0.24, septum: 0.34, muscle: 0.34, tendon: 0.37, ligament: 0.37, fascia: 0.37, plate: 0.37,
  cortical: 2.2, cancellous: 0.62, marrow: 0.29, cartilage: 0.37, fluid: 0.33, nerve: 0.34, artery: 0.35, vein: 0.35,
  nailplate: 0.5, nailbed: 0.36, nailmatrix: 0.36, nailfold: 0.36, marrowedema: 0.62, edema: 0.33,
  tendinosis: 0.36, neuroma: 0.35, bursa: 0.33, osteophyte: 2.0, fracture: 0.45, callusimm: 0.55,
  callusmat: 1.3, metal: 25, scar: 0.37,
  sheath: 0.33, bursanormal: 0.3, keratin: 0.42, granulation: 0.34, slough: 0.34, eschar: 0.37, pus: 0.34,
};

/** Hounsfield units. */
export const CT_HU = {
  air: -1000, skin: 40, fat: -100, fatpad: -97, septum: 20, muscle: 50, tendon: 90, ligament: 85, fascia: 85, plate: 85,
  cortical: 1550, cancellous: 300, marrow: -80, cartilage: 100, fluid: 8, nerve: 35, artery: 40, vein: 40,
  nailplate: 160, nailbed: 45, nailmatrix: 45, nailfold: 40, marrowedema: 360, edema: 20, tendinosis: 70,
  neuroma: 45, bursa: 10, osteophyte: 1300, fracture: 120, callusimm: 250, callusmat: 900, metal: 3500, scar: 70,
  sheath: 10, bursanormal: -30, keratin: 110, granulation: 45, slough: 30, eschar: 70, pus: 25,
};

/** MRI: water proton density, water T1/T2 (ms, 1.5 T, fast spin echo) and fat fraction.
 *  Fat itself uses FAT_T1/FAT_T2. Cancellous: trabeculae give no signal, so pd is the marrow share. */
export const FAT_T1 = 290;
export const FAT_T2 = 120;
export const MR = {
  air: [0, 1000, 1, 0],
  skin: [0.7, 700, 35, 0.15],
  fat: [1.0, 1000, 40, 0.97],
  fatpad: [1.0, 1000, 40, 0.96],
  septum: [0.3, 800, 10, 0.1],
  muscle: [0.8, 1100, 35, 0.04],
  tendon: [0.15, 600, 1.5, 0],
  ligament: [0.2, 700, 3, 0.03],
  fascia: [0.15, 600, 2, 0],
  plate: [0.22, 700, 4, 0],
  cortical: [0.05, 1000, 0.6, 0],
  cancellous: [0.97, 1000, 40, 0.9],
  marrow: [0.95, 1000, 40, 0.93],
  cartilage: [0.78, 1050, 42, 0],
  fluid: [1.0, 3200, 1600, 0],
  nerve: [0.75, 1050, 50, 0.2],
  artery: [0.02, 1500, 50, 0], // fast flow: a flow void on spin echo
  vein: [0.85, 1400, 250, 0],
  nailplate: [0.05, 800, 1, 0],
  nailbed: [0.8, 900, 50, 0.05],
  nailmatrix: [0.85, 900, 60, 0],
  nailfold: [0.7, 700, 35, 0.1],
  marrowedema: [0.95, 1500, 120, 0.35],
  edema: [0.95, 2200, 500, 0.15],
  tendinosis: [0.5, 800, 18, 0],
  neuroma: [0.65, 900, 40, 0],
  bursa: [1.0, 3000, 1400, 0],
  osteophyte: [0.4, 1000, 40, 0.6],
  fracture: [0.9, 1800, 200, 0.1],
  callusimm: [0.8, 1300, 80, 0.2],
  callusmat: [0.3, 1000, 20, 0.3],
  metal: [0, 1000, 0.1, 0],
  scar: [0.4, 800, 15, 0],
  sheath: [0.85, 3000, 1200, 0], // a film of synovial fluid
  bursanormal: [0.55, 2000, 400, 0.35], // collapsed bursa: a trace of fluid between fat
  keratin: [0.1, 800, 3, 0],
  granulation: [0.85, 1300, 110, 0.03],
  slough: [0.8, 1800, 160, 0],
  eschar: [0.2, 800, 8, 0],
  pus: [1.0, 1900, 300, 0],
};

/** Ultrasound: base echogenicity (scatter strength 0..1), attenuation (dB/cm/MHz), acoustic
 *  impedance (MRayl) and texture kind. */
export const US = {
  air: [0, 10, 0.0004, 'none'],
  skin: [0.75, 1.2, 1.7, 'skin'],
  fat: [0.12, 0.6, 1.38, 'fat'],
  fatpad: [0.16, 0.6, 1.385, 'fatpad'],
  septum: [0.7, 1.0, 1.65, 'speckle'],
  muscle: [0.2, 1.0, 1.65, 'muscle'],
  tendon: [5.0, 1.5, 1.75, 'fibrillar'],
  ligament: [4.0, 1.5, 1.74, 'fibrillar'],
  fascia: [9.0, 1.5, 1.75, 'fibrillar'],
  plate: [2.5, 1.4, 1.73, 'fibrillar'],
  cortical: [1.0, 20, 7.8, 'bone'],
  cancellous: [0.2, 20, 5, 'bone'],
  marrow: [0.2, 20, 5, 'bone'],
  cartilage: [0.01, 0.6, 1.6, 'none'],
  fluid: [0.0, 0.05, 1.5, 'none'],
  nerve: [0.35, 1.0, 1.66, 'nerve'],
  artery: [0.02, 0.2, 1.6, 'none'],
  vein: [0.02, 0.2, 1.6, 'none'],
  nailplate: [0.6, 3, 2.2, 'speckle'],
  nailbed: [0.3, 1, 1.65, 'speckle'],
  nailmatrix: [0.3, 1, 1.65, 'speckle'],
  nailfold: [0.6, 1.2, 1.7, 'skin'],
  marrowedema: [0.2, 20, 5, 'bone'],
  edema: [0.04, 0.3, 1.55, 'speckle'],
  tendinosis: [0.3, 1.2, 1.68, 'tendinosis'],
  neuroma: [0.12, 0.9, 1.62, 'speckle'],
  bursa: [0.01, 0.05, 1.5, 'none'],
  osteophyte: [1.0, 20, 7.5, 'bone'],
  fracture: [0.3, 2, 2, 'speckle'],
  callusimm: [0.55, 6, 3, 'speckle'],
  callusmat: [0.9, 15, 6, 'bone'],
  metal: [1.0, 50, 45, 'metal'],
  scar: [0.45, 1.2, 1.7, 'speckle'],
  sheath: [0.0, 0.05, 1.5, 'none'],
  bursanormal: [0.06, 0.3, 1.5, 'speckle'],
  keratin: [0.85, 2.5, 1.85, 'skin'],
  granulation: [0.22, 1.0, 1.62, 'speckle'],
  slough: [0.35, 1.0, 1.6, 'speckle'],
  eschar: [0.8, 4, 1.9, 'speckle'],
  pus: [0.07, 0.1, 1.55, 'speckle'],
};

/* ---------- seeded randomness and noise ---------- */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal generator from a uniform source (Box-Muller, cached pair). */
export function gaussian(rand) {
  let spare = null;
  return () => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    let u = 0, v = 0;
    while (u <= 1e-12) u = rand();
    v = rand();
    const m = Math.sqrt(-2 * Math.log(u));
    spare = m * Math.sin(2 * Math.PI * v);
    return m * Math.cos(2 * Math.PI * v);
  };
}

export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** Integer lattice hash to [0, 1). */
function h3(ix, iy, iz, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 2147483647) ^ Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Smooth 3D value noise in [-1, 1]. */
export function vnoise3(x, y, z, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
  const a = h3(ix, iy, iz, seed), b = h3(ix + 1, iy, iz, seed);
  const c = h3(ix, iy + 1, iz, seed), d = h3(ix + 1, iy + 1, iz, seed);
  const e = h3(ix, iy, iz + 1, seed), f = h3(ix + 1, iy, iz + 1, seed);
  const g = h3(ix, iy + 1, iz + 1, seed), h = h3(ix + 1, iy + 1, iz + 1, seed);
  const x1 = a + (b - a) * ux, x2 = c + (d - c) * ux, x3 = e + (f - e) * ux, x4 = g + (h - g) * ux;
  const y1 = x1 + (x2 - x1) * uy, y2 = x3 + (x4 - x3) * uy;
  return (y1 + (y2 - y1) * uz) * 2 - 1;
}

export function fbm3(x, y, z, oct = 3, seed = 0) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise3(x * f, y * f, z * f, seed + i * 17);
    n += a;
    a *= 0.5;
    f *= 2.03;
  }
  return s / n;
}

/** Cellular (Worley) noise: distance to nearest and second nearest feature point, unit cells. */
export function worley3(x, y, z, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  let d1 = 9, d2 = 9;
  for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = ix + i, cy = iy + j, cz = iz + k;
    const px = cx + h3(cx, cy, cz, seed), py = cy + h3(cx, cy, cz, seed + 1), pz = cz + h3(cx, cy, cz, seed + 2);
    const dx = px - x, dy = py - y, dz = pz - z;
    const d = dx * dx + dy * dy + dz * dz;
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return [Math.sqrt(d1), Math.sqrt(d2)];
}

/** Trabecular texture in [0, 1] (1 = bone plate), anisotropic: plates are thin across the
 *  principal stress direction `dir` (unit vector) and long along it. Scale in mm. */
export function trabecular(x, y, z, dir = null, seed = 11) {
  // positions in mm
  const X = x * L_MM, Y = y * L_MM, Z = z * L_MM;
  let a = X, b = Y, c = Z;
  if (dir) {
    // stretch along dir: project the position onto dir and compress that component
    const p = X * dir[0] + Y * dir[1] + Z * dir[2];
    const s = 0.45;
    a = X - dir[0] * p * (1 - s);
    b = Y - dir[1] * p * (1 - s);
    c = Z - dir[2] * p * (1 - s);
  }
  const [f1, f2] = worley3(a / 1.25, b / 1.25, c / 1.25, seed);
  const edge = f2 - f1; // small near cell walls
  const wall = Math.max(0, 1 - edge / 0.22);
  const fine = vnoise3(X / 0.55, Y / 0.55, Z / 0.55, seed + 5) * 0.5 + 0.5;
  return Math.min(1, wall * 0.85 + fine * 0.25);
}

/* ---------- geometry ---------- */

export const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};

/** Rotate vector v about unit axis k by angle a (radians), Rodrigues. */
export function rotate(v, k, a) {
  const c = Math.cos(a), s = Math.sin(a);
  const kv = v3.cross(k, v);
  const d = v3.dot(k, v) * (1 - c);
  return [v[0] * c + kv[0] * s + k[0] * d, v[1] * c + kv[1] * s + k[1] * d, v[2] * c + kv[2] * s + k[2] * d];
}

/** A slice plane: centre point, right and down unit vectors, normal (= right x down), size in mm
 *  and pixel counts. pixelToModel / modelToPixel convert between spaces. */
export function makePlane({ center, u, v, widthMm, heightMm, w, h }) {
  const U = v3.norm(u);
  let V = v3.sub(v, v3.mul(U, v3.dot(v, U)));
  V = v3.norm(V);
  const N = v3.cross(U, V);
  const du = widthMm / w / L_MM, dv = heightMm / h / L_MM;
  return {
    center, u: U, v: V, n: N, widthMm, heightMm, w, h, du, dv,
    pixelMm: widthMm / w,
    pixelToModel(px, py, off = 0) {
      const a = (px + 0.5 - w / 2) * du, b = (py + 0.5 - h / 2) * dv;
      return [center[0] + U[0] * a + V[0] * b + N[0] * off, center[1] + U[1] * a + V[1] * b + N[1] * off, center[2] + U[2] * a + V[2] * b + N[2] * off];
    },
    modelToPixel(p) {
      const d = v3.sub(p, center);
      return [v3.dot(d, U) / du + w / 2 - 0.5, v3.dot(d, V) / dv + h / 2 - 0.5, v3.dot(d, N)];
    },
  };
}

/* Display conventions (section 2 of the spec):
 *   sagittal: anterior to the viewer's left, superior up  -> right = -z, down = -y
 *   axial (ankle, y = const), seen from below: anterior up, lateral (patient's right) on the left -> right = +x, down = -z
 *   coronal (z = const), seen from the front: lateral on the left, superior up -> right = +x, down = -y */
export const ORIENT = {
  sagittal: { u: [0, 0, -1], v: [0, -1, 0] },
  axial: { u: [1, 0, 0], v: [0, 0, -1] },
  coronal: { u: [1, 0, 0], v: [0, -1, 0] },
};

/* ---------- image helpers ---------- */

export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function smoothstep(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

/** Separable Gaussian blur of a Float32 image in place (returns a new array). */
export function blur(img, w, h, sigma) {
  if (sigma <= 0.01) return Float32Array.from(img);
  const r = Math.max(1, Math.ceil(sigma * 3));
  const k = new Float32Array(2 * r + 1);
  let s = 0;
  for (let i = -r; i <= r; i++) { k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma)); s += k[i + r]; }
  for (let i = 0; i < k.length; i++) k[i] /= s;
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const o = y * w;
    for (let x = 0; x < w; x++) {
      let a = 0;
      for (let i = -r; i <= r; i++) { const xx = x + i < 0 ? 0 : x + i >= w ? w - 1 : x + i; a += img[o + xx] * k[i + r]; }
      tmp[o + x] = a;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let a = 0;
      for (let i = -r; i <= r; i++) { const yy = y + i < 0 ? 0 : y + i >= h ? h - 1 : y + i; a += tmp[yy * w + x] * k[i + r]; }
      out[y * w + x] = a;
    }
  }
  return out;
}

/** Anisotropic separable blur (sx along x, sy along y). */
export function blurXY(img, w, h, sx, sy) {
  const a = sx > 0.01 ? blur1(img, w, h, sx, true) : Float32Array.from(img);
  return sy > 0.01 ? blur1(a, w, h, sy, false) : a;
}
function blur1(img, w, h, sigma, horiz) {
  const r = Math.max(1, Math.ceil(sigma * 3));
  const k = new Float32Array(2 * r + 1);
  let s = 0;
  for (let i = -r; i <= r; i++) { k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma)); s += k[i + r]; }
  for (let i = 0; i < k.length; i++) k[i] /= s;
  const out = new Float32Array(w * h);
  if (horiz) {
    for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) { let a = 0; for (let i = -r; i <= r; i++) { const xx = x + i < 0 ? 0 : x + i >= w ? w - 1 : x + i; a += img[o + xx] * k[i + r]; } out[o + x] = a; } }
  } else {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let i = -r; i <= r; i++) { const yy = y + i < 0 ? 0 : y + i >= h ? h - 1 : y + i; a += img[yy * w + x] * k[i + r]; } out[y * w + x] = a; }
  }
  return out;
}

/** Bilinear resample of a Float32 image to a new size. */
export function resize(img, w, h, W, H) {
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const sy = ((y + 0.5) * h) / H - 0.5;
    const y0 = clamp(Math.floor(sy), 0, h - 1), y1 = clamp(y0 + 1, 0, h - 1), fy = clamp(sy - y0, 0, 1);
    for (let x = 0; x < W; x++) {
      const sx = ((x + 0.5) * w) / W - 0.5;
      const x0 = clamp(Math.floor(sx), 0, w - 1), x1 = clamp(x0 + 1, 0, w - 1), fx = clamp(sx - x0, 0, 1);
      const a = img[y0 * w + x0] * (1 - fx) + img[y0 * w + x1] * fx;
      const b = img[y1 * w + x0] * (1 - fx) + img[y1 * w + x1] * fx;
      out[y * W + x] = a * (1 - fy) + b * fy;
    }
  }
  return out;
}

/** Area-average downsample by an integer factor. */
export function downsample(img, w, h, f) {
  const W = Math.floor(w / f), H = Math.floor(h / f);
  const out = new Float32Array(W * H);
  const inv = 1 / (f * f);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0;
    for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) s += img[(y * f + j) * w + x * f + i];
    out[y * W + x] = s * inv;
  }
  return out;
}

export function percentile(img, p, mask = null) {
  const vals = [];
  for (let i = 0; i < img.length; i++) if (!mask || mask[i]) vals.push(img[i]);
  if (!vals.length) return 0;
  vals.sort((a, b) => a - b);
  return vals[Math.min(vals.length - 1, Math.max(0, Math.floor(p * (vals.length - 1))))];
}

/** Write a Float32 image in [0, 1] as 8-bit (or 16-bit) grayscale PNG. */
export async function writeGray(file, img, w, h, { bits = 8 } = {}) {
  mkdirSync(dirname(file), { recursive: true });
  if (bits === 16) {
    const buf = new Uint16Array(w * h);
    for (let i = 0; i < w * h; i++) buf[i] = Math.round(clamp(img[i], 0, 1) * 65535);
    await sharp(Buffer.from(buf.buffer), { raw: { width: w, height: h, channels: 1, premultiplied: false } })
      .toColourspace('grey16').png({ compressionLevel: 9 }).toFile(file);
    return;
  }
  const buf = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) buf[i] = Math.round(clamp(img[i], 0, 1) * 255);
  await sharp(buf, { raw: { width: w, height: h, channels: 1 } }).png({ compressionLevel: 9 }).toFile(file);
}

/** Write an RGB Float32 image (interleaved, values 0..1) as PNG. */
export async function writeRGB(file, img, w, h) {
  mkdirSync(dirname(file), { recursive: true });
  const buf = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h * 3; i++) buf[i] = Math.round(clamp(img[i], 0, 1) * 255);
  await sharp(buf, { raw: { width: w, height: h, channels: 3 } }).png({ compressionLevel: 9 }).toFile(file);
}

export function pad3(i) { return String(i).padStart(3, '0'); }
