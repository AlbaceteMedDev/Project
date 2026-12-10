/* Muscle bellies of the distal leg and the intrinsic muscles of the foot.
 *
 * A belly is a swept fusiform volume along anchored points (landmark + offset mm) with section
 * radii [rv, rw] mm; `fill` (mm) lets it claim the unclaimed space of its compartment up to that
 * distance, which closes the gaps between bellies while thin intermuscular fat planes stay between
 * neighbours (soft.mjs). Tendons of extrinsic muscles are in tendons.mjs and win over muscle where
 * they overlap (the musculotendinous junctions).
 *
 * Plantar layers (Gray's Anatomy; spec 3.1): first layer abductor hallucis, flexor digitorum brevis,
 * abductor digiti minimi under the plantar aponeurosis; second layer quadratus plantae and the
 * lumbricals with the long flexor tendons; third layer flexor hallucis brevis, adductor hallucis
 * (oblique and transverse heads), flexor digiti minimi brevis; fourth layer the plantar and dorsal
 * interossei between and plantar to the metatarsals. Dorsum: extensor digitorum brevis and extensor
 * hallucis brevis from the dorsolateral calcaneus.
 *
 * Distal leg (to 15 cm above the floor): soleus in front of the Achilles; the deep posterior
 * compartment (flexor hallucis longus, the lowest belly, reaching the ankle joint; flexor digitorum
 * longus; tibialis posterior high); soleus to 5-6 cm above the Achilles insertion; peroneus brevis
 * behind the fibula into the retromalleolar groove; the bellies end at staggered levels; anterior compartment extensor hallucis longus and extensor digitorum longus with peroneus
 * tertius (bellies to just above the ankle), tibialis anterior tendinous at this level.
 */

import { TOE_NAMES } from './tendons.mjs';

const lm = (name, off) => (off ? [name, off] : name);
const P = (at, r, up) => ({ at, r, up });
const probe = (bone, from, dir, out) => ({ probe: bone, from, dir, out });

