/* Review pictures of the phantom skeleton (CPU, Node + sharp). Debug views: labels allowed.
 *
 *   node media/imaging/phantom/views-bones.mjs [--out <dir>] [--h 0.0014] [--only name,name]
 *
 * Writes into the review folder (default: media/imaging/.cache/reports/bones/):
 *   xr-<view>.png       radiograph-style orthographic projections: path length through bone,
 *                       white on black, the skin as a faint silhouette
 *   col-<view>.png      the same views colour-coded per bone, with a numbered legend
 *   sec-coronal-<z>.png coronal sections, sec-sagittal-ray<n>.png sagittal sections along rays 1, 4
 *   state-<name>-<view>.png  the four state examples (lateral and dorsoplantar)
 *   sheet.jpg           contact sheet, at most 2400 px wide
 */

import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { bakeVolume } from './bake.mjs';
import { makePhantom, TISSUES, BONE_IDS, BONE_INFO, MM } from './index.mjs';
import { norm, cross, sub, add, scale, dot } from './sdf.mjs';
import { EXAMPLES } from './examples.mjs';

const require = createRequire('/home/user/Project/ideal-foot-ankle/package.json');
const sharp = require('sharp');

const args = process.argv.slice(2);
const arg = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : d;
};
const OUT = arg('out', join(import.meta.dirname, '..', '.cache', 'reports', 'bones'));
const H = Number(arg('h', 0.0014));
const ONLY = arg('only', '') ? new Set(arg('only', '').split(',')) : null;
const want = (n) => !ONLY || ONLY.has(n) || [...ONLY].some((o) => n.startsWith(o));
mkdirSync(OUT, { recursive: true });

/* ---------- attenuation per tissue (per L of path) ---------- */
const MU = new Float32Array(64);
MU[TISSUES.skin] = 1.1;
MU[TISSUES.fat] = 1.0;
MU[TISSUES.fatPad] = 1.0;
MU[TISSUES.muscle] = 1.2;
MU[TISSUES.tendon] = 1.3;
MU[TISSUES.ligament] = 1.3;
MU[TISSUES.fascia] = 1.3;
MU[TISSUES.cartilage] = 1.4;
MU[TISSUES.jointFluid] = 1.2;
MU[TISSUES.marrow] = 2.4;
MU[TISSUES.cortical] = 46;
MU[TISSUES.osteophyte] = 40;
MU[TISSUES.callusMature] = 30;
MU[TISSUES.callusImmature] = 9;
MU[TISSUES.metal] = 420;
const SOFT_MASK = new Uint8Array(64);
for (const t of [1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44]) SOFT_MASK[t] = 1;

/** mu of a voxel code; cancellous uses the trabecular density. */
function muOf(c) {
  const t = c & 63;
  if (t === TISSUES.cancellous) return 5 + 17 * ((c >> 11) / 31);
  if (t === TISSUES.marrowEdema) return 4 + 12 * ((c >> 11) / 31);
  return MU[t];
}

/* ---------- bone colours ---------- */
const PALETTE = BONE_IDS.map((_, i) => {
  const hue = (i * 0.61803398875 * 360) % 360;
  const l = i % 2 ? 0.62 : 0.5;
  return hsl(hue, 0.72, l);
});
function hsl(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r + m, g + m, b + m];
}

