#!/usr/bin/env node
/* Bakes the phantom's tissueAt(x, y, z) into a label volume.
 *
 *   node media/imaging/volume.mjs [--voxel 0.5] [--ss 2] [--threads 3] [--force]
 *
 * Three passes, each split across worker threads (at most 4, default 3):
 *   1. blocks of 8^3 voxels are tested against every structure's signed distance function at the
 *      block centre; a block farther than 1.5 block radii outside every structure is air and is
 *      never sampled voxel by voxel (the per-structure bounding test that keeps the bake fast);
 *   2. every voxel of the remaining blocks is labelled by tissueAt at its centre;
 *   3. boundary voxels (a face neighbour has another label) are supersampled on an s^3 sub-grid,
 *      giving the majority label, the runner-up label and the runner-up's volume fraction, so
 *      modalities can mix tissue properties for smooth partial-volume edges.
 *
 * The result is cached in media/imaging/.cache/ under a hash of the state, the voxel settings and
 * the code (phantom sources and this file).
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, basename } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
export const CACHE = join(HERE, '.cache');
const L_MM = 260;

function stableStringify(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
}

function phantomModulePath() {
  if (process.env.IMAGING_PHANTOM) return process.env.IMAGING_PHANTOM;
  return join(HERE, 'phantom', 'index.mjs');
}

function hashFiles(h, dir) {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    const st = statSync(p);
    if (st.isDirectory()) { if (!f.startsWith('.') && f !== 'node_modules') hashFiles(h, p); }
    else if (/\.(mjs|js|json)$/.test(f)) { h.update(f); h.update(readFileSync(p)); }
  }
}

/** Hash of the code a bake depends on. */
export function codeHash(modPath = phantomModulePath()) {
  const h = createHash('sha256');
  h.update(readFileSync(fileURLToPath(import.meta.url)));
  if (basename(modPath) === 'index.mjs') hashFiles(h, dirname(modPath));
  else { h.update(readFileSync(modPath)); h.update(readFileSync(join(HERE, '..', 'scan', 'foot-sdf.mjs'))); }
  return h.digest('hex').slice(0, 16);
}

/**
 * Bake (or load from cache) the label volume for a phantom state.
 * @returns {Promise<Volume>} { dims, origin, h, hMm, labels, labels2, frac, occupied, key, stats }
 */
