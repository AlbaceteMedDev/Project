/* Nerves, arteries and veins.
 *
 * Deep bundles are anchored to bone landmarks (offsets in mm); subcutaneous veins and cutaneous
 * nerves are anchored the same way and then snapped to a depth under the skin ({ skin, depth }).
 *
 * Courses: the posterior tibial artery with its two venae comitantes and the tibial nerve lie
 * between flexor digitorum longus and flexor hallucis longus in the tarsal tunnel (order from the
 * malleolus: TP, FDL, artery and veins, nerve, FHL); the nerve divides under the flexor retinaculum
 * into the medial and lateral plantar nerves; the first branch of the lateral plantar nerve (the
 * inferior calcaneal nerve) runs between abductor hallucis and quadratus plantae and then laterally
 * in front of the medial calcaneal tubercle to abductor digiti minimi. The common plantar digital
 * nerves run in the intermetatarsal spaces plantar to the deep transverse metatarsal ligaments and
 * divide at the webs into proper digital nerves (the third space is the classic site of an
 * interdigital neuroma). Anteriorly the anterior tibial artery and the deep peroneal nerve run on
 * the tibia between tibialis anterior and EHL, then between EHL and EDL, continuing as the dorsalis
 * pedis artery lateral to EHL to the first intermetatarsal space, where its deep plantar branch joins
 * the deep plantar arch. Great saphenous vein and saphenous nerve in front of the medial malleolus;
 * small saphenous vein and sural nerve behind the lateral malleolus; superficial peroneal nerve
 * branches on the dorsum; dorsal venous arch over the metatarsals.
 *
 * Sizes (mm, diameter): tibial nerve about 5 at the tarsal tunnel; plantar nerves 3; common digital
 * nerves 2; proper digital 1.4; posterior tibial artery 3; dorsalis pedis 2.4; venae comitantes 2-2.5;
 * great saphenous vein 3, small saphenous vein 2.5.
 */

const lm = (name, off) => (off ? [name, off] : name);
const P = (at, r, up) => ({ at, r, up });
const probe = (bone, from, dir, out) => ({ probe: bone, from, dir, out });
const sk = (at, depth = 3, dir) => ({ skin: at, depth, ...(dir ? { dir } : {}) });

