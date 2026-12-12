/* Anatomical section: a labelled cross-section illustration from the analytic phantom.
 *
 * A clean medical-illustration rendering in the site's light-on-dark family: calm tints of cool
 * white, azure and neutral greys on the dark stage colour, no red and no green. Tissues come from
 * tissueAt on a fine grid (3 x 3 supersampled for smooth edges); the skin is split by depth below
 * the surface into stratum corneum, viable epidermis (with a wavy dermo-epidermal junction) and
 * dermis; fat shows lobules and septa; cancellous bone a trabecular texture. Boundaries get a thin
 * lighter outline, as in an illustration.
 *
 * Sections: the nail unit in transverse and sagittal section through the hallux tip, and the skin
 * layers of the plantar heel. Labels are returned as data (anchors in image pixels), never drawn.
 */
import { MM, L_MM, v3, clamp, smoothstep, vnoise3, worley3, makePlane, ORIENT, trabecular } from './common.mjs';

const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

/** Section palette: stage dark, cool whites, azures and neutral greys. */
export const PALETTE = {
  air: hex('#05070b'),
  corneum: hex('#dce9f5'),
  epidermis: hex('#9ccbf3'),
  dermis: hex('#3f78b4'),
  fat: hex('#17222f'),
  septum: hex('#465a72'),
  fatpad: hex('#1c2938'),
  muscle: hex('#3b4757'),
  tendon: hex('#c5cad3'),
  ligament: hex('#b4bac5'),
  fascia: hex('#cfd4dc'),
  plate: hex('#b4bac5'),
  cortical: hex('#eef1f5'),
  cancellous: hex('#8a93a2'),
  marrow: hex('#6b7687'),
  cartilage: hex('#b9deff'),
  fluid: hex('#0e1d30'),
  nerve: hex('#7cc4ff'),
  artery: hex('#6f86a5'),
  vein: hex('#56698a'),
  nailplate: hex('#f4f9ff'),
  nailbed: hex('#3ba4ff'),
  nailmatrix: hex('#1c63c8'),
  nailfold: hex('#9ccbf3'),
  edema: hex('#24476e'),
  marrowedema: hex('#9fb4cf'),
  tendinosis: hex('#8f9aab'),
  neuroma: hex('#5d8fc4'),
  bursa: hex('#12263d'),
  osteophyte: hex('#eef1f5'),
  fracture: hex('#2a3442'),
  callusimm: hex('#a9b8cc'),
  callusmat: hex('#dfe5ec'),
  metal: hex('#ffffff'),
  scar: hex('#7d8796'),
  sheath: hex('#0e1d30'),
  bursanormal: hex('#1a2a3c'),
  keratin: hex('#e6eef7'),
  granulation: hex('#5a7aa0'),
  slough: hex('#a3afbf'),
  eschar: hex('#262c35'),
  pus: hex('#7f8fa4'),
};

export const LAYER_NAMES = {
  corneum: 'Stratum corneum', epidermis: 'Epidermis', dermis: 'Dermis', fat: 'Subcutaneous fat', fatpad: 'Plantar fat pad',
  nailplate: 'Nail plate', nailbed: 'Nail bed', nailmatrix: 'Nail matrix', nailfold: 'Nail fold', cortical: 'Distal phalanx',
  cancellous: 'Cancellous bone', marrow: 'Bone marrow', septum: 'Fibrous septa', cartilage: 'Articular cartilage',
  fluid: 'Joint fluid', tendon: 'Tendon', ligament: 'Ligament', nerve: 'Digital nerve', artery: 'Digital artery',
  vein: 'Vein', skin: 'Skin', muscle: 'Muscle', fascia: 'Fascia',
};

function landmarkOf(phantom, names, fb) {
  const L = phantom.landmarks || {};
  for (const n of names) if (L[n]) return L[n];
  const keys = Object.keys(L);
  for (const n of names) { const re = new RegExp(n.replace(/[-_ ]/g, '.?'), 'i'); const k = keys.find((kk) => re.test(kk)); if (k) return L[k]; }
  return fb;
}