/* ---------- views: ray direction d and image basis (right, up), orthographic ---------- */
const TILT = (15 * Math.PI) / 180;
const VIEWS = {
  lateral: { d: [1, 0, 0], up: [0, 1, 0], title: 'Lateral (from the lateral side)' },
  medial: { d: [-1, 0, 0], up: [0, 1, 0], title: 'Medial (from the medial side)' },
  // standard dorsoplantar: the tube angled 15 degrees toward the heel, so the leg projects
  // obliquely over the hindfoot as on a real film (the model's leg ends at 0.57 L: faded out)
  // the leg is left out down to the malleolar tips: the phantom stands with the leg vertical, so a
  // beam 15 degrees from its axis would see the distal tibia end-on as a dense block over the talus;
  // on a real DP the knee is bent and the leg projects obliquely behind the hindfoot
  // shown as on the simulated radiographs (xray.mjs) and a standard film: seen from the tube, toes up,
  // hallux on the viewer's left;
  // the leg is kept down to below the plafond and faded out above it, so the malleoli superimpose on
  // the talus whole (no cut discs)
  dp: { d: [0, -Math.cos(TILT), -Math.sin(TILT)], up: [0, 0, 1], title: 'Dorsoplantar, 15 deg toward the heel', clipY: 0.36, fadeY: 0.07 },
  // review view of the sole: the leg above the ankle is left out
  plantar: { d: [0, 1, 0], up: [0, 0, 1], title: 'Plantar (from below), leg above the ankle left out', clipY: 0.36, fadeY: 0.07 },
  ankleAP: { d: [0, 0, -1], up: [0, 1, 0], title: 'Ankle AP (from the front)', crop: { u: [-0.2, 0.2], v: [0.0, 0.585] } },
  // mortise: the beam perpendicular to the intermalleolar line, tangent to the talofibular facet (about
  // 10 degrees of internal rotation in this phantom, whose lateral malleolus lies 7 mm behind the medial)
  ankleMortise: { d: norm([Math.sin((10 * Math.PI) / 180), 0, -Math.cos((10 * Math.PI) / 180)]), up: [0, 1, 0], title: 'Ankle mortise (AP, leg turned 10 deg inward)', crop: { u: [-0.2, 0.2], v: [0.0, 0.585] } },
  // medial oblique: the foot turned 45 degrees inward (lateral border raised), vertical beam
  oblique45: { d: norm([Math.sin(Math.PI / 4), -Math.cos(Math.PI / 4), 0]), up: [0, 0, 1], title: '45 deg medial oblique', clipY: 0.36, fadeY: 0.07 },
};

/** Orthographic ray-march through the label volume with trilinear mu; one pass gives the
 *  radiograph (bone, soft) and the colour-coded (r, g, b) accumulations. */
