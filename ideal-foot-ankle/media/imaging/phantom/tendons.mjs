/* Extrinsic tendons of the foot and ankle, with their synovial sheaths.
 *
 * Every path point is a bone landmark (bones.mjs) plus an offset in mm, or a probe that finds a bone
 * surface from a landmark; nothing is placed in absolute coordinates. Paths run from proximal to the
 * insertion. Radii are [rv, rw] half-axes in mm on the axes v (nearest to `up`) and w.
 *
 * Courses (spec 3.1, Gray's Anatomy 1918 and the anatomy inventory leg-muscles-tendons.json):
 * - Tibialis posterior: in the retromalleolar groove of the tibia, the most anterior (closest to the
 *   malleolus) structure of the tarsal tunnel, round the malleolar tip, superficial to the deltoid and
 *   spring ligaments, to the navicular tuberosity, with plantar slips to the cuneiforms, the cuboid
 *   and the bases of metatarsals 2 to 4.
 * - Flexor digitorum longus: behind tibialis posterior, along the medial face of the sustentaculum,
 *   crossing plantar to flexor hallucis longus at the knot of Henry, then four tendons to the bases of
 *   the distal phalanges of toes 2 to 5.
 * - Flexor hallucis longus: the most posterior, in the groove between the posterior talar tubercles,
 *   under the sustentaculum tali, deep to FDL at the knot of Henry, between the sesamoids, to the
 *   base of the distal phalanx of the hallux.
 * - Peroneus (fibularis) brevis: in the retromalleolar groove against the fibula, anterior to longus,
 *   above the peroneal tubercle, to the tuberosity of the fifth metatarsal.
 * - Peroneus longus: behind brevis, below the peroneal tubercle, round the lateral cuboid into its
 *   plantar groove, across the sole to the plantar-lateral base of the first metatarsal and the medial
 *   cuneiform.
 * - Tibialis anterior: the most medial anterior tendon, to the medial-plantar medial cuneiform and the
 *   base of the first metatarsal. EHL and EDL over the dorsum to the toes. Peroneus tertius to the
 *   dorsal base of the fifth metatarsal.
 * - Achilles (calcaneal tendon): an oval tendon (AP thin) anterior to which lie Kager's fat pad and,
 *   low down, the retrocalcaneal bursa; it inserts on the middle facet of the posterior calcaneal
 *   tuberosity, widening into its insertion.
 *
 * Sizes (mm): Achilles 5-6 AP x 12-15 wide in its midportion; tibialis posterior about 5-6 (about
 * twice FDL); tibialis anterior about 4 x 7; peroneus brevis flat, about 3 x 7 behind the malleolus;
 * peroneus longus about 4-5; FHL 4-5; FDL 3-4; EHL 3-4; EDL slips 2.
 */

const lm = (name, off) => (off ? [name, off] : name);
/** Path point: anchor (landmark + offset, or probe), radius [rv, rw] mm, section up vector. */
const P = (at, r, up) => ({ at, r, up });
const probe = (bone, from, dir, out) => ({ probe: bone, from, dir, out });

export const TOE_NAMES = ['hallux', 'second toe', 'third toe', 'fourth toe', 'fifth toe'];

