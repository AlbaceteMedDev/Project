/* Temporary stand-in for phantom/index.mjs with the same API, used only until the real phantom
 * is published. Skin from media/scan/foot-sdf.mjs, rough bone ellipsoids and one tendon.
 * Deleted once the real phantom exists. */
import { footSDF } from '../../scan/foot-sdf.mjs';

export const TISSUES = {
  air: 0, skin: 1, fat: 2, 'fat-pad': 3, muscle: 4, tendon: 5, ligament: 6, 'plantar-fascia': 7,
  'cortical-bone': 8, 'cancellous-bone': 9, cartilage: 10, 'joint-fluid': 11, nerve: 12, vessel: 13,
  'nail-plate': 14, 'nail-bed': 15, 'nail-matrix': 16, 'nail-fold': 17,
  'marrow-edema': 20, edema: 21, tendinosis: 22, neuroma: 23, 'bursal-fluid': 24, osteophyte: 25,
  'fracture-line': 26, 'callus-immature': 27, 'callus-mature': 28, metal: 29, scar: 30,
};

function ell(px, py, pz, c, r) {
  const x = (px - c[0]) / r[0], y = (py - c[1]) / r[1], z = (pz - c[2]) / r[2];
  const k0 = Math.sqrt(x * x + y * y + z * z);
  const x2 = x / r[0], y2 = y / r[1], z2 = z / r[2];
  const k1 = Math.sqrt(x2 * x2 + y2 * y2 + z2 * z2);
  return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(r[0], r[1], r[2]);
}
function cap(px, py, pz, a, b, ra, rb) {
  const qx = px - a[0], qy = py - a[1], qz = pz - a[2];
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  let h = (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz);
  h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = qx - bx * h, dy = qy - by * h, dz = qz - bz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * h);
}

const BONES = [
  ['calcaneus', (x, y, z) => ell(x, y, z, [-0.01, 0.085, 0.16], [0.05, 0.06, 0.15])],
  ['talus', (x, y, z) => ell(x, y, z, [0.0, 0.2, 0.28], [0.055, 0.045, 0.09])],
  ['navicular', (x, y, z) => ell(x, y, z, [0.035, 0.17, 0.39], [0.045, 0.035, 0.022])],
  ['cuboid', (x, y, z) => ell(x, y, z, [-0.05, 0.095, 0.37], [0.035, 0.03, 0.04])],
  ['cuneiform-medial', (x, y, z) => ell(x, y, z, [0.06, 0.14, 0.44], [0.022, 0.04, 0.03])],
  ['cuneiform-intermediate', (x, y, z) => ell(x, y, z, [0.025, 0.16, 0.43], [0.016, 0.03, 0.02])],
  ['cuneiform-lateral', (x, y, z) => ell(x, y, z, [-0.01, 0.15, 0.43], [0.018, 0.03, 0.025])],
  ['metatarsal-1', (x, y, z) => cap(x, y, z, [0.07, 0.13, 0.49], [0.11, 0.055, 0.7], 0.026, 0.024)],
  ['metatarsal-2', (x, y, z) => cap(x, y, z, [0.03, 0.15, 0.47], [0.045, 0.05, 0.73], 0.014, 0.016)],
  ['metatarsal-3', (x, y, z) => cap(x, y, z, [-0.002, 0.14, 0.47], [-0.015, 0.045, 0.715], 0.013, 0.015)],
  ['metatarsal-4', (x, y, z) => cap(x, y, z, [-0.03, 0.12, 0.45], [-0.075, 0.042, 0.69], 0.013, 0.014)],
  ['metatarsal-5', (x, y, z) => cap(x, y, z, [-0.06, 0.08, 0.43], [-0.13, 0.04, 0.64], 0.016, 0.014)],
  ['tibia', (x, y, z) => smin2(cap(x, y, z, [0.0, 0.27, 0.27], [0.0, 0.6, 0.26], 0.06, 0.05), ell(x, y, z, [0.05, 0.27, 0.27], [0.02, 0.04, 0.03]))],
  ['fibula', (x, y, z) => cap(x, y, z, [-0.075, 0.23, 0.24], [-0.07, 0.6, 0.23], 0.018, 0.016)],
  ['sesamoid-medial', (x, y, z) => ell(x, y, z, [0.125, 0.03, 0.68], [0.01, 0.008, 0.014])],
  ['sesamoid-lateral', (x, y, z) => ell(x, y, z, [0.1, 0.03, 0.68], [0.009, 0.008, 0.012])],
];
const PHAL = [];
{
  const rays = [
    [[0.115, 0.05, 0.74], [0.12, 0.045, 0.85], [0.12, 0.04, 0.95], 0.018],
    [[0.047, 0.045, 0.77], [0.047, 0.045, 0.86], [0.047, 0.035, 0.93], 0.01],
    [[-0.017, 0.042, 0.755], [-0.017, 0.042, 0.84], [-0.017, 0.033, 0.9], 0.009],
    [[-0.078, 0.04, 0.725], [-0.078, 0.04, 0.80], [-0.078, 0.032, 0.857], 0.009],
    [[-0.135, 0.038, 0.68], [-0.136, 0.038, 0.745], [-0.136, 0.03, 0.795], 0.008],
  ];
  rays.forEach(([a, b, c, r], i) => {
    PHAL.push([`phalanx-${i + 1}-proximal`, (x, y, z) => cap(x, y, z, a, [a[0] + (b[0] - a[0]) * 0.9, a[1] + (b[1] - a[1]) * 0.9, a[2] + (b[2] - a[2]) * 0.9], r, r * 0.8)]);
    PHAL.push([`phalanx-${i + 1}-distal`, (x, y, z) => cap(x, y, z, [b[0], b[1], b[2] + 0.01], c, r * 0.8, r * 0.6)]);
  });
}
function smin2(a, b) { return Math.min(a, b); }