function project(vol, view, scaleUp = 2) {
  const { nx, ny, nz, h, origin, codes } = vol;
  const d = norm(view.d);
  const up = norm(sub(view.up, scale(d, dot(view.up, d))));
  const right = view.mirror ? scale(cross(d, up), -1) : cross(d, up);
  // project the volume corners to find the image extent
  const corners = [];
  for (let i = 0; i < 8; i++) corners.push([origin[0] + (i & 1 ? nx * h : 0), origin[1] + (i & 2 ? ny * h : 0), origin[2] + (i & 4 ? nz * h : 0)]);
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity, t0 = Infinity, t1 = -Infinity;
  for (const c of corners) {
    const u = dot(c, right), v = dot(c, up), t = dot(c, d);
    u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); t0 = Math.min(t0, t); t1 = Math.max(t1, t);
  }
  if (view.crop) {
    u0 = Math.max(u0, view.crop.u[0]); u1 = Math.min(u1, view.crop.u[1]);
    v0 = Math.max(v0, view.crop.v[0]); v1 = Math.min(v1, view.crop.v[1]);
  }
  // cropped views (the ankle) are sampled finer so every picture keeps a long edge of at least 1400 px
  const su = Math.max(scaleUp, 1400 / (Math.max(u1 - u0, v1 - v0) / h));
  const px = h / su;
  const W = Math.ceil((u1 - u0) / px), Hh = Math.ceil((v1 - v0) / px);
  const step = h * 0.7;
  const nT = Math.ceil((t1 - t0) / step);
  const acc = new Float32Array(W * Hh * 5);
  const ih = 1 / h;
  const clipY = view.clipY ?? Infinity;
  const fadeY = view.fadeY ?? 0.09;
  for (let j = 0; j < Hh; j++) {
    const v = v1 - (j + 0.5) * px;
    for (let i = 0; i < W; i++) {
      const u = u0 + (i + 0.5) * px;
      let bone = 0, soft = 0, r = 0, g = 0, b = 0;
      const bx = right[0] * u + up[0] * v, by = right[1] * u + up[1] * v, bz = right[2] * u + up[2] * v;
      // a per-pixel offset of the sample positions turns step banding into fine grain
      let hsh = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(j + 7, 0x85ebca6b);
      hsh = Math.imul(hsh ^ (hsh >>> 15), 0x2c1b3c6d);
      const jit = ((hsh ^ (hsh >>> 12)) >>> 0) / 4294967296;
      for (let k = 0; k < nT; k++) {
        const t = t0 + (k + jit) * step;
        const fx = (bx + d[0] * t - origin[0]) * ih - 0.5;
        const wy = by + d[1] * t;
        if (wy > clipY) continue;
        // fade the leg out below the clip height (no cut edge, no end-on rings)
        const fade = wy > clipY - fadeY ? (clipY - wy) / fadeY : 1;
        const fy = (wy - origin[1]) * ih - 0.5;
        const fz = (bz + d[2] * t - origin[2]) * ih - 0.5;
        if (fx < 0 || fy < 0 || fz < 0 || fx >= nx - 1 || fy >= ny - 1 || fz >= nz - 1) continue;
        const ix = fx | 0, iy = fy | 0, iz = fz | 0;
        const ax = fx - ix, ay = fy - iy, az = fz - iz;
        const base = (iz * ny + iy) * nx + ix;
        const c000 = codes[base], c100 = codes[base + 1], c010 = codes[base + nx], c110 = codes[base + nx + 1];
        const o = nx * ny;
        const c001 = codes[base + o], c101 = codes[base + o + 1], c011 = codes[base + o + nx], c111 = codes[base + o + nx + 1];
        if ((c000 | c100 | c010 | c110 | c001 | c101 | c011 | c111) === 0) continue;
        const m =
          (1 - az) * ((1 - ay) * ((1 - ax) * muOf(c000) + ax * muOf(c100)) + ay * ((1 - ax) * muOf(c010) + ax * muOf(c110))) +
          az * ((1 - ay) * ((1 - ax) * muOf(c001) + ax * muOf(c101)) + ay * ((1 - ax) * muOf(c011) + ax * muOf(c111)));
        // nearest voxel decides bone vs soft and the colour
        const nc = codes[base + (az > 0.5 ? o : 0) + (ay > 0.5 ? nx : 0) + (ax > 0.5 ? 1 : 0)];
        const bi = ((nc >> 6) & 31) - 1;
        const tt = nc & 63;
        const ms = m * step * fade;
        if (SOFT_MASK[tt] || tt === 0) {
          soft += ms;
        } else {
          bone += ms;
          const col = bi >= 0 ? PALETTE[bi] : [0.9, 0.9, 0.95];
          r += col[0] * ms; g += col[1] * ms; b += col[2] * ms;
        }
      }
      const p = (j * W + i) * 5;
      acc[p] = bone; acc[p + 1] = soft;
      acc[p + 2] = r + soft * 0.35; acc[p + 3] = g + soft * 0.35; acc[p + 4] = b + soft * 0.38;
    }
  }
  return cropToContent({ W, H: Hh, acc, px, u0, v1, right, up, d });
}

/** Trim empty margins (views with the leg faded out leave large blank areas), keeping 24 px. */
function cropToContent(P) {
  const { W, H: Hh, acc } = P;
  let i0 = W, i1 = -1, j0 = Hh, j1 = -1;
  for (let j = 0; j < Hh; j++)
    for (let i = 0; i < W; i++) {
      const p = (j * W + i) * 5;
      if (acc[p] + acc[p + 1] > 0.01) {
        if (i < i0) i0 = i;
        if (i > i1) i1 = i;
        if (j < j0) j0 = j;
        if (j > j1) j1 = j;
      }
    }
  if (i1 < 0) return P;
  i0 = Math.max(0, i0 - 24); j0 = Math.max(0, j0 - 24);
  i1 = Math.min(W - 1, i1 + 24); j1 = Math.min(Hh - 1, j1 + 24);
  const W2 = i1 - i0 + 1, H2 = j1 - j0 + 1;
  if (W2 === W && H2 === Hh) return P;
  const acc2 = new Float32Array(W2 * H2 * 5);
  for (let j = 0; j < H2; j++) acc2.set(acc.subarray(((j + j0) * W + i0) * 5, ((j + j0) * W + i1 + 1) * 5), j * W2 * 5);
  return { ...P, W: W2, H: H2, acc: acc2, u0: P.u0 + i0 * P.px, v1: P.v1 - j0 * P.px };
}

