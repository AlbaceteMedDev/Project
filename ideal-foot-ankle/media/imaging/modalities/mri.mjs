/* MRI simulator: spin-echo signal equations on the label volume.
 *
 * Each tissue has a water proton density, water T1/T2 and a fat fraction; fat uses its own T1/T2.
 *   T1 (TR 550, TE 12): fat and fatty marrow bright, fluid dark, muscle intermediate, tendon,
 *       ligament, fascia, cortex and air black.
 *   PD fat-sat (TR 3000, TE 35, 87 % fat suppression) and T2 fat-sat (TR 4000, TE 75, 92 %): fat
 *       dark, fluid and edema bright, normal marrow dark (about half the muscle signal on PD
 *       fat-sat), cartilage intermediate to bright, muscle intermediate to low, tendons black.
 *   STIR (TR 4500, TI 190, TE 40): inversion nulls fat; lower SNR.
 * Acquisition: 3 mm slices with a 0.4 mm gap (the series spacing), the signal averaged across the
 * slice thickness, in-plane resolution blur with mild ringing, a gentle coil-sensitivity falloff
 * with depth and a smooth +-6 % bias field, Rician noise (magnitude of complex Gaussian noise), and a
 * susceptibility void with a bright pile-up rim around metal. The field of view ends at the top of
 * the phantom (no extruded leg on MRI).
 */
import { MR, FAT_T1, FAT_T2, lut, blur, clamp, mulberry32, gaussian, hashSeed, MM, L_MM, vnoise3, smoothstep } from './common.mjs';
import { trabecularVolume } from './xray.mjs';
import { extrusionTop } from './slices.mjs';

export const SEQUENCES = {
  // (fat suppression is incomplete, as on clinical frequency-selective fat saturation: on PD fat-sat
  // marrow reads about half the muscle signal)
  t1: { label: 'T1', TR: 550, TE: 12, fatSat: 0, sigma: 0.03, ref: 'fat', refScale: 1.28, gamma: 0.95 },
  pdfs: { label: 'PD fat-sat', TR: 3000, TE: 35, fatSat: 0.87, sigma: 0.025, ref: 'fluid', refScale: 1.0, gamma: 1.05 },
  t2fs: { label: 'T2 fat-sat', TR: 4000, TE: 75, fatSat: 0.92, sigma: 0.022, ref: 'fluid', refScale: 0.9, gamma: 0.9 },
  stir: { label: 'STIR', TR: 4500, TE: 40, TI: 190, stir: true, sigma: 0.016, ref: 'fluid', refScale: 0.85, gamma: 0.9 },
};

/** Signal of a tissue class for a sequence (before coil and noise). */
export function tissueSignal(params, seq, pdScale = 1) {
  const [pd0, t1, t2, ff] = params;
  const pd = pd0 * pdScale;
  const e = (TR, T1) => 1 - Math.exp(-TR / T1);
  let water, fat;
  if (seq.stir) {
    const ir = (T1) => Math.abs(1 - 2 * Math.exp(-seq.TI / T1) + Math.exp(-seq.TR / T1));
    water = pd * (1 - ff) * ir(t1) * Math.exp(-seq.TE / t2);
    fat = pd * ff * ir(FAT_T1) * Math.exp(-seq.TE / FAT_T2);
  } else {
    water = pd * (1 - ff) * e(seq.TR, t1) * Math.exp(-seq.TE / t2);
    fat = pd * ff * e(seq.TR, FAT_T1) * Math.exp(-seq.TE / FAT_T2) * (1 - (seq.fatSat || 0));
  }
  return water + fat;
}

/** Lookup tables of the signal per tissue id for each sequence, plus cancellous and muscle extras. */
export function signalTables(tissues, seqIds) {
  const out = {};
  for (const id of seqIds) {
    const seq = SEQUENCES[id];
    const sig = {};
    for (const [cls, p] of Object.entries(MR)) sig[cls] = tissueSignal(p, seq);
    const t = lut(sig, tissues, sig.muscle);
    // muscle with an intramuscular fat streak (fat replaces 60 % of the voxel)
    const streak = tissueSignal([0.9, 1100, 35, 0.6], seq) - sig.muscle;
    out[id] = { table: t, fat: tissueSignal(MR.fat, seq), fluid: tissueSignal(MR.fluid, seq), muscle: sig.muscle, streak, seq };
  }
  return out;
}

/**
 * Sample several sequences at once over a plane: returns { [seqId]: Float32Array } of raw signal,
 * averaged over the slice thickness.
 */