/** Section definitions. Each returns a plane for the phantom. */
export const SECTIONS = {
  'nail-transverse': {
    label: 'Nail unit, transverse section through the hallux tip',
    primaryBone: 'phalanxDistal1',
    // the hallux alone: the neighbouring toe is left out of the illustration
    isolate: true,
    plane(P) {
      const { mid } = halluxNail(P, 0.62);
      // framed on the whole cross-section of the toe (nail, folds, bone and pulp) with at least
      // 2.5 mm of air round the skin
      return fitPlane(P, mid, ORIENT.coronal, 1200, 900, { margin: 2.5, isolate: 1 });
    },
  },
  'nail-sagittal': {
    label: 'Nail unit, sagittal section through the hallux',
    primaryBone: 'phalanxDistal1',
    plane(P) {
      const { mid } = halluxNail(P, 0.45);
      // the toe from its tip back over the interphalangeal joint, drawn as a specimen cut across
      // 32 mm from the tip, with 2.5 mm of air all round (the folds over the nail and the whole
      // pulp under the phalanx inside the frame)
      return fitPlane(P, mid, ORIENT.sagittal, 1200, 800, { margin: 2.5, reachMm: 32 });
    },
  },
  'skin-layers': {
    label: 'Skin layers of the plantar heel',
    plane(P) {
      const t = landmarkOf(P, ['medialCalcanealTubercle', 'calcanealTuberosityLower', 'heel-plantar'], [0.0, 0.03, 0.08]);
      // find the plantar skin surface below the tuberosity
      return { find: [t[0], t[1], t[2] + 8 * MM], widthMm: 12, heightMm: 8, w: 1200, h: 800 };
    },
  },
};

/** A point along the hallux distal phalanx (fraction f from base to tip) and the distance from
 * its axis up to the dorsal skin, in model units. */
function halluxNail(P, f) {
  const base = landmarkOf(P, ['phalanxDistal1.base'], [0.118, 0.05, 0.93]);
  const tip = landmarkOf(P, ['phalanxDistal1.tip'], [0.118, 0.045, 0.985]);
  const mid = base.map((b, i) => b + (tip[i] - b) * f);
  const sdf = skinSdf(P);
  let dorsal = 8 * MM;
  if (sdf) {
    for (let d = 0; d < 30 * MM; d += 0.1 * MM) if (sdf(mid[0], mid[1] + d, mid[2]) >= 0) { dorsal = d; break; }
  }
  return { mid, dorsal };
}

/** A plane through `mid` in orientation `o`, sized to the toe's section there with a margin (mm)
 * round its skin, at the aspect of w x h. With `reachMm`, only the part of the section within
 * that distance of the tip (along the image's horizontal axis) is fitted. With `isolate`, only the
 * connected piece of the section that holds `mid` (one toe). */