/** Film-like tone mapping to 8-bit. */
function toImage(P, mode, k = 1.5) {
  const { W, H: Hh, acc } = P;
  if (mode === 'col') {
    const out = Buffer.alloc(W * Hh * 3);
    for (let p = 0; p < W * Hh; p++) for (let c = 0; c < 3; c++) out[p * 3 + c] = Math.round(255 * Math.pow(1 - Math.exp(-acc[p * 5 + 2 + c] / (k * 0.55)), 0.9));
    return { data: out, channels: 3 };
  }
  const out = Buffer.alloc(W * Hh);
  for (let p = 0; p < W * Hh; p++) {
    const bone = acc[p * 5], soft = acc[p * 5 + 1];
    const v = 1 - Math.exp(-(bone + soft * 0.55) / k);
    out[p] = Math.round(255 * Math.pow(Math.min(1, v), 0.85));
  }
  return { data: out, channels: 1 };
}

async function savePNG(img, W, Hh, file, sharpen = true) {
  let s = sharp(img.data, { raw: { width: W, height: Hh, channels: img.channels } });
  if (sharpen) s = s.sharpen({ sigma: 1.2, m1: 0.4, m2: 0.8 });
  await s.png().toFile(file);
}

/* ---------- legend and labels (debug overlays) ---------- */
function legendSVG(W, Hh, title) {
  const rows = BONE_IDS.map((id, i) => {
    const c = PALETTE[i].map((v) => Math.round(v * 255));
    const y = 46 + i * 21;
    return `<rect x="12" y="${y - 13}" width="15" height="15" fill="rgb(${c})"/><text x="34" y="${y}" font-size="15" fill="#ddd">${i + 1}. ${BONE_INFO[i].name}</text>`;
  }).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}"><rect width="${W}" height="${Hh}" fill="#0b0d12"/><text x="12" y="24" font-size="17" font-family="DejaVu Sans" fill="#fff">${title}</text><g font-family="DejaVu Sans">${rows}</g></svg>`);
}

/** Bone number labels at the projected centroid of each bone. */
function centroidLabels(vol, P) {
  const sums = BONE_IDS.map(() => [0, 0, 0, 0]);
  const { nx, ny, nz, h, origin, codes } = vol;
  for (let iz = 0; iz < nz; iz += 2)
    for (let iy = 0; iy < ny; iy += 2)
      for (let ix = 0; ix < nx; ix += 2) {
        const c = codes[(iz * ny + iy) * nx + ix];
        const b = ((c >> 6) & 31) - 1;
        if (b < 0) continue;
        const s = sums[b];
        s[0] += origin[0] + ix * h; s[1] += origin[1] + iy * h; s[2] += origin[2] + iz * h; s[3]++;
      }
  return sums.map((s, i) => {
    if (!s[3]) return null;
    const p = [s[0] / s[3], s[1] / s[3], s[2] / s[3]];
    return { n: i + 1, x: (dot(p, P.right) - P.u0) / P.px, y: (P.v1 - dot(p, P.up)) / P.px };
  }).filter(Boolean);
}

async function renderViews(vol, prefix, views, { labels = false } = {}) {
  const files = [];
  for (const name of views) {
    const V = VIEWS[name];
    let P = null;
    for (const mode of ['xr', 'col']) {
      if (prefix !== '' && mode === 'col') continue;
      const tag = `${prefix}${mode}-${name}`;
      if (!want(tag) && !want(name)) continue;
      const t0 = Date.now();
      if (!P) P = project(vol, V);
      const img = toImage(P, mode);
      const file = join(OUT, `${tag}.png`);
      if (mode === 'col') {
        const legendW = 330;
        const base = await sharp(img.data, { raw: { width: P.W, height: P.H, channels: 3 } }).png().toBuffer();
        const labs = centroidLabels(vol, P)
          .map((l) => `<text x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" font-size="22" font-family="DejaVu Sans" font-weight="bold" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" text-anchor="middle" dominant-baseline="middle">${l.n}</text>`)
          .join('');
        const over = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${P.W}" height="${P.H}">${labs}</svg>`);
        const Hc = Math.max(P.H, 46 + BONE_IDS.length * 21);
        await sharp({ create: { width: P.W + legendW, height: Hc, channels: 3, background: '#0b0d12' } })
          .composite([
            { input: legendSVG(legendW, Hc, V.title), left: 0, top: 0 },
            { input: base, left: legendW, top: 0 },
            { input: over, left: legendW, top: 0 },
          ])
          .png()
          .toFile(file);
      } else {
        await savePNG(img, P.W, P.H, file);
      }
      files.push(file);
      console.log(`  ${tag} ${P.W}x${P.H} ${Date.now() - t0} ms`);
    }
  }
  return files;
}