export function buildNervesVessels(A) {
  const N = (id, name, o) => A.tube(id, { name, tissue: 'nerve', group: 'nerve', system: 'nerve', layer: 4, ...o });
  const Ar = (id, name, o) => A.tube(id, { name, tissue: 'artery', group: 'artery', system: 'artery', layer: 4, ...o });
  const V = (id, name, o) => A.tube(id, { name, tissue: 'vein', group: 'vein', system: 'vein', layer: 4, ...o });
  const tD = 'tibia.axisDistal', tA = 'tibia.axisProximal';
  const mmp = 'medialMalleolusPosterior';
  const space = (n, dy = -3.9, dz = 0) => ({ mix: [n === 1 ? 'sesamoidLateral' : `metatarsalHeadPlantar${n}`, `metatarsalHeadPlantar${n + 1}`, n === 1 ? 0.55 : 0.5], off: [0, n === 1 ? dy - 0.6 : dy, dz] });

  /* ---------- posterior tibial bundle ---------- */
  const tnPath = [
    P(lm(tA, [5, 12, -28])), P(lm(tD, [4.5, 6, -27])), P(lm(mmp, [-8.5, -7, -17.5])), P(lm(mmp, [-8.6, -16, -13])),
  ];
  N('tibial-nerve', 'Tibial nerve', { r: [2.2, 2.8], up: [0, 0, 1], path: tnPath });
  const fork = lm(mmp, [-8.6, -16, -13]);
  const mpn = N('medial-plantar-nerve', 'Medial plantar nerve', {
    r: 1.5,
    path: [P(fork), P(lm('sustentaculumTaliUnderside', [3.8, -3.5, -2])), P(lm('navicularTuberosity', [-7, -9, -20])), P(lm('navicularTuberosity', [-4.5, -16.8, 6])), P(lm('medialCuneiformPlantarMedial', [-5, -4.6, 4]), 1.3), P(lm('metatarsalBase1PlantarLateral', [2, -8, 6]), 1.2)],
  });
  N('lateral-plantar-nerve', 'Lateral plantar nerve', {
    r: 1.5,
    path: [P(fork), P(lm('sustentaculumTaliUnderside', [-2, -6, -14])), P(lm('medialCalcanealTubercle', [4, 9.5, 44])), P(lm('cuboidTuberosity', [22, -3.5, -8])), P(lm('cuboidTuberosity', [6, -3, 14]), 1.3), P(lm('metatarsalBase4', [-2, -18.5, 6]), 1.2)],
  });
  N('inferior-calcaneal-nerve', 'Inferior calcaneal nerve (first branch of the lateral plantar nerve)', {
    r: 0.8,
    path: [P(lm('sustentaculumTaliUnderside', [-2, -6, -14])), P(lm('medialCalcanealTubercle', [9, 14, 20])), P(lm('medialCalcanealTubercle', [2, 7.5, 18])), P(lm('lateralCalcanealTubercle', [6, 5, 13])), P(lm('lateralCalcanealTubercle', [-6, 3, 18]))],
  });
  N('medial-calcaneal-nerve', 'Medial calcaneal nerve', {
    r: 0.6,
    path: [P(lm(mmp, [-8.6, -5, -16])), P(lm('medialCalcanealTubercle', [16, 30, 8])), P(sk(lm('medialCalcanealTubercle', [10, 6, 4]), 6, [1, -0.3, 0]))],
  });
  // common plantar digital nerves (1-3 from the medial plantar nerve, 4 from the lateral), each dividing
  // at its web into proper digital nerves to the adjacent sides of two toes
  const cpdnStart = [null, lm('metatarsalBase1PlantarLateral', [2, -8, 6]), lm('metatarsalBase1PlantarLateral', [-1, -8.5, 7]), lm('metatarsalBase1PlantarLateral', [-4, -9, 8]), lm('metatarsalBase4', [-2, -18.5, 6])];
  for (let n = 1; n <= 4; n++) {
    N(`common-plantar-digital-nerve-${n}`, `Common plantar digital nerve ${n}`, {
      // 2.4-3 mm across at the level of the heads (sonographic normal about 2-3 mm)
      r: [1.2, 1.4], up: [0, 1, 0],
      path: [P(cpdnStart[n], 1.1), P({ within: space(n, -5.5, -24), minDepth: 7 }), P({ within: space(n, -4.2, -9), minDepth: 5.5 }), P({ within: space(n, -3.9, 0), minDepth: 4.8 }, [1.25, 1.45]), P({ within: space(n, -3.6, 9), minDepth: 4.5 }, [1.1, 1.25])],
    });
    for (const [toe, s, side] of [[n, -1, 'lateral'], [n + 1, 1, 'medial']]) {
      N(`proper-plantar-digital-nerve-${toe}-${side}`, `Proper plantar digital nerve, ${side} side of toe ${toe}`, {
        r: 0.65,
        path: [P({ within: space(n, -3.6, 9), minDepth: 4.5 }), P(lm(`phalanxProximal${toe}.axisProximal`, [s * (toe === 1 ? 7 : 4.2), -4.5, 2])), P(lm(`phalanxProximal${toe}.axisDistal`, [s * (toe === 1 ? 7 : 4.0), -3.5, 2])), P(lm(`phalanxDistal${toe}.base`, [s * (toe === 1 ? 6 : 3.4), -3, 2]), 0.5)],
      });
    }
  }
  N('proper-plantar-digital-nerve-1-medial', 'Proper plantar digital nerve, medial side of the hallux', {
    r: 0.8,
    path: [P(lm('medialCuneiformPlantarMedial', [-4, -5, 4])), P({ within: lm('sesamoidMedial', [3, -1.5, -14]), minDepth: 3.5 }), P({ within: lm('sesamoidMedial', [4, -1, 6]), minDepth: 3.5 }), P(lm('phalanxProximal1.axisDistal', [7.5, -3.5, 0]), 0.65), P(lm('phalanxDistal1.base', [6.5, -3, 3]), 0.5)],
  });
  N('proper-plantar-digital-nerve-5-lateral', 'Proper plantar digital nerve, lateral side of the fifth toe', {
    r: 0.75,
    path: [P(lm('cuboidTuberosity', [6, -3, 14])), P(lm('metatarsal5.axisDistal', [-4, -8, -6])), P(lm('metatarsalHeadPlantar5', [-5.5, -2, 4])), P(lm('phalanxProximal5.axisDistal', [-4, -3, 0]), 0.6)],
  });

  const ptaPath = [P(lm(tA, [7, 12, -25])), P(lm(tD, [6.5, 6, -24.5])), P(lm(mmp, [-6.4, -7, -14.4])), P(lm(mmp, [-6.2, -17, -9.6]))];
  Ar('posterior-tibial-artery', 'Posterior tibial artery', { r: 1.5, path: ptaPath });
  V('posterior-tibial-veins', 'Posterior tibial veins (venae comitantes)', { r: 1.15, count: 2, spread: 4.4, up: [0, 0, 1], path: ptaPath });
  const aFork = lm(mmp, [-6.2, -17, -9.6]);
  Ar('medial-plantar-artery', 'Medial plantar artery', {
    r: 0.95,
    path: [P(aFork), P(lm('sustentaculumTaliUnderside', [5.4, -2.6, 0])), P(lm('navicularTuberosity', [-5.5, -8, -18])), P(lm('navicularTuberosity', [-2.8, -15.6, 8])), P(lm('medialCuneiformPlantarMedial', [-3.2, -4, 8]), 0.8)],
  });
  Ar('lateral-plantar-artery', 'Lateral plantar artery', {
    r: 1.1,
    path: [P(aFork), P(lm('sustentaculumTaliUnderside', [-1, -4, -12])), P(lm('medialCalcanealTubercle', [6, 11, 44])), P(lm('cuboidTuberosity', [24, -1.5, -8])), P(lm('cuboidTuberosity', [8, -1, 14]), 1.0)],
  });
  const archPath = [P(lm('cuboidTuberosity', [8, -1, 14])), P(lm('metatarsalBase4', [0, -9.5, 5])), P(lm('metatarsalBase3', [0, -11, 5])), P(lm('metatarsalBase2', [1, -14, 6])), P(lm('metatarsalBase1PlantarLateral', [-5, 2, 0]))];
  Ar('deep-plantar-arch', 'Deep plantar arch', { r: 0.95, path: archPath });

  /* ---------- fibular (peroneal) vessels ---------- */
  Ar('fibular-artery', 'Peroneal (fibular) artery', {
    r: 1.2,
    path: [P(lm(tA, [-15, 12, -15])), P(lm(tD, [-16.5, 3, -14])), P(lm('fibulaRetromalleolarGroove', [11, 1, 0])), P(lm('talarPosteriorTubercleLateral', [-6, 4, -6]), 0.9), P(lm('calcaneusLateralWallCFL', [3, 0, -16]), 0.7)],
  });
  V('fibular-veins', 'Peroneal (fibular) veins', { r: 0.95, count: 2, spread: 3.4, up: [0, 0, 1], path: [P(lm(tA, [-15, 12, -15])), P(lm(tD, [-16.5, 3, -14])), P(lm('fibulaRetromalleolarGroove', [11, 1, 0]))] });

  /* ---------- anterior bundle and dorsum ---------- */
  const ataPath = [
    P(probe('tibia', lm(tA, [-6, 12, 0]), [-0.4, 0, 1], 1.6)),
    P(probe('tibia', lm(tD, [-5, 9, 0]), [-0.3, 0, 1], 1.6)),
    P(probe('tibia', lm('tibiaAnteriorTubercle', [6, 2, -4]), [0, 0.2, 1], 2.6)),
  ];
  const dpaPath = [
    P(probe('tibia', lm('tibiaAnteriorTubercle', [6, 2, -4]), [0, 0.2, 1], 2.6)),
    P(probe('talus', lm('talarNeckLateral', [11, 0, 5]), [0, 1, 0.3], 2.2)),
    P(probe('navicular', lm('joint.naviculocuneiform', [-4, 0, -5]), [0, 1, 0], 2.2)),
    P(probe('cuneiformIntermediate', lm('joint.intercuneiform12', [-2.5, 0, 4]), [0, 1, 0], 2.2)),
    P(lm('metatarsalBase2', [5, 2, 3])),
  ];
  Ar('anterior-tibial-artery', 'Anterior tibial artery', { r: 1.3, path: ataPath });
  V('anterior-tibial-veins', 'Anterior tibial veins (venae comitantes)', { r: 1.0, count: 2, spread: 3.6, up: [0, 1, 0], path: ataPath });
  Ar('dorsalis-pedis-artery', 'Dorsalis pedis artery', { r: 1.2, path: dpaPath });
  V('dorsalis-pedis-veins', 'Dorsalis pedis veins (venae comitantes)', { r: 0.8, count: 2, spread: 3.2, up: [0, 1, 0], path: dpaPath });
  Ar('deep-plantar-branch-of-dorsalis-pedis', 'Deep plantar branch of the dorsalis pedis artery', { r: 1.0, path: [P(lm('metatarsalBase2', [5, 2, 3])), P(lm('metatarsalBase2', [6.5, -8, 6])), P(lm('metatarsalBase1PlantarLateral', [-5, 2, 0]))] });
  const off = (pts, d) => pts.map((q) => ({ ...q, at: { mix: [q.at, q.at, 0], off: d } }));
  N('deep-fibular-nerve', 'Deep peroneal (fibular) nerve', { r: 1.0, path: [...off(ataPath, [-2.2, 0, 1.0]), ...off(dpaPath.slice(1, 4), [-2.6, 0.4, 0])] });

  /* ---------- superficial veins and cutaneous nerves ---------- */
  const gsv = [
    P(sk(lm('metatarsal1.axisDistal', [2, 14, -8]), 2.6)),
    P(sk(lm('medialCuneiformPlantarMedial', [2, 22, 2]), 2.6)),
    P(sk(lm('navicularTuberosity', [2, 16, -6]), 3.2)),
    P(sk(lm('medialMalleolusAnterior', [2, 2, 7]), 3.4)),
    P(sk(lm('medialMalleolusAnterior', [0, 26, 3]), 3.0)),
    P(sk(lm(tA, [14, 12, 6]), 3.4)),
  ];
  V('great-saphenous-vein', 'Great saphenous vein', { r: 1.5, path: gsv });
  const shift = (q, d, depth) => ({ at: { skin: [q.at.skin[0], q.at.skin[1].map((v, i) => v + d[i])], depth }, r: q.r });
  N('saphenous-nerve', 'Saphenous nerve', { r: 0.7, path: gsv.slice(2).map((q) => shift(q, [0, 0, -4], 3.6)) });
  const ssv = [
    P(sk(lm('metatarsalBase5', [-2, 6, 14]), 2.6)),
    P(sk(lm('fifthMetatarsalStyloid', [-2, 8, -8]), 2.8)),
    // over the peroneal tubercle, below the malleolus (the skin is concave here: keep the chord in)
    P(sk(lm('peronealTubercle', [-6, 3, 14]), 3.0)),
    P(sk(lm('lateralMalleolusTip', [-3, -13, -6]), 3.0)),
    P(sk(lm('lateralMalleolusPosterior', [-4, 2, -14]), 3.2)),
    // in the hollow between the heel cord and the peroneal tendons
    P(sk(lm('lateralMalleolusPosterior', [-1, 17, -19]), 3.3)),
    P(sk(lm('lateralMalleolusPosterior', [2, 32, -24]), 3.4)),
    P(sk(lm(tA, [-15, -20, -46]), 3.5)),
    P(sk(lm(tA, [-13, -4, -50]), 4.0)),
    P(sk(lm(tA, [-12, 12, -52]), 4.0)),
  ];
  V('small-saphenous-vein', 'Small saphenous vein', { r: 1.25, path: ssv });
  N('sural-nerve', 'Sural nerve', { r: 1.0, path: ssv.slice(1).map((q) => shift(q, [0, -2, 3.5], q.at.depth + 0.6)) });
  const spnTop = [P(sk(lm(tA, [-30, 12, 14]), 4.2)), P(sk(lm('fibulaAnteriorTubercle', [2, 20, 10]), 3.6)), P(sk(lm('fibulaAnteriorTubercle', [6, 0, 14]), 3.2))];
  N('superficial-fibular-nerve', 'Superficial peroneal (fibular) nerve', { r: 1.0, path: spnTop });
  N('medial-dorsal-cutaneous-nerve', 'Medial dorsal cutaneous nerve', {
    r: 0.7,
    path: [spnTop[2], P(sk(lm('talarNeckLateral', [14, 8, 14]), 3.0)), P(sk(lm('metatarsalBase1', [-3, 8, 8]), 2.8)), P(sk(lm('metatarsal1.axisDistal', [-5, 10, 4]), 2.6), 0.55)],
  });
  N('intermediate-dorsal-cutaneous-nerve', 'Intermediate dorsal cutaneous nerve', {
    r: 0.65,
    path: [spnTop[2], P(sk(lm('talarNeckLateral', [-6, 6, 18]), 3.0)), P(sk(lm('metatarsalBase4', [3, 8, 6]), 2.8)), P(sk(lm('metatarsal4.axisDistal', [4, 9, 6]), 2.6), 0.5)],
  });
  V('dorsal-venous-arch-of-foot', 'Dorsal venous arch of the foot', {
    r: 1.15,
    path: [1, 2, 3, 4, 5].map((n) => P(sk(lm(`metatarsal${n}.axisDistal`, [0, 10, -6 + (n === 1 ? -2 : 0)]), 2.5))),
  });
}