function fitPlane(P, mid, o, w, h, { margin = 2.5, reachMm = null, isolate = false } = {}) {
  const sdf = skinSdf(P);
  const step = 0.25, R = 30;
  const n = Math.round((2 * R) / step) + 1;
  const probe = makePlane({ center: mid, u: o.u, v: o.v, widthMm: 2 * R + step, heightMm: 2 * R + step, w: n, h: n });
  const inside = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const p = probe.pixelToModel(i, j);
    inside[j * n + i] = (sdf ? sdf(p[0], p[1], p[2]) : P.tissueAt(p[0], p[1], p[2]) === 0 ? 1 : -1) < 0 ? 1 : 0;
  }
  // with `isolate`, the toe is the part of the section nearer its own phalanges than any other
  // toe's: toes pressed together meet at a flattened contact surface (the skin model fuses them
  // there), which becomes this toe's own skin
  let side = null;
  if (isolate) {
    const toeOf = (id) => { const m = /^phalanx(?:Distal|Middle|Proximal)(\d)$/.exec(id); return m ? +m[1] : 0; };
    const ids = Object.keys(P.sdf || {}).filter((k) => toeOf(k));
    const own = ids.filter((k) => toeOf(k) === isolate), other = ids.filter((k) => toeOf(k) !== isolate);
    const dmin = (list, p) => { let d = Infinity; for (const k of list) { const v = P.sdf[k](p[0], p[1], p[2]); if (v < d) d = v; } return d; };
    side = (p) => ((dmin(other, p) - dmin(own, p)) / 2) * L_MM;
  }
  const keep = new Uint8Array(n * n);
  for (let k = 0; k < n * n; k++) {
    if (!inside[k]) continue;
    if (side && side(probe.pixelToModel(k % n, (k / n) | 0)) <= 0) continue;
    keep[k] = 1;
  }
  // the tip: the farthest kept column on the image's left (sagittal: anterior is on the left)
  let x0 = n, x1 = -1, y0 = n, y1 = -1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (keep[j * n + i]) { if (i < x0) x0 = i; if (i > x1) x1 = i; }
  if (reachMm) x1 = Math.min(x1, x0 + Math.round(reachMm / step));
  for (let j = 0; j < n; j++) for (let i = x0; i <= x1; i++) if (keep[j * n + i]) { if (j < y0) y0 = j; if (j > y1) y1 = j; }
  let wm = (x1 - x0) * step + 2 * margin, hm = (y1 - y0) * step + 2 * margin;
  const aspect = w / h;
  if (wm / hm < aspect) wm = hm * aspect; else hm = wm / aspect;
  // centre: the middle of the fitted extent
  const cx = ((x0 + x1) / 2) * step;
  const cy = ((y0 + y1) / 2) * step;
  const c = probe.pixelToModel(cx / step, cy / step);
  const plane = makePlane({ center: c, u: o.u, v: o.v, widthMm: wm, heightMm: hm, w, h });
  if (side) plane.side = side;
  // with `reachMm` the part is drawn as a specimen cut across at the reach (beyond it: air), so
  // the margin of air runs all round it and no tissue touches the frame
  if (reachMm) plane.cutPx = ((x1 * step - (cx - wm / 2)) / wm) * w;
  return plane;
}

function skinSdf(phantom) {
  const s = phantom.sdf || {};
  const key = Object.keys(s).find((k) => /^skin$|skin-?outer|^body$/i.test(k)) || Object.keys(s).find((k) => /skin/i.test(k));
  return key ? s[key] : null;
}