export async function bakeVolume(state = {}, opts = {}) {
  const voxelMm = opts.voxelMm ?? 0.5;
  const ss = opts.supersample ?? 2;
  const threads = Math.max(1, Math.min(4, opts.threads ?? 3));
  const log = opts.log ?? (() => {});
  const modPath = phantomModulePath();
  const mod = await import(pathToFileURL(modPath).href);
  const phantom = mod.makePhantom(state);
  const b = opts.bounds ?? phantom.bounds;
  const h = voxelMm / L_MM;
  const dims = [0, 1, 2].map((i) => Math.max(2, Math.ceil((b.max[i] - b.min[i]) / h)));
  const origin = [0, 1, 2].map((i) => b.min[i] + h / 2); // centre of voxel 0
  const key = createHash('sha256')
    .update(stableStringify({ state, voxelMm, ss, b, code: codeHash(modPath), layout: 'l,l2,f,tex' }))
    .digest('hex').slice(0, 20);
  const bin = join(CACHE, `vol-${key}.bin`);
  const meta = join(CACHE, `vol-${key}.json`);
  const N = dims[0] * dims[1] * dims[2];
  if (opts.cache !== false && !opts.force && existsSync(bin) && existsSync(meta)) {
    const m = JSON.parse(readFileSync(meta, 'utf8'));
    const buf = readFileSync(bin);
    const ab = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    return finish({
      dims, origin, h, hMm: voxelMm, key,
      labels: ab.subarray(0, N), labels2: ab.subarray(N, 2 * N), frac: ab.subarray(2 * N, 3 * N), tex: ab.subarray(3 * N, 4 * N),
      occupied: m.occupied, stats: { ...m.stats, cached: true },
    });
  }

  const t0 = Date.now();
  const sab = new SharedArrayBuffer(N * 4);
  const labels = new Uint8Array(sab, 0, N);
  const B = 8;
  const nb = dims.map((d) => Math.ceil(d / B));
  const blockFlags = new SharedArrayBuffer(nb[0] * nb[1] * nb[2]);
  const run = (phase, extra = {}) => new Promise((resolve, reject) => {
    let done = 0;
    const counts = [];
    for (let w = 0; w < threads; w++) {
      const worker = new Worker(fileURLToPath(import.meta.url), {
        workerData: { phase, modPath, state, dims, origin, h, B, nb, sab, blockFlags, w, threads, ss, ...extra },
      });
      worker.on('error', reject);
      worker.on('message', (m) => { counts.push(m); if (++done === threads) resolve(counts); });
    }
  });
  const c1 = await run(1);
  const t1 = Date.now();
  const airBlocks = c1.reduce((s, m) => s + m.air, 0);
  const c2 = await run(2);
  const t2 = Date.now();
  let c3 = [];
  if (ss > 1) {
    const sabOut = new SharedArrayBuffer(N);
    new Uint8Array(sabOut).set(labels);
    c3 = await run(3, { sabOut });
    labels.set(new Uint8Array(sabOut));
  } else {
    new Uint8Array(sab, N, N).set(labels);
  }
  const t3 = Date.now();
  const labels2 = new Uint8Array(sab, N, N);
  const frac = new Uint8Array(sab, 2 * N, N);
  const tex = new Uint8Array(sab, 3 * N, N);
  // occupied bounds (voxel indices) for ray casting
  const occ = occupiedBounds(labels, dims);
  const stats = {
    ms: t3 - t0, blocksMs: t1 - t0, voxelsMs: t2 - t1, supersampleMs: t3 - t2,
    voxels: N, airBlocks, blocks: nb[0] * nb[1] * nb[2],
    evaluated: c2.reduce((s, m) => s + m.n, 0), boundary: c3.reduce((s, m) => s + m.n, 0), threads,
  };
  log(`baked ${dims.join('x')} (${(N / 1e6).toFixed(1)}M voxels at ${voxelMm} mm) in ${(stats.ms / 1000).toFixed(1)} s` +
    ` [blocks ${(stats.blocksMs / 1000).toFixed(1)} s, voxels ${(stats.voxelsMs / 1000).toFixed(1)} s (${(stats.evaluated / 1e6).toFixed(1)}M),` +
    ` supersample ${(stats.supersampleMs / 1000).toFixed(1)} s (${(stats.boundary / 1e6).toFixed(2)}M boundary voxels), ${threads} threads]`);
  if (opts.cache !== false) {
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(bin, new Uint8Array(sab));
    writeFileSync(meta, JSON.stringify({ dims, origin, h, voxelMm, ss, bounds: b, state, occupied: occ, stats }));
    pruneCache();
  }
  return finish({ dims, origin, h, hMm: voxelMm, key, labels, labels2, frac, tex, occupied: occ, stats });
}

/** Keep the cache bounded: drop label volumes beyond the newest `keep` that are over an hour old. */
export function pruneCache(keep = 4) {
  if (!existsSync(CACHE)) return;
  const vols = readdirSync(CACHE).filter((f) => /^vol-[0-9a-f]+\.bin$/.test(f))
    .map((f) => ({ f, t: statSync(join(CACHE, f)).mtimeMs })).sort((a, b) => b.t - a.t);
  for (const { f, t } of vols.slice(keep)) {
    if (Date.now() - t < 600e3) continue; // a volume another run just wrote may still be about to be read
    for (const g of [f, f.replace(/\.bin$/, '.json')]) { try { unlinkSync(join(CACHE, g)); } catch { /* already gone */ } }
  }
}

function occupiedBounds(labels, dims) {
  const [nx, ny, nz] = dims;
  const lo = [nx, ny, nz], hi = [-1, -1, -1];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
    const o = (k * ny + j) * nx;
    for (let i = 0; i < nx; i++) if (labels[o + i]) {
      if (i < lo[0]) lo[0] = i; if (i > hi[0]) hi[0] = i;
      if (j < lo[1]) lo[1] = j; if (j > hi[1]) hi[1] = j;
      if (k < lo[2]) lo[2] = k; if (k > hi[2]) hi[2] = k;
    }
  }
  return { lo, hi };
}

/* ---------- volume helpers ---------- */

function finish(vol) {
  const [nx, ny, nz] = vol.dims;
  const { origin, h } = vol;
  vol.index = (i, j, k) => (k * ny + j) * nx + i;
  vol.toVoxel = (x, y, z) => [(x - origin[0]) / h, (y - origin[1]) / h, (z - origin[2]) / h];
  vol.toModel = (i, j, k) => [origin[0] + i * h, origin[1] + j * h, origin[2] + k * h];
  /** Nearest label at a model-space point (0 outside). */
  vol.labelAt = (x, y, z) => {
    const i = Math.round((x - origin[0]) / h), j = Math.round((y - origin[1]) / h), k = Math.round((z - origin[2]) / h);
    if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) return 0;
    return vol.labels[(k * ny + j) * nx + i];
  };
  return vol;
}

