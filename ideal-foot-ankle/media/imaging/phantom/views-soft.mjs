#!/usr/bin/env node
/* Review pictures of the soft-tissue layer (spec 11.3; colours spec 11.4): labelled colour sections
 * (axial ankle, coronal foot, sagittal rays, Achilles and tarsal tunnel), per-system glass-foot
 * projections, nail unit sections, and one contact sheet.
 *
 *   node media/imaging/phantom/views-soft.mjs [--out DIR] [--only name]
 *
 * Review pictures only: numbers and legends are drawn into these debug views (spec 1.2).
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { makePhantom, TISSUES, TISSUE_LIST, MM } from './index.mjs';

const require = createRequire('/home/user/Project/ideal-foot-ankle/package.json');
const sharp = require('sharp');
const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const OUT = arg('out', join(import.meta.dirname, '..', '.cache', 'reports', 'soft'));
const ONLY = arg('only', null);
mkdirSync(OUT, { recursive: true });

const ph = makePhantom({});
const T = TISSUES;
const lmk = ph.landmarks;
const at = (n) => lmk[n].map((v) => v / MM);
const structById = new Map(ph.structures.map((s, i) => [s.id, { ...s, index: i }]));
const sIndex = (id) => (id && structById.has(id) ? structById.get(id).index : -1);

/* ---------- atlas colours (spec 11.4, desaturated for a dark stage) ---------- */
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const TC = {};
const setC = (key, h) => { TC[T[key]] = hex(h); };
[['air', '#0b0d12'], ['skin', '#c49a84'], ['fat', '#eadfc0'], ['fatPad', '#e3d2a8'], ['septum', '#a99b80'], ['muscle', '#a5645d'],
  ['tendon', '#dfe6ee'], ['ligament', '#c8d3de'], ['fascia', '#b4c1cd'], ['retinaculum', '#b4c1cd'], ['plantarPlate', '#9fb2c6'],
  ['cortical', '#f6efda'], ['cancellous', '#cdb98c'], ['marrow', '#d9bf84'], ['cartilage', '#a3b6c6'], ['jointFluid', '#5b8fc8'],
  ['nerve', '#e0c050'], ['artery', '#c25048'], ['vein', '#4a68a8'], ['vessel', '#c25048'], ['lymphatic', '#6aa86a'],
  ['tendonSheath', '#78a8d4'], ['bursa', '#6496cc'], ['nailPlate', '#f4efe0'], ['nailBed', '#d58a8a'], ['nailMatrix', '#b8607e'], ['nailFold', '#c99682'],
  ['edema', '#7fd0ea'], ['tendinosis', '#d6a35c'], ['neuroma', '#f4e23a'], ['bursalFluid', '#3f90ff'], ['osteophyte', '#ffffff'],
  ['fractureLine', '#ff3a30'], ['callusImmature', '#c8c090'], ['callusMature', '#e8e0b8'], ['scar', '#8c6c66'], ['metal', '#9aa6b8'], ['hyperkeratosis', '#f0d27a'],
].forEach(([k, h]) => setC(k, h));
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };
function colourOf(t, sid) {
  const c = TC[t] || [255, 0, 255];
  if (t === T.muscle && sid) { const f = 0.88 + 0.22 * hash(sid); return c.map((v) => Math.min(255, v * f)); }
  return c;
}
const SYS_COLOUR = { tendon: '#e9eef4', tendonSheath: '#78a8d4', retinaculum: '#a9b9c9', fascia: '#a9b9c9', ligament: '#c0cedc', muscle: '#b86f66', nerve: '#e8c84e', artery: '#d0564c', vein: '#5878bc', bursa: '#6496cc', fat: '#e3d2a8', nail: '#f0d8c8' };

