/* Slice geometry shared by CT and MRI: series definitions per plane, slice planes, and a sampler
 * that averages a per-voxel quantity over the slice thickness with trilinear interpolation.
 *
 * The phantom ends about 0.55 L above the floor. Where a field of view reaches higher, samples are
 * taken at the top of the phantom (the leg is extruded upwards), so slices show a leg continuing
 * out of the field instead of a cut end.
 */
import { makePlane, ORIENT, MM, L_MM, v3 } from './common.mjs';

/** Build the slice planes of a series. spec: { plane, fovMm, size, centre, range: [a, b] (model
 *  units along the slice normal), spacingMm, normal?, u?, v? } */
export function seriesPlanes(spec) {
  const o = spec.u && spec.v ? { u: spec.u, v: spec.v } : ORIENT[spec.plane];
  const size = spec.size ?? 448;
  const fov = Array.isArray(spec.fovMm) ? spec.fovMm : [spec.fovMm, spec.fovMm];
  const probe = makePlane({ center: spec.centre, u: o.u, v: o.v, widthMm: fov[0], heightMm: fov[1], w: size, h: size });
  const n = probe.n;
  const [a, b] = spec.range;
  const sp = spec.spacingMm * MM * (b < a ? -1 : 1);
  const count = Math.max(1, Math.floor((b - a) / sp + 1e-6) + 1);
  const start = a + (b - a - (count - 1) * sp) / 2;
  const planes = [];
  // position along the normal: the normal of each orientation is a signed axis or oblique direction
  for (let i = 0; i < count; i++) {
    const s = start + i * sp;
    const c0 = v3.dot(spec.centre, n);
    const center = v3.add(spec.centre, v3.mul(n, s - c0));
    planes.push(Object.assign(makePlane({ center, u: o.u, v: o.v, widthMm: fov[0], heightMm: fov[1], w: size, h: size }), { index: i, positionMm: s * L_MM }));
  }
  return planes;
}

/**
 * Sample a scalar field over a plane, averaging `thickMm` across the slice with `nThick` samples.
 * field(x, y, z) -> number. Returns Float32Array(w*h). Supersamples in-plane by `ss`.
 */
export function samplePlane(plane, field, { thickMm = 1, nThick = 3, ss = 1, yTop = Infinity, axis = null } = {}) {
  const { w, h } = plane;
  const out = new Float32Array(w * h);
  const offs = [];
  for (let t = 0; t < nThick; t++) offs.push(nThick === 1 ? 0 : (((t + 0.5) / nThick) - 0.5) * thickMm * MM);
  const sub = [];
  for (let a = 0; a < ss; a++) sub.push((a + 0.5) / ss - 0.5);
  const inv = 1 / (offs.length * ss * ss);
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      let s = 0;
      for (const sy of sub) for (const sx of sub) for (const o of offs) {
        const p = plane.pixelToModel(px + sx, py + sy, o);
        if (p[1] < yTop) { s += field(p[0], p[1], p[2]); continue; }
        // the extruded leg widens upwards (about 22% per 100 mm, as the supramalleolar leg widens toward the calf), so a slice that
        // grazes the leg's surface at the cut shows a strip that widens and leaves the field, not
        // a hanging line of constant width
        if (axis) {
          const k = 1 / (1 + 0.0022 * (p[1] - yTop) * L_MM);
          s += field(axis[0] + (p[0] - axis[0]) * k, yTop, axis[1] + (p[2] - axis[1]) * k);
        } else s += field(p[0], foldY(p[1], yTop), p[2]);
      }
      out[py * w + px] = s * inv;
    }
  }
  return out;
}

/** Above the top of the phantom the leg is extended as a prism: the top cross-section (4 mm below
 *  the cut, where the tibia and fibula are diaphyseal tubes of cortex and fatty marrow without
 *  trabecular texture) is repeated upwards. A mirror-repeat of a slab was tried and left periodic
 *  bands and skin ticks wherever the slab was not exactly prismatic. */
export const FOLD_MM = 0;
export function foldY(y, yTop) {
  return y <= yTop ? y : yTop;
}

/** Centre of the leg's cross-section (x, z, model units) at the extrusion top: the axis about which
 *  the extruded leg widens. */
export function extrusionAxis(vol) {
  const [nx, ny, nz] = vol.dims;
  const j = Math.max(0, Math.min(ny - 1, Math.round((extrusionTop(vol) - vol.origin[1]) / vol.h)));
  let sx = 0, sz = 0, n = 0;
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
    if (vol.labels[k * nx * ny + j * nx + i] === 0) continue;
    sx += i; sz += k; n++;
  }
  if (!n) return null;
  return [vol.origin[0] + (sx / n) * vol.h, vol.origin[2] + (sz / n) * vol.h];
}

/** Top of the phantom usable for extrusion (a few mm below the cut). */
export function extrusionTop(vol) {
  // 4 mm below the top: clear of the skin cap that closes the leg (the bones end flat)
  return vol.origin[1] + vol.occupied.hi[1] * vol.h - 4 * MM;
}

/**
 * A trilinear sampler over a per-voxel function value(o) where o is the voxel index.
 * Cheaper than building a full property volume when only slices are needed.
 */
export function voxelSampler(vol, value) {
  const [nx, ny, nz] = vol.dims;
  const { origin, h } = vol;
  const sxy = nx * ny;
  return (x, y, z) => {
    const fx = (x - origin[0]) / h, fy = (y - origin[1]) / h, fz = (z - origin[2]) / h;
    if (fx < 0 || fy < 0 || fz < 0 || fx >= nx - 1 || fy >= ny - 1 || fz >= nz - 1) return value(-1);
    const i = fx | 0, j = fy | 0, k = fz | 0;
    const ax = fx - i, ay = fy - j, az = fz - k;
    const o = k * sxy + j * nx + i;
    const v000 = value(o), v100 = value(o + 1), v010 = value(o + nx), v110 = value(o + nx + 1);
    const v001 = value(o + sxy), v101 = value(o + sxy + 1), v011 = value(o + sxy + nx), v111 = value(o + sxy + nx + 1);
    const c00 = v000 + (v100 - v000) * ax, c10 = v010 + (v110 - v010) * ax;
    const c01 = v001 + (v101 - v001) * ax, c11 = v011 + (v111 - v011) * ax;
    const c0 = c00 + (c10 - c00) * ay, c1 = c01 + (c11 - c01) * ay;
    return c0 + (c1 - c0) * az;
  };
}

/** Per-voxel value with partial-volume mixing from a 256 lookup (index -1 = outside). */
export function mixedValue(vol, table, outside = table[0]) {
  const { labels, labels2, frac } = vol;
  return (o) => {
    if (o < 0) return outside;
    const f = frac[o];
    return f === 0 ? table[labels[o]] : (table[labels[o]] * (255 - f) + table[labels2[o]] * f) * (1 / 255);
  };
}
