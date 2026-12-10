/* Refinements of the skin surface and the skin (epidermis + dermis) thickness map.
 *
 * The outer surface is skin.mjs (the scan renderer's foot) with three local changes, all anchored
 * to the skeleton and the soft tissue so they move with them:
 *   - drapes: the skin keeps a minimum cover over the malleoli (3.4 mm lateral, 3.8 mm medial) and
 *     over superficial tendons (the Achilles 3.4 mm, the ankle and dorsal tendons 2.3-3 mm), by a
 *     smooth union with the offset structure (the malleolar bumps and the Achilles cord stand out);
 *   - toe tips: the dorsum of each toe tip is trimmed to its nail unit (nails.mjs): the exposed
 *     plate, proximal and lateral nail folds, and the free edge;
 *   - the outer surface always contains the nail plates;
 *   - the medial face of the tibia above the ankle is subcutaneous: the skin is held within 4.2 mm
 *     of it in a medial sector (skin.mjs leaves 15-20 mm of fat there);
 *
 * Skin thickness (mm): 1.6 on the leg and dorsum, 1.3 on the dorsum of the toes, 4.2 under the heel,
 * 3.0 under the metatarsal heads, 2.6 under the lateral midfoot, 2.4 on the toe pulps, 2.0 on the
 * non-weight-bearing arch, 2.2 on the back of the heel.
 */

import { skinSDF } from './skin.mjs';
import { MM, smoothstep, smin, smax } from './sdf.mjs';

/** Skin thickness (L) at a point near the surface. */
export function dermisAt(x, y, z) {
  const xm = x / MM, ym = y / MM, zm = z / MM;
  const plantar = smoothstep(15, 4, ym);
  const heel = smoothstep(82, 60, zm);
  const zc = 180 + 0.276 * xm; // the oblique line of the metatarsal heads
  const ball = smoothstep(zc - 34, zc - 20, zm) * smoothstep(zc + 26, zc + 16, zm);
  const toes = smoothstep(zc + 18, zc + 28, zm);
  const lat = smoothstep(-6, -20, xm) * (1 - heel) * (1 - ball) * (1 - toes);
  const rest = (1 - heel) * (1 - ball) * (1 - toes) * (1 - lat);
  let t = 1.6 + plantar * (heel * 2.6 + ball * 1.4 + toes * 0.8 + lat * 1.0 + rest * 0.4);
  t += (1 - plantar) * smoothstep(40, 25, ym) * smoothstep(28, 10, zm) * 0.6;
  t -= (1 - plantar) * toes * 0.3;
  return t * MM;
}

/**
 * @param {object} o { skel, drapes: [{ sdf, box, cover (mm), k (blend, mm) }], nails: { trim },
 *   holds: [{ sdf, box, cover (mm), k (mm), max (mm, optional), w: (x,y,z)=>0..1 }] (the skin stays
 *   within cover of sdf, moving in by at most max) }
 * @returns {{ skin: (x,y,z)=>number, memo: (x,y,z)=>number }}
 */
