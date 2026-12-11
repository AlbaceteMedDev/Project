/* Review-grade label volume of the phantom, baked on CPU worker threads (Node only).
 *
 * Used by the bone checks and review views. Each voxel holds a 16-bit code:
 *   bits 0-5 tissue id, bits 6-10 bone index + 1 (0 = no bone), bits 11-15 trabecular density 0..31.
 * Interior soft tissue far from any bone is written as subcutaneous fat without per-voxel queries,
 * so this volume is for bone review, not for soft-tissue imaging (the engine's volume.mjs bakes
 * the full label volume).
 *
 *   const vol = await bakeVolume(state, { h: 0.0014 });
 *   vol.codes[(iz * vol.ny + iy) * vol.nx + ix]
 */

import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
export const CACHE_DIR = join(HERE, '..', '.cache');
export const BONE_BOX = Object.freeze({ min: [-0.2, -0.004, -0.04], max: [0.2, 0.585, 1.04] });

export const unpackTissue = (c) => c & 63;
export const unpackBone = (c) => ((c >> 6) & 31) - 1;
export const unpackTex = (c) => (c >> 11) / 31;
export const pack = (t, b, tex) => t | ((b + 1) << 6) | (Math.round(tex * 31) << 11);

function sourceHash() {
  const h = createHash('sha1');
  for (const f of ['bones.mjs', 'index.mjs', 'skin.mjs', 'sdf.mjs', 'tissues.mjs', 'bake.mjs']) h.update(readFileSync(join(HERE, f)));
  return h.digest('hex');
}

/** Bake (or load from cache) the label volume for `state` on a grid of spacing h (L units). */
export async function bakeVolume(state = {}, opts = {}) {
  const h = opts.h ?? 0.0014;
  const box = opts.box ?? BONE_BOX;
  const nWorkers = Math.max(1, Math.min(3, opts.workers ?? 3));
  const nx = Math.ceil((box.max[0] - box.min[0]) / h);
  const ny = Math.ceil((box.max[1] - box.min[1]) / h);
  const nz = Math.ceil((box.max[2] - box.min[2]) / h);
  const key = createHash('sha1').update(JSON.stringify({ state, h, box, v: 4 })).update(sourceHash()).digest('hex').slice(0, 16);
  if (!existsSync(CACHE_DIR)) mkdirSync(CACHE_DIR, { recursive: true });
  const file = join(CACHE_DIR, `bones-vol-${key}.bin`);
  const vol = { nx, ny, nz, h, origin: [...box.min], state };
  if (!opts.noCache && existsSync(file)) {
    const buf = readFileSync(file);
    vol.codes = new Uint16Array(buf.buffer, buf.byteOffset, buf.byteLength / 2);
    vol.cached = true;
    return vol;
  }
  const sab = new SharedArrayBuffer(nx * ny * nz * 2);
  const t0 = Date.now();
  // each worker takes every nWorkers-th 8-voxel slab along z (interleaved for load balance)
  await Promise.all(
    Array.from({ length: nWorkers }, (_, k) =>
      new Promise((resolve, reject) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { state, h, origin: box.min, nx, ny, nz, k, n: nWorkers, sab } });
        w.on('error', reject);
        w.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`bake worker exited ${code}`))));
      }),
    ),
  );
  vol.codes = new Uint16Array(sab);
  vol.ms = Date.now() - t0;
  writeFileSync(file, Buffer.from(sab));
  return vol;
}

/* ---------------- worker ---------------- */

async function workerMain() {
  const { makePhantom, TISSUES, BONE_IDS } = await import('./index.mjs');
  const { skinSDF } = await import('./skin.mjs');
  const { state, h, origin, nx, ny, nz, k, n, sab } = workerData;
  const codes = new Uint16Array(sab);
  const ph = makePhantom(state);
  const out = { tissue: 0, bone: -1, tex: 0, h }; // h: band limit for the trabecular texture
  const B = 8;
  const R = (B / 2) * h * Math.sqrt(3);
  const bones = ph.bones;
  const hw = ph.structures.filter((s) => s.group === 'hardware').map((s) => ph.sdf[s.id]);
  const art = BONE_IDS.map((id) => ph.sdf[`${id}.articular`]);
  const hasExtras = (state.hardware && state.hardware.length) || (state.lesions && state.lesions.length);
  for (let bz = k * B; bz < nz; bz += n * B) {
    const z1 = Math.min(nz, bz + B);
    for (let by = 0; by < ny; by += B) {
      for (let bx = 0; bx < nx; bx += B) {
        const ex = Math.min(nx, bx + B), ey = Math.min(ny, by + B), ez = Math.min(z1, bz + B);
        const cx = origin[0] + ((bx + ex) / 2) * h, cy = origin[1] + ((by + ey) / 2) * h, cz = origin[2] + ((bz + ez) / 2) * h;
        const s = skinSDF(cx, cy, cz);
        if (s > 1.6 * R + 0.004) continue; // air
        let needs = !!hasExtras;
        if (!needs) {
          const lo = [origin[0] + bx * h, origin[1] + by * h, origin[2] + bz * h];
          const hi = [origin[0] + ex * h, origin[1] + ey * h, origin[2] + ez * h];
          for (let i = 0; i < bones.length && !needs; i++) {
            const b = bones[i].box;
            if (hi[0] < b[0] || lo[0] > b[3] || hi[1] < b[1] || lo[1] > b[4] || hi[2] < b[2] || lo[2] > b[5]) continue;
            if (art[i](cx, cy, cz) < 1.7 * R + 0.003) needs = true;
          }
        }
        const interiorSoft = !needs && s < -(1.6 * R + 0.006);
        for (let iz = bz; iz < ez; iz++) {
          const z = origin[2] + (iz + 0.5) * h;
          for (let iy = by; iy < ey; iy++) {
            const y = origin[1] + (iy + 0.5) * h;
            let idx = (iz * ny + iy) * nx + bx;
            for (let ix = bx; ix < ex; ix++, idx++) {
              const x = origin[0] + (ix + 0.5) * h;
              if (interiorSoft) {
                codes[idx] = pack(TISSUES.fat, -1, 0);
              } else if (needs) {
                const t = ph.query(x, y, z, out);
                codes[idx] = pack(t, out.bone ?? -1, out.tex || 0);
              } else {
                const sd = skinSDF(x, y, z);
                codes[idx] = sd > 0 ? 0 : pack(sd > -0.0065 ? TISSUES.skin : TISSUES.fat, -1, 0);
              }
            }
          }
        }
      }
    }
  }
}

if (!isMainThread && workerData && workerData.sab) workerMain();