function sampleSignals(vol, ctx, plane, tables, { thickMm, nThick, draft }) {
  const { w, h } = plane;
  const ids = Object.keys(tables);
  const nS = ids.length;
  const outs = ids.map(() => new Float32Array(w * h));
  const [nx, ny, nz] = vol.dims;
  const sxy = nx * ny;
  const { origin } = vol;
  const vh = vol.h;
  const { labels, labels2, frac } = vol;
  const trab = trabecularVolume(vol, ctx.tissues, ctx.phantom);
  const cls = ctx.tissues.cls;
  const isC = new Uint8Array(256), isM = new Uint8Array(256);
  for (let i = 0; i < 256; i++) { isC[i] = cls[i] === 'cancellous' ? 1 : 0; isM[i] = cls[i] === 'muscle' ? 1 : 0; }
  const T = ids.map((id) => tables[id].table);
  const streak = ids.map((id) => tables[id].streak);
  const yTop = extrusionTop(vol);
  const offs = [];
  for (let t = 0; t < nThick; t++) offs.push((((t + 0.5) / nThick) - 0.5) * thickMm * MM);
  const acc = new Float32Array(nS);
  const vv = new Float32Array(nS);
  // per voxel signal into vv; returns muscle fraction of the voxel
  const voxel = (o) => {
    const l1 = labels[o], f = frac[o] / 255;
    const l2 = f > 0 ? labels2[o] : l1;
    let musc = 0;
    for (let s = 0; s < nS; s++) {
      let a = T[s][l1], b = T[s][l2];
      if (isC[l1] || isC[l2]) {
        // marrow signal scales with the marrow space (1 - bone volume fraction)
        const m = (1 - (0.03 + 0.07 * (trab[o] / 255))) / 0.93;
        if (isC[l1]) a *= m;
        if (isC[l2]) b *= m;
      }
      vv[s] = a * (1 - f) + b * f;
    }
    if (isM[l1]) musc += 1 - f;
    if (isM[l2] && f > 0) musc += f;
    return musc;
  };
  const c8 = new Float32Array(8 * nS);
  const m8 = new Float32Array(8);
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      acc.fill(0);
      let nin = 0;
      for (const off of offs) {
        const p = plane.pixelToModel(px, py, off);
        // no extrusion above the top of the phantom on MRI: the field of view stops there
        if (p[1] > yTop) continue;
        const y = p[1];
        const fx = (p[0] - origin[0]) / vh, fy = (y - origin[1]) / vh, fz = (p[2] - origin[2]) / vh;
        if (fx < 0 || fy < 0 || fz < 0 || fx >= nx - 1 || fy >= ny - 1 || fz >= nz - 1) continue;
        const i = fx | 0, j = fy | 0, k = fz | 0;
        const ax = fx - i, ay = fy - j, az = fz - k;
        const o = k * sxy + j * nx + i;
        const corners = [o, o + 1, o + nx, o + nx + 1, o + sxy, o + sxy + 1, o + sxy + nx, o + sxy + nx + 1];
        let anyNonAir = false;
        for (let c = 0; c < 8; c++) {
          const oc = corners[c];
          if (labels[oc] === 0 && frac[oc] === 0) { for (let s = 0; s < nS; s++) c8[c * nS + s] = 0; m8[c] = 0; continue; }
          anyNonAir = true;
          m8[c] = voxel(oc);
          for (let s = 0; s < nS; s++) c8[c * nS + s] = vv[s];
        }
        if (!anyNonAir) continue;
        nin++;
        const wts = [(1 - ax) * (1 - ay) * (1 - az), ax * (1 - ay) * (1 - az), (1 - ax) * ay * (1 - az), ax * ay * (1 - az),
          (1 - ax) * (1 - ay) * az, ax * (1 - ay) * az, (1 - ax) * ay * az, ax * ay * az];
        let mf = 0;
        for (let c = 0; c < 8; c++) mf += m8[c] * wts[c];
        let st = 0;
        if (mf > 0.05) {
          // feathery intramuscular fat along the fibres: leg muscles run up the leg, foot muscles along the foot
          const X = p[0] * L_MM, Y = y * L_MM, Z = p[2] * L_MM;
          const along = y > 0.2 ? [X / 0.9, Y / 9, Z / 0.9] : [X / 0.9, Y / 0.9, Z / 9];
          const n = vnoise3(along[0], along[1], along[2], 91);
          st = Math.max(0, n - 0.35) * 1.6 * mf;
        }
        for (let s = 0; s < nS; s++) {
          let v = 0;
          for (let c = 0; c < 8; c++) v += c8[c * nS + s] * wts[c];
          acc[s] += v + st * streak[s];
        }
      }
      // where the slice grazes the skin (a slab only partly inside the body over a long run, as on
      // anterior coronal slices along the front of the ankle), the partial-volume fade is drawn as
      // a narrower edge: the slice profile of a real sequence falls off at its edges, and a box
      // average leaves a long smoky fringe
      const fin = nin / offs.length;
      const kk = nin === 0 ? 0 : fin >= 1 ? 1 / nin : smoothstep(0.3, 0.8, fin) / nin;
      for (let s = 0; s < nS; s++) outs[s][py * w + px] = acc[s] * kk;
    }
  }
  const res = {};
  ids.forEach((id, s) => { res[id] = outs[s]; });
  return res;
}

