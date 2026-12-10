/* CT simulator: Hounsfield-unit slices from the label volume.
 *
 * Each tissue has an HU value; cancellous bone is a marrow/trabecular mixture driven by the
 * trabecular texture (200-450 HU on average, textured). Slices are 1 mm thick (averaged across the
 * thickness), blurred by an in-plane point spread function, given CT-like correlated noise
 * (10-20 HU in soft tissue) and windowed: bone W 2000 / L 400, soft tissue W 400 / L 50. Metal
 * (3000+ HU) adds a simple streak and beam-hardening artefact computed from a small sinogram of
 * the metal in the slice.
 */
import { CT_HU, lut, blur, clamp, mulberry32, gaussian, hashSeed, L_MM } from './common.mjs';
import { trabecularVolume } from './xray.mjs';
import { samplePlane, voxelSampler, extrusionTop, extrusionAxis } from './slices.mjs';

export const WINDOWS = { bone: { w: 2000, l: 400 }, soft: { w: 400, l: 50 } };

/** HU per voxel (index -1 = outside = air), with partial volume and trabecular texture. */
export function huValue(vol, tissues, phantom) {
  const table = lut(CT_HU, tissues, 40);
  const trab = trabecularVolume(vol, tissues, phantom);
  const isC = new Uint8Array(256);
  for (let i = 0; i < 256; i++) isC[i] = tissues.cls[i] === 'cancellous' ? 1 : tissues.cls[i] === 'marrowedema' ? 2 : 0;
  const { labels, labels2, frac } = vol;
  const canc = (o, kind) => {
    // bone volume fraction about 0.15..0.32, continuous to marrow (texture 0) toward a canal
    const tx = trab[o] / 255;
    const bv = 0.12 * Math.min(1, tx / 0.12) + 0.2 * tx;
    const marrow = kind === 2 ? 30 : -70;
    return marrow * (1 - bv) + 1650 * bv;
  };
  return (o) => {
    if (o < 0) return -1000;
    const l1 = labels[o], f = frac[o];
    const a = isC[l1] ? canc(o, isC[l1]) : table[l1];
    if (f === 0) return a;
    const l2 = labels2[o];
    const b = isC[l2] ? canc(o, isC[l2]) : table[l2];
    return (a * (255 - f) + b * f) / 255;
  };
}

/** CT-like noise: white noise shaped to a band-pass (ramp-filtered) texture with std sigma. */
function ctNoise(w, h, sigma, seed, pixelMm) {
  const g = gaussian(mulberry32(seed));
  const n = new Float32Array(w * h);
  for (let i = 0; i < n.length; i++) n[i] = g();
  const s = Math.max(0.5, 0.35 / pixelMm);
  const a = blur(n, w, h, s);
  const b = blur(n, w, h, s * 3);
  let m = 0, v = 0;
  for (let i = 0; i < n.length; i++) { a[i] = a[i] - 0.75 * b[i]; m += a[i]; }
  m /= n.length;
  for (let i = 0; i < n.length; i++) v += (a[i] - m) ** 2;
  const k = sigma / Math.sqrt(v / n.length);
  for (let i = 0; i < n.length; i++) a[i] = (a[i] - m) * k;
  return a;
}

/** Simple metal artefact: forward-project the metal in the slice, square the projection
 *  (beam hardening / photon starvation), filtered back-project the error. */