/* ---------- labels: numbered markers at the deepest in-region pixel, and a legend ---------- */
function labelSpots(lab, W, H, minPx) {
  const D = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) D[i] = lab[i] < 0 ? 0 : 1e9;
  const same = (i, j) => lab[i] === lab[j];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!D[i]) continue;
    let d = D[i];
    if (x > 0) d = Math.min(d, same(i, i - 1) ? D[i - 1] + 1 : 1);
    if (y > 0) d = Math.min(d, same(i, i - W) ? D[i - W] + 1 : 1);
    if (x === 0 || y === 0) d = Math.min(d, 1);
    D[i] = d;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x;
    if (!D[i]) continue;
    let d = D[i];
    if (x < W - 1) d = Math.min(d, same(i, i + 1) ? D[i + 1] + 1 : 1);
    if (y < H - 1) d = Math.min(d, same(i, i + W) ? D[i + W] + 1 : 1);
    if (x === W - 1 || y === H - 1) d = Math.min(d, 1);
    D[i] = d;
  }
  const best = new Map();
  for (let i = 0; i < W * H; i++) {
    const s = lab[i];
    if (s < 0) continue;
    const b = best.get(s);
    if (!b) best.set(s, { i, d: D[i], n: 1 });
    else { b.n++; if (D[i] > b.d) { b.d = D[i]; b.i = i; } }
  }
  return [...best.entries()].filter(([, b]) => b.n >= minPx).map(([s, b]) => ({ s, x: b.i % W, y: Math.floor(b.i / W), n: b.n, d: b.d }));
}
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function legendSVG(items0, W, H, title, cols = 2) {
  let items = items0;
  const fs = 13, lh = 16;
  const per = Math.ceil(items.length / cols);
  items = items.map((it) => ({ ...it, name: it.name.length > 50 ? `${it.name.slice(0, 48)}...` : it.name }));
  const cw = W / cols;
  const rows = items.map((it, k) => {
    const x = 10 + Math.floor(k / per) * cw, y = 46 + (k % per) * lh;
    return `<rect x="${x}" y="${y - 11}" width="11" height="11" fill="rgb(${it.c.map(Math.round).join(',')})"/><text x="${x + 16}" y="${y}" font-size="${fs}" fill="#ddd">${it.n}. ${esc(it.name)}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#0b0d12"/><text x="10" y="24" font-size="17" fill="#fff" font-family="DejaVu Sans">${esc(title)}</text><g font-family="DejaVu Sans">${rows}</g></svg>`;
}
const SKIP_LABEL = new Set(['subcutaneous-fat', 'intermuscular-fat', 'skin']);
const shortName = (id) => {
  const s = structById.get(id);
  return s ? s.name : id;
};

/* ---------- sections ---------- */
/**
 * plane: { name, title, o: [mm], u: [unit], v: [unit] (image up), hu, hv (half sizes mm), px (px per mm) }
 */
async function section(plane) {
  const W = Math.round(plane.hu * 2 * plane.px), H = Math.round(plane.hv * 2 * plane.px);
  const rgb = Buffer.alloc(W * H * 3);
  const lab = new Int32Array(W * H).fill(-1);
  const tis = new Uint8Array(W * H);
  const out = { tissue: 0, bone: -1, tex: 0, structure: null };
  const sids = new Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const a = (i + 0.5) / plane.px - plane.hu, b = plane.hv - (j + 0.5) / plane.px;
    const x = plane.o[0] + plane.u[0] * a + plane.v[0] * b, y = plane.o[1] + plane.u[1] * a + plane.v[1] * b, z = plane.o[2] + plane.u[2] * a + plane.v[2] * b;
    out.structure = null;
    const t = ph.query(x * MM, y * MM, z * MM, out);
    const k = j * W + i;
    tis[k] = t;
    sids[k] = out.structure;
    let c = colourOf(t, out.structure);
    if (t === T.cancellous) c = c.map((v) => v * (0.82 + 0.25 * (out.tex || 0)));
    rgb[k * 3] = c[0]; rgb[k * 3 + 1] = c[1]; rgb[k * 3 + 2] = c[2];
    if (out.structure && !SKIP_LABEL.has(out.structure)) lab[k] = sIndex(out.structure);
  }
  // outlines between different structures (thin dark line), keeps fat planes and sheaths readable
  for (let j = 1; j < H; j++) for (let i = 1; i < W; i++) {
    const k = j * W + i;
    if (sids[k] !== sids[k - 1] || sids[k] !== sids[k - W]) {
      if (tis[k] === T.air) continue;
      rgb[k * 3] *= 0.72; rgb[k * 3 + 1] *= 0.72; rgb[k * 3 + 2] *= 0.72;
    }
  }
  const spots = labelSpots(lab, W, H, Math.max(6, plane.px * plane.px * 0.8)).filter((s) => !structById.get(ph.structures[s.s].id) || ph.structures[s.s].group !== 'bone' || plane.boneLabels !== false);
  spots.sort((p, q) => p.y - q.y || p.x - q.x);
  const items = spots.map((s, k) => ({ ...s, n: k + 1, name: shortName(ph.structures[s.s].id), c: colourOf(ph.structures[s.s].tissue, ph.structures[s.s].id) }));
  const fsz = Math.max(11, Math.min(16, plane.px * 3));
  const marks = items.map((it) => `<text x="${it.x}" y="${it.y}" font-size="${fsz}" font-family="DejaVu Sans" font-weight="bold" fill="#fff" stroke="#000" stroke-width="2.6" paint-order="stroke" text-anchor="middle" dominant-baseline="middle">${it.n}</text>`).join('');
  const bar = `<rect x="${W - 20 - 10 * plane.px}" y="${H - 18}" width="${10 * plane.px}" height="4" fill="#fff"/><text x="${W - 20}" y="${H - 24}" font-size="12" font-family="DejaVu Sans" fill="#fff" text-anchor="end">10 mm</text>`;
  const orient = plane.orient ? `<text x="8" y="${H - 8}" font-size="12" font-family="DejaVu Sans" fill="#9ab">${esc(plane.orient)}</text>` : '';
  const img = await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${marks}${bar}${orient}</svg>`) }]).png().toBuffer();
  const cols = Math.max(1, Math.ceil(items.length / 40));
  const LW = 400 * cols;
  const LH = Math.max(H, 60 + Math.ceil(items.length / cols) * 16);
  const leg = Buffer.from(legendSVG(items, LW, LH, plane.title, cols));
  const file = join(OUT, `${plane.name}.png`);
  await sharp({ create: { width: W + LW, height: Math.max(H, LH), channels: 3, background: '#0b0d12' } }).composite([{ input: img, left: 0, top: 0 }, { input: leg, left: W, top: 0 }]).png().toFile(file);
  return { file, name: plane.name, stats: { W, H, labels: items.length } };
}

/* ---------- plane definitions ---------- */
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const nrm = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const jointY = at('talarDomeTop')[1];
const axial = (name, title, y, px = 5, hv = 66, oz = 50) => ({ name, title, o: [-3, y, oz], u: X, v: Z, hu: 52, hv, px, orient: 'axial from below: anterior up, medial right' });
const coronal = (name, title, z, o, px = 6, hu = 48, hv = 40, n = Z) => {
  // viewed from the front (the toes), as radiological coronal images are: the patient's right on the
  // image left, so for this right foot the medial side is on the image right
  const u = nrm(crs(Y, n));
  return { name, title, o: o || [-3, 36, z], u, v: Y, hu, hv, px, orient: 'coronal from the front: dorsal up, medial right' };
};
const sagittal = (name, title, o, dir, px = 4, hu = 132, hv = 52) => ({ name, title, o, u: nrm(dir), v: Y, hu, hv, px, orient: 'sagittal seen from the lateral side: dorsal up, distal right' });

const headsN = nrm([-0.366, 0, 0.931]);
const PLANES = [
  axial('axial-1-leg-50mm', 'Axial, 50 mm above the ankle joint: leg compartments', jointY + 50),
  axial('axial-2-plafond', 'Axial at the tibial plafond', jointY + 2),
  axial('axial-3-malleolar-tips', 'Axial through the malleolar tips: tarsal tunnel, peroneals, extensors', (at('medialMalleolusTip')[1] + at('lateralMalleolusTip')[1]) / 2 + 2, 4, 84, 62),
  axial('axial-4-sustentaculum', 'Axial through the sustentaculum tali', at('sustentaculumTali')[1], 4, 90, 68),
  coronal('coronal-1-subtalar', 'Coronal through the posterior subtalar joint', at('joint.subtalarPosterior')[2], [-3, 44, at('joint.subtalarPosterior')[2]], 6, 48, 46),
  coronal('coronal-2-navicular', 'Coronal through the navicular', at('navicularTuberosity')[2] + 2, [-3, 38, at('navicularTuberosity')[2] + 2], 6, 48, 40),
  coronal('coronal-3-cuneiforms', 'Coronal through the cuneiforms', 128, [-3, 34, 128], 6, 50, 36),
  coronal('coronal-4-mid-metatarsals', 'Coronal through the mid-metatarsals', 160, [3, 26, 160], 6, 56, 30),
  { ...coronal('coronal-5-metatarsal-heads', 'Coronal (oblique) through metatarsal heads 2-5: plantar layers, interdigital nerves, deep transverse metatarsal ligament', 0, at('metatarsalHead3'), 7, 54, 20, headsN), o: at('metatarsalHead3').map((v, i) => (i === 1 ? 20 : v)), hv: 23 },
  coronal('coronal-6-first-mtp', 'Coronal through the first metatarsal head and sesamoids', at('metatarsalHead1')[2] - 2, [12, 18, at('metatarsalHead1')[2] - 2], 8, 36, 22),
  { ...coronal('coronal-7-proximal-phalanges', 'Coronal (oblique) through the proximal phalanges', 0, null, 8, 46, 18, headsN), o: at('phalanxProximal3.axisProximal').map((v, i) => v + [-2, -2, 0][i]) },
];
for (let n = 1; n <= 5; n++) {
  const a = at(`metatarsal${n}.axisProximal`), b = at(`metatarsal${n}.axisDistal`);
  const d = nrm([b[0] - a[0], 0, b[2] - a[2]]);
  const o = [a[0] + ((128 - a[2]) * d[0]) / d[2], 60, 128];
  PLANES.push(sagittal(`sagittal-ray-${n}`, `Sagittal along ray ${n}`, o, d, 4, 138, 62));
}
PLANES.push(sagittal('sagittal-achilles', 'Sagittal through the Achilles tendon', [-1, 72, 60], Z, 5, 70, 74));
{
  const tt = at('medialMalleolusTip');
  PLANES.push({ ...sagittal('sagittal-tarsal-tunnel', 'Oblique sagittal along the tarsal tunnel (behind and below the medial malleolus)', [tt[0] - 5, 62, tt[2] + 4], nrm([0.25, 0, 1]), 6, 52, 40), orient: 'oblique sagittal seen from the lateral side: dorsal up, distal right' });
}

/* ---------- nail unit sections ---------- */
for (const U of ph.soft.nails) {
  const o = U.O.map((v) => v / MM);
  const mid = o.map((v, i) => v + U.uAx[i] * (U.uFree * 0.45) + U.vAx[i] * 2);
  PLANES.push({ name: `nail-${U.n}-sagittal`, title: `Nail unit, toe ${U.n}: sagittal`, o: mid, u: U.uAx, v: U.vAx, hu: U.big ? 17 : 11, hv: U.big ? 10 : 7, px: U.big ? 22 : 30, orient: 'distal right, dorsal up', boneLabels: true });
  PLANES.push({ name: `nail-${U.n}-transverse`, title: `Nail unit, toe ${U.n}: transverse (mid-nail)`, o: mid, u: U.wAx.map((c) => -c), v: U.vAx, hu: U.big ? 14 : 8, hv: U.big ? 10 : 7, px: U.big ? 22 : 30, orient: 'dorsal up', boneLabels: true });
}

/* ---------- glass-foot projections ---------- */
const VOX = 0.75;
const VB = { min: [-46, 0, -14], max: [44, 150, 262] };
let VOL = null;
function bakeVolume() {
  const nx = Math.ceil((VB.max[0] - VB.min[0]) / VOX), ny = Math.ceil((VB.max[1] - VB.min[1]) / VOX), nz = Math.ceil((VB.max[2] - VB.min[2]) / VOX);
  const tis = new Uint8Array(nx * ny * nz), str = new Int16Array(nx * ny * nz).fill(-1);
  const out = { tissue: 0, bone: -1, tex: 0, structure: null };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = VB.min[0] + (i + 0.5) * VOX, y = VB.min[1] + (j + 0.5) * VOX, z = VB.min[2] + (k + 0.5) * VOX;
    out.structure = null;
    const t = ph.query(x * MM, y * MM, z * MM, out);
    const q = (k * ny + j) * nx + i;
    tis[q] = t;
    str[q] = sIndex(out.structure);
  }
  return { nx, ny, nz, tis, str };
}
const VIEWS = {
  lateral: { a: 2, b: 1, ray: 0, dir: 1, flipA: false, title: 'lateral' }, // look from lateral (-x) towards +x
  medial: { a: 2, b: 1, ray: 0, dir: -1, flipA: true, title: 'medial' },
  dorsal: { a: 0, b: 2, ray: 1, dir: -1, flipA: true, title: 'dorsal' }, // from above, toes up: medial on the left
  plantar: { a: 0, b: 2, ray: 1, dir: 1, flipA: false, title: 'plantar' }, // from below, toes up: medial on the right
};
async function projection(name, title, select, views, opts = {}) {
  if (!VOL) VOL = bakeVolume();
  const { nx, ny, nz, tis, str } = VOL;
  const dims = [nx, ny, nz];
  const sel = new Set(ph.structures.map((s, i) => (select(s) ? i : -1)).filter((i) => i >= 0));
  const panels = [];
  const legendMap = new Map();
  for (const vn of views) {
    const V = VIEWS[vn];
    const W = dims[V.a], H = dims[V.b];
    const rgb = Buffer.alloc(W * H * 3);
    const lab = new Int32Array(W * H).fill(-1);
    const n = dims[V.ray];
    for (let pj = 0; pj < H; pj++) for (let pi = 0; pi < W; pi++) {
      const ia = V.flipA ? W - 1 - pi : pi;
      const ib = H - 1 - pj; // image up = +y, or distal (toes) up for the dorsal and plantar views
      let bone = 0, body = 0, hit = -1, hitK = 0, hitT = 0;
      for (let s = 0; s < n; s++) {
        const k = V.dir > 0 ? s : n - 1 - s;
        const c = [0, 0, 0];
        c[V.a] = ia; c[V.b] = ib; c[V.ray] = k;
        const q = (c[2] * ny + c[1]) * nx + c[0];
        const t = tis[q];
        if (t !== T.air) body++;
        if (t === T.cortical) bone++;
        if (hit < 0 && sel.has(str[q])) { hit = str[q]; hitK = s; hitT = t; }
      }
      const o = (pj * W + pi) * 3;
      let c = [11, 13, 18];
      if (body) c = [26, 29, 36];
      if (bone) { const f = Math.min(1, bone / 14); c = c.map((v) => v + f * 70); }
      if (hit >= 0) {
        const S = ph.structures[hit];
        const base = hex(SYS_COLOUR[S.system] || SYS_COLOUR[S.group] || '#dddddd');
        const vary = 0.8 + 0.35 * hash(S.id);
        const depthF = 1 - 0.45 * (hitK / n);
        const isSheath = hitT === T.tendonSheath;
        const cc = isSheath ? hex(SYS_COLOUR.tendonSheath) : base;
        c = cc.map((v) => Math.min(255, v * vary * depthF));
        lab[pj * W + pi] = hit;
      }
      rgb[o] = c[0]; rgb[o + 1] = c[1]; rgb[o + 2] = c[2];
    }
    // outline edges
    for (let j = 1; j < H; j++) for (let i = 1; i < W; i++) {
      const k = j * W + i;
      if (lab[k] >= 0 && (lab[k] !== lab[k - 1] || lab[k] !== lab[k - W])) { rgb[k * 3] *= 0.6; rgb[k * 3 + 1] *= 0.6; rgb[k * 3 + 2] *= 0.6; }
    }
    const spots = labelSpots(lab, W, H, opts.minPx ?? 10);
    for (const s of spots) if (!legendMap.has(s.s)) legendMap.set(s.s, legendMap.size + 1);
    const SC = 2;
    const marks = spots.map((s) => `<text x="${s.x * SC}" y="${s.y * SC}" font-size="13" font-family="DejaVu Sans" font-weight="bold" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke" text-anchor="middle" dominant-baseline="middle">${legendMap.get(s.s)}</text>`).join('');
    const cap = `<text x="8" y="18" font-size="14" font-family="DejaVu Sans" fill="#9ab">${V.title}</text>`;
    const img = await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).resize(W * SC, H * SC, { kernel: 'nearest' }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * SC}" height="${H * SC}">${marks}${cap}</svg>`) }]).png().toBuffer();
    panels.push({ img, W: W * SC, H: H * SC });
  }
  const items = [...legendMap.entries()].map(([s, n]) => { const S = ph.structures[s]; return { n, name: S.name, c: hex(SYS_COLOUR[S.system] || SYS_COLOUR[S.group] || '#dddddd') }; });
  const cols = Math.max(1, Math.ceil(items.length / 46));
  const LW = 400 * cols;
  const maxH = Math.max(...panels.map((p) => p.H));
  const PW = panels.reduce((a, p) => a + p.W + 6, 0);
  const LH = Math.max(maxH, 60 + Math.ceil(items.length / cols) * 16);
  const comps = [];
  let x = 0;
  for (const p of panels) { comps.push({ input: p.img, left: x, top: 0 }); x += p.W + 6; }
  comps.push({ input: Buffer.from(legendSVG(items, LW, LH, title, cols)), left: x, top: 0 });
  const file = join(OUT, `${name}.png`);
  await sharp({ create: { width: x + LW, height: LH, channels: 3, background: '#0b0d12' } }).composite(comps).png().toFile(file);
  return { file, name, stats: { labels: items.length } };
}