const ACH = (x, y, z) => cap(x, y, z, [-0.004, 0.09, 0.045], [0.0, 0.55, 0.08], 0.022, 0.026);
const SOLEUS = (x, y, z) => cap(x, y, z, [0.0, 0.42, 0.15], [0.0, 0.7, 0.13], 0.05, 0.08);

export function makePhantom(state = {}) {
  const sdf = { skin: footSDF, 'achilles-tendon': ACH, soleus: SOLEUS };
  const structures = [{ id: 'skin', name: 'Skin', tissue: TISSUES.skin, group: 'skin' }];
  for (const [id, f] of [...BONES, ...PHAL]) {
    sdf[id] = f;
    structures.push({ id, name: id.replace(/-/g, ' '), tissue: TISSUES['cortical-bone'], group: 'bone' });
  }
  structures.push({ id: 'achilles-tendon', name: 'Achilles tendon', tissue: TISSUES.tendon, group: 'tendon' });
  structures.push({ id: 'soleus', name: 'Soleus', tissue: TISSUES.muscle, group: 'muscle' });
  const boneFns = [...BONES, ...PHAL].map((b) => b[1]);
  const L = 1 / 260;
  function tissueAt(x, y, z) {
    const ds = footSDF(x, y, z);
    if (ds > 0) return 0;
    for (let i = 0; i < boneFns.length; i++) {
      const d = boneFns[i](x, y, z);
      if (d < 0) return d > -1.2 * L ? TISSUES['cortical-bone'] : TISSUES['cancellous-bone'];
    }
    if (ACH(x, y, z) < 0) return TISSUES.tendon;
    if (ds > -1.8 * L) return TISSUES.skin;
    if (SOLEUS(x, y, z) < 0) return TISSUES.muscle;
    if (y < 0.06 && (z < 0.25 || z > 0.6)) return TISSUES['fat-pad'];
    if (y > 0.03 && y < 0.11 && z > 0.3 && z < 0.65) return TISSUES.muscle;
    return TISSUES.fat;
  }
  const landmarks = {
    'calcaneus-tuberosity-plantar': [-0.01, 0.03, 0.06],
    'medial-malleolus-tip': [0.075, 0.23, 0.27],
    'lateral-malleolus-tip': [-0.075, 0.2, 0.24],
  };
  return { bounds: { min: [-0.2, -0.01, -0.03], max: [0.18, 0.56, 1.0] }, tissueAt, sdf, landmarks, structures, stub: true };
}