export function makeSkin(o) {
  const { skel, drapes = [], nails, holds = [] } = o;
  const bi = (id) => skel.bones.find((b) => b.id === id).index;
  const lm = skel.landmarks;
  // malleolar regions: around each malleolus tip, below the joint line
  const mal = [
    { i: bi('fibula'), c: lm.lateralMalleolusTip, r: 30 * MM, cover: 3.4 * MM, k: 3.2 * MM },
    { i: bi('tibia'), c: lm.medialMalleolusTip, r: 22 * MM, cover: 3.8 * MM, k: 3.2 * MM },
  ];
  const K = 2.6 * MM;
  // every toe bone keeps at least 3.6 mm of cover over its cortex (the phantom's rule is 0.012 L,
  // 3.1 mm, measured from the articular surface, which stands proud of the cortex at the joints)
  const toeBones = skel.bones.filter((b) => /^phalanx/.test(b.id)).map((b) => ({ i: b.index, box: b.box, cover: 3.6 * MM }));
  // the medial face of the tibia is subcutaneous above the ankle: hold the skin within `cover` of the
  // bone in a medial sector around the tibial axis (fading out towards the back and the front)
  const tib = bi('tibia');
  const tP = lm['tibia.axisProximal'], tDl = lm['tibia.axisDistal'];
  const yJ = lm.talarDomeTop[1];
  const TCOVER = 4.2 * MM, TK = 6 * MM;
  const deg = Math.PI / 180;
  function tibialTrim(x, y, z, d) {
    if (y < yJ - 6 * MM) return d;
    const f = (y - tDl[1]) / (tP[1] - tDl[1]);
    const cx = tDl[0] + (tP[0] - tDl[0]) * f, cz = tDl[2] + (tP[2] - tDl[2]) * f;
    const phi = Math.atan2(z - cz, x - cx);
    const rad = Math.hypot(x - cx, z - cz);
    const w = smoothstep(-42 * deg, -18 * deg, phi) * smoothstep(68 * deg, 45 * deg, phi) * smoothstep(yJ - 2 * MM, yJ + 8 * MM, y) * smoothstep(15 * MM, 19 * MM, rad);
    if (w <= 0) return d;
    const d2 = smax(d, skel.boneSDF(tib, x, y, z) - TCOVER, TK);
    return d + w * (d2 - d);
  }
  /* Envelopes: where skin.mjs leaves too much soft tissue over a bone, the skin is held within a
   * set cover of the bone (a smooth max with the offset bone, weighted to a region; tendons that run
   * there keep their own cover through the drapes):
   *   - anterolateral ankle, in front of the fibula: 6.5 mm over the talus (skin to the anterior
   *     talofibular ligament 4-6 mm), the malleolus keeps its own cover and stays the widest point;
   *   - dorsum of the midfoot, over the navicular, cuneiforms and bases of the metatarsals: 7 mm
   *     centrally and medially, 10 mm dorsolaterally over the extensor digitorum brevis;
   *   - dorsum of the big toe over the phalanges: 4.5 mm.
   * Each moves the skin in by at most 11, 7 and 3.5 mm. */
  const ids = (re) => skel.bones.filter((b) => re.test(b.id)).map((b) => ({ i: b.index, box: b.box }));
  const sdfOf = (list, x, y, z) => {
    let d = 1;
    const m = 12 * MM;
    for (const B of list) {
      const b = B.box;
      if (x < b[0] - m || y < b[1] - m || z < b[2] - m || x > b[3] + m || y > b[4] + m || z > b[5] + m) continue;
      d = Math.min(d, skel.boneSDF(B.i, x, y, z));
    }
    return d;
  };
  const ENVELOPES = [
    {
      bones: ids(/^talus$/), k: 5 * MM, max: 11 * MM,
      cover: () => 6.5 * MM,
      w: (xm, ym, zm) => smoothstep(-8, -16, xm) * smoothstep(60, 67, zm) * smoothstep(90, 80, zm) * smoothstep(50, 57, ym) * smoothstep(84, 76, ym),
    },
    {
      bones: ids(/^(navicular|cuneiform|cuboid|metatarsal)/), k: 6 * MM, max: 7 * MM,
      cover: (xm) => (7 + 3 * smoothstep(-2, -14, xm)) * MM,
      w: (xm, ym, zm) => smoothstep(94, 102, zm) * smoothstep(162, 150, zm) * smoothstep(-30, -22, xm) * smoothstep(40, 32, xm) * smoothstep(42, 52, ym) * smoothstep(92, 84, ym),
    },
    {
      bones: ids(/^phalanx(Proximal|Distal)1$/), k: 2.5 * MM, max: 3.5 * MM,
      cover: () => 4.5 * MM,
      w: (xm, ym, zm) => smoothstep(194, 202, zm) * smoothstep(18, 23, xm) * smoothstep(44, 36, xm) * smoothstep(17, 22, ym),
    },
  ];
  function envelopes(x, y, z, d) {
    const xm = x / MM, ym = y / MM, zm = z / MM;
    for (const E of ENVELOPES) {
      const w = E.w(xm, ym, zm);
      if (w <= 0) continue;
      const d2 = smax(d, sdfOf(E.bones, x, y, z) - E.cover(xm), E.k);
      // at most `max` in: the envelope shapes the contour, it does not carve a notch
      if (d2 > d) d += w * E.max * Math.tanh((d2 - d) / E.max);
    }
    return d;
  }
  /** The skin refined from the skeleton alone (anchors that snap under the skin use this). */
  function boneSkin(x, y, z) {
    let d = skinSDF(x, y, z);
    if (d > 0.03) return d;
    d = tibialTrim(x, y, z, d);
    d = envelopes(x, y, z, d);
    for (const M of mal) {
      const dx = x - M.c[0], dy = y - M.c[1], dz = z - M.c[2];
      if (dx * dx + dy * dy + dz * dz > M.r * M.r) continue;
      const w = 1 - smoothstep(M.r * 0.6, M.r, Math.sqrt(dx * dx + dy * dy + dz * dz));
      const b = skel.boneSDF(M.i, x, y, z) - M.cover * w;
      d = smin(d, b + (1 - w) * 0.01, M.k);
    }
    if (z > 0.6) {
      const m = 4 * MM;
      for (const B of toeBones) {
        const b = B.box;
        if (x < b[0] - m || y < b[1] - m || z < b[2] - m || x > b[3] + m || y > b[4] + m || z > b[5] + m) continue;
        d = smin(d, skel.boneSDF(B.i, x, y, z) - B.cover, 1.2 * MM);
      }
    }
    return d;
  }
  function skin(x, y, z) {
    let d = boneSkin(x, y, z);
    if (d > 0.03) return d;
    for (const D of drapes) {
      const k = D.k ? D.k * MM : K;
      const b = D.box, m = D.cover * MM + k;
      if (x < b[0] - m || y < b[1] - m || z < b[2] - m || x > b[3] + m || y > b[4] + m || z > b[5] + m) continue;
      d = smin(d, D.sdf(x, y, z) - D.cover * MM, k);
    }
    for (const H of holds) {
      const b = H.box, m = H.cover * MM + H.k * MM;
      if (x < b[0] - m || y < b[1] - m || z < b[2] - m || x > b[3] + m || y > b[4] + m || z > b[5] + m) continue;
      const w = H.w(x, y, z);
      if (w <= 0) continue;
      const d2 = smax(d, H.sdf(x, y, z) - H.cover * MM, H.k * MM);
      if (d2 > d) d += H.max ? w * H.max * MM * Math.tanh((d2 - d) / (H.max * MM)) : w * (d2 - d);
    }
    if (nails) d = nails.trim(x, y, z, d);
    return d;
  }
  let mx = NaN, my = NaN, mz = NaN, mv = 0;
  function memo(x, y, z) {
    if (x === mx && y === my && z === mz) return mv;
    mx = x; my = y; mz = z;
    mv = skin(x, y, z);
    return mv;
  }
  return { skin, memo, boneSkin };
}