const isTendonGroup = (s) => ['tendon', 'tendonSheath', 'sheath'].includes(s.system) || ['tendon', 'sheath', 'retinaculum'].includes(s.group);
const PROJ = [
  ['proj-tendons-extrinsic', 'Extrinsic tendons with sheaths and retinacula', (s) => isTendonGroup(s) && !/brevis-tendon|abductor-hallucis-tendon/.test(s.id), ['lateral', 'medial', 'dorsal', 'plantar']],
  ['proj-tendons-posterior-medial', 'Tendons behind the medial malleolus (TP, FDL, FHL) and Achilles', (s) => /tibialis-posterior|flexor-digitorum-longus-tendon|flexor-hallucis-longus-tendon|calcaneal-tendon|plantaris|flexor-retinaculum/.test(s.id), ['medial', 'plantar']],
  ['proj-tendons-peroneal', 'Peroneal tendons and retinacula', (s) => /fibularis-(brevis|longus)-tendon|fibular-tendon-sheath|fibularis-longus-tendon-sheath|fibular-retinaculum/.test(s.id), ['lateral', 'plantar']],
  ['proj-tendons-anterior', 'Anterior (extensor) tendons and extensor retinacula', (s) => /tibialis-anterior-tendon|extensor-(hallucis|digitorum)-longus|fibularis-tertius-tendon|extensor-retinaculum/.test(s.id), ['dorsal', 'medial']],
  ['proj-muscles-plantar-1', 'Plantar muscles, first layer', (s) => s.group === 'muscle' && s.layer === 1 || /abductor-hallucis-tendon|flexor-digitorum-brevis-tendon/.test(s.id), ['plantar', 'medial']],
  ['proj-muscles-plantar-2', 'Plantar muscles, second layer (with the long flexor tendons)', (s) => (s.group === 'muscle' && s.layer === 2) || /flexor-digitorum-longus-tendon|flexor-hallucis-longus-tendon/.test(s.id), ['plantar']],
  ['proj-muscles-plantar-3', 'Plantar muscles, third layer', (s) => s.group === 'muscle' && s.layer === 3 && !/extensor|soleus/.test(s.id), ['plantar']],
  ['proj-muscles-interossei', 'Interossei (fourth layer), plantar and dorsal views', (s) => /interosseous/.test(s.id), ['plantar', 'dorsal']],
  ['proj-muscles-dorsal-leg', 'Dorsal foot muscles and distal leg bellies', (s) => s.group === 'muscle' && (/extensor-(digitorum|hallucis)-brevis/.test(s.id) || s.layer >= 3 && !/plantar|interosseous|hallucis-brevis|adductor|digiti-minimi-brevis/.test(s.id)), ['dorsal', 'lateral', 'medial']],
  ['proj-ligaments', 'Ligaments, plantar plates and plantar aponeurosis', (s) => ['ligament', 'fascia'].includes(s.group) && s.id !== 'crural-fascia', ['lateral', 'medial', 'dorsal', 'plantar']],
  ['proj-nerves', 'Nerves', (s) => s.group === 'nerve', ['medial', 'plantar', 'lateral', 'dorsal']],
  ['proj-arteries', 'Arteries with their venae comitantes', (s) => s.group === 'artery' || /veins$|comitantes/.test(s.id), ['medial', 'plantar', 'dorsal', 'lateral']],
  ['proj-superficial', 'Superficial veins and cutaneous nerves', (s) => /saphenous|dorsal-venous|sural|superficial-fibular|dorsal-cutaneous|medial-calcaneal/.test(s.id), ['medial', 'lateral', 'dorsal']],
  ['proj-fat-bursae', "Fat pads, Kager's fat pad and bursae", (s) => ['fat', 'bursa'].includes(s.group), ['medial', 'plantar']],
];