export function buildMuscles(A) {
  const M = (id, name, o) => A.volume(id, { name, tissue: 'muscle', group: 'muscle', system: 'muscle', fill: 2.5, ...o });
  const tA = 'tibia.axisProximal', tD = 'tibia.axisDistal';

  /* ---------- distal leg ---------- */
  // peroneus brevis behind the fibula, `dy` mm above the retromalleolar groove, `out` mm off the bone
  const pbAt = (dy, out) => probe('fibula', lm('fibulaRetromalleolarGroove', [dy > 25 ? 6 : 5, dy, dy > 25 ? 7 : 6]), [-0.4, 0, -1], out);
  // (each belly's fill tapers off over its lowest 2-3 cm (fillTaper), so the bellies end at
  // staggered levels in tapered, rounded tips: soleus about 9 cm above the floor, the deep flexors
  // lower, flexor hallucis longus lowest)
  M('soleus-distal', 'Soleus (distal belly)', {
    up: [0, 0, 1], fill: 4, layer: 3, fillTaper: [88, 112],
    // its fibres reach to 5-6 cm above the insertion of the Achilles, thinning in front of it
    path: [P({ within: lm(tA, [-3, 12, -36]), minDepth: 9 }, [6.5, 16]), P({ within: lm(tA, [-3, -14, -38]), minDepth: 8 }, [4.5, 12]), P(lm(tD, [-3, -3, -41]), [3.0, 9.5]), P(lm(tD, [-3, -21, -42.5]), [1.1, 4.5])],
  });
  M('flexor-hallucis-longus-muscle', 'Flexor hallucis longus (belly)', {
    up: [0, 0, 1], fill: 4, layer: 4, fillTaper: [78, 106],
    path: [P(lm(tA, [-17, 12, -22]), [7, 11]), P(lm(tA, [-13, -14, -22]), [7.5, 11]), P(lm(tD, [-7, 6, -22]), [5.5, 9]), P(lm('flexorHallucisLongusGrooveTalus', [-2, 26, -8]), [3.8, 6.5]), P(lm('flexorHallucisLongusGrooveTalus', [-1, 17, -6.5]), [2.6, 4]), P(lm('flexorHallucisLongusGrooveTalus', [-0.5, 10, -5]), [1.2, 1.8])],
  });
  M('flexor-digitorum-longus-muscle', 'Flexor digitorum longus (belly)', {
    up: [0, 0, 1], fill: 3.5, layer: 4, fillTaper: [100, 122],
    path: [P(lm(tA, [10, 12, -17.5]), [4.5, 6.5]), P(lm(tA, [10, -10, -18]), [4.0, 5.5]), P(lm(tD, [7.5, 6, -18]), [2.6, 3.6]), P(lm(tD, [8, -3, -16.5]), [1.4, 2])],
  });
  M('tibialis-posterior-muscle', 'Tibialis posterior (belly, distal end)', {
    up: [0, 0, 1], fill: 3, layer: 5, fillTaper: [116, 136],
    path: [P(lm(tA, [-3, 12, -13]), [4.0, 8]), P(lm(tA, [0, -8, -12]), [2.6, 5]), P(lm(tA, [4, -20, -12]), [1.2, 2])],
  });
  M('fibularis-brevis-muscle', 'Peroneus (fibularis) brevis (belly)', {
    // behind the fibula (posterolateral), deep to the peroneus longus tendon
    up: [-0.4, 0, -1], fill: 3.5, layer: 4, fillTaper: [74, 98],
    path: [
      P({ mix: [pbAt(50, 5.0), pbAt(50, 5.0), 0], off: [0, 12, 0] }, [4.5, 6.5]),
      P({ within: pbAt(50, 5.0), minDepth: 7 }, [4.3, 6.5]),
      P({ within: pbAt(36, 4.6), minDepth: 6.5 }, [4.0, 6.0]),
      P(pbAt(19, 3.6), [2.8, 4.5]),
      // the lowest fibres reach the groove behind the malleolus, a little above its tip
      P(probe('fibula', lm('fibulaRetromalleolarGroove', [0.5, 4, 1]), [-0.4, 0, -1], 3.0), [2.0, 3]),
      P(probe('fibula', lm('fibulaRetromalleolarGroove', [0.5, -9, 1]), [-0.4, 0, -1], 2.6), [0.8, 1.2]),
    ],
  });
  M('extensor-hallucis-longus-muscle', 'Extensor hallucis longus (belly)', {
    up: [0, 0, 1], fill: 5, layer: 4, fillTaper: [88, 112],
    path: [P(lm(tA, [-16, 12, 2]), [5.5, 4.6]), P(lm(tA, [-15, -8, 3]), [5.2, 4.4]), P(lm('tibiaAnteriorTubercle', [3, 22, 0]), [3.6, 3.4]), P(lm('tibiaAnteriorTubercle', [9, 6, 5]), [2.0, 2.2]), P(lm('tibiaAnteriorTubercle', [11, 0, 8]), [0.9, 1.2])],
  });
  M('extensor-digitorum-longus-muscle', 'Extensor digitorum longus (belly)', {
    up: [0, 0, 1], fill: 5, layer: 4, fillTaper: [92, 116],
    path: [P(lm(tA, [-25, 12, 8]), [6.5, 6]), P(lm(tA, [-25, -8, 8]), [6.0, 5.6]), P(lm('tibiaAnteriorTubercle', [-7, 20, 1]), [3.8, 4.2]), P(lm('tibiaAnteriorTubercle', [-4.5, 8, 3]), [1.6, 2])],
  });
  M('fibularis-tertius-muscle', 'Peroneus (fibularis) tertius (belly)', {
    up: [0, 0, 1], fill: 4, layer: 4,
    // anterior to the fibula, lateral to extensor digitorum longus
    path: [P({ within: probe('fibula', lm('fibulaRetromalleolarGroove', [5.5, 50, 7]), [-0.15, 0, 1], 5.0), minDepth: 6.5 }, [4.0, 4.0]), P({ within: probe('fibula', lm('fibulaRetromalleolarGroove', [5.5, 30, 7]), [0, 0, 1], 4.5), minDepth: 5.5 }, [3.2, 3.4]), P(lm('tibiaAnteriorTubercle', [-9.5, 9, 0]), [1.2, 1.5])],
  });
  M('tibialis-anterior-muscle', 'Tibialis anterior (lowest fibres)', {
    up: [0, 0, 1], fill: 4, layer: 4,
    path: [P(lm(tA, [-9, 12, 12]), [5.0, 5.0]), P(lm(tA, [-8, -2, 12.5]), [3.0, 3.2]), P(lm(tA, [-7, -12, 14]), [0.8, 1.0])],
  });

  /* ---------- plantar first layer ---------- */
  M('abductor-hallucis', 'Abductor hallucis', {
    // along the medial border of the sole under the arch, its thickness across the medial-plantar
    // skin; the medial plantar nerve and vessels and the long flexor tendons run deep to it
    up: [0.75, -0.65, 0], fill: 2.5, layer: 1,
    path: [
      P(lm('medialCalcanealTubercle', [6, 7, 2]), [4.5, 6]),
      P({ within: lm('medialCalcanealTubercle', [13, 12, 28]), minDepth: 9 }, [5.6, 8]),
      P({ within: lm('navicularTuberosity', [-4.5, -18, -17]), minDepth: 6 }, [5.0, 7.5]),
      P({ within: lm('navicularTuberosity', [-12, -23.3, 12]), minDepth: 5.5 }, [4.3, 6.5]),
      P({ within: lm('medialCuneiformPlantarMedial', [0, -11, 18]), minDepth: 6.5 }, [3.2, 5.2]),
      P({ within: lm('sesamoidMedial', [2.6, 0.5, -16]), minDepth: 4.5 }, [2.2, 3.6]),
    ],
  });
  A.tube('abductor-hallucis-tendon', { name: 'Abductor hallucis tendon', tissue: 'tendon', group: 'tendon', system: 'tendon', layer: 1, r: [1.2, 2.4], up: [1, 0, 0], path: [P({ within: lm('sesamoidMedial', [2.6, 0.5, -16]), minDepth: 4.5 }), P({ within: lm('sesamoidMedial', [2.0, 1.0, -2]), minDepth: 3.5 }), P(probe('phalanxProximal1', lm('phalanxProximal1.base', [0, -2, 1]), [1, -0.3, 0], 0.4))] });
  M('flexor-digitorum-brevis', 'Flexor digitorum brevis', {
    up: [0, 1, 0], fill: 2.0, layer: 1,
    path: [
      P(lm('medialCalcanealTubercle', [-4, 4.0, 4]), [3.0, 6]),
      P(lm('medialCalcanealTubercle', [-5, 1.6, 22]), [4.2, 9]),
      P(lm('medialCalcanealTubercle', [-6, 1.0, 55]), [4.8, 11]),
      P(lm('cuboidTuberosity', [24, -7.5, 18]), [3.6, 10]),
      P(lm('metatarsal3.axisDistal', [3, -12.5, -26]), [1.8, 7]),
    ],
  });
  for (let n = 2; n <= 5; n++) {
    A.tube(`flexor-digitorum-brevis-tendon-${n}`, {
      name: `Flexor digitorum brevis tendon to the ${TOE_NAMES[n - 1]}`, tissue: 'tendon', group: 'tendon', system: 'tendon', layer: 1, r: [0.7, 1.3], up: [0, 1, 0],
      path: [
        P(lm('metatarsal3.axisDistal', [[0, 0, 9, 1, -7, -14][n] * 0.9 + 3, -12.0, -26])),
        P(lm(`metatarsal${n}.axisDistal`, [0, -15.0 + n * 0.6, 2])),
        P(lm(`metatarsalHeadPlantar${n}`, [0, -4.6, 0]), [0.6, 1.6]),
        P(probe(`phalanxProximal${n}`, `phalanxProximal${n}.axisDistal`, [0, -1, 0], 1.6), [0.6, 1.4]),
        P(lm(`phalanxMiddle${n}.basePlantar`, [0, -0.4, 1]), [0.5, 1.2]),
      ],
    });
  }
  M('abductor-digiti-minimi', 'Abductor digiti minimi', {
    up: [-0.5, 1, 0], fill: 2.5, layer: 1,
    path: [
      P(lm('lateralCalcanealTubercle', [-2, 2, 4]), [3.5, 5]),
      P({ within: lm('lateralCalcanealTubercle', [-9, 0, 30]), minDepth: 7.5 }, [4.6, 6.5]),
      P({ within: lm('cuboidTuberosity', [-9, -6, -6]), minDepth: 7 }, [4.0, 6]),
      P({ within: lm('fifthMetatarsalStyloid', [3, -9, 10]), minDepth: 6 }, [3.2, 5]),
      P(lm('metatarsalHeadPlantar5', [-5, 1, -12]), [2.0, 3]),
      P(probe('phalanxProximal5', lm('phalanxProximal5.base', [0, -1, 2]), [-1, -0.2, 0], 0.6), [1.0, 1.6]),
    ],
  });

  /* ---------- second layer ---------- */
  M('quadratus-plantae', 'Quadratus plantae', {
    up: [0, 1, 0], fill: 2.0, layer: 2,
    path: [
      P(probe('calcaneus', lm('medialCalcanealTubercle', [-6, 12, 16]), [0, -1, 0], 2.5), [2.2, 10]),
      P(probe('calcaneus', lm('medialCalcanealTubercle', [-4, 14, 36]), [0, -1, 0], 4.2), [4.0, 11]),
      P(probe('calcaneus', lm('calcaneusPlantarAnteriorTubercle', [14, 4, -18]), [0, -1, 0], 5.0), [3.8, 9]),
      P(lm('joint.intercuneiform23', [1, -27, -14]), [2.4, 6]),
    ],
  });
  for (let n = 1; n <= 4; n++) {
    const toe = n + 1;
    M(`lumbrical-${n}`, `Lumbrical ${n}`, {
      up: [0, 1, 0], fill: 0.8, layer: 2,
      path: [
        P(lm(`metatarsal${toe}.axisDistal`, [n === 1 ? 2.5 : 3.5, -13.5, -14]), [1.6, 2.2]),
        P(lm(`metatarsalHeadPlantar${toe}`, [5.2, -2.8, -4]), [1.4, 1.8]),
        P(lm(`phalanxProximal${toe}.base`, [4.0, -1.2, 5]), [0.7, 1.0]),
      ],
    });
  }

  /* ---------- third layer ---------- */
  M('flexor-hallucis-brevis-medial-head', 'Flexor hallucis brevis (medial head)', {
    up: [0, 1, 0], fill: 1.5, layer: 3,
    path: [P(lm('medialCuneiformPlantarLateral', [2, -4, 2]), [2.6, 3.6]), P(lm('metatarsal1.axisDistal', [6, -11.5, -8]), [3.4, 4.6]), P(lm('sesamoidMedial', [0, 1, -8]), [2.6, 4])],
  });
  M('flexor-hallucis-brevis-lateral-head', 'Flexor hallucis brevis (lateral head)', {
    up: [0, 1, 0], fill: 1.5, layer: 3,
    path: [P(lm('medialCuneiformPlantarLateral', [-6, -2, -4]), [2.4, 3.2]), P(lm('metatarsal1.axisDistal', [-4, -12, -8]), [3.2, 4.2]), P(lm('sesamoidLateral', [0, 1, -8]), [2.4, 3.6])],
  });
  M('adductor-hallucis-oblique-head', 'Adductor hallucis (oblique head)', {
    up: [0, 1, 0], fill: 2.0, layer: 3,
    path: [P(lm('metatarsalBase3', [-4, -11, 6]), [3.6, 6]), P(lm('metatarsal2.axisDistal', [-6, -12, -14]), [4.6, 7]), P(lm('metatarsalHeadPlantar2', [6, 0.5, -16]), [3.0, 5]), P(lm('sesamoidLateral', [-2, 1.5, -5]), [1.8, 3])],
  });
  M('adductor-hallucis-transverse-head', 'Adductor hallucis (transverse head)', {
    up: [0, 0, 1], fill: 1.2, layer: 3,
    path: [P(lm('metatarsalHeadPlantar4', [-4, 2.6, -7]), [2.6, 2.0], [0, 0, 1]), P(lm('metatarsalHeadPlantar3', [0, 2.8, -6]), [2.8, 2.4]), P(lm('metatarsalHeadPlantar2', [0, 2.4, -6]), [2.6, 2.4]), P(lm('sesamoidLateral', [-4, 2.4, -4]), [1.8, 2])],
  });
  M('flexor-digiti-minimi-brevis', 'Flexor digiti minimi brevis', {
    up: [0, 1, 0], fill: 1.5, layer: 3,
    path: [P(lm('metatarsalBase5', [2, -6, 6]), [2.0, 3.0]), P(lm('metatarsal5.axisDistal', [1, -7.5, -14]), [2.8, 3.8]), P(lm('metatarsalHeadPlantar5', [2, -1.2, -6]), [1.8, 2.6]), P(lm('phalanxProximal5.basePlantar', [0, -0.5, 1]), [0.9, 1.4])],
  });

  /* ---------- fourth layer: interossei ---------- */
  const between = (n, w, which, off) => ({ mix: [`metatarsal${n}.${which}`, `metatarsal${n + 1}.${which}`, w], off });
  for (let n = 1; n <= 4; n++) {
    M(`dorsal-interosseous-${n}`, `Dorsal interosseous ${n}`, {
      up: [0, 1, 0], fill: 2.0, layer: 4,
      path: [P(between(n, 0.5, 'axisProximal', [0, 1.5, -6]), [3.2, 2.2]), P(between(n, 0.5, 'axisProximal', [0, 1.5, 8]), [4.6, 3.0]), P(between(n, 0.5, 'axisDistal', [0, 1.5, -2]), [3.6, 2.4]), P({ mix: [`metatarsalHead${n}`, `metatarsalHead${n + 1}`, n === 1 ? 0.62 : 0.5], off: [0, 1.0, -3] }, [2.0, 1.4])],
    });
  }
  for (let k = 1; k <= 3; k++) {
    const n = k + 2;
    M(`plantar-interosseous-${k}`, `Plantar interosseous ${k}`, {
      up: [0, 1, 0], fill: 1.6, layer: 4,
      path: [P(lm(`metatarsal${n}.axisProximal`, [3.6, -5.2, -6]), [2.4, 2.4]), P(lm(`metatarsal${n}.axisProximal`, [3.8, -5.8, 10]), [3.0, 2.8]), P(lm(`metatarsal${n}.axisDistal`, [3.6, -4.8, 2]), [2.2, 2.2]), P(lm(`metatarsalHead${n}`, [4.6, -2.2, 3]), [1.2, 1.2])],
    });
  }

  /* ---------- dorsum ---------- */
  M('extensor-digitorum-brevis', 'Extensor digitorum brevis', {
    up: [0.2, 1, 0], fill: 1.5, layer: 3,
    path: [P(lm('calcaneusAnteriorProcess', [-6, 2, -9]), [2.4, 6]), P(lm('calcaneusAnteriorProcess', [-1, 4.2, 6]), [3.0, 7.5]), P(lm('joint.cuneocuboid', [-2, 9, 4]), [2.6, 7]), P(probe('cuneiformLateral', lm('joint.tmt3', [-1, 4, 0]), [0, 1, 0], 2.6), [1.4, 4])],
  });
  for (let n = 2; n <= 4; n++) {
    A.tube(`extensor-digitorum-brevis-tendon-${n}`, {
      name: `Extensor digitorum brevis tendon to the ${TOE_NAMES[n - 1]}`, tissue: 'tendon', group: 'tendon', system: 'tendon', layer: 3, r: [0.45, 0.9], up: [0, 1, 0],
      path: [P(probe('cuneiformLateral', lm('joint.tmt3', [-1, 4, 0]), [0, 1, 0], 2.2)), P(probe(`metatarsal${n}`, `metatarsal${n}.axisProximal`, [-0.5, 1, 0], 1.0)), P(probe(`metatarsal${n}`, `metatarsal${n}.axisDistal`, [-0.6, 1, 0], 1.0)), P(probe(`phalanxProximal${n}`, `phalanxProximal${n}.axisProximal`, [-0.6, 1, 0], 0.7))],
    });
  }
  M('extensor-hallucis-brevis', 'Extensor hallucis brevis', {
    up: [0, 1, 0], fill: 1.2, layer: 3,
    path: [P(lm('calcaneusAnteriorProcess', [-2, 5, 4]), [2.0, 3.6]), P(lm('joint.cuneocuboid', [8, 11, 4]), [2.2, 3.6]), P(probe('cuneiformIntermediate', lm('joint.tmt2', [5, 4, -6]), [0, 1, 0], 3.0), [1.2, 2.0])],
  });
  A.tube('extensor-hallucis-brevis-tendon', {
    name: 'Extensor hallucis brevis tendon', tissue: 'tendon', group: 'tendon', system: 'tendon', layer: 3, r: [0.5, 1.1], up: [0, 1, 0],
    path: [P(probe('cuneiformIntermediate', lm('joint.tmt2', [5, 4, -3]), [0, 1, 0], 2.2)), P({ ...probe('metatarsal2', lm('metatarsalBase2', [5, 0, 5]), [0, 1, 0], 1.6), clear: ['cuneiformMedial', 'cuneiformIntermediate', 'metatarsal1'] }), P(probe('metatarsal1', lm('metatarsal1.axisProximal', [-5, 0, 0]), [-0.5, 1, 0], 1.6)), P(probe('metatarsal1', lm('metatarsal1.axisDistal', [-4, 0, 6]), [-0.5, 1, 0], 1.6)), P(probe('phalanxProximal1', lm('phalanxProximal1.baseDorsal', [-3, -1, 1]), [-0.3, 1, 0], 0.6))],
  });
}
