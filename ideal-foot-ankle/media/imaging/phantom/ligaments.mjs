/* Ligaments, plantar plates, the plantar aponeurosis, retinacula and the crural fascia.
 *
 * Every point is a bone landmark plus an offset in mm, or a probe to a bone surface from a landmark
 * (so an attachment stays on its bone when the bone moves). Bands are [half thickness, half width]
 * in mm with `up` the band normal.
 *
 * Reference sizes (mm): ATFL about 2 thick x 7-10 wide x 15-20 long, nearly horizontal from the
 * anterior fibular malleolus to the talar body in front of the fibular facet; CFL a 5 mm cord from
 * the malleolar tip down and back to the lateral calcaneal wall, deep to the peroneal tendons; PTFL
 * thick and horizontal from the malleolar fossa to the lateral posterior talar tubercle; AITFL
 * oblique from the anterior tibial (Chaput) to the anterior fibular (Wagstaffe) tubercle. Deltoid:
 * the superficial fan (tibionavicular, tibiospring, tibiocalcaneal, superficial posterior
 * tibiotalar) over the deep tibiotalar parts. Spring ligament (superomedial calcaneonavicular) under
 * the talar head, 3-5 mm thick. Plantar aponeurosis: central band about 3 mm thick at its calcaneal
 * attachment (normal under 4 mm), thinning to 1-2 mm and splitting into five digital slips at the
 * metatarsal necks. Plantar plates 2-3 mm thick under each metatarsophalangeal joint, joined by the
 * deep transverse metatarsal ligaments; the common plantar digital nerves pass plantar to these.
 */

import { TISSUES } from './tissues.mjs';

const lm = (name, off) => (off ? [name, off] : name);
const P = (at, r, up) => ({ at, r, up });
const probe = (bone, from, dir, out) => ({ probe: bone, from, dir, out });