/** 2D chamfer distance (in pixels) from every pixel to the nearest pixel below `thr`. */
function distanceInside(img, w, h, thr) {
  const INF = 1e9;
  const d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = img[i] < thr ? 0 : INF;
  const a = 1, b = Math.SQRT2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!d[i]) continue;
    let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + a);
    if (y > 0) { v = Math.min(v, d[i - w] + a); if (x > 0) v = Math.min(v, d[i - w - 1] + b); if (x < w - 1) v = Math.min(v, d[i - w + 1] + b); }
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x;
    if (!d[i]) continue;
    let v = d[i];
    if (x < w - 1) v = Math.min(v, d[i + 1] + a);
    if (y < h - 1) { v = Math.min(v, d[i + w] + a); if (x < w - 1) v = Math.min(v, d[i + w + 1] + b); if (x > 0) v = Math.min(v, d[i + w - 1] + b); }
    d[i] = v;
  }
  return d;
}

/** Turn a raw signal image into a displayed MR image in [0, 1]. */
function acquire(raw, plane, tbl, seqId, seed, { draft, metalMask = null } = {}) {
  const seq = SEQUENCES[seqId];
  const { w, h } = plane;
  const pmm = plane.pixelMm;
  // in-plane resolution (~0.5 x 0.6 mm acquired, reconstructed finer) and mild truncation ringing
  let img = blur(raw, w, h, 0.4 / pmm);
  const wide = blur(img, w, h, 0.7 / pmm);
  for (let i = 0; i < img.length; i++) img[i] = img[i] + 0.22 * (img[i] - wide[i]);
  // coil sensitivity: brighter near the surface coil, smooth falloff with depth
  const bodyThr = tbl.fat * 0.04 + 0.002;
  const mask = blur(raw, w, h, 1.5 / pmm);
  const dist = distanceInside(mask, w, h, bodyThr * 0.5);
  const g = gaussian(mulberry32(seed));
  const r2 = mulberry32(seed ^ 0x5bd1e995);
  const tilt = (r2() - 0.5) * 0.12;
  const sig = seq.sigma * tbl[seq.ref];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const dmm = dist[i] * pmm;
    // coil sensitivity falling off gently with depth, plus a smooth bias field (about +-6 % over
    // some 60 mm) in model space, so neighbouring slices agree
    const pm = plane.pixelToModel(x, y, 0);
    const bias = 1 + 0.065 * vnoise3(pm[0] * L_MM / 60, pm[1] * L_MM / 60, pm[2] * L_MM / 60, 4242);
    const coil = (0.88 + 0.12 * Math.exp(-dmm / 45) + tilt * ((x / w) - 0.5)) * bias;
    let s = img[i] * coil;
    if (metalMask && metalMask[i] > 0) s = metalMask[i] > 1.5 ? s * 0.05 : s + tbl[seq.ref] * 0.6 * (metalMask[i]);
    // Rician magnitude
    const re = s + sig * g(), im = sig * g();
    img[i] = Math.sqrt(re * re + im * im);
  }
  const ref = tbl[seq.ref] * seq.refScale;
  const out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = Math.pow(clamp(img[i] / ref, 0, 1), seq.gamma);
  return out;
}

/** Metal susceptibility map for a slice: 2 = void, (0..1] = bright pile-up rim. */
function metalMap(vol, ctx, plane) {
  const isMetal = new Uint8Array(256);
  let any = false;
  for (let i = 0; i < 256; i++) if (ctx.tissues.cls[i] === 'metal') { isMetal[i] = 1; any = true; }
  if (!any) return null;
  const { w, h } = plane;
  const m = new Float32Array(w * h);
  let found = false;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = plane.pixelToModel(x, y, 0);
    if (isMetal[vol.labelAt(p[0], p[1], p[2])]) { m[y * w + x] = 1; found = true; }
  }
  if (!found) return null;
  // void grows ~2.5 mm around the metal; rim just outside
  const inv = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) inv[i] = m[i] ? 0 : 1;
  const d = distanceInside(inv, w, h, 0.5);
  const out = new Float32Array(w * h);
  const rv = 2.5 / plane.pixelMm, rr = 1.0 / plane.pixelMm;
  for (let i = 0; i < w * h; i++) {
    if (d[i] <= rv) out[i] = 2;
    else if (d[i] <= rv + rr) out[i] = 1 - (d[i] - rv) / rr;
  }
  return out;
}

/**
 * Render an MRI stack for several sequences.
 * @returns { [seqId]: Float32Array[] } displayed slices in [0, 1]
 */
export function renderMriStack(vol, ctx, planes, seqIds, { draft = false, thickMm = 3, seedSalt = '' } = {}) {
  const tables = signalTables(ctx.tissues, seqIds);
  const res = {};
  for (const id of seqIds) res[id] = [];
  planes.forEach((plane, i) => {
    const raw = sampleSignals(vol, ctx, plane, tables, { thickMm, nThick: draft ? 3 : 6, draft });
    const metal = metalMap(vol, ctx, plane);
    for (const id of seqIds) {
      res[id].push(acquire(raw[id], plane, tables[id], id, hashSeed(`mri:${seedSalt}:${id}:${i}:${plane.positionMm.toFixed(2)}`), { draft, metalMask: metal }));
    }
  });
  return res;
}