/** Per-voxel property volume from a 256-entry lookup, mixing the two labels by fraction. */
export function propertyVolume(vol, table, { scale = 1 } = {}) {
  const { labels, labels2, frac } = vol;
  const N = labels.length;
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const f = frac[i];
    out[i] = f === 0 ? table[labels[i]] * scale : (table[labels[i]] * (255 - f) + table[labels2[i]] * f) * (scale / 255);
  }
  return out;
}

/** Trilinear sample of a Float32 property volume at a model-space point. */
export function sampleTrilinear(vol, prop, x, y, z, outside = 0) {
  const [nx, ny, nz] = vol.dims;
  const fx = (x - vol.origin[0]) / vol.h, fy = (y - vol.origin[1]) / vol.h, fz = (z - vol.origin[2]) / vol.h;
  if (fx < 0 || fy < 0 || fz < 0 || fx > nx - 1 || fy > ny - 1 || fz > nz - 1) return outside;
  const i = Math.min(nx - 2, fx | 0), j = Math.min(ny - 2, fy | 0), k = Math.min(nz - 2, fz | 0);
  const ax = fx - i, ay = fy - j, az = fz - k;
  const sxy = nx * ny;
  const o = k * sxy + j * nx + i;
  const c00 = prop[o] + (prop[o + 1] - prop[o]) * ax;
  const c10 = prop[o + nx] + (prop[o + nx + 1] - prop[o + nx]) * ax;
  const c01 = prop[o + sxy] + (prop[o + sxy + 1] - prop[o + sxy]) * ax;
  const c11 = prop[o + sxy + nx] + (prop[o + sxy + nx + 1] - prop[o + sxy + nx]) * ax;
  const c0 = c00 + (c10 - c00) * ay, c1 = c01 + (c11 - c01) * ay;
  return c0 + (c1 - c0) * az;
}

/** Partial-volume property sample straight from the labels (no property volume needed). */
export function sampleMixed(vol, table, x, y, z) {
  const [nx, ny, nz] = vol.dims;
  const fx = (x - vol.origin[0]) / vol.h, fy = (y - vol.origin[1]) / vol.h, fz = (z - vol.origin[2]) / vol.h;
  if (fx < 0 || fy < 0 || fz < 0 || fx > nx - 1 || fy > ny - 1 || fz > nz - 1) return table[0];
  const i = Math.min(nx - 2, fx | 0), j = Math.min(ny - 2, fy | 0), k = Math.min(nz - 2, fz | 0);
  const ax = fx - i, ay = fy - j, az = fz - k;
  const { labels, labels2, frac } = vol;
  const v = (o) => { const f = frac[o]; return f === 0 ? table[labels[o]] : (table[labels[o]] * (255 - f) + table[labels2[o]] * f) / 255; };
  const sxy = nx * ny;
  const o = k * sxy + j * nx + i;
  const c00 = v(o) + (v(o + 1) - v(o)) * ax;
  const c10 = v(o + nx) + (v(o + nx + 1) - v(o + nx)) * ax;
  const c01 = v(o + sxy) + (v(o + sxy + 1) - v(o + sxy)) * ax;
  const c11 = v(o + sxy + nx) + (v(o + sxy + nx + 1) - v(o + sxy + nx)) * ax;
  const c0 = c00 + (c10 - c00) * ay, c1 = c01 + (c11 - c01) * ay;
  return c0 + (c1 - c0) * az;
}

/* ---------- workers ---------- */