/** Build the tendons and sheaths into the authoring context A. Returns metadata for checks. */
export function buildTendons(A) {
  const meta = {};
  const T = (id, name, o) => {
    const def = A.tube(id, { name, tissue: 'tendon', group: 'tendon', system: 'tendon', layer: 4, ...o });
    meta[id] = { pulleys: o.pulleys || [], insertion: o.insertion || null, insertionMaxMm: o.insertionMaxMm, origin: o.origin || null };
    return def;
  };
  const sheath = (id, name, tendon, t0, t1, mm = 0.25) => A.sheath(id, tendon, t0, t1, mm, { name, tissue: 'tendonSheath', group: 'sheath', system: 'tendonSheath', layer: 4 });

  /* ---------- Achilles ---------- */
  const ach = T('calcaneal-tendon', 'Calcaneal tendon (Achilles)', {
    // the course is set by its points (clear of the calcaneus above the insertion): the repulsion
    // from bone would push the wide flat end sideways off the rounded tuberosity
    up: [0, 0, 1], noRepel: true,
    path: [
      P(lm('tibia.axisProximal', [-3, 10, -48.1]), [2.5, 9.2]),
      P(lm('tibia.axisDistal', [-3, 13, -49.4]), [2.7, 7.8]),
      P(lm('calcanealTuberosityUpper', [3, 48, 6.3]), [2.75, 6.8]),
      P(lm('calcanealTuberosityUpper', [3, 28, 4.7]), [2.75, 7.0]),
      P(lm('calcanealTuberosityUpper', [3, 13, 2.3]), [2.65, 8.0]),
      // past the posterosuperior corner the tendon stands 1-2 mm off the upper third of the
      // tuberosity (the retrocalcaneal bursa lies in between) and inserts on its middle third, the
      // deepest fibres reaching the lower third
      P(lm('calcanealPosterosuperior', [3.4, -0.5, -4.8]), [2.45, 9.5]),
      P(lm('calcanealTuberosityUpper', [2, -4, -4]), [2.3, 11]),
      P(lm('calcanealTuberosityMiddle', [1.5, -5, -0.8]), [2.1, 12.5]),
      P(lm('calcanealTuberosityMiddle', [1, -12, 0.7]), [1.8, 12]),
    ],
    // the footprint covers the middle third of the tuberosity and its deepest fibres reach the
    // lower third: the end of the course lies up to 13 mm below the middle facet landmark
    insertion: 'calcanealTuberosityMiddle', insertionMaxMm: 13,
    pulleys: [],
  });
  T('plantaris-tendon', 'Plantaris tendon', {
    path: [
      P(lm('tibia.axisProximal', [8.5, 10, -42]), 0.55),
      P(lm('tibia.axisDistal', [8, 10, -45]), 0.6),
      P(lm('calcanealTuberosityUpper', [12, 20, 4]), 0.6),
      P(lm('calcanealTuberosityUpper', [11.5, 0, 0.5]), 0.6),
      P(lm('calcanealTuberosityMiddle', [10.5, -2, 0.6]), 0.6),
    ],
    insertion: 'calcanealTuberosityMiddle',
    insertionMaxMm: 13, // on the calcaneus medial to the Achilles insertion
  });

  /* ---------- tibialis posterior ---------- */
  const tp = T('tibialis-posterior-tendon', 'Tibialis posterior tendon', {
    r: [2.3, 2.9],
    up: [0.3, 0, -1],
    path: [
      P(probe('tibia', lm('tibia.axisProximal', [8, 10, 0]), [0.2, 0, -1], 3.2)),
      P(probe('tibia', lm('tibia.axisDistal', [10, 11, 0]), [0.25, 0, -1], 3.0)),
      P(probe('tibia', lm('tibiaRetromalleolarGroove', [-1, 0, 4]), [0.2, 0, -1], 2.7)),
      P(probe('tibia', lm('medialMalleolusPosterior', [-1.5, -3, 3]), [0.3, -0.1, -1], 2.8)),
      P(lm('medialMalleolusTip', [3.2, -5.8, -2.4]), [2.4, 2.9], [0.6, -0.3, -0.7]),
      P(probe('talus', lm('talarHead', [7, -6, -5]), [0.72, -0.6, 0], 5.3), [2.4, 3.0], [0.7, -0.7, 0]),
      P(lm('navicularTuberosity', [1.5, -0.5, -4]), [2.2, 3.2], [0.8, -0.4, 0]),
      P(lm('navicularTuberosity', [0.2, -1.5, -0.5]), [1.8, 3.4], [0.8, -0.4, 0]),
    ],
    insertion: 'navicularTuberosity',
    pulleys: [{ lm: 'tibiaRetromalleolarGroove', maxMm: 4.5, note: 'retromalleolar groove of the tibia' }, { lm: 'medialMalleolusTip', maxMm: 9, note: 'round the medial malleolus' }],
  });
  A.tube('tibialis-posterior-plantar-slips', {
    name: 'Tibialis posterior plantar slips',
    tissue: 'tendon', group: 'tendon', system: 'tendon', layer: 4,
    r: 0.9,
    paths: [
      [P(lm('navicularTuberosity', [-2, -3.5, 1])), P(probe('cuneiformMedial', lm('medialCuneiformPlantarMedial', [-6, 4, -6]), [0, -1, 0], 1.5)), P(probe('cuneiformMedial', lm('medialCuneiformPlantarLateral', [1, 3, -1]), [0, -1, 0], 0.5))],
      [P(lm('navicularTuberosity', [-3, -4, 1])), P(probe('navicular', lm('navicularPlantar', [-4, 2, 2]), [0, -1, 0], 1.0)), P(probe('cuneiformLateral', lm('joint.intercuneiform23', [-5, -6, 4]), [0, -1, 0], 0.8)), P(probe('metatarsal3', lm('metatarsalBase3', [0, -4, 2]), [0, -1, 0], 0.3))],
      [P(probe('navicular', lm('navicularPlantar', [-4, 2, 2]), [0, -1, 0], 1.0)), P(probe('cuboid', lm('cuboidPeronealGrooveMedial', [2, 4, -10]), [0, -1, 0], 0.9)), P(lm('cuboidPeronealGrooveMedial', [1, 0.6, -5]))],
    ],
  });
  meta['tibialis-posterior-plantar-slips'] = { pulleys: [], insertion: null, network: true };
  sheath('tibialis-posterior-tendon-sheath', 'Tibialis posterior tendon sheath', tp, 0.28, 0.9);

  /* ---------- flexor digitorum longus ---------- */
  const fdl = T('flexor-digitorum-longus-tendon', 'Flexor digitorum longus tendon', {
    r: 1.9,
    path: [
      P(probe('tibia', lm('tibia.axisProximal', [11, 10, 0]), [0.3, 0, -1], 7.8), 2.1),
      P(probe('tibia', lm('tibia.axisDistal', [7, 11, 0]), [0.15, 0, -1], 8.6), 2.0),
      P(probe('tibia', lm('tibiaRetromalleolarGroove', [-4, -4, 4]), [0.15, 0, -1], 8.6)),
      P(lm('medialMalleolusPosterior', [-4.4, -8, -9.6])),
      P(lm('medialMalleolusTip', [1.0, -12, -5])),
      P(lm('sustentaculumTali', [3.4, 2.0, -1.5])),
      P(lm('navicularPlantar', [7.5, -11, -6]), [1.9, 2.3]),
      P(lm('navicularPlantar', [2, -16, 8]), [1.9, 2.4]),
      P(lm('joint.intercuneiform23', [1, -25.5, 3]), [1.8, 2.6]),
    ],
    pulleys: [{ lm: 'tibiaRetromalleolarGroove', maxMm: 14, note: 'behind tibialis posterior' }, { lm: 'sustentaculumTali', maxMm: 6.5, note: 'medial face of the sustentaculum tali' }],
  });
  sheath('flexor-digitorum-longus-tendon-sheath', 'Flexor digitorum longus tendon sheath', fdl, 0.3, 0.72);

  /* ---------- flexor hallucis longus ---------- */
  const fhl = T('flexor-hallucis-longus-tendon', 'Flexor hallucis longus tendon', {
    r: 2.1,
    path: [
      P(lm('flexorHallucisLongusGrooveTalus', [-3, 38, -10]), 2.3),
      P(lm('flexorHallucisLongusGrooveTalus', [-1, 14, -5.0]), 2.3),
      P(probe('talus', lm('flexorHallucisLongusGrooveTalus', [0, 0, 3]), [0, 0, -1], 2.2), 2.2),
      P(probe('calcaneus', lm('sustentaculumTaliUnderside', [-9, 9, -12]), [1, 0.3, 0], 2.4), 2.2),
      P(probe('calcaneus', lm('sustentaculumTaliUnderside', [-1, 3, 0]), [0.15, -1, 0], 2.3), 2.1),
      P(lm('navicularPlantar', [1.5, -8.5, 5]), 2.0),
      P(lm('metatarsalBase1PlantarLateral', [6, -7.5, 10]), 2.0),
      P(lm('metatarsal1.axisDistal', [1.5, -13, 2]), 1.9),
      P(lm('metatarsalHeadPlantar1', [-0.5, -5.8, -1]), [1.6, 2.2]),
      P(probe('phalanxProximal1', 'phalanxProximal1.axisProximal', [0, -1, 0], 2.0), [1.6, 2.2]),
      P(probe('phalanxProximal1', 'phalanxProximal1.axisDistal', [0, -1, 0], 1.8), [1.5, 2.1]),
      P(lm('phalanxDistal1.basePlantar', [0, -0.6, 1.2]), [1.2, 2.2]),
    ],
    insertion: 'phalanxDistal1.basePlantar',
    pulleys: [{ lm: 'flexorHallucisLongusGrooveTalus', maxMm: 4, note: 'groove between the posterior talar tubercles' }, { lm: 'sustentaculumTaliUnderside', maxMm: 4.5, note: 'under the sustentaculum tali' }, { lm: 'metatarsalHeadPlantar1', maxMm: 8, note: 'between the sesamoids' }],
  });
  sheath('flexor-hallucis-longus-tendon-sheath', 'Flexor hallucis longus tendon sheath', fhl, 0.08, 0.42);

  // the four tendons of FDL, from the division in the midfoot to the distal phalanges
  const fdlEnd = lm('joint.intercuneiform23', [1, -25.5, 3]);
  for (let n = 2; n <= 5; n++) {
    T(`flexor-digitorum-longus-tendon-${n}`, `Flexor digitorum longus tendon to the ${TOE_NAMES[n - 1]}`, {
      r: [1.1, 1.4],
      path: [
        P(fdlEnd, [1.6, 2.0]),
        P(lm(`metatarsal${n}.axisProximal`, [n === 2 ? 1 : 0, -15.5 + n * 0.8, 4])),
        P(lm(`metatarsal${n}.axisDistal`, [0, -13 + n * 0.6, 0])),
        P(lm(`metatarsalHeadPlantar${n}`, [0, -3.0, 0])),
        P(probe(`phalanxProximal${n}`, `phalanxProximal${n}.axisProximal`, [0, -1, 0], 1.5), [1.0, 1.3]),
        P(probe(`phalanxMiddle${n}`, `phalanxMiddle${n}.axisProximal`, [0, -1, 0], 1.2), [0.8, 1.2]),
        P(lm(`phalanxDistal${n}.basePlantar`, [0, -0.4, 0.6]), [0.7, 1.1]),
      ],
      insertion: `phalanxDistal${n}.basePlantar`,
      pulleys: [{ lm: `metatarsalHeadPlantar${n}`, maxMm: 5, note: 'under the metatarsophalangeal joint' }],
    });
  }

  /* ---------- peroneals ---------- */
  const plBehind = (dy, out) => probe('fibula', lm('fibulaRetromalleolarGroove', [dy > 25 ? 6 : 5, dy, dy > 25 ? 7 : 6]), [-0.5, 0, -0.87], out);
  const pb = T('fibularis-brevis-tendon', 'Peroneus (fibularis) brevis tendon', {
    r: [1.6, 3.4],
    up: [0, 0, -1],
    path: [
      P(probe('fibula', lm('fibulaRetromalleolarGroove', [5, 17, 6]), [-0.4, 0, -1], 2.6), [2.0, 3.0]),
      P(probe('fibula', lm('fibulaRetromalleolarGroove', [0, 0, 3]), [0, 0, -1], 1.7)),
      P(probe('fibula', lm('lateralMalleolusPosterior', [-3, -4, 3]), [-0.35, 0, -1], 1.7), [1.6, 3.4], [-0.35, 0, -1]),
      P(lm('lateralMalleolusTip', [-1.2, -5.5, -3.2]), [1.8, 3.0], [-0.7, -0.6, -0.4]),
      P(lm('peronealTubercle', [-2.6, 5.6, -2]), [2.0, 2.6], [-1, 0, 0]),
      P(probe('cuboid', lm('cuboidTuberosity', [0, 13, -6]), [-1, 0, 0], 2.6), [1.9, 2.4], [-1, 0, 0]),
      P(lm('fifthMetatarsalStyloid', [0.6, 2.2, -3]), [1.7, 2.6], [-1, 0.4, 0]),
      P(lm('fifthMetatarsalStyloid', [1.8, 2.0, 1.2]), [1.4, 2.8], [-1, 0.4, 0]),
    ],
    insertion: 'fifthMetatarsalStyloid',
    pulleys: [{ lm: 'fibulaRetromalleolarGroove', maxMm: 4, note: 'retromalleolar groove, against the fibula' }, { lm: 'peronealTubercle', maxMm: 8, note: 'above the peroneal tubercle' }],
  });
  const pl = T('fibularis-longus-tendon', 'Peroneus (fibularis) longus tendon', {
    r: 2.2,
    path: [
      // posterolateral to the fibula and to the peroneus brevis
      P({ within: { mix: [plBehind(50, 6.5), plBehind(50, 6.5), 0], off: [0, 16, 0] }, minDepth: 5.5 }, [2.0, 3.0]),
      P({ within: plBehind(40, 6.5), minDepth: 5.5 }, 2.3),
      P({ within: plBehind(17, 6.0), minDepth: 5.2 }),
      P(probe('fibula', lm('fibulaRetromalleolarGroove', [-1, 0, 3]), [-0.15, 0, -1], 5.4)),
      P(probe('fibula', lm('lateralMalleolusPosterior', [-5, -5, 3]), [-0.55, 0, -1], 5.2)),
      P(lm('lateralMalleolusTip', [-1.8, -11, -4.6])),
      P(lm('peronealTubercle', [-3.4, -5.5, 3.5]), 2.1),
      P(probe('cuboid', lm('cuboidTuberosity', [0, 1, -3]), [-1, -0.3, 0], 3.0), 2.1),
      P(lm('cuboidPeronealGrooveLateral', [-1.5, -3.6, -1.5]), 2.0),
      P(lm('cuboidPeronealGrooveMedial', [0, -2.4, 0]), 1.9),
      P(lm('joint.intermetatarsal23', [-1, -16.5, -5]), 1.8),
      P({ mix: ['metatarsalBase1PlantarLateral', 'medialCuneiformPlantarLateral', 0.4], off: [-0.5, -1.2, 0] }, [1.6, 2.4]),
    ],
    insertion: 'metatarsalBase1PlantarLateral',
    pulleys: [{ lm: 'fibulaRetromalleolarGroove', maxMm: 8.5, note: 'behind peroneus brevis' }, { lm: 'peronealTubercle', maxMm: 9, note: 'below the peroneal tubercle' }, { lm: 'cuboidPeronealGrooveMedial', maxMm: 4, note: 'peroneal groove of the cuboid' }],
  });
  sheath('common-fibular-tendon-sheath', 'Common peroneal tendon sheath (brevis part)', pb, 0.05, 0.62);
  sheath('fibularis-longus-tendon-sheath-prolongation', 'Peroneal tendon sheath (longus part)', pl, 0.2, 0.66);
  sheath('plantar-tendon-sheath-of-fibularis-longus', 'Plantar sheath of peroneus longus', pl, 0.74, 0.98);

  /* ---------- anterior (extensor) tendons ---------- */
  const ta = T('tibialis-anterior-tendon', 'Tibialis anterior tendon', {
    r: [2.1, 3.2],
    up: [0, 0, 1],
    path: [
      P(probe('tibia', lm('tibia.axisProximal', [-4, 10, 0]), [0, 0, 1], 2.6), [2.0, 3.3]),
      P(probe('tibia', lm('tibia.axisDistal', [3, 11, 0]), [0.1, 0, 1], 2.6)),
      P(lm('medialMalleolusAnterior', [-13, 14, 6.5])),
      P(lm('medialMalleolusAnterior', [-8.5, 0, 13.5]), [2.1, 3.2], [0, 0.5, 1]),
      P(probe('navicular', lm('navicularTuberosity', [-7, 16, -4]), [0.35, 1, 0], 2.6), [2.0, 3.2], [0.35, 1, 0]),
      P(probe('cuneiformMedial', lm('medialCuneiformPlantarMedial', [-6, 14, -6]), [1, 0.4, 0], 2.2), [1.9, 3.3], [1, 0.4, 0]),
      P(lm('medialCuneiformPlantarMedial', [0.6, 2.6, 2]), [1.5, 3.8], [1, -0.2, 0]),
      P(lm('medialCuneiformPlantarMedial', [-1.5, 1.8, 6]), [1.2, 3.4], [1, -0.5, 0]),
    ],
    insertion: 'medialCuneiformPlantarMedial',
    pulleys: [],
  });
  sheath('tibialis-anterior-tendon-sheath', 'Tibialis anterior tendon sheath', ta, 0.28, 0.85);

  const ehl = T('extensor-hallucis-longus-tendon', 'Extensor hallucis longus tendon', {
    r: [1.5, 2.0],
    up: [0, 1, 0.3],
    path: [
      P(lm('tibiaAnteriorTubercle', [9, 22, 6.5]), [1.7, 2.2]),
      P(lm('tibiaAnteriorTubercle', [17.5, -1, 9.5])),
      P(probe('talus', lm('talarHead', [-3, 0, -2]), [0, 1, 0.25], 3.4)),
      P(probe('navicular', { mix: ['talarHead', 'joint.naviculocuneiform', 0.55], off: [1, 0, 0] }, [0, 1, 0.15], 2.8)),
      P(probe('cuneiformMedial', lm('joint.intercuneiform12', [2.5, 0, 2]), [0, 1, 0], 2.4)),
      P(probe('cuneiformMedial', lm('joint.tmt1', [-1.5, 0, -3]), [0, 1, 0], 2.4)),
      P(probe('metatarsal1', lm('metatarsal1.axisProximal', [-1.5, 0, 0]), [0, 1, 0], 2.1)),
      P(probe('metatarsal1', lm('metatarsalHead1', [0, 0, -3]), [0, 1, 0], 2.2), [1.4, 2.0]),
      P(probe('phalanxProximal1', 'phalanxProximal1.axisProximal', [0, 1, 0], 1.7), [1.2, 2.2]),
      P(probe('phalanxProximal1', 'phalanxProximal1.axisDistal', [0, 1, 0], 1.5), [1.0, 2.3]),
      P(lm('phalanxDistal1.baseDorsal', [0, 0.7, 0.8]), [0.8, 2.4]),
    ],
    insertion: 'phalanxDistal1.baseDorsal',
  });
  sheath('extensor-hallucis-longus-tendon-sheath', 'Extensor hallucis longus tendon sheath', ehl, 0.05, 0.42);

  const edlSplit = lm('talarNeckLateral', [3, 9, 14]);
  const edl = T('extensor-digitorum-longus-tendon', 'Extensor digitorum longus tendon (common part)', {
    r: [1.7, 3.0],
    up: [0, 0.4, 1],
    path: [
      P(lm('tibiaAnteriorTubercle', [-3.5, 22, 3.5])),
      P(lm('tibiaAnteriorTubercle', [3.5, -1, 9])),
      P(lm('talarNeckLateral', [2, 4, 9]), [1.6, 3.2], [0, 0.8, 0.6]),
      P(edlSplit, [1.5, 3.4], [0, 1, 0.3]),
    ],
  });
  sheath('extensor-digitorum-longus-tendon-sheath', 'Extensor digitorum longus tendon sheath', edl, 0.05, 1.0);
  for (let n = 2; n <= 5; n++) {
    T(`extensor-digitorum-longus-tendon-${n}`, `Extensor digitorum longus tendon to the ${TOE_NAMES[n - 1]}`, {
      r: [0.9, 1.4],
      up: [0, 1, 0.2],
      path: [
        P(edlSplit, [1.2, 1.6]),
        P(probe(`metatarsal${n}`, lm(`metatarsalBase${n}`, [n === 5 ? 1.5 : 0, 0, 4]), [0, 1, 0], 2.6)),
        P(probe(`metatarsal${n}`, `metatarsal${n}.axisDistal`, [0, 1, 0], 2.0)),
        P(probe(`metatarsal${n}`, lm(`metatarsalHead${n}`, [0, 0, -2]), [0, 1, 0], 1.6)),
        P(probe(`phalanxProximal${n}`, `phalanxProximal${n}.axisProximal`, [0, 1, 0], 1.2), [0.7, 1.4]),
        P(probe(`phalanxMiddle${n}`, `phalanxMiddle${n}.axisProximal`, [0, 1, 0], 0.9), [0.55, 1.2]),
        P(lm(`phalanxDistal${n}.baseDorsal`, [0, 0.5, 0.5]), [0.5, 1.0]),
      ],
      insertion: `phalanxDistal${n}.baseDorsal`,
    });
  }
  T('fibularis-tertius-tendon', 'Peroneus (fibularis) tertius tendon', {
    r: [1.1, 1.8],
    up: [0, 1, 0.3],
    path: [
      P(lm('tibiaAnteriorTubercle', [-9, 20, 0])),
      P(lm('tibiaAnteriorTubercle', [-4.5, -2, 6.5])),
      P(lm('talarNeckLateral', [-5, -2, 10])),
      P(probe('cuboid', lm('cuboidTuberosity', [2, 24, 6]), [-0.2, 1, 0], 2.5)),
      P(lm('metatarsalBase5', [-1.5, 3.0, 6]), [0.9, 2.2]),
    ],
    insertion: 'metatarsalBase5',
  });

  // minimum cover (mm) the skin keeps over superficial tendons (skin-detail.mjs drapes the skin)
  const DRAPE = { 'calcaneal-tendon': 3.4, 'tibialis-anterior-tendon': 2.9, 'extensor-hallucis-longus-tendon': 2.5, 'extensor-digitorum-longus-tendon': 2.7, 'fibularis-brevis-tendon': 2.9, 'fibularis-longus-tendon': 2.9, 'tibialis-posterior-tendon': 3.0, 'fibularis-tertius-tendon': 2.6 };
  for (let n = 2; n <= 5; n++) DRAPE[`extensor-digitorum-longus-tendon-${n}`] = 2.3;
  for (const d of A.list) if (DRAPE[d.id]) d.drape = DRAPE[d.id];
  // the heel cord blends into the calf over a wide radius (no waist between the cord and the leg)
  const achDef = A.list.find((d) => d.id === 'calcaneal-tendon');
  if (achDef) achDef.drapeK = 12;
  void ach;
  return meta;
}