/** Colour of a tissue class at a point (mm coordinates X, Y, Z, depth below skin in mm). */
function shade(cls, X, Y, Z, depthMm, skinThick, surfN) {
  const P = PALETTE;
  switch (cls) {
    case 'skin':
    case 'nailfold': {
      // layer thicknesses scale with the local skin thickness (thick plantar skin, thin dorsal)
      const thick = skinThick;
      const sc = thick > 2.5 ? 0.55 : 0.12;
      const epi = sc + (thick > 2.5 ? 0.35 : 0.1);
      // rete ridges: the epidermis-dermis junction undulates
      const wave = (thick > 2.5 ? 0.12 : 0.05) * Math.sin((X + Z) * 9.0 + vnoise3(X * 2, Y * 2, Z * 2, 5) * 2.5);
      if (depthMm < sc) return mix(P.corneum, P.epidermis, smoothstep(sc * 0.6, sc, depthMm) * 0.5);
      if (depthMm < epi + wave) return P.epidermis;
      // dermis: papillary lighter, reticular denser
      const fib = 0.5 + 0.5 * vnoise3(X / 0.12, Y / 0.06, Z / 0.12, 8);
      const base = mix(P.dermis, P.epidermis, 0.18 * (1 - smoothstep(epi, epi + 0.4, depthMm)));
      return mix(base, mix(P.dermis, P.septum, 0.4), fib * 0.35);
    }
    case 'fat':
    case 'fatpad': {
      // lobules between thin septa: a soft edge, about half of the walls interrupted, the septa
      // at 0.6 of full contrast
      const s = cls === 'fatpad' ? 2.2 : 1.6;
      // the cell coordinates are warped by a smooth noise of about half a lobule, so the septa
      // curve and the lobules are rounded, not straight-walled polygons
      const wq = 0.38 * s, wf = 1 / (1.2 * s);
      const Xw = X + wq * vnoise3(X * wf, Y * wf, Z * wf, 23);
      const Yw = Y + wq * vnoise3(X * wf + 3.1, Y * wf, Z * wf, 24);
      const Zw = Z + wq * vnoise3(X * wf, Y * wf + 5.3, Z * wf, 25);
      const [d1, d2] = worley3(Xw / s, Yw / (s * 0.8), Zw / s, 21);
      const wall = (1 - smoothstep(0.0, 0.14, d2 - d1)) * smoothstep(-0.12, 0.12, vnoise3(X / 1.1, Y / 1.1 + 4.2, Z / 1.1, 22));
      const lob = 0.5 + 0.5 * vnoise3(X / 0.8, Y / 0.8, Z / 0.8, 3);
      return mix(mix(P[cls], P.septum, 0.12 * lob), P.septum, 0.6 * wall);
    }
    case 'cancellous': {
      // at this magnification the lattice is drawn at a third of its radiographic scale, as fine
      // plates and rods in fatty marrow (large empty cells would read as lysis)
      const t = trabecular((X * 3) / L_MM, (Y * 3) / L_MM, (Z * 3) / L_MM);
      return mix(mix(hex('#4a5566'), P.cancellous, 0.3), P.cancellous, clamp(t * 1.1, 0, 1));
    }
    case 'muscle': {
      const f = 0.5 + 0.5 * vnoise3(X / 0.1, Y / 0.1, Z / 1.5, 4);
      return mix(P.muscle, hex('#4d5a6c'), f * 0.6);
    }
    case 'tendon':
    case 'ligament':
    case 'fascia':
    case 'plate': {
      const f = 0.5 + 0.5 * vnoise3(X / 0.08, Y / 0.08, Z / 0.8, 6);
      return mix(P[cls], hex('#9aa2af'), f * 0.35);
    }
    case 'nailplate': {
      const f = 0.5 + 0.5 * vnoise3(X / 0.5, Y / 0.05, Z / 0.5, 7);
      return mix(P.nailplate, hex('#cfe2f5'), f * 0.4);
    }
    default:
      return P[cls] || P.muscle;
  }
}

function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

/** Locate the plantar skin surface under a point and build a magnified skin plane. */
function skinPlane(P, def) {
  const sdf = skinSdf(P);
  let p = def.find.slice();
  for (let i = 0; i < 4000; i++) {
    const inside = sdf ? sdf(p[0], p[1], p[2]) < 0 : P.tissueAt(p[0], p[1], p[2]) !== 0;
    if (!inside) break;
    p = [p[0], p[1] - 0.02 * MM, p[2]];
  }
  // centre 3.2 mm inside the surface so the image shows skin and the fat pad below it
  const c = [p[0], p[1] + 3.0 * MM, p[2]];
  return makePlane({ center: c, u: ORIENT.sagittal.u, v: [0, 1, 0], widthMm: def.widthMm, heightMm: def.heightMm, w: def.w, h: def.h });
}

/**
 * Render a section. Returns { rgb (Float32 interleaved), w, h, plane, layers: [{ id, text, x, y }] }.
 */