if (!isMainThread && workerData && workerData.phase) {
  const { phase, modPath, state, dims, origin, h, B, nb, sab, blockFlags, w, threads, ss, sabOut } = workerData;
  const mod = await import(pathToFileURL(modPath).href);
  const P = mod.makePhantom(state);
  const [nx, ny, nz] = dims;
  const N = nx * ny * nz;
  const labels = new Uint8Array(sab, 0, N);
  const flags = new Uint8Array(blockFlags);
  const sdfs = Object.values(P.sdf || {});
  const tissueAt = P.tissueAt;
  if (phase === 1) {
    // block test: 1 = air (far outside every structure), 0 = needs voxels
    const R = (Math.sqrt(3) / 2) * B * h * 1.5;
    let air = 0;
    for (let bk = w; bk < nb[2]; bk += threads) {
      for (let bj = 0; bj < nb[1]; bj++) for (let bi = 0; bi < nb[0]; bi++) {
        const cx = origin[0] + (bi * B + (B - 1) / 2) * h, cy = origin[1] + (bj * B + (B - 1) / 2) * h, cz = origin[2] + (bk * B + (B - 1) / 2) * h;
        let far = sdfs.length > 0;
        for (let s = 0; s < sdfs.length && far; s++) if (!(sdfs[s](cx, cy, cz) > R)) far = false;
        flags[(bk * nb[1] + bj) * nb[0] + bi] = far ? 1 : 0;
        if (far) air++;
      }
    }
    parentPort.postMessage({ air });
  } else if (phase === 2) {
    let n = 0;
    // query() also gives the phantom's trabecular density for cancellous bone; keep it per voxel
    const texOut = new Uint8Array(sab, 3 * N, N);
    const q = { tissue: 0, bone: -1, tex: 0, structure: null };
    const sample = typeof P.query === 'function'
      ? (x, y, z, o) => { q.tex = 0; const t = P.query(x, y, z, q); if (q.tex) texOut[o] = Math.round(Math.min(1, Math.max(0, q.tex)) * 255); return t; }
      : (x, y, z) => tissueAt(x, y, z);
    for (let bk = w; bk < nb[2]; bk += threads) {
      for (let bj = 0; bj < nb[1]; bj++) for (let bi = 0; bi < nb[0]; bi++) {
        if (flags[(bk * nb[1] + bj) * nb[0] + bi]) continue;
        const k1 = Math.min(nz, bk * B + B), j1 = Math.min(ny, bj * B + B), i1 = Math.min(nx, bi * B + B);
        for (let k = bk * B; k < k1; k++) {
          const z = origin[2] + k * h;
          for (let j = bj * B; j < j1; j++) {
            const y = origin[1] + j * h;
            const o = (k * ny + j) * nx;
            for (let i = bi * B; i < i1; i++) { labels[o + i] = sample(origin[0] + i * h, y, z, o + i); n++; }
          }
        }
      }
    }
    parentPort.postMessage({ n });
  } else if (phase === 3) {
    const out = new Uint8Array(sabOut);
    const lab2 = new Uint8Array(sab, N, N);
    const frac = new Uint8Array(sab, 2 * N, N);
    const offs = [];
    for (let a = 0; a < ss; a++) offs.push(((a + 0.5) / ss - 0.5) * h);
    const cnt = new Uint16Array(256);
    const seen = [];
    const total = ss * ss * ss;
    let n = 0;
    for (let k = w; k < nz; k += threads) {
      for (let j = 0; j < ny; j++) {
        const o = (k * ny + j) * nx;
        for (let i = 0; i < nx; i++) {
          const c = labels[o + i];
          lab2[o + i] = c;
          let edge = false;
          if (i > 0 && labels[o + i - 1] !== c) edge = true;
          else if (i < nx - 1 && labels[o + i + 1] !== c) edge = true;
          else if (j > 0 && labels[o + i - nx] !== c) edge = true;
          else if (j < ny - 1 && labels[o + i + nx] !== c) edge = true;
          else if (k > 0 && labels[o + i - nx * ny] !== c) edge = true;
          else if (k < nz - 1 && labels[o + i + nx * ny] !== c) edge = true;
          if (!edge) continue;
          n++;
          const x0 = origin[0] + i * h, y0 = origin[1] + j * h, z0 = origin[2] + k * h;
          seen.length = 0;
          for (let a = 0; a < ss; a++) for (let bb = 0; bb < ss; bb++) for (let cc = 0; cc < ss; cc++) {
            const t = tissueAt(x0 + offs[a], y0 + offs[bb], z0 + offs[cc]);
            if (cnt[t]++ === 0) seen.push(t);
          }
          let m1 = c, n1 = -1, m2 = c, n2 = -1;
          for (const t of seen) {
            const v = cnt[t];
            if (v > n1 || (v === n1 && t === c)) { m2 = m1; n2 = n1; m1 = t; n1 = v; }
            else if (v > n2) { m2 = t; n2 = v; }
          }
          for (const t of seen) cnt[t] = 0;
          out[o + i] = m1;
          if (n2 > 0) { lab2[o + i] = m2; frac[o + i] = Math.round((n2 / total) * 255); }
        }
      }
    }
    parentPort.postMessage({ n });
  }
} else if (isMainThread && process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
  await bakeVolume({}, {
    voxelMm: Number(arg('--voxel', 0.5)), supersample: Number(arg('--ss', 2)), threads: Number(arg('--threads', 3)),
    force: process.argv.includes('--force'), log: console.log,
  });
}