/* ---------- run ---------- */
async function contactSheet(files, file, width = 2600, cols = 4) {
  const cellW = Math.floor(width / cols);
  const metas = await Promise.all(files.map(async (f) => ({ ...f, meta: await sharp(f.file).metadata() })));
  const rowsH = [];
  metas.forEach((m, i) => { const r = Math.floor(i / cols); const h = Math.round((m.meta.height * cellW) / m.meta.width) + 20; rowsH[r] = Math.max(rowsH[r] || 0, h); });
  const comps = [];
  let top = 0;
  for (let r = 0; r < rowsH.length; r++) {
    for (let c = 0; c < cols; c++) {
      const m = metas[r * cols + c];
      if (!m) continue;
      const buf = await sharp(m.file).resize(cellW - 4).toBuffer();
      comps.push({ input: buf, left: c * cellW, top: top + 20 });
      comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cellW}" height="20"><text x="4" y="15" font-size="14" font-family="DejaVu Sans" fill="#bbb">${esc(m.name)}</text></svg>`), left: c * cellW, top });
    }
    top += rowsH[r];
  }
  await sharp({ create: { width, height: top, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 80 }).toFile(file);
}

const t0 = Date.now();
const files = [];
for (const p of PLANES) {
  if (ONLY && !p.name.includes(ONLY)) continue;
  files.push(await section(p));
}
if (!ONLY || ONLY.startsWith('proj')) {
  for (const [name, title, sel, views] of PROJ) {
    if (ONLY && !name.includes(ONLY)) continue;
    files.push(await projection(name, title, sel, views));
  }
}
if (!ONLY) await contactSheet(files, join(OUT, 'sheet.jpg'));
writeFileSync(join(OUT, 'views.json'), JSON.stringify({ files: files.map((f) => ({ name: f.name, file: f.file, ...f.stats })), seconds: (Date.now() - t0) / 1000 }, null, 1));
console.log(`views-soft: ${files.length} pictures in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${OUT}`);