export function renderSection(ctx, sectionId, opts = {}) {
  const def = SECTIONS[sectionId];
  const { phantom, tissues } = ctx;
  let plane = def.plane(phantom);
  if (plane.find) plane = skinPlane(phantom, plane);
  const draftScale = opts.draft ? 2 : 1;
  const w = Math.round(plane.w / draftScale), h = Math.round(plane.h / draftScale);
  if (draftScale !== 1) plane = Object.assign(makePlane({ center: plane.center, u: plane.u, v: plane.v, widthMm: plane.widthMm, heightMm: plane.heightMm, w, h }), plane.side ? { side: plane.side } : {}, plane.cutPx != null ? { cutPx: plane.cutPx / draftScale } : {});
  const ss = opts.draft ? 2 : 3;
  const sdf = skinSdf(phantom);
  const cls = tissues.cls;
  const rgb = new Float32Array(w * h * 3);
  const layerOf = new Uint8Array(w * h);
  const layerIds = ['air', 'corneum', 'epidermis', 'dermis'];
  // bone tissue is labelled by the bone it belongs to: the bones cut by the plane (the bounding
  // boxes of their structures reach it), each sample given to the nearest; the section's own bone
  // (the distal phalanx under a nail) keeps its cortex and marrow apart, any other is one layer
  const BONY = new Set(['cortical', 'cancellous', 'marrow']);
  const structs = phantom.structures || [];
  const cutBones = structs.filter((st) => st.group === 'bone' && phantom.sdf && phantom.sdf[st.id] && !/\./.test(st.id)).filter((st) => {
    const f = phantom.sdf[st.id];
    for (let j = 0; j < h; j += 16) for (let i = 0; i < w; i += 16) { const q = plane.pixelToModel(i, j); if (f(q[0], q[1], q[2]) < 0) return true; }
    return false;
  });
  const boneAt = (p) => {
    let best = null, bd = Infinity;
    for (const st of cutBones) { const d = phantom.sdf[st.id](p[0], p[1], p[2]); if (d < bd) { bd = d; best = st; } }
    return best;
  };
  const boneNames = {};
  const layerIdx = (name) => { let i = layerIds.indexOf(name); if (i < 0) { layerIds.push(name); i = layerIds.length - 1; } return i; };
  // local skin thickness from the skin depth of the first non-skin tissue below: approximate by
  // region: plantar (thick) where the outward normal points down
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      let r = 0, g = 0, b = 0;
      const counts = new Map();
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
        const fxp = px + (sx + 0.5) / ss - 0.5;
        const p = plane.pixelToModel(fxp, py + (sy + 0.5) / ss - 0.5);
        let t = plane.cutPx != null && fxp > plane.cutPx ? 0 : phantom.tissueAt(p[0], p[1], p[2]);
        let c = cls[t] || 'muscle';
        const X = p[0] * L_MM, Y = p[1] * L_MM, Z = p[2] * L_MM;
        let depth = 0, n = [0, 1, 0], thick = 1.6;
        // an isolated toe: its contact surface with the next toe is skin of its own, the corner
        // where it meets the outer surface rounded over 2.5 mm
        let sd = null;
        if (plane.side && c !== 'air') {
          const a = plane.side(p);
          if (a < 6 && sdf) {
            const b = -sdf(p[0], p[1], p[2]) * L_MM, k = 2.5;
            const hh = Math.max(k - Math.abs(a - b), 0) / k;
            sd = Math.min(a, b) - hh * hh * k * 0.25;
            if (sd <= 0) { c = 'air'; } else if (sd < 1.6 && a < b && !/^nail/.test(c)) c = 'skin';
          }
        }
        if ((c === 'skin' || c === 'nailfold') && sdf) {
          depth = sd !== null ? sd : -sdf(p[0], p[1], p[2]) * L_MM;
          const e = 0.3 * MM;
          n = v3.norm([sdf(p[0] + e, p[1], p[2]) - sdf(p[0] - e, p[1], p[2]), sdf(p[0], p[1] + e, p[2]) - sdf(p[0], p[1] - e, p[2]), sdf(p[0], p[1], p[2] + e) - sdf(p[0], p[1], p[2] - e)]);
          thick = n[1] < -0.5 ? 3.6 : 1.6;
        }
        let col;
        if (c === 'air') col = PALETTE.air;
        else col = shade(c, X, Y, Z, depth, thick, n);
        r += col[0]; g += col[1]; b += col[2];
        // layer bookkeeping for labels
        let lname = c;
        if (BONY.has(c) && cutBones.length) {
          const b = boneAt(p);
          if (b) {
            boneNames[b.id] = b.name;
            lname = b.id === def.primaryBone ? `${c}@${b.id}` : `bone@${b.id}`;
          }
        }
        if (c === 'skin' || c === 'nailfold') {
          const sc = thick > 2.5 ? 0.55 : 0.12, epi = sc + (thick > 2.5 ? 0.35 : 0.1);
          lname = c === 'nailfold' ? 'nailfold' : depth < sc ? 'corneum' : depth < epi ? 'epidermis' : 'dermis';
        }
        counts.set(lname, (counts.get(lname) || 0) + 1);
      }
      const o = (py * w + px) * 3;
      const k = 1 / (ss * ss);
      rgb[o] = r * k; rgb[o + 1] = g * k; rgb[o + 2] = b * k;
      let best = 'air', bn = -1;
      for (const [nm, v] of counts) if (v > bn) { best = nm; bn = v; }
      layerOf[py * w + px] = layerIdx(best);
    }
  }
  // illustration outline: lighten pixels at layer boundaries
  const out = Float32Array.from(rgb);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, l = layerOf[i];
    if (l !== layerOf[i - 1] || l !== layerOf[i + 1] || l !== layerOf[i - w] || l !== layerOf[i + w]) {
      const o = i * 3;
      for (let c = 0; c < 3; c++) out[o + c] = out[o + c] * 0.6 + 0.4 * Math.min(1, rgb[o + c] * 1.25 + 0.12);
    }
  }
  // soft vignette towards the stage colour at the frame edges
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x / w - 0.5) * 2, dy = (y / h - 0.5) * 2;
    const v = 1 - 0.18 * smoothstep(0.75, 1.35, Math.hypot(dx, dy));
    const o = (y * w + x) * 3;
    for (let c = 0; c < 3; c++) out[o + c] = PALETTE.air[c] + (out[o + c] - PALETTE.air[c]) * v;
  }
  // layer label anchors: the interior point of each layer farthest from its boundary
  const layers = layerAnchors(layerOf, w, h, layerIds).map((l) => {
    const [k, bid] = l.id.split('@');
    if (bid) {
      const bn = boneNames[bid] || bid;
      const part = k === 'cortical' ? 'cortex' : k === 'cancellous' ? 'cancellous bone' : k === 'marrow' ? 'marrow' : null;
      return { ...l, bone: bid, text: part ? `${bn}: ${part}` : bn };
    }
    return { ...l, text: LAYER_NAMES[l.id] || l.id.charAt(0).toUpperCase() + l.id.slice(1) };
  });
  return { rgb: out, w, h, plane, layers, layerOf, layerIds };
}