function metalArtefact(hu, w, h, pixelMm) {
  const metal = new Float32Array(w * h);
  let any = false;
  for (let i = 0; i < w * h; i++) if (hu[i] > 2500) { metal[i] = (hu[i] - 1000) / 2000; any = true; }
  if (!any) return null;
  const nA = 120, nS = Math.ceil(Math.hypot(w, h));
  const sino = new Float32Array(nA * nS);
  const cx = w / 2, cy = h / 2;
  for (let a = 0; a < nA; a++) {
    const th = (a / nA) * Math.PI, c = Math.cos(th), s = Math.sin(th);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const m = metal[y * w + x];
      if (!m) continue;
      const t = (x - cx) * c + (y - cy) * s + nS / 2;
      const ti = t | 0, f = t - ti;
      if (ti >= 0 && ti + 1 < nS) { sino[a * nS + ti] += m * (1 - f); sino[a * nS + ti + 1] += m * f; }
    }
  }
  // error = -k p^2 (the measured projection falls short of the true one), ramp filtered
  const k = 0.02 * pixelMm;
  const err = new Float32Array(nA * nS);
  for (let i = 0; i < err.length; i++) err[i] = -k * sino[i] * sino[i];
  const filt = new Float32Array(nA * nS);
  const R = 24;
  const kern = new Float32Array(2 * R + 1);
  for (let i = -R; i <= R; i++) kern[i + R] = i === 0 ? 0.25 : i % 2 ? -1 / (Math.PI * Math.PI * i * i) : 0;
  for (let a = 0; a < nA; a++) for (let t = 0; t < nS; t++) {
    let s = 0;
    for (let i = -R; i <= R; i++) { const tt = t + i; if (tt >= 0 && tt < nS) s += err[a * nS + tt] * kern[i + R]; }
    filt[a * nS + t] = s;
  }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let a = 0; a < nA; a++) {
      const th = (a / nA) * Math.PI;
      const t = (x - cx) * Math.cos(th) + (y - cy) * Math.sin(th) + nS / 2;
      const ti = t | 0;
      if (ti >= 0 && ti < nS) s += filt[a * nS + ti];
    }
    out[y * w + x] = (s * Math.PI / nA) * 1000;
  }
  return out;
}

const AXES = new WeakMap();
function legAxis(vol) {
  if (!AXES.has(vol)) AXES.set(vol, extrusionAxis(vol));
  return AXES.get(vol);
}

/** HU image for one slice plane. */
export function ctSliceHU(vol, ctx, plane, { thickMm = 1, seed = 1, draft = false, hu = null } = {}) {
  const value = hu || huValue(vol, ctx.tissues, ctx.phantom);
  const field = voxelSampler(vol, value);
  const pmm = plane.pixelMm;
  let img = samplePlane(plane, field, { thickMm, nThick: draft ? 2 : 3, ss: draft ? 1 : pmm > 0.45 ? 2 : 1, yTop: extrusionTop(vol), axis: legAxis(vol) });
  // in-plane PSF (standard kernel, ~0.7 mm FWHM): a thin tarsal cortex peaks below the HU of
  // thick compact bone, as on a scanner, instead of a uniform saturated rim
  img = blur(img, plane.w, plane.h, 0.3 / pmm);
  const art = metalArtefact(img, plane.w, plane.h, pmm);
  if (art) for (let i = 0; i < img.length; i++) img[i] += art[i];
  const noise = ctNoise(plane.w, plane.h, 15, seed, pmm);
  for (let i = 0; i < img.length; i++) img[i] += noise[i] * (img[i] < -900 ? 0.6 : 1);
  return img;
}

/** Apply a window to an HU image; the bone window gets a mild sharpening kernel. */
export function applyWindow(hu, w, h, win, pixelMm, kind = 'soft') {
  let src = hu;
  if (kind === 'bone') {
    const b = blur(hu, w, h, 0.5 / pixelMm);
    src = new Float32Array(hu.length);
    for (let i = 0; i < hu.length; i++) src[i] = hu[i] + 0.3 * (hu[i] - b[i]);
  }
  const lo = win.l - win.w / 2;
  const out = new Float32Array(hu.length);
  for (let i = 0; i < hu.length; i++) out[i] = clamp((src[i] - lo) / win.w, 0, 1);
  return out;
}

/** Render a CT stack: returns { hu: [Float32Array], planes } (window later, per preset). */
export function renderCtStack(vol, ctx, planes, { draft = false, seedSalt = '' } = {}) {
  const hu = huValue(vol, ctx.tissues, ctx.phantom);
  return planes.map((p, i) => ctSliceHU(vol, ctx, p, { hu, draft, seed: hashSeed(`ct:${seedSalt}:${i}:${p.positionMm.toFixed(2)}`) }));
}

export const PX_TO_MM = (plane) => plane.pixelMm;
export { L_MM };
