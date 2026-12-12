/* Overlays computed from the phantom: labels, pain and treated areas, measurements.
 *
 * Everything is in image pixel coordinates of the image it belongs to, and is derived from the
 * posed phantom geometry (structure signed distance functions, landmarks) through the same
 * projection or slice mapping the image was rendered with, so drawn lines and numbers agree.
 *
 * Geometry objects (one per image):
 *   { kind: 'projection', w, h, project(p) -> [x, y] }                         radiographs
 *   { kind: 'slice', w, h, plane, thickMm }                                     CT, MRI, sections
 *   { kind: 'us', w, h, project(p) -> [x, y, outMm], unproject(x, y) -> p, layout } ultrasound
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MM, L_MM, v3, stableStringify, ROOT } from './modalities/common.mjs';
import { codeHash } from './volume.mjs';

const CACHE = join(ROOT, '.cache');

/* ---------- structure survey ---------- */

const GROUP_PRIORITY = { bone: 10, tendon: 8, ligament: 7, fascia: 7, nerve: 6, vessel: 5, muscle: 5, cartilage: 3, fat: 3, joint: 4, skin: 1, nail: 6, lesion: 9, hardware: 9 };

function groupOf(s, cls) {
  const g = String(s.group || '').toLowerCase();
  if (g) {
    if (/bone|osse|skelet/.test(g)) return 'bone';
    if (/tendon/.test(g)) return 'tendon';
    if (/ligament|capsule|plate/.test(g)) return 'ligament';
    if (/fascia/.test(g)) return 'fascia';
    if (/nerve/.test(g)) return 'nerve';
    if (/vessel|arter|vein/.test(g)) return 'vessel';
    if (/muscle/.test(g)) return 'muscle';
    if (/cartilage/.test(g)) return 'cartilage';
    if (/fat/.test(g)) return 'fat';
    if (/skin/.test(g)) return 'skin';
    if (/nail/.test(g)) return 'nail';
    if (/lesion|patho/.test(g)) return 'lesion';
    if (/hardware|metal/.test(g)) return 'hardware';
  }
  const c = cls;
  if (c === 'cortical' || c === 'cancellous' || c === 'osteophyte') return 'bone';
  if (c === 'tendon' || c === 'tendinosis') return 'tendon';
  if (c === 'ligament' || c === 'plate') return 'ligament';
  if (c === 'fascia') return 'fascia';
  if (c === 'nerve' || c === 'neuroma') return 'nerve';
  if (c === 'artery' || c === 'vein') return 'vessel';
  if (c === 'muscle') return 'muscle';
  if (c === 'cartilage') return 'cartilage';
  if (c === 'fat' || c === 'fatpad') return 'fat';
  if (c === 'skin') return 'skin';
  if (c.startsWith('nail')) return 'nail';
  if (c === 'metal') return 'hardware';
  return 'other';
}