/* ---------- sections (direct sampling of the analytic phantom) ---------- */
const TISSUE_COL = {
  [TISSUES.air]: [10, 12, 18],
  [TISSUES.skin]: [196, 160, 140],
  [TISSUES.fat]: [92, 82, 58],
  [TISSUES.fatPad]: [110, 96, 60],
  [TISSUES.cartilage]: [120, 190, 235],
  [TISSUES.jointFluid]: [60, 120, 255],
  [TISSUES.marrow]: [200, 170, 90],
  [TISSUES.metal]: [255, 255, 255],
};

async function renderSection(ph, name, plane) {
  // plane: { o, u (horizontal), v (vertical), w, h (extent in L), px }
  const px = plane.px ?? 0.0005;
  const W = Math.round(plane.wExt / px), Hh = Math.round(plane.hExt / px);
  const img = Buffer.alloc(W * Hh * 3);
  const out = { tissue: 0, bone: -1, tex: 0 };
  const sums = BONE_IDS.map(() => [0, 0, 0]);
  for (let j = 0; j < Hh; j++) {
    for (let i = 0; i < W; i++) {
      const a = plane.u0 + (i + 0.5) * px, b = plane.v1 - (j + 0.5) * px;
      const p = add(add(plane.o, scale(plane.u, a)), scale(plane.v, b));
      const t = ph.query(p[0], p[1], p[2], out);
      let c;
      if (t === TISSUES.cortical || t === TISSUES.cancellous) {
        const base = PALETTE[out.bone];
        const k = t === TISSUES.cortical ? 0.55 : 0.75 + 0.45 * (out.tex - 0.5);
        c = base.map((v) => Math.round(255 * Math.min(1, v * k + (t === TISSUES.cortical ? 0.35 : 0.08))));
        sums[out.bone][0] += i; sums[out.bone][1] += j; sums[out.bone][2]++;
      } else if (t === TISSUES.marrow) {
        c = TISSUE_COL[t];
        if (out.bone >= 0) { sums[out.bone][0] += i; sums[out.bone][1] += j; sums[out.bone][2]++; }
      } else c = TISSUE_COL[t] || [255, 0, 255];
      const q = (j * W + i) * 3;
      img[q] = c[0]; img[q + 1] = c[1]; img[q + 2] = c[2];
    }
  }
  const labs = sums
    .map((s, i) => (s[2] > 60 ? `<text x="${(s[0] / s[2]).toFixed(0)}" y="${(s[1] / s[2]).toFixed(0)}" font-size="${Math.max(15, Math.min(24, W / 50))}" font-family="DejaVu Sans" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" text-anchor="middle">${BONE_INFO[i].name.replace(/ of the /, ' ')}</text>` : ''))
    .join('');
  const title = `<text x="12" y="28" font-size="20" font-family="DejaVu Sans" fill="#fff">${plane.title}</text>`;
  // 10 mm scale bar
  const bar = `<rect x="${W - 30 - 10 * MM / px}" y="${Hh - 30}" width="${10 * MM / px}" height="5" fill="#fff"/><text x="${W - 30}" y="${Hh - 38}" font-size="14" font-family="DejaVu Sans" fill="#fff" text-anchor="end">10 mm</text>`;
  const over = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}">${title}${labs}${bar}</svg>`);
  const file = join(OUT, `${name}.png`);
  let s = sharp(img, { raw: { width: W, height: Hh, channels: 3 } });
  if (Math.max(W, Hh) < 1400) {
    const f = 1400 / Math.max(W, Hh);
    const buf = await s.resize(Math.round(W * f), Math.round(Hh * f), { kernel: 'nearest' }).png().toBuffer();
    const over2 = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W * f)}" height="${Math.round(Hh * f)}"><g transform="scale(${f})">${title}${labs}${bar}</g></svg>`);
    await sharp(buf).composite([{ input: over2 }]).png().toFile(file);
  } else {
    await s.composite([{ input: over }]).png().toFile(file);
  }
  return file;
}