export function buildLigaments(A, ctx) {
  const L = (id, name, o) => A.band(id, { name, tissue: 'ligament', group: 'ligament', system: 'ligament', layer: 5, ...o });
  const C = (id, name, o) => A.tube(id, { name, tissue: 'ligament', group: 'ligament', system: 'ligament', layer: 5, ...o });

  /* ---------- lateral collateral complex ---------- */
  L('anterior-talofibular-ligament', 'Anterior talofibular ligament', {
    r: [1.1, 4.2], up: [-0.72, 0, 0.69],
    path: [
      P(probe('fibula', lm('lateralMalleolusAnterior', [3, -6, -4]), [-0.2, 0, 1], -0.5)),
      // across the convex lateral face of the talar body it lies on the bone, not in it
      P(probe('talus', lm('talarNeckLateral', [1, -2.8, -13]), [-1, 0, 0.3], 1.3)),
      P(probe('talus', lm('talarNeckLateral', [3, -3, -9]), [-1, 0, 0.35], 1.3)),
      P(probe('talus', lm('talarNeckLateral', [4, -3, -4]), [-1, 0, 0.25], 0.5)),
    ],
  });
  C('calcaneofibular-ligament', 'Calcaneofibular ligament', {
    r: [2.2, 3.0], up: [-1, 0, 0],
    path: [
      P(probe('fibula', lm('lateralMalleolusTip', [3, 2, 0]), [0, -1, 0], -0.6)),
      P(probe('calcaneus', lm('calcaneusLateralWallCFL', [6, 9, 3]), [-1, 0, 0], 2.0)),
      P(probe('calcaneus', lm('calcaneusLateralWallCFL', [6, 0, 0]), [-1, 0, 0], 0.4)),
    ],
  });
  C('posterior-talofibular-ligament', 'Posterior talofibular ligament', {
    r: [3.0, 3.6], up: [0, 1, 0],
    path: [
      P(probe('fibula', lm('lateralMalleolusPosterior', [3, -3, 4]), [0.4, 0, -1], -1.5)),
      P(lm('talarPosteriorTubercleLateral', [-6, 0.5, 2.2])),
      P(probe('talus', lm('talarPosteriorTubercleLateral', [1, 1, 3]), [0, 0, -1], -0.4)),
    ],
  });

  /* ---------- syndesmosis ---------- */
  L('anterior-inferior-tibiofibular-ligament', 'Anterior inferior tibiofibular ligament', {
    // from the anterolateral (Chaput) tubercle around its lateral edge, down and back to the
    // anterior tubercle of the fibula
    r: [1.3, 5.5], up: [-0.7, 0, 0.7],
    path: [
      P(probe('tibia', lm('tibiaAnteriorTubercle', [-2, 1, -3]), [-0.6, 0, 0.8], 0.6)),
      P(lm('fibulaAnteriorTubercle', [-2, 1, 7.5])),
      P(probe('fibula', lm('fibulaAnteriorTubercle', [2, -4, -3]), [-0.5, 0, 1], 0.4)),
    ],
  });
  // the interosseous ligament fills the 2-4 mm interval between the fibula and the shallow
  // incisura of the tibia above the joint (no fat ring around the fibula there): short oblique
  // fascicles running down and out from the tibia to the fibula with thin fat between them, so it
  // reads striated (dark fibres, bright fat streaks) and tapers at both ends, not as a uniform bar;
  // it is thickest about 1 cm above the plafond and thins up into the interosseous membrane
  const TF = TISSUES;
  const fasc = (x, y, z) => {
    // stripes across an oblique fibre direction (down and lateral 45 degrees, a little forward)
    const u = (x * 0.62 + y * 0.74 + z * 0.26) / (2.6 / 260);
    return (u - Math.floor(u)) < 0.68 ? TF.ligament : TF.fat;
  };
  L('interosseous-tibiofibular-ligament', 'Interosseous tibiofibular ligament', {
    r: [1.5, 5], up: [0.85, 0, 0.5], sub: fasc,
    path: [
      P(lm('joint.tibiofibular', [3.2, -9, -1.2]), [0.7, 2.6]),
      P(lm('joint.tibiofibular', [3.3, -3, -1.8]), [1.5, 4.6]),
      P(lm('joint.tibiofibular', [3.4, 6, -2.2]), [1.5, 5]),
      P(lm('joint.tibiofibular', [3.6, 16, -2.6]), [0.8, 3.6]),
      P(lm('joint.tibiofibular', [3.7, 22, -2.8]), [0.4, 2.2]),
    ],
  });
  L('posterior-inferior-tibiofibular-ligament', 'Posterior inferior tibiofibular ligament', {
    r: [1.6, 6], up: [0, 0, -1],
    path: [
      P(probe('tibia', lm('joint.tibiofibular', [10, -2, -6]), [0, 0, -1], 0.5)),
      P(probe('fibula', lm('fibulaRetromalleolarGroove', [5, 2, 4]), [0.3, 0, -1], 0.5)),
    ],
  });

  /* ---------- deltoid ---------- */
  const mmt = 'medialMalleolusTip';
  L('tibionavicular-ligament', 'Tibionavicular ligament (superficial deltoid)', {
    r: [0.9, 3.0], up: [1, 0, 0],
    path: [P(probe('tibia', lm('medialMalleolusAnterior', [-4, -2, -2]), [0.8, 0, 0.6], 0.6)), P(probe('talus', lm('talarHead', [8, 3, -7]), [0.8, 0.5, 0], 1.8)), P({ ...probe('talus', lm('talarHead', [8, 0, 3]), [1, 0.4, 0], 1.6), clear: ['navicular'] }), P(probe('navicular', lm('navicularTuberosity', [-4, 6, -3]), [0.5, 1, 0], 0.9))],
  });
  L('tibiospring-ligament', 'Tibiospring ligament (superficial deltoid)', {
    r: [1.0, 3.4], up: [1, 0, 0],
    path: [P(probe('tibia', lm(mmt, [-3, 4, 4]), [1, 0, 0.2], 0.2)), P(lm(mmt, [3.8, -9, 12])), P(lm('sustentaculumTali', [7, 3, 15]))],
  });
  L('tibiocalcaneal-ligament', 'Tibiocalcaneal ligament (superficial deltoid)', {
    r: [1.1, 3.6], up: [1, 0, 0],
    path: [P(probe('tibia', lm(mmt, [-3, 3, 0]), [1, 0, 0], 0.2)), P(lm(mmt, [2.8, -11, 3])), P(probe('calcaneus', lm('sustentaculumTali', [-4, 0, 0]), [1, 0, 0], 0.3))],
  });
  L('superficial-posterior-tibiotalar-ligament', 'Superficial posterior tibiotalar ligament', {
    r: [1.0, 3.0], up: [1, 0, -0.4],
    path: [P(probe('tibia', lm(mmt, [-3, 3, -5]), [1, 0, -0.3], 0.2)), P(probe('talus', lm('talarPosteriorTubercleMedial', [-2, 0, 5]), [1, 0, -0.2], 0.3))],
  });
  C('deep-anterior-tibiotalar-ligament', 'Deep anterior tibiotalar ligament', {
    r: [1.6, 2.4], up: [0, 0, 1],
    path: [P(probe('tibia', lm(mmt, [-5, 3, 5]), [0, 0, 1], 0.1)), P(probe('talus', lm('talarHead', [0, 6, -17]), [1, 0, 0], 0.4))],
  });
  C('deep-posterior-tibiotalar-ligament', 'Deep posterior tibiotalar ligament', {
    r: [3.4, 4.2], up: [0, 1, 0],
    path: [P(lm(mmt, [-6.5, 2.5, -3])), P(lm('talarPosteriorTubercleMedial', [2.5, -2.5, 9]))],
  });

  /* ---------- spring ligament and the talocalcaneal ligaments ---------- */
  L('superomedial-calcaneonavicular-ligament', 'Spring ligament (superomedial calcaneonavicular)', {
    r: [1.8, 4.4], up: [0.85, -0.5, 0],
    path: [
      P(probe('calcaneus', lm('sustentaculumTali', [-3, 2, 4]), [0.4, 0, 1], 0.6)),
      P({ ...probe('talus', lm('talarHead', [4, -5, -2]), [0.72, -0.7, 0], 2.4), clear: ['navicular', 'calcaneus'] }),
      P({ ...probe('talus', lm('talarHead', [6, -2.5, 6]), [0.8, -0.5, 0.3], 2.4), clear: ['navicular'] }),
      P(probe('navicular', lm('navicularTuberosity', [-6, 1, -2]), [0.4, -0.6, -1], 0.1)),
    ],
  });
  L('inferoplantar-longitudinal-calcaneonavicular-ligament', 'Spring ligament (inferoplantar longitudinal part)', {
    r: [1.6, 3.2], up: [0, 1, 0],
    path: [P(probe('calcaneus', lm('sustentaculumTaliUnderside', [-8, 3, 12]), [0, -1, 0.2], -0.5)), P(probe('navicular', lm('navicularPlantar', [0, 3, -2]), [0, -1, -0.5], 0.4))],
  });
  // a flat band across the tarsal canal (its width along the canal, which runs from posteromedial
  // to anterolateral), not a round cord: on sagittal images an oblique dark band
  L('interosseous-talocalcaneal-ligament', 'Interosseous talocalcaneal ligament', {
    r: [1.6, 6.0], up: [0.8, 0, 0.6],
    path: [P(probe('calcaneus', lm('joint.subtalarMiddle', [-11, -2, 6]), [0, 1, 0], -0.8)), P(probe('talus', lm('joint.subtalarMiddle', [-11, 3, 6]), [0, -1, 0], -0.8))],
  });
  L('cervical-ligament', 'Cervical ligament', {
    r: [1.8, 4.5], up: [0, 0, 1],
    path: [P(probe('calcaneus', lm('calcaneusAnteriorProcess', [3, 2, -13]), [0, 1, 0], -0.6)), P(probe('talus', lm('talarNeckLateral', [3, 2, -5]), [0, -1, 0], -0.8))],
  });

  /* ---------- midfoot ---------- */
  L('bifurcate-ligament-calcaneonavicular-part', 'Bifurcate ligament (calcaneonavicular part)', {
    r: [1.2, 2.6], up: [-1, 0, 0],
    path: [P(probe('calcaneus', lm('calcaneusAnteriorProcess', [1, 2, -2]), [0, 1, 0], 0.6)), P(probe('navicular', lm('joint.cuboideonavicular', [3, 6, -8]), [-1, 0.5, 0], 0.5))],
  });
  L('bifurcate-ligament-calcaneocuboid-part', 'Bifurcate ligament (calcaneocuboid part)', {
    r: [1.1, 2.6], up: [0, 1, 0],
    path: [P(probe('calcaneus', lm('calcaneusAnteriorProcess', [0, 1, -2]), [0, 1, 0], 0.5)), P(probe('cuboid', lm('joint.calcaneocuboid', [2, 6, 6]), [0, 1, 0], 0.5))],
  });
  L('long-plantar-ligament', 'Long plantar ligament', {
    r: [1.7, 7.5], up: [0, 1, 0],
    path: [
      P(probe('calcaneus', lm('calcaneusPlantarAnteriorTubercle', [-2, 4, -26]), [0, -1, 0], 1.6)),
      P(probe('calcaneus', lm('calcaneusPlantarAnteriorTubercle', [-2, 4, -6]), [0, -1, 0], 2.6)),
      P(lm('cuboidTuberosity', [5, -2.6, 2]), [1.4, 6.5]),
      P(probe('cuboid', lm('cuboidPeronealGrooveMedial', [5, 8, 6]), [0, -1, 0], 4.6), [1.2, 8.5]),
      P(probe('metatarsal3', lm('metatarsalBase3', [-2, -2, 4]), [0, -1, 0], 0.5), [1.0, 9]),
    ],
  });
  L('short-plantar-ligament', 'Short plantar ligament (plantar calcaneocuboid)', {
    r: [1.6, 6], up: [0, 1, 0],
    path: [P(probe('calcaneus', lm('calcaneusPlantarAnteriorTubercle', [-2, 4, 2]), [0, -1, 0], 0.6)), P(probe('cuboid', lm('cuboidTuberosity', [8, 4, -6]), [0, -1, 0], 0.6))],
  });
  C('interosseous-lisfranc-ligament', 'Lisfranc ligament (interosseous)', {
    // in the gap between the lateral face of the medial cuneiform and the medial face of the base of
    // the second metatarsal (the skeleton leaves that gap open only in its dorsal half)
    r: [3.6, 1.0], up: [0, 1, 0],
    path: [P(lm('lisfrancLigamentMedial', [2, 8.5, -3.5])), P(lm('lisfrancLigamentLateral', [3, 6.5, 4]))],
  });
  L('dorsal-lisfranc-ligament', 'Lisfranc ligament (dorsal)', {
    r: [0.8, 2.0], up: [0, 1, 0],
    // on the dorsal surfaces (probed from above), bridging the gap of the interosseous ligament
    path: [P({ ...probe('cuneiformMedial', lm('lisfrancLigamentMedial', [5.5, 25, -3]), [0, 1, 0], 0.9), clear: ['metatarsal2', 'cuneiformIntermediate'] }), P({ ...probe('metatarsal2', lm('metatarsalBase2', [2, 25, 5]), [0, 1, 0], 0.9), clear: ['cuneiformMedial', 'cuneiformIntermediate'] })],
  });
  L('plantar-lisfranc-ligament', 'Lisfranc ligament (plantar)', {
    r: [1.2, 3], up: [0, 1, 0],
    path: [P(probe('cuneiformMedial', lm('medialCuneiformPlantarLateral', [-1, 4, 0]), [0, -1, 0], 0.4)), P(probe('metatarsal2', lm('metatarsalBase2', [0, -8, 4]), [0, -1, 0], 0.5)), P(probe('metatarsal3', lm('metatarsalBase3', [2, -6, 4]), [0, -1, 0], 0.5))],
  });

  /* ---------- plantar plates, collaterals, deep transverse metatarsal ligaments ---------- */
  const plateC = (n) => (n === 1 ? { mix: ['sesamoidMedial', 'sesamoidLateral', 0.5], off: [0, 1.3, 3] } : lm(`metatarsalHeadPlantar${n}`, [0, -1.15, 1]));
  for (let n = 1; n <= 5; n++) {
    const hw = n === 1 ? 7.5 : n === 5 ? 3.6 : 4.2;
    const ht = n === 1 ? 1.0 : 1.15;
    A.band(`plantar-plate-mtp-${n}`, {
      name: `Plantar plate, metatarsophalangeal joint ${n}`, tissue: 'plantarPlate', group: 'ligament', system: 'ligament', layer: 5,
      r: [ht, hw], up: [0, 1, 0],
      path: [
        P(probe(`metatarsal${n}`, lm(`metatarsalHead${n}`, [0, -2, -6.5]), [0, -0.8, -0.6], 0.9), [ht * 0.7, hw * 0.85], [0, 0.8, -0.6]),
        P(plateC(n)),
        P(probe(`phalanxProximal${n}`, lm(`phalanxProximal${n}.basePlantar`, [0, 2, 1.5]), [0, -1, 0], 0.8), [ht * 0.8, hw * 0.9]),
      ],
    });
    for (const [s, side] of [[1, 'medial'], [-1, 'lateral']]) {
      const id = n === 1 ? `collateral-ligament-mtp-1-${side}` : `proper-collateral-ligament-mtp-${n}-${side}`;
      L(id, `Collateral ligament, metatarsophalangeal joint ${n}, ${side}`, {
        r: [0.8, n === 1 ? 2.6 : 1.8], up: [s, 0, 0],
        path: [
          P(probe(`metatarsal${n}`, lm(`metatarsalHead${n}`, [0, 1.5, -2.5]), [s, 0, 0], n === 1 ? 0.8 : 0.4)),
          P(probe(`phalanxProximal${n}`, lm(`phalanxProximal${n}.base`, [0, -1.5, 2.5]), [s, 0, 0], n === 1 ? 0.6 : 0.4)),
        ],
      });
    }
  }
  for (let n = 1; n <= 4; n++) {
    A.band(`deep-transverse-metatarsal-ligament-${n}-${n + 1}`, {
      name: `Deep transverse metatarsal ligament ${n}-${n + 1}`, tissue: 'ligament', group: 'ligament', system: 'ligament', layer: 5,
      r: [0.9, 3.4], up: [0, 1, 0],
      path: [P({ mix: [n === 1 ? 'sesamoidLateral' : `metatarsalHeadPlantar${n}`, `metatarsalHeadPlantar${n + 1}`, n === 1 ? 0.2 : 0.12], off: [0, n === 1 ? 1.4 : -0.6, 1] }), P({ mix: [n === 1 ? 'sesamoidLateral' : `metatarsalHeadPlantar${n}`, `metatarsalHeadPlantar${n + 1}`, n === 1 ? 0.84 : 0.88], off: [0, -0.6, 1] })],
    });
  }

  /* ---------- plantar aponeurosis ---------- */
  const F = (id, name, o) => A.band(id, { name, tissue: 'fascia', group: 'fascia', system: 'fascia', layer: 3, ...o });
  F('plantar-aponeurosis-central-part', 'Plantar aponeurosis (plantar fascia), central part', {
    r: [1.6, 8], up: [0, 1, 0],
    path: [
      // the proximal end runs 2-3 mm into the medial process, tapering, so the band leaves the bone
      // without a fat gap
      P(probe('calcaneus', lm('medialCalcanealTubercle', [-4, 5, -2]), [0, -1, 0], -0.9), [1.2, 6.5], [0, 1, -0.25]),
      P(probe('calcaneus', lm('medialCalcanealTubercle', [-4, 5, 4]), [0, -1, 0], 1.3), [1.4, 8], [0, 1, -0.25]),
      P(lm('medialCalcanealTubercle', [-4, -3.6, 18]), [1.35, 9.5]),
      P({ within: lm('medialCalcanealTubercle', [-4, -6.6, 50]), minDepth: 5 }, [1.0, 11]),
      P({ within: { mix: [lm('medialCalcanealTubercle', [-4, -6.6, 50]), lm('cuboidTuberosity', [25, -12.6, 30]), 0.5] }, minDepth: 5.5 }, [0.9, 10], [-0.1, 1, 0]),
      P({ within: lm('cuboidTuberosity', [25, -12.6, 30]), minDepth: 5.5 }, [0.85, 10], [-0.2, 1, 0]),
      P({ within: lm('metatarsal3.axisDistal', [3, -10.6, -8]), minDepth: 5 }, [0.8, 14], [-0.3, 1, 0]),
    ],
  });
  const slipEnd = (n) => lm(`phalanxProximal${n}.basePlantar`, [0, -2.6, -3]);
  for (let n = 1; n <= 5; n++) {
    F(`plantar-aponeurosis-digital-process-${n}`, `Plantar aponeurosis, digital slip ${n}`, {
      r: [0.6, n === 1 ? 4.5 : 3.0], up: [0, 1, 0],
      path: [
        P(lm('metatarsal3.axisDistal', [(n === 1 ? 0.5 : 0) + [0, 14, 6, -4, -12, -19][n] * 0.9, -10.6, -9]), [0.8, 3.5]),
        P(lm(`metatarsalHeadPlantar${n}`, [0, n === 1 ? -5.4 : -4.9, -12])),
        P(lm(`metatarsalHeadPlantar${n}`, [0, n === 1 ? -5.6 : -4.6, -2]), [0.55, n === 1 ? 6 : 4]),
        P(slipEnd(n), [0.5, 3]),
      ],
    });
  }
  F('plantar-aponeurosis-medial-part', 'Plantar aponeurosis, medial part', {
    // over the plantar-medial surface of abductor hallucis
    r: [0.5, 6], up: [0.7, -0.7, 0],
    path: [P(lm('medialCalcanealTubercle', [6.5, 4, 2])), P({ within: lm('navicularTuberosity', [-4, -26, -30]), minDepth: 3.6 }), P({ within: lm('medialCuneiformPlantarMedial', [-2, -17, -6]), minDepth: 3.6 }), P({ within: lm('metatarsalHead1', [4, -16, -24]), minDepth: 3.6 }, [0.5, 5])],
  });
  F('plantar-aponeurosis-lateral-part', 'Plantar aponeurosis, lateral part (lateral cord)', {
    r: [1.0, 4.5], up: [-0.55, 1, 0],
    path: [P(probe('calcaneus', lm('lateralCalcanealTubercle', [2, 5, 0]), [-0.3, -1, 0], 1.0)), P({ within: lm('lateralCalcanealTubercle', [-1.5, -6, 30]), minDepth: 5.2 }), P({ within: lm('fifthMetatarsalStyloid', [4, -13, -19.4]), minDepth: 5.0 }), P({ within: lm('fifthMetatarsalStyloid', [0.9, -1.9, -2.4]), minDepth: 3 }, [0.9, 3])],
  });

  /* ---------- retinacula and the crural fascia: sheets just under the subcutaneous fat ---------- */
  const R = (id, name, o) => ctx.sheet(id, { name, tissue: 'retinaculum', group: 'retinaculum', system: 'fascia', layer: 3, ...o });
  R('superior-extensor-retinaculum', 'Superior extensor retinaculum', { mask: { a: lm('tibiaAnteriorTubercle', [14, 30, 0]), b: lm('fibulaAnteriorTubercle', [-6, 30, -4]), heightMm: 26, side: [0, 0, 1] }, thickMm: 0.9 });
  R('inferior-extensor-retinaculum', 'Inferior extensor retinaculum', { mask: { a: lm('calcaneusAnteriorProcess', [-10, 4, -4]), b: lm('medialMalleolusAnterior', [6, -6, 6]), heightMm: 13, side: [0, 1, 0.6] }, thickMm: 0.8 });
  R('inferior-extensor-retinaculum-inferomedial-band', 'Inferior extensor retinaculum (inferomedial band)', { mask: { a: lm('talarNeckLateral', [6, 8, 8]), b: lm('medialCuneiformPlantarMedial', [6, 6, -6]), heightMm: 11, side: [0, 1, 0.3] }, thickMm: 0.7 });
  R('flexor-retinaculum', 'Flexor retinaculum (laciniate ligament)', { mask: { a: lm('medialMalleolusTip', [2, 10, -2]), b: lm('medialCalcanealTubercle', [6, 18, 14]), heightMm: 22, side: [1, 0, -0.35] }, thickMm: 0.9, maxDepthMm: 9 });
  R('superior-fibular-retinaculum', 'Superior peroneal retinaculum', { mask: { a: lm('lateralMalleolusPosterior', [-4, 4, -2]), b: lm('calcaneusLateralWallCFL', [-4, 6, -18]), heightMm: 14, side: [-1, 0, -0.6] }, thickMm: 0.9 });
  R('inferior-fibular-retinaculum', 'Inferior peroneal retinaculum', { mask: { a: lm('peronealTubercle', [-2, 9, -9]), b: lm('peronealTubercle', [-2, -7, 8]), heightMm: 10, side: [-1, 0, 0] }, thickMm: 0.8 });
  ctx.sheet('crural-fascia', { name: 'Crural fascia (deep fascia of the leg)', tissue: 'fascia', group: 'fascia', system: 'fascia', layer: 3, sleeve: { yMinLm: lm('talarDomeTop', [0, 14, 0]) }, thickMm: 0.6 });
}
