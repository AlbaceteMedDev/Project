/* The atlas: normal anatomy in every modality (spec 3.6). Geometry follows the phantom's
 * landmarks and structure survey, so the series stay centred when the phantom changes. */
import { MM, L_MM, v3 } from '../modalities/common.mjs';

const MIDFOOT = ['navicular', 'cuboid', 'cuneiformMedial', 'cuneiformIntermediate', 'cuneiformLateral'];

const lm = (P, names, fb) => {
  const L = P.landmarks || {};
  for (const n of names) if (L[n]) return L[n];
  const keys = Object.keys(L);
  for (const n of names) { const re = new RegExp(n.replace(/[-_ ]/g, '.?'), 'i'); const k = keys.find((kk) => re.test(kk)); if (k) return L[k]; }
  return fb;
};

/** Ankle joint centre: landmark, else the top of the talus from the survey. */
export function ankleCentre(P, survey) {
  const a = lm(P, ['joint.ankle', 'talarDomeTop', 'ankle-joint-centre'], null);
  if (a) return a;
  const t = survey && Object.values(survey).find((s) => /talus/i.test(s.id));
  if (t) return [t.centroid[0], t.bbox.max[1], t.centroid[2]];
  return [0, 0.27, 0.25];
}

export const atlas = {
  id: 'atlas',
  title: 'Normal foot and ankle',
  state: {},
  series: [
    // radiographs
    { id: 'xray-foot-dp', modality: 'xray', view: 'foot-dp', measures: ['hva', 'ima', 'tn-coverage'] },
    { id: 'xray-foot-lat', modality: 'xray', view: 'foot-lat', measures: ['calcaneal-pitch', 'meary'] },
    { id: 'xray-foot-obl', modality: 'xray', view: 'foot-obl' },
    // ankle AP and mortise: the midfoot bones lie superimposed below the talus and are not read on
    // these views, so they carry no label
    { id: 'xray-ankle-ap', modality: 'xray', view: 'ankle-ap', labelExclude: MIDFOOT },
    { id: 'xray-ankle-mortise', modality: 'xray', view: 'ankle-mortise', labelExclude: MIDFOOT },
    { id: 'xray-ankle-lat', modality: 'xray', view: 'ankle-lat' },
    { id: 'xray-sesamoid-axial', modality: 'xray', view: 'sesamoid-axial' },
    { id: 'xray-calcaneal-axial', modality: 'xray', view: 'calcaneal-axial' },
    // CT: three planes, bone and soft-tissue windows
    {
      id: 'ct-sag', modality: 'ct', plane: 'sagittal', windows: ['bone', 'soft'], fovMm: 280, spacingMm: 3,
      geometry: (P, S) => {
        const xs = boneSpan(S, 0);
        return { centre: [0, 0.24, 0.47], range: [-(xs[0] - 3 * MM), -(xs[1] + 3 * MM)], key: [0.03, 0.2, 0.3] };
      },
    },
    {
      id: 'ct-ax', modality: 'ct', plane: 'axial', windows: ['bone', 'soft'], fovMm: 280, spacingMm: 4,
      geometry: (P, S) => ({ centre: [-0.01, 0.2, 0.47], range: [0.53, 0.012], key: lm(P, ['joint.talocalcaneonavicular', 'navicularTuberosity'], [0, 0.17, 0.39]) }),
    },
    {
      id: 'ct-cor', modality: 'ct', plane: 'coronal', windows: ['bone', 'soft'], fovMm: 160, spacingMm: 7,
      // the first slice lies about 9 mm into the heel: a slice tangent to the back of the heel would
      // only show a staircase of skin cut at a grazing angle
      geometry: (P, S) => ({ centre: [-0.005, 0.26, 0.4], range: [-0.032, -0.97], key: ankleCentre(P, S) }),
    },
    // MRI: T1 and PD fat-sat in three planes (ankle protocol), plus the forefoot short axis
    {
      id: 'mri-sag', modality: 'mri', plane: 'sagittal', sequences: ['t1', 'pdfs'], fovMm: 180, spacingMm: 3.4,
      geometry: (P, S) => {
        const c = ankleCentre(P, S);
        const xs = boneSpan(S, 0, (s) => s.centroid[2] < 0.5);
        return { centre: [0, 0.28, 0.31], range: [-(xs[0] - 4 * MM), -(xs[1] + 4 * MM)], key: [c[0], 0, 0] };
      },
    },
    {
      id: 'mri-ax', modality: 'mri', plane: 'axial', sequences: ['t1', 'pdfs'], fovMm: 160, spacingMm: 3.4,
      geometry: (P, S) => {
        const c = ankleCentre(P, S);
        return { centre: [c[0] - 0.01, 0.2, 0.27], range: [c[1] + 75 * MM, 0.02], key: [0, c[1] - 6 * MM, 0] };
      },
    },
    {
      id: 'mri-cor', modality: 'mri', plane: 'coronal', sequences: ['t1', 'pdfs'], fovMm: 160, spacingMm: 3.4,
      geometry: (P, S) => {
        const c = ankleCentre(P, S);
        return { centre: [c[0] - 0.01, c[1] - 0.02, 0.25], range: [-0.03, -0.46], key: [0, 0, c[2]] };
      },
    },
    {
      id: 'mri-fore', modality: 'mri', plane: 'coronal', sequences: ['t1', 'pdfs'], fovMm: 140, spacingMm: 3.4, label: 'forefoot short axis',
      geometry: (P, S) => {
        const h3 = lm(P, ['metatarsalHead3', 'metatarsal-3-head'], [-0.015, 0.045, 0.715]);
        return { centre: [-0.005, 0.075, 0.7], range: [-0.46, -0.84], key: [0, 0, h3[2]] };
      },
    },
    // ultrasound
    { id: 'us-plantar-fascia-long', modality: 'us', probe: 'plantar-fascia-long', measures: ['plantar-fascia-thickness'] },
    { id: 'us-achilles-long', modality: 'us', probe: 'achilles-long', measures: ['achilles-thickness'] },
    { id: 'us-atfl-long', modality: 'us', probe: 'atfl-long' },
    { id: 'us-interspace3-short', modality: 'us', probe: 'interspace3-short' },
    // anatomical sections
    { id: 'section-nail-transverse', modality: 'section', section: 'nail-transverse' },
    { id: 'section-nail-sagittal', modality: 'section', section: 'nail-sagittal' },
    { id: 'section-skin-layers', modality: 'section', section: 'skin-layers' },
  ],
};

/** Span of bone structures along an axis (model units), optionally filtered. */
function boneSpan(S, axis, filter = () => true) {
  let lo = 1e9, hi = -1e9;
  for (const s of Object.values(S || {})) {
    if (s.group !== 'bone' || !filter(s)) continue;
    lo = Math.min(lo, s.bbox.min[axis]);
    hi = Math.max(hi, s.bbox.max[axis]);
  }
  if (lo > hi) return [-0.16, 0.15];
  return [lo, hi];
}

export default atlas;
export { MM, L_MM, v3 };