/* ---------- contact sheet ---------- */
async function contactSheet(files, file, width = 2400, cols = 4) {
  const cellW = Math.floor(width / cols);
  const cells = [];
  for (const f of files) {
    const meta = await sharp(f).metadata();
    const s = Math.min(cellW / meta.width, (cellW * 0.75) / meta.height);
    const w = Math.round(meta.width * s), hh = Math.round(meta.height * s);
    cells.push({ buf: await sharp(f).resize(w, hh).toBuffer(), w, h: hh, name: f.split('/').pop().replace('.png', '') });
  }
  const rowH = Math.round(cellW * 0.75) + 22;
  const rows = Math.ceil(cells.length / cols);
  const comps = [];
  cells.forEach((c, i) => {
    const x = (i % cols) * cellW + Math.round((cellW - c.w) / 2);
    const y = Math.floor(i / cols) * rowH + 20;
    comps.push({ input: c.buf, left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cellW}" height="20"><text x="4" y="15" font-size="14" font-family="DejaVu Sans" fill="#bbb">${c.name}</text></svg>`), left: (i % cols) * cellW, top: Math.floor(i / cols) * rowH });
  });
  await sharp({ create: { width, height: rows * rowH, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 82 }).toFile(file);
}

/* ---------- main ---------- */
async function main() {
  const t0 = Date.now();
  const files = [];
  console.log('baking normal volume...');
  const vol = await bakeVolume({}, { h: H });
  console.log(`  ${vol.nx}x${vol.ny}x${vol.nz} ${vol.cached ? 'cached' : `${vol.ms} ms`}`);
  files.push(...(await renderViews(vol, '', ['lateral', 'medial', 'dp', 'plantar', 'ankleAP', 'ankleMortise', 'oblique45'])));

  const ph = makePhantom({});
  const L = ph.landmarks;
  const secs = [];
  for (const z of [0.12, 0.3, 0.48, 0.66, 0.86]) {
    const name = `sec-coronal-${z.toFixed(2)}`;
    if (!want(name) && !want('sec')) continue;
    secs.push(await renderSection(ph, name, { o: [0, 0, z], u: [1, 0, 0], v: [0, 1, 0], u0: -0.2, wExt: 0.4, v1: z < 0.4 ? 0.48 : 0.3, hExt: z < 0.4 ? 0.48 : 0.3, title: `Coronal section z = ${z.toFixed(2)} L (${(z * 260).toFixed(0)} mm from the heel), viewed from the front` }));
  }
  for (const ray of [1, 4]) {
    const name = `sec-sagittal-ray${ray}`;
    if (!want(name) && !want('sec')) continue;
    const hd = L[`metatarsalHead${ray}`], bs = L[`metatarsalBase${ray}`];
    const u = norm([hd[0] - bs[0], 0, hd[2] - bs[2]]);
    const o = [hd[0] - u[0] * hd[2] / u[2], 0, 0];
    secs.push(await renderSection(ph, name, { o, u, v: [0, 1, 0], u0: -0.04, wExt: 1.08, v1: 0.5, hExt: 0.5, px: 0.0007, title: `Sagittal section along ray ${ray} (vertical plane through the metatarsal axis), toes to the right` }));
  }
  files.push(...secs);

  for (const ex of EXAMPLES) {
    if (!want(`state-${ex.name}`) && !want('state')) continue;
    console.log(`baking ${ex.name}...`);
    const v = await bakeVolume(ex.state, { h: H });
    console.log(`  ${v.cached ? 'cached' : `${v.ms} ms`}`);
    files.push(...(await renderViews(v, `state-${ex.name}-`, ['lateral', 'dp'])));
  }
  if (!ONLY) await contactSheet(files, join(OUT, 'sheet.jpg'));
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