/** For each layer id (except air), find an anchor well inside the layer, preferring the middle of
 * the image and keeping anchors of different layers apart so their labels do not collide. */
function layerAnchors(layerOf, w, h, ids) {
  const res = [];
  const step = Math.max(2, Math.round(Math.min(w, h) / 120));
  const minSep = Math.min(w, h) * 0.14;
  for (let li = 1; li < ids.length; li++) {
    const cands = [];
    let bd = 0, count = 0;
    for (let y = step; y < h - step; y += step) for (let x = step; x < w - step; x += step) {
      if (layerOf[y * w + x] !== li) continue;
      count++;
      // distance to boundary along 8 rays (cheap)
      let d = 1e9;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        let k = 1;
        while (k < 200) { const xx = x + dx * k, yy = y + dy * k; if (xx < 0 || yy < 0 || xx >= w || yy >= h || layerOf[yy * w + xx] !== li) break; k++; }
        d = Math.min(d, k * Math.hypot(dx, dy));
      }
      cands.push([x, y, d]);
      if (d > bd) bd = d;
    }
    if (!cands.length || count * step * step <= w * h * 0.002) continue;
    // well inside (at least 60 % of the deepest), near the centre, away from earlier anchors
    const score = ([x, y, d]) => d / bd - 0.6 * (Math.abs(x - w / 2) / w + Math.abs(y - h / 2) / h);
    const good = cands.filter((c) => c[2] >= 0.6 * bd).sort((p, q) => score(q) - score(p));
    const far = good.find(([x, y]) => res.every((r) => Math.hypot(r.x - x, r.y - y) >= minSep));
    const [x, y] = far || good[0];
    res.push({ id: ids[li], x, y, areaPx: count * step * step });
  }
  return res;
}