/** Survey every structure: centroid, bounding box, principal axis, volume. Cached per state. */
export function surveyStructures(ctx, state = {}) {
  const { phantom, tissues } = ctx;
  const key = createHash('sha256').update(stableStringify({ state, code: codeHash(), v: 3 })).digest('hex').slice(0, 16);
  const file = join(CACHE, `survey-${key}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const b = phantom.bounds;
  const sdf = phantom.sdf || {};
  const list = phantom.structures || Object.keys(sdf).map((id) => ({ id, name: id, tissue: 0 }));
  const res = {};
  const coarse = 2.5 * MM;
  for (const s of list) {
    const f = sdf[s.id];
    if (!f) continue;
    // coarse pass for the bounding box
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], any = false;
    const bb = s.bbox || s.bounds || null;
    const bmin = bb ? bb.min ?? bb[0] : b.min, bmax = bb ? bb.max ?? bb[1] : b.max;
    for (let z = bmin[2]; z <= bmax[2]; z += coarse) for (let y = bmin[1]; y <= bmax[1]; y += coarse) for (let x = bmin[0]; x <= bmax[0]; x += coarse) {
      if (f(x, y, z) < coarse * 0.9) {
        any = true;
        if (x < lo[0]) lo[0] = x; if (y < lo[1]) lo[1] = y; if (z < lo[2]) lo[2] = z;
        if (x > hi[0]) hi[0] = x; if (y > hi[1]) hi[1] = y; if (z > hi[2]) hi[2] = z;
      }
    }
    if (!any) continue;
    lo = lo.map((v) => v - coarse); hi = hi.map((v) => v + coarse);
    // fine pass: interior points
    const ext = v3.sub(hi, lo);
    const vol = ext[0] * ext[1] * ext[2];
    const step = Math.max(0.5 * MM, Math.cbrt(vol / 60000));
    let n = 0;
    const m = [0, 0, 0];
    const pts = [];
    const tlo = [1e9, 1e9, 1e9], thi = [-1e9, -1e9, -1e9];
    for (let z = lo[2]; z <= hi[2]; z += step) for (let y = lo[1]; y <= hi[1]; y += step) for (let x = lo[0]; x <= hi[0]; x += step) {
      if (f(x, y, z) < 0) {
        n++; m[0] += x; m[1] += y; m[2] += z;
        pts.push(x, y, z);
        if (x < tlo[0]) tlo[0] = x; if (y < tlo[1]) tlo[1] = y; if (z < tlo[2]) tlo[2] = z;
        if (x > thi[0]) thi[0] = x; if (y > thi[1]) thi[1] = y; if (z > thi[2]) thi[2] = z;
      }
    }
    if (!n) continue;
    const c = m.map((v) => v / n);
    // principal axis by power iteration on the covariance
    const C = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < pts.length; i += 3) {
      const d = [pts[i] - c[0], pts[i + 1] - c[1], pts[i + 2] - c[2]];
      for (let a = 0; a < 3; a++) for (let bq = 0; bq < 3; bq++) C[a * 3 + bq] += d[a] * d[bq];
    }
    let ax = [0.3, 0.2, 0.9];
    for (let it = 0; it < 50; it++) ax = v3.norm([C[0] * ax[0] + C[1] * ax[1] + C[2] * ax[2], C[3] * ax[0] + C[4] * ax[1] + C[5] * ax[2], C[6] * ax[0] + C[7] * ax[1] + C[8] * ax[2]]);
    // extent along the axis
    let tmin = 1e9, tmax = -1e9;
    for (let i = 0; i < pts.length; i += 3) { const t = (pts[i] - c[0]) * ax[0] + (pts[i + 1] - c[1]) * ax[1] + (pts[i + 2] - c[2]) * ax[2]; if (t < tmin) tmin = t; if (t > tmax) tmax = t; }
    // deepest point (most negative sdf) among a subset: a safe label anchor inside the structure
    let deep = c, dd = f(c[0], c[1], c[2]);
    for (let i = 0; i < pts.length; i += 3 * Math.max(1, Math.floor(pts.length / 3 / 4000))) {
      const v = f(pts[i], pts[i + 1], pts[i + 2]);
      if (v < dd) { dd = v; deep = [pts[i], pts[i + 1], pts[i + 2]]; }
    }
    const cls = tissues.cls[s.tissue] || 'muscle';
    res[s.id] = {
      id: s.id, name: s.name || s.id, tissue: s.tissue, cls, group: groupOf(s, cls),
      centroid: c, deepest: deep, axis: ax, along: [tmin, tmax], bbox: { min: tlo, max: thi },
      volumeMm3: n * (step * L_MM) ** 3, step,
    };
  }
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(file, JSON.stringify(res));
  return res;
}

/* ---------- labels ---------- */

/** Which groups are visible per modality/window. */
export const VISIBLE = {
  xray: new Set(['bone', 'hardware']),
  'ct-bone': new Set(['bone', 'hardware']),
  'ct-soft': new Set(['bone', 'tendon', 'muscle', 'ligament', 'fascia', 'hardware', 'lesion']),
  mri: new Set(['bone', 'tendon', 'ligament', 'fascia', 'nerve', 'vessel', 'muscle', 'cartilage', 'lesion', 'hardware', 'fat']),
  us: new Set(['bone', 'tendon', 'ligament', 'fascia', 'nerve', 'vessel', 'muscle', 'lesion', 'fat']),
  section: new Set(['bone', 'tendon', 'ligament', 'nail', 'nerve', 'vessel']),
};

function tidyName(name) {
  return String(name).replace(/\s+/g, ' ').trim().replace(/^./, (c) => c.toUpperCase());
}

/** Greedy placement: keep anchors at least minDist apart, by priority. */
function declutter(cands, minDist, max, reject = null) {
  cands.sort((a, b) => b.score - a.score);
  const out = [];
  for (const c of cands) {
    if (out.length >= max) break;
    // the first anchor that is clear of the labels already placed (and not rejected) wins
    const opts = [[c.x, c.y], ...(c.alts || [])];
    const at = opts.find(([x, y]) => !(reject && reject(x, y)) && !out.some((o) => Math.hypot(o.x - x, o.y - y) < minDist));
    if (!at) continue;
    out.push({ ...c, x: at[0], y: at[1] });
  }
  return out.map(({ id, text, x, y }) => ({ id, text, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }));
}

/** Image test for label anchors: true where the radiograph is burnt out or blank around (x, y). */
function blownOrBlank(image) {
  if (!image || !image.img) return null;
  const { img, w, h } = image;
  const full = img instanceof Uint16Array ? 65535 : img instanceof Float32Array || img instanceof Float64Array ? 1 : 255;
  return (x, y) => {
    let sum = 0, n = 0;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const px = Math.round(x) + dx, py = Math.round(y) + dy;
      if (px < 0 || py < 0 || px >= w || py >= h) continue;
      sum += img[py * w + px] / full; n++;
    }
    const m = n ? sum / n : 0;
    return m > 0.95 || m < 0.04;
  };
}

/** Labels for a projection image (radiograph): structure centroids projected, inside the image. */
export function projectionLabels(ctx, survey, geom, { visible = VISIBLE.xray, max = 30, minDist = null, exclude = [], image = null } = {}) {
  const sdf = ctx.phantom.sdf || {};
  const cands = [];
  const m = 12;
  const inside = ([x, y]) => x > m && y > m && x < geom.w - m && y < geom.h - m;
  for (const s of Object.values(survey)) {
    if (!visible.has(s.group) || exclude.includes(s.id)) continue;
    if (!sdf[s.id]) continue;
    const f = sdf[s.id];
    // anchors: the deepest interior point (inside even for curved bones), then points inside the
    // structure along its axis, for a bone overlapped by a neighbour in this projection
    const pts = [s.deepest || s.centroid, s.centroid];
    for (const t of [0.5, -0.5, 0.25, -0.25, 0.7, -0.7]) {
      const q = v3.add(s.centroid, v3.mul(s.axis, (t > 0 ? s.along[1] : -s.along[0]) * t));
      if (f(q[0], q[1], q[2]) < 0) pts.push(q);
    }
    // a radiograph integrated over a slab (sesamoid axial) shows only what lies in the slab: the
    // anchor must be in the slab by 1 mm and 1 mm deep in the structure
    const inSlab = (p) => {
      if (!geom.slab) return true;
      const sv = v3.dot(p, geom.slab.n);
      return sv >= geom.slab.min + 1 * MM && sv <= geom.slab.max - 1 * MM && f(p[0], p[1], p[2]) < -1 * MM;
    };
    const proj = pts.filter(inSlab).map((p) => geom.project(p)).filter(inside);
    if (!proj.length) continue;
    // projected size for priority
    const a = geom.project(v3.add(s.centroid, v3.mul(s.axis, s.along[1])));
    const bq = geom.project(v3.add(s.centroid, v3.mul(s.axis, s.along[0])));
    const len = Math.hypot(a[0] - bq[0], a[1] - bq[1]);
    cands.push({ id: s.id, text: tidyName(s.name), x: proj[0][0], y: proj[0][1], alts: proj.slice(1), score: (GROUP_PRIORITY[s.group] || 1) * 10 + Math.min(40, len / 8) });
  }
  // no label on a part of the film that is burnt out or blank (a structure not seen there)
  return declutter(cands, minDist ?? Math.hypot(geom.w, geom.h) * 0.025, max, blownOrBlank(image));
}

/** Cross-section samples of a structure in a plane: returns { n, area mm2, anchor [px,py], depth }. */
function crossSection(f, plane, s, stepPx) {
  // quick reject with the bounding box against the plane
  const bb = s.bbox;
  const corners = [];
  for (const x of [bb.min[0], bb.max[0]]) for (const y of [bb.min[1], bb.max[1]]) for (const z of [bb.min[2], bb.max[2]]) corners.push(v3.dot(v3.sub([x, y, z], plane.center), plane.n));
  if (Math.min(...corners) > 0.5 * MM || Math.max(...corners) < -0.5 * MM) return null;
  // in-plane rectangle of the bbox
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const x of [bb.min[0], bb.max[0]]) for (const y of [bb.min[1], bb.max[1]]) for (const z of [bb.min[2], bb.max[2]]) {
    const [px, py] = plane.modelToPixel([x, y, z]);
    x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py);
  }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(plane.w - 1, Math.ceil(x1)); y1 = Math.min(plane.h - 1, Math.ceil(y1));
  if (x0 > x1 || y0 > y1) return null;
  let n = 0, best = null, bd = 0;
  for (let py = y0; py <= y1; py += stepPx) for (let px = x0; px <= x1; px += stepPx) {
    const p = plane.pixelToModel(px, py, 0);
    const d = f(p[0], p[1], p[2]);
    if (d < 0) { n++; if (d < bd) { bd = d; best = [px, py]; } }
  }
  if (!n) return null;
  const area = n * (stepPx * plane.pixelMm) ** 2;
  return { n, area, anchor: best, depthMm: -bd * L_MM };
}

/** Labels for a slice: structures cut by the plane, anchored at their deepest in-plane point.
 * `seen` (id -> number of slices of the same stack that already name it) lowers the rank of a
 * structure named on many slices a little, so a stack names more of the anatomy as it is scrolled. */
export function sliceLabels(ctx, survey, plane, { visible = VISIBLE.mri, max = 14, minAreaMm2 = 6, minDist = null, exclude = [], prefer = [], drop = [], seen = null, repeatPenalty = 0, repeatCap = 0 } = {}) {
  const sdf = ctx.phantom.sdf || {};
  const stepPx = Math.max(2, Math.round(1.0 / plane.pixelMm));
  const cands = [];
  for (const s of Object.values(survey)) {
    if (!visible.has(s.group) || exclude.includes(s.id) || drop.some((re) => re.test(s.id))) continue;
    const f = sdf[s.id];
    if (!f) continue;
    const cs = crossSection(f, plane, s, stepPx);
    if (!cs) continue;
    const minA = s.group === 'nerve' || s.group === 'vessel' ? Math.min(minAreaMm2, 2.5) : minAreaMm2;
    if (cs.area < minA) continue;
    const [x, y] = cs.anchor;
    const m = 6;
    if (!(x > m && y > m && x < plane.w - m && y < plane.h - m)) continue;
    const bonus = prefer.reduce((b, [re, v]) => (re.test(s.id) ? Math.max(b, v) : b), 0);
    const repeat = seen ? Math.min(repeatCap, repeatPenalty * (seen.get(s.id) || 0)) : 0;
    cands.push({ id: s.id, text: tidyName(s.name), x, y, score: (GROUP_PRIORITY[s.group] || 1) * 10 + Math.min(30, Math.sqrt(cs.area)) + bonus - repeat });
  }
  return declutter(cands, minDist ?? plane.w * 0.06, max);
}

/** Labels for an ultrasound image: structures cut by the image plane inside the B-mode area. */
export function usLabels(ctx, survey, us, { visible = VISIBLE.us, max = 8, minAreaMm2 = 3, prefer = [], drop = [], depthMm = {}, minDist = 0.065 } = {}) {
  const L = us.layout;
  const plane = {
    w: Math.round(L.iw), h: Math.round(L.ih), pixelMm: 1 / L.scale,
    center: us.frame.at(0, L.depthMm / 2), n: us.frame.normal,
    pixelToModel: (px, py) => us.frame.at((px + 0.5) / L.scale - L.widthMm / 2, (py + 0.5) / L.scale),
    modelToPixel: (p) => { const [a, d, o] = us.frame.toPlane(p); return [(a + L.widthMm / 2) * L.scale - 0.5, d * L.scale - 0.5, o]; },
  };
  const labels = sliceLabels(ctx, survey, plane, { visible, max: max * 2, minAreaMm2, minDist: plane.w * minDist, prefer, drop });
  // soft tissue in the acoustic shadow of a bone is not seen: no label there (bones keep theirs)
  const G = us.grid, cls = ctx.tissues && ctx.tissues.cls;
  const BONY = new Set(['cortical', 'cancellous', 'marrow']);
  const shadowed = (x, y) => {
    if (!G || !cls) return false;
    const c = Math.floor((x / plane.w) * G.nL), r = Math.floor((y / plane.h) * G.nA);
    if (c < 0 || c >= G.nL || r < 0 || r >= G.nA) return false;
    if (BONY.has(cls[G.tis[r * G.nL + c]])) return false;
    for (let k = 0; k < r - 1; k++) if (cls[G.tis[k * G.nL + c]] === 'cortical') return true;
    return false;
  };
  // a layer named at a set depth under the skin (the heel fat pad at 7 mm), where it is there
  for (const l of labels) {
    const dm = depthMm[l.id];
    const f = (ctx.phantom.sdf || {})[l.id];
    if (!dm || !f) continue;
    const y = dm * L.scale - 0.5 + (us.frame.gap ? us.frame.gap((l.x + 0.5) / L.scale - L.widthMm / 2) * L.scale : 0);
    const p = plane.pixelToModel(l.x, y);
    if (f(p[0], p[1], p[2]) < 0) l.y = y;
  }
  return labels.filter((l) => !shadowed(l.x, l.y)).slice(0, max)
    .map((l) => ({ ...l, x: Math.round((l.x + L.x0) * 10) / 10, y: Math.round((l.y + L.y0) * 10) / 10 }));
}

/* ---------- regions: pain and treated areas ---------- */

/** Resolve a region description to an inside test in model space. */
export function regionFn(ctx, region) {
  const lm = ctx.phantom.landmarks || {};
  const c = region.center || (region.landmark && lm[region.landmark]) || null;
  const r = (region.radiusMm ?? 10) * MM;
  const sdf = ctx.phantom.sdf || {};
  let base;
  if (region.shape === 'capsule') {
    const a = region.a, b = region.b;
    base = (p) => {
      const ab = v3.sub(b, a), ap = v3.sub(p, a);
      const t = Math.max(0, Math.min(1, v3.dot(ap, ab) / v3.dot(ab, ab)));
      return v3.len(v3.sub(ap, v3.mul(ab, t))) - r;
    };
  } else {
    if (!c) throw new Error('region needs a centre or a landmark');
    base = (p) => v3.len(v3.sub(p, c)) - r;
  }
  const within = region.structure && sdf[region.structure] ? sdf[region.structure] : null;
  const grow = (region.marginMm ?? 0) * MM;
  return {
    test: (p) => base(p) < 0 && (!within || within(p[0], p[1], p[2]) < grow),
    bbox: region.shape === 'capsule'
      ? { min: [0, 1, 2].map((i) => Math.min(region.a[i], region.b[i]) - r), max: [0, 1, 2].map((i) => Math.max(region.a[i], region.b[i]) + r) }
      : { min: c.map((v) => v - r), max: c.map((v) => v + r) },
  };
}

/** Outline polygon(s) of a region in an image: rasterise, then trace the contour. */
export function regionOverlay(ctx, region, geom, { feather = null } = {}) {
  const R = regionFn(ctx, region);
  const ds = 2; // mask downsample (px)
  const W = Math.ceil(geom.w / ds), H = Math.ceil(geom.h / ds);
  const mask = new Uint8Array(W * H);
  if (geom.kind === 'projection') {
    const step = 0.8 * MM;
    for (let z = R.bbox.min[2]; z <= R.bbox.max[2]; z += step) for (let y = R.bbox.min[1]; y <= R.bbox.max[1]; y += step) for (let x = R.bbox.min[0]; x <= R.bbox.max[0]; x += step) {
      if (!R.test([x, y, z])) continue;
      const [px, py] = geom.project([x, y, z]);
      const rr = Math.max(1, Math.ceil((step * L_MM) / (geom.pixelMm || 0.25) / ds * 0.75));
      splat(mask, W, H, px / ds, py / ds, rr);
    }
  } else {
    // slice-like: test the in-plane points
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const p = geom.kind === 'us' ? geom.unproject(px * ds + ds / 2, py * ds + ds / 2) : geom.plane.pixelToModel(px * ds + ds / 2 - 0.5, py * ds + ds / 2 - 0.5, 0);
      if (geom.kind === 'us') {
        const L = geom.layout;
        const ix = px * ds, iy = py * ds;
        if (ix < L.x0 || iy < L.y0 || ix > L.x0 + L.iw || iy > L.y0 + L.ih) continue;
      }
      if (R.test(p)) mask[py * W + px] = 1;
    }
  }
  const polys = traceContours(mask, W, H).map((poly) => simplify(poly.map(([x, y]) => [x * ds, y * ds]), 1.2));
  if (!polys.length) return null;
  const pxMm = geom.kind === 'us' ? 1 / geom.layout.scale : geom.kind === 'slice' ? geom.plane.pixelMm : geom.pixelMm || 0.25;
  return {
    polygons: polys.map((p) => p.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10])),
    feather: Math.round((feather ?? (region.featherMm ?? 3) / pxMm) * 10) / 10,
  };
}

function splat(mask, W, H, cx, cy, r) {
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) mask[y * W + x] = 1;
}

/** Trace outer contours of connected components (Moore neighbour tracing). */
export function traceContours(mask, W, H) {
  const seen = new Uint8Array(W * H);
  const polys = [];
  const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? mask[y * W + x] : 0);
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!mask[y * W + x] || seen[y * W + x] || at(x - 1, y)) continue;
    // flood mark the component so it is traced once
    const stack = [[x, y]];
    let size = 0;
    while (stack.length) {
      const [cx, cy] = stack.pop();
      if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
      const i = cy * W + cx;
      if (!mask[i] || seen[i]) continue;
      seen[i] = 1; size++;
      stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
    if (size < 6) continue;
    const poly = [];
    let px = x, py = y, dir = 6;
    const sx = x, sy = y;
    for (let it = 0; it < W * H * 4; it++) {
      poly.push([px + 0.5, py + 0.5]);
      let found = false;
      for (let k = 0; k < 8; k++) {
        const d = (dir + 6 + k) % 8;
        const nx = px + dirs[d][0], ny = py + dirs[d][1];
        if (at(nx, ny)) { px = nx; py = ny; dir = d; found = true; break; }
      }
      if (!found || (px === sx && py === sy && poly.length > 2)) break;
    }
    polys.push(poly);
  }
  return polys;
}

/** Douglas-Peucker simplification. */
export function simplify(pts, eps) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const L = Math.hypot(bx - ax, by - ay) || 1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / L;
      if (d > md) { md = d; mi = i; }
    }
    if (md > eps && mi > 0) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

/* ---------- measurements ---------- */

const DEG = 180 / Math.PI;
const r1 = (v) => Math.round(v * 10) / 10;

function find(survey, patterns) {
  const all = Object.values(survey);
  for (const p of patterns) {
    const re = p instanceof RegExp ? p : new RegExp(p, 'i');
    const s = all.find((q) => re.test(q.id)) || all.find((q) => re.test(q.name));
    if (s) return s;
  }
  return null;
}

export const BONE = {
  mt1: [/^(metatarsal|mt)[-_ ]?(1|i|first)$/i, /metatarsal.?1\b/i, /first metatarsal/i],
  mt2: [/^(metatarsal|mt)[-_ ]?(2|ii|second)$/i, /metatarsal.?2\b/i, /second metatarsal/i],
  pp1: [/(proximal.?phalanx.?(1|hallux|of the hallux))|((hallux|phalanx.?1).?proximal)/i, /hallux.*proximal/i],
  talus: [/^talus$/i, /talus/i],
  calcaneus: [/^calcaneus$/i, /calcane/i],
  navicular: [/^navicular$/i, /navicular/i],
  tibia: [/^tibia$/i, /tibia/i],
};

/** Shaft axis of a long bone as two model points at 30 % and 70 % of its length. */
function shaftAxis(s) {
  const [a, b] = s.along;
  const p1 = v3.add(s.centroid, v3.mul(s.axis, a + (b - a) * 0.3));
  const p2 = v3.add(s.centroid, v3.mul(s.axis, a + (b - a) * 0.7));
  // orient distal (larger z) second
  return p1[2] <= p2[2] ? [p1, p2] : [p2, p1];
}

function angle2(a1, a2, b1, b2) {
  const u = [a2[0] - a1[0], a2[1] - a1[1]], v = [b2[0] - b1[0], b2[1] - b1[1]];
  const c = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
  return Math.acos(Math.max(-1, Math.min(1, c))) * DEG;
}

/** Extend a 2D segment by a factor about its midpoint (for drawing axes). */
function extend(p, q, f) {
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
  return [[mx + (p[0] - mx) * f, my + (p[1] - my) * f], [mx + (q[0] - mx) * f, my + (q[1] - my) * f]];
}

/** Interior sample points of a structure (model space), on a grid of `step`. */
function interior(f, s, step = 0.8 * MM) {
  const pts = [];
  const { min, max } = s.bbox;
  for (let z = min[2] - step; z <= max[2] + step; z += step) for (let y = min[1] - step; y <= max[1] + step; y += step) for (let x = min[0] - step; x <= max[0] + step; x += step) {
    if (f(x, y, z) < 0) pts.push([x, y, z]);
  }
  return pts;
}

/** The phantom's own anatomical axis of a bone (landmarks `<bone>.axisProximal/axisDistal`), if any. */
function landmarkAxis(ctx, bone) {
  const lm = ctx.phantom.landmarks || {};
  const a = lm[`${bone}.axisProximal`], b = lm[`${bone}.axisDistal`];
  return a && b ? [a, b] : null;
}

/** Angle between two bone shaft axes in a projection image (landmark axes preferred). */
function axisAngle(geom, sa, sb, id, label, axA = null, axB = null) {
  const [a1, a2] = (axA || shaftAxis(sa)).map(geom.project);
  const [b1, b2] = (axB || shaftAxis(sb)).map(geom.project);
  const value = angle2(a1, a2, b1, b2);
  const la = extend(a1, a2, 1.5), lb = extend(b1, b2, 1.5);
  return { id, label, kind: 'angle', value: r1(value), unit: 'deg', lines: [[...la[0], ...la[1]].map(r1), [...lb[0], ...lb[1]].map(r1)] };
}

/** Hallux valgus angle (first metatarsal vs proximal phalanx), DP view. */
export function hvAngle(ctx, survey, geom) {
  const mt1 = find(survey, BONE.mt1), pp1 = find(survey, BONE.pp1);
  const axA = landmarkAxis(ctx, 'metatarsal1'), axB = landmarkAxis(ctx, 'phalanxProximal1');
  if ((!mt1 && !axA) || (!pp1 && !axB)) return null;
  return axisAngle(geom, mt1, pp1, 'hva', 'Hallux valgus angle', axA, axB);
}

/** Intermetatarsal angle 1-2, DP view. */
export function imAngle(ctx, survey, geom) {
  const mt1 = find(survey, BONE.mt1), mt2 = find(survey, BONE.mt2);
  const axA = landmarkAxis(ctx, 'metatarsal1'), axB = landmarkAxis(ctx, 'metatarsal2');
  if ((!mt1 && !axA) || (!mt2 && !axB)) return null;
  return axisAngle(geom, mt1, mt2, 'ima', 'Intermetatarsal angle 1-2', axA, axB);
}

/** Meary's angle (talus - first metatarsal axis), lateral view. */
export function mearyAngle(ctx, survey, geom) {
  const ta = find(survey, BONE.talus), mt1 = find(survey, BONE.mt1);
  const lm = ctx.phantom.landmarks || {};
  const axM = landmarkAxis(ctx, 'metatarsal1');
  if ((!ta && !lm['talus.axisHead']) || (!mt1 && !axM)) return null;
  // talar axis: the phantom's neck-to-head axis, else body centre to head centre
  let body, head;
  if (lm['talus.axisNeck'] && lm['talus.axisHead']) { body = lm['talus.axisNeck']; head = lm['talus.axisHead']; }
  else {
    const f = ctx.phantom.sdf[ta.id];
    const pts = interior(f, ta, 1.0 * MM);
    const zs = pts.map((p) => p[2]).sort((a, b) => a - b);
    const zHead = zs[Math.floor(zs.length * 0.9)], zBody = zs[Math.floor(zs.length * 0.35)];
    const mean = (arr) => arr.reduce((s, p) => v3.add(s, p), [0, 0, 0]).map((v) => v / arr.length);
    head = mean(pts.filter((p) => p[2] >= zHead));
    body = mean(pts.filter((p) => Math.abs(p[2] - zBody) < 2 * MM));
  }
  const t1 = geom.project(body), t2 = geom.project(head);
  const [m1, m2] = (axM || shaftAxis(mt1)).map(geom.project);
  const value = angle2(t1, t2, m1, m2);
  const lt = extend(t1, t2, 2.2), lmt = extend(m1, m2, 1.6);
  return { id: 'meary', label: "Meary's angle (talus - first metatarsal)", kind: 'angle', value: r1(value), unit: 'deg', lines: [[...lt[0], ...lt[1]].map(r1), [...lmt[0], ...lmt[1]].map(r1)] };
}

/** Calcaneal pitch: plantar tangent of the calcaneus against the floor, lateral view. */
export function calcanealPitch(ctx, survey, geom) {
  const ca = find(survey, BONE.calcaneus);
  if (!ca) return null;
  const f = ctx.phantom.sdf[ca.id];
  const pts = interior(f, ca, 0.8 * MM).map((p) => [geom.project(p), p]);
  // lowest projected points (largest image y) in the posterior 25 % and anterior 25 % along z
  const zs = pts.map((q) => q[1][2]).sort((a, b) => a - b);
  const zp = zs[Math.floor(zs.length * 0.22)], za = zs[Math.floor(zs.length * 0.8)];
  let P1 = null, P2 = null;
  for (const [px, p] of pts) {
    if (p[2] <= zp && (!P1 || px[1] > P1[1])) P1 = px;
    if (p[2] >= za && (!P2 || px[1] > P2[1])) P2 = px;
  }
  // tangent: line through P1 that touches the anterior plantar surface (max angle)
  let best = P2, ba = -1e9;
  for (const [px, p] of pts) {
    if (p[2] < za) continue;
    const ang = Math.atan2(px[1] - P1[1], Math.abs(px[0] - P1[0]));
    if (ang > ba) { ba = ang; best = px; }
  }
  P2 = best;
  // floor line: the detector row of y = 0 under the heel and the forefoot
  const f1 = geom.project([ca.centroid[0], 0, 0.02]), f2 = geom.project([ca.centroid[0], 0, 0.75]);
  const value = angle2(P1, P2, f1, f2);
  const ext = extend(P1, P2, 1.25);
  return { id: 'calcaneal-pitch', label: 'Calcaneal pitch', kind: 'angle', value: r1(value), unit: 'deg', lines: [[...ext[0], ...ext[1]].map(r1), [...f1, ...f2].map(r1)] };
}

/** Talonavicular coverage angle, DP view: talar head articular line vs navicular articular line. */
export function tnCoverage(ctx, survey, geom) {
  const ta = find(survey, BONE.talus), na = find(survey, BONE.navicular);
  if (!ta || !na) return null;
  const tp = interior(ctx.phantom.sdf[ta.id], ta, 0.8 * MM);
  const np = interior(ctx.phantom.sdf[na.id], na, 0.8 * MM);
  // talar head: points in the anterior 12 % of the talus; its medial and lateral extremes
  const tz = tp.map((p) => p[2]).sort((a, b) => a - b);
  const zh = tz[Math.floor(tz.length * 0.88)];
  const head = tp.filter((p) => p[2] >= zh).map(geom.project);
  // navicular: posterior 30 % of its points
  const nz = np.map((p) => p[2]).sort((a, b) => a - b);
  const zn = nz[Math.floor(nz.length * 0.3)];
  const nav = np.filter((p) => p[2] <= zn).map(geom.project);
  const ext = (arr) => { let a = arr[0], b = arr[0]; for (const q of arr) { if (q[0] < a[0]) a = q; if (q[0] > b[0]) b = q; } return [a, b]; };
  const [t1, t2] = ext(head), [n1, n2] = ext(nav);
  const value = angle2(t1, t2, n1, n2);
  return { id: 'tn-coverage', label: 'Talonavicular coverage angle', kind: 'angle', value: r1(Math.min(value, 180 - value)), unit: 'deg', lines: [[...t1, ...t2].map(r1), [...n1, ...n2].map(r1)] };
}

/**
 * Thickness of a structure across a line in an image (slice or ultrasound): the run of pixels
 * inside the structure along the line through `at` in direction `dir` (image pixels).
 */
export function thicknessAcross(ctx, structureId, geom, at, dir, { id, label } = {}) {
  const f = ctx.phantom.sdf[structureId];
  if (!f) return null;
  const toModel = geom.kind === 'us' ? (x, y) => geom.unproject(x, y) : (x, y) => geom.plane.pixelToModel(x, y, 0);
  const pxMm = geom.kind === 'us' ? 1 / geom.layout.scale : geom.plane.pixelMm;
  const d = Math.hypot(dir[0], dir[1]);
  const ux = dir[0] / d, uy = dir[1] / d;
  let first = null, last = null;
  const range = 40 / pxMm;
  for (let t = -range; t <= range; t += 0.25) {
    const x = at[0] + ux * t, y = at[1] + uy * t;
    const p = toModel(x, y);
    if (f(p[0], p[1], p[2]) < 0) { if (first === null) first = t; last = t; }
    else if (first !== null && t > last + 4) break;
  }
  if (first === null) return null;
  const p1 = [at[0] + ux * first, at[1] + uy * first], p2 = [at[0] + ux * last, at[1] + uy * last];
  const mm = (last - first + 0.25) * pxMm;
  return { id: id || `${structureId}-thickness`, label: label || 'Thickness', kind: 'length', value: r1(mm), unit: 'mm', lines: [[...p1, ...p2].map(r1)] };
}

/** Model-space bounding box of the state's lesions of a tissue (for projection measurements). */
export function lesionBox(ctx, tissueName) {
  const S = ctx.phantom.state || {};
  const lm = ctx.phantom.landmarks || {};
  const pt = (v) => (typeof v === 'string' ? lm[v] : v);
  const rad = (p, k) => {
    const v = p[k] ?? (p[`${k}Mm`] !== undefined ? (Array.isArray(p[`${k}Mm`]) ? p[`${k}Mm`].map((q) => q * MM) : p[`${k}Mm`] * MM) : 0);
    return Array.isArray(v) ? Math.max(...v) : v;
  };
  let lo = null, hi = null;
  for (const L of S.lesions || []) {
    if (L.tissue !== tissueName) continue;
    const p = L.params || {};
    const pts = L.primitive === 'capsule' ? [pt(p.a), pt(p.b)] : [pt(p.c)];
    const r = Math.max(rad(p, 'r'), rad(p, 'ra'), rad(p, 'rb'), rad(p, 'h') * 1.8) + 1 * MM;
    for (const q of pts) {
      if (!q) continue;
      lo = lo ? lo.map((v, i) => Math.min(v, q[i] - r)) : q.map((v) => v - r);
      hi = hi ? hi.map((v, i) => Math.max(v, q[i] + r)) : q.map((v) => v + r);
    }
  }
  return lo ? { min: lo, max: hi } : null;
}

/**
 * Size of a tissue region in an image (neuroma size, fracture gap): the pixels showing the
 * tissue (slice and ultrasound: in-plane test; projection: projected interior points of the
 * lesion box) are reduced to their principal axes. `value` is the long axis for kind 'size' and
 * the short axis (gap width) for kind 'gap'; both axes are drawn.
 */
export function tissueExtent(ctx, tissueNames, geom, { id, label, kind = 'size', bbox = null } = {}) {
  const T = ctx.tissues;
  const want = new Uint8Array(256);
  for (let i = 0; i < T.names.length; i++) if (tissueNames.includes(T.names[i]) || tissueNames.includes(T.cls[i])) want[i] = 1;
  const tAt = ctx.phantom.tissueAt;
  const pts = [];
  let pxMm;
  if (geom.kind === 'projection') {
    const box = bbox || (tissueNames.map((n) => lesionBox(ctx, n)).find(Boolean));
    if (!box) return null;
    const step = 0.4 * MM;
    let mag = 0, nm = 0;
    for (let z = box.min[2]; z <= box.max[2]; z += step) for (let y = box.min[1]; y <= box.max[1]; y += step) for (let x = box.min[0]; x <= box.max[0]; x += step) {
      if (!want[tAt(x, y, z)]) continue;
      pts.push(geom.project([x, y, z]));
      if (geom.magnification) { mag += geom.magnification([x, y, z]); nm++; }
    }
    pxMm = (geom.pixelMm || 0.25) / (nm ? mag / nm : 1);
  } else {
    const toModel = geom.kind === 'us' ? (x, y) => geom.unproject(x, y) : (x, y) => geom.plane.pixelToModel(x, y, 0);
    pxMm = geom.kind === 'us' ? 1 / geom.layout.scale : geom.plane.pixelMm;
    const step = Math.max(0.5, 0.1 / pxMm);
    const L = geom.layout;
    const x0 = L ? L.x0 : 0, y0 = L ? L.y0 : 0, x1 = L ? L.x0 + L.iw : geom.w, y1 = L ? L.y0 + L.ih : geom.h;
    for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
      const p = toModel(x, y);
      if (want[tAt(p[0], p[1], p[2])]) pts.push([x, y]);
    }
  }
  if (pts.length < 3) return null;
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
  let sxx = 0, syy = 0, sxy = 0;
  for (const [x, y] of pts) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
  const th = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const e1 = [Math.cos(th), Math.sin(th)], e2 = [-Math.sin(th), Math.cos(th)];
  const span = (e) => {
    let a = Infinity, b = -Infinity;
    for (const [x, y] of pts) { const t = (x - mx) * e[0] + (y - my) * e[1]; if (t < a) a = t; if (t > b) b = t; }
    return [a, b];
  };
  const [a1, b1] = span(e1), [a2, b2] = span(e2);
  const seg = (e, a, b) => [mx + e[0] * a, my + e[1] * a, mx + e[0] * b, my + e[1] * b].map(r1);
  const major = (b1 - a1) * pxMm, minor = (b2 - a2) * pxMm;
  return {
    id: id || `${tissueNames[0]}-${kind}`, label: label || (kind === 'gap' ? 'Gap' : 'Size'), kind: kind === 'gap' ? 'length' : 'size',
    value: r1(kind === 'gap' ? minor : major), unit: 'mm', ...(kind === 'gap' ? {} : { minor: r1(minor) }),
    lines: [seg(e1, a1, b1), seg(e2, a2, b2)],
  };
}
