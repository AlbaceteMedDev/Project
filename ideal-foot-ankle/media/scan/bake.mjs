#!/usr/bin/env node
/* Bakes the foot distance field (scan/foot-sdf.mjs) into a regular grid that the scan renderer
 * loads as a 3D texture.
 *
 *   node media/scan/bake.mjs [spacing=0.003]
 *
 * Writes media/.cache/foot-vol.bin (Float32, x fastest, then y, then z) and foot-vol.json.
 * The cache is not committed. media/shoot.mjs calls bake() when the cache is missing or when
 * foot-sdf.mjs has changed since the last bake.
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { cpus } from 'node:os';
import { footSDF, BOUNDS } from './foot-sdf.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, '..', '.cache');

const modelHash = () => createHash('sha256').update(readFileSync(join(here, 'foot-sdf.mjs'))).digest('hex').slice(0, 16);

/** Bake if needed. Returns true when a new volume was written. */
export async function bake(h = 0.003, { force = false, log = console.log } = {}) {
  const metaFile = join(cache, 'foot-vol.json');
  const binFile = join(cache, 'foot-vol.bin');
  const hash = modelHash();
  if (!force && existsSync(metaFile) && existsSync(binFile)) {
    const meta = JSON.parse(readFileSync(metaFile, 'utf8'));
    if (meta.model === hash && meta.h === h) return false;
  }
  const n = [0, 1, 2].map((i) => Math.round((BOUNDS.max[i] - BOUNDS.min[i]) / h) + 1);
  const total = n[0] * n[1] * n[2];
  const sab = new SharedArrayBuffer(total * 4);
  const threads = Math.max(1, Math.min(cpus().length, 8));
  const t0 = Date.now();
  await new Promise((resolve, reject) => {
    let done = 0;
    for (let w = 0; w < threads; w++) {
      const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { sab, n, h, w, threads } });
      worker.on('error', reject);
      worker.on('message', () => {
        if (++done === threads) resolve();
      });
    }
  });
  mkdirSync(cache, { recursive: true });
  writeFileSync(binFile, Buffer.from(sab));
  writeFileSync(metaFile, JSON.stringify({ n, h, min: BOUNDS.min, max: BOUNDS.min.map((m, i) => m + (n[i] - 1) * h), model: hash }));
  log(`baked the foot volume ${n.join('x')} (${(total / 1e6).toFixed(1)}M voxels) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return true;
}

if (!isMainThread) {
  const { sab, n, h, w, threads } = workerData;
  const out = new Float32Array(sab);
  for (let k = w; k < n[2]; k += threads) {
    const z = BOUNDS.min[2] + k * h;
    for (let j = 0; j < n[1]; j++) {
      const y = BOUNDS.min[1] + j * h;
      let o = (k * n[1] + j) * n[0];
      for (let i = 0; i < n[0]; i++) out[o++] = footSDF(BOUNDS.min[0] + i * h, y, z);
    }
  }
  parentPort.postMessage(1);
} else if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await bake(Number(process.argv[2] || 0.003), { force: true });
}
