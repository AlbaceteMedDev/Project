/* Worked examples of the phantom state, used by the checks and review views to exercise each
 * mechanism once: a joint pose of the hallux, a toe joint angle, an osteotomy cut with displacement
 * of the distal fragment, and one screw. These are mechanism tests, not clinical cases.
 */

import { MET } from './bones.mjs';
import { MM, norm, sub, along, add, scale, frame } from './sdf.mjs';

const M1 = MET[0];
const u1 = norm(sub(M1.head, M1.base));
const F1 = frame(u1, [0, 1, 0]);
/** Transverse cut through the distal first-metatarsal metaphysis, 15 mm proximal to the head centre. */
const CUT_POINT = along(M1.head, u1, -15 * MM);
const OSTEOTOMY = {
  bone: 'metatarsal1',
  shape: 'plane',
  point: CUT_POINT,
  normal: u1,
  move: { translateMm: [-4, 0, 0] },
  kerfMm: 0.6,
};
/** One 3.5 mm screw from the dorsomedial shaft, proximal to the cut, into the shifted head. */
const SCREW_FROM = add(along(M1.head, u1, -34 * MM), add(scale(F1.w, -6.5 * MM), scale(F1.v, 5 * MM)));
const SCREW_TO = add(add(along(M1.head, u1, -2 * MM), [-4 * MM, 0, 0]), add(scale(F1.w, 5 * MM), scale(F1.v, -3 * MM)));

export const EXAMPLES = [
  {
    name: 'hallux-valgus-30',
    title: 'Hallux valgus pose: hallux angled 30 degrees on the first metatarsal (M1 in 4 degrees of varus)',
    state: { bones: { metatarsal1: { lat: -4 } }, toes: { 1: { mtp: { lat: 20.3, rot: 8 } } } },
    expect: { hva: 30 },
  },
  {
    name: 'toe2-pip-flexion-60',
    title: 'Second toe: 60 degrees of flexion at the proximal interphalangeal joint, in the hammer-toe posture (MTP extended 25, DIP extended 10, so the tip stays off the floor)',
    state: { toes: { 2: { mtp: { flex: -25 }, pip: { flex: 60 }, dip: { flex: -10 } } } },
    expect: { pipFlex2: 60 },
  },
  {
    name: 'm1-osteotomy-4mm',
    title: 'Distal first-metatarsal osteotomy, capital fragment shifted 4 mm laterally',
    state: { cuts: [OSTEOTOMY] },
    expect: { shiftMm: 4 },
  },
  {
    name: 'm1-osteotomy-screw',
    title: 'The same osteotomy fixed with one 3.5 mm screw',
    state: { cuts: [OSTEOTOMY], hardware: [{ kind: 'screw', from: SCREW_FROM, to: SCREW_TO, diameterMm: 3.5, headDiameterMm: 6, headLengthMm: 2.5, pitchMm: 1.25 }] },
    expect: { screws: 1 },
  },
];
