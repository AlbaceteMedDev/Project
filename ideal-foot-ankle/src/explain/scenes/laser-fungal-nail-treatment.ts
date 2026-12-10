import type { XScene } from '../types';

/*
  A cutaway of the right big toe, cut straight across through the middle of the nail and seen from in
  front and above: the cut face toward the viewer, the top of the toe running back (up the picture,
  a little to the right) to the fold of skin at the base of the nail and a little beyond. Nothing
  side-specific is drawn. Cut face about 24 units per millimetre; depth drawn shorter, about 12.5
  units per millimetre. Standard adult proportions, simplified: big toe about 23 mm wide at this
  level; big toenail about 15 mm wide, arched from side to side, each edge tucked into a groove under
  a side fold of skin; about 10 mm of nail shows behind the cut, and its root runs about 5 mm further
  back under the fold at the base, where the nail root (matrix) makes new nail. A healthy big toenail
  is under 2 mm thick; an infected one is drawn about 2.4 mm thick, with a layer of fungus and crumbly
  debris between it and the nail bed, which lies on the toe bone (distal phalanx, about 11 mm wide
  here). Before a session a thick nail is usually trimmed and thinned; filing takes most off the
  middle. The handpiece is held above the nail and its light passes through the nail into the
  infected area beneath it, which most of these lasers heat (Bristow 2014).
*/

type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;
const S = 24;
const CX = 400;
const TY = 480;
/** Depth: one millimetre back from the cut moves this far right and up (seen from in front and above). */
const KX = 6;
const KY = 11;
const DEEP = 18;
/** Project a point in millimetres: u across the toe, v down from the top of the nail, w back from the cut. */
const pt = (u: number, v: number, w = 0): P => [CX + S * u + KX * w, TY + S * v - KY * w];
const xy = (p: P) => `${r1(p[0])},${r1(p[1])}`;
const line = (ps: P[]) => ps.map((p, i) => `${i ? 'L' : 'M'}${xy(p)}`).join(' ');
const shape = (ps: P[]) => `${line(ps)} Z`;
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** Points along a smooth (Catmull-Rom) curve through the control points. */
const spline = (cs: P[], n = 8): P[] => {
  const out: P[] = [];
  for (let i = 0; i < cs.length - 1; i++) {
    const [p0, p1, p2, p3] = [cs[i - 1] ?? cs[i], cs[i], cs[i + 1], cs[i + 2] ?? cs[i + 1]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const f = (j: 0 | 1) =>
        0.5 *
        (2 * p1[j] +
          (p2[j] - p0[j]) * t +
          (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t +
          (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  out.push(cs[cs.length - 1]);
  return out;
};
const mirror = (cs: P[]): P[] => cs.map(([u, v]) => [-u, v] as P).reverse();
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* The nail, arched from side to side: its top, and points a given depth beneath it (square to the top). */
const EDGE = 7.6; // half-width of the nail; its edges sit in the grooves
const FOLD = 6.7; // where each side fold rests on the nail
const SAG = 1.7; // how far the nail edges sit below its middle
const arch = (u: number) => SAG * (u / EDGE) ** 2;
const under = (u: number, d: number): P => {
  const m = (2 * SAG * u) / EDGE ** 2;
  const k = Math.sqrt(1 + m * m);
  return [u - (m * d) / k, arch(u) + d / k];
};
const THICK = 2.4;
const THIN = 1.15; // filed off the top in the middle
/** Filing takes most off the middle and none under the side folds, so the filed top stays a gentle arch. */
const thinBy = (u: number) => THIN * Math.max(0, 1 - (u / FOLD) ** 2);
const debrisBy = (u: number) => 0.9 * (1 - smoothstep(6.0, EDGE - 0.2, Math.abs(u)));
const bedBy = (u: number) => 1.25 * (1 - smoothstep(5.6, EDGE, Math.abs(u)));

const topA = range(-EDGE, EDGE, 32).map((u) => [u, arch(u)] as P);
const topB = range(-EDGE, EDGE, 32).map((u) => under(u, thinBy(u)));
const nailUnder = range(-EDGE, EDGE, 32).map((u) => under(u, THICK));
const debrisLow = range(-EDGE, EDGE, 32).map((u) => under(u, THICK + debrisBy(u)));
const bedLow = range(-EDGE, EDGE, 32).map((u) => under(u, THICK + debrisBy(u) + bedBy(u)));
const inside = (ps: P[], lim: number) => ps.filter(([u]) => Math.abs(u) <= lim + 1e-6);

/* The outline of the toe on the cut face, and at the back of the cutaway (past the fold at the base). */
const SIDE_L: P[] = [
  [-11.0, 11.8],
  [-11.6, 9.0],
  [-11.7, 6.2],
  [-11.3, 3.5],
  [-10.4, 1.7],
  [-9.1, 0.8],
  [-7.7, 0.85],
  [-FOLD, arch(FOLD)],
];
const frontL = spline(SIDE_L);
const frontR = spline(mirror(SIDE_L));
const backCs: P[] = [
  [-11.0, 11.8],
  [-11.6, 9.0],
  [-11.7, 6.2],
  [-11.3, 3.4],
  [-10.3, 1.5],
  [-8.4, 0.3],
  [-5, -0.3],
  [0, -0.5],
];
const back = spline([...backCs, ...mirror(backCs).slice(1)]);
/** Where an outline turns from steeper to flatter than the depth direction: the silhouette's tangent point. */
const turn = (ps: P[]) => {
  const left = ps.reduce((b, p, i) => (p[0] < ps[b][0] ? i : b), 0);
  return ps.findIndex((p, i) => i > left && (p[1] - ps[i - 1][1]) / (p[0] - ps[i - 1][0]) > -KY / KX) - 1;
};
const tf = turn(frontL);
const tb = turn(back);

/** The top and right side of the toe: from the cut face's outline back to the far outline. */
const skinTop = [
  ...frontL.slice(tf).map(([u, v]) => pt(u, v)),
  ...inside(topA, FOLD).map(([u, v]) => pt(u, v)),
  ...frontR.map(([u, v]) => pt(u, v)),
  ...back
    .slice(tb)
    .reverse()
    .map(([u, v]) => pt(u, v, DEEP)),
];
/** The cut face: skin down to the cut, closed across under the nail so the filed-off part stays empty. */
const faceSkin = [
  ...frontL.map(([u, v]) => pt(u, v)),
  ...inside(nailUnder, FOLD).map(([u, v]) => pt(u, v)),
  ...frontR.map(([u, v]) => pt(u, v)),
];

/* Nail plate on the cut face (the whole width; its edges sit in the grooves under the folds). */
const nailFace = (top: P[]) => shape([...top, ...[...nailUnder].reverse()].map(([u, v]) => pt(u, v)));
const debris = shape([...nailUnder, ...[...debrisLow].reverse()].map(([u, v]) => pt(u, v)));
const bed = shape(
  [...range(-EDGE, EDGE, 32).map((u) => under(u, THICK + debrisBy(u))), ...[...bedLow].reverse()].map(([u, v]) =>
    pt(u, v),
  ),
);
const spores = (
  [
    [-5.6, 0.35],
    [-3.6, 0.5],
    [-1.4, 0.3],
    [0.6, 0.55],
    [2.8, 0.3],
    [4.8, 0.5],
    [-4.6, 0.75],
    [-0.4, 0.8],
    [3.8, 0.78],
  ] as P[]
)
  .map(([u, d]) => pt(...under(u, THICK + d)))
  .map(([x, y]) => `<circle class="x-fault" cx="${r1(x)}" cy="${r1(y)}" r="3.5"/>`)
  .join('');

/* Toe bone: its top follows the arch of the nail. */
const boneCs: P[] = [
  [-5.0, 6.0],
  [-2.8, 5.35],
  [0, 5.15],
  [2.8, 5.35],
  [5.0, 6.0],
  [5.7, 7.4],
  [5.4, 9.0],
  [3.9, 10.2],
  [0, 10.7],
  [-3.9, 10.2],
  [-5.4, 9.0],
  [-5.7, 7.4],
];
const bone = shape(spline([...boneCs, boneCs[0]], 6).map(([u, v]) => pt(u, v)));

/* On top: the folds of skin around the nail (side folds, then the fold at the base), and the root under it. */
const foldPlan: P[] = [
  [-FOLD, 0],
  [-FOLD, 5],
  [-6.6, 8.2],
  [-5.9, 9.6],
  [-3.4, 10.5],
  [0, 10.8],
];
const folds = spline([...foldPlan, ...mirror(foldPlan).slice(1)]).map(([u, w]) => pt(u, arch(u), w));
const rootPlan: P[] = [
  [-6.5, 8.8],
  [-6.5, 12.4],
  [-5.6, 14.6],
  [-2.8, 15.5],
  [0, 15.7],
];
const root = spline([...rootPlan, ...mirror(rootPlan).slice(1)]).map(([u, w]) => pt(u, arch(u), w));
/** The visible top of the nail, from the cut back to the folds; in state b its front edge is the filed surface. */
const nailTop = (front: P[]) => shape([...inside(front, FOLD).map(([u, v]) => pt(u, v)), ...[...folds].reverse()]);

/* State b: the handpiece, held at an angle above the front of the nail, and its light. */
const UC = 0.9; // where the beam meets the nail
const R = 1.5; // radius of the lit spot, mm
const thinAt = (u: number) => under(u, thinBy(u));
const C = pt(...thinAt(UC));
const TILT = (32 * Math.PI) / 180;
const ax: P = [-Math.sin(TILT), -Math.cos(TILT)]; // from the nail up toward the handpiece
const ac: P = [Math.cos(TILT), -Math.sin(TILT)]; // across the handpiece
const N: P = [C[0] + 150 * ax[0], C[1] + 150 * ax[1]];
const hp = (s: number, t: number): P => [N[0] + s * ax[0] + t * ac[0], N[1] + s * ax[1] + t * ac[1]];
const body = shape([hp(0, -9), hp(0, 9), hp(16, 9), hp(46, 28), hp(460, 28), hp(460, -28), hp(46, -28), hp(16, -9)]);
const grip = shape([hp(150, -28), hp(150, 28), hp(168, 28), hp(168, -28)]);
const spotL = pt(...thinAt(UC - R));
const spotR = pt(...thinAt(UC + R));
const cone = shape([hp(0, -8), hp(0, 8), spotR, spotL]);
/** The lit spot on the top of the nail, behind the cut edge (back half of a circle). */
const spot = shape(range(0, Math.PI, 12).map((t) => pt(...thinAt(UC + R * Math.cos(t)), R * Math.sin(t))));
/** Inside the nail the light bends a little steeper and spreads as it goes down to the infected layer. */
const IN = (18 * Math.PI) / 180;
const dIn: P = [Math.sin(IN), Math.cos(IN)];
const deep = pt(...under(UC + 0.6, THICK + 0.45));
const len = (deep[1] - C[1]) / dIn[1];
const beam = shape([
  spotL,
  spotR,
  [spotR[0] + len * dIn[0] + 8, spotR[1] + len * dIn[1]],
  [spotL[0] + len * dIn[0] - 8, spotL[1] + len * dIn[1]],
]);
const ring = (rx: number, ry: number) =>
  `<ellipse class="x-wave x-pulse" style="--wo:50% 50%" cx="${r1(deep[0])}" cy="${r1(deep[1])}" rx="${rx}" ry="${ry}"/>`;

const scene: XScene = {
  slug: 'laser-fungal-nail-treatment',
  kind: 'how',
  view: [-180, 110, 1280, 680],
  tile: [190, 330, 480, 320],
  viewName: 'a cutaway of the big toe, cut across the middle of the nail and seen from in front and above',
  states: { a: 'Before', b: 'During a session' },
  alt: {
    a: 'A cutaway of the big toe seen at an angle. On top, the nail runs back to the fold of skin at its base. On the cut face a thick, curved nail sits over a glowing orange layer of fungus and crumbly debris, then the pink nail bed and the toe bone.',
    b: 'The nail has been thinned, with a dashed line showing its old surface. A laser handpiece held at an angle above the nail shines azure light onto it, and the light passes through the nail into the orange layer, where rings mark the area being heated.',
  },
  labels: [
    { text: 'Nail', at: [300, 522], to: [100, 510], anchor: 'end' },
    { text: 'Fungus and debris', at: [268, 570], to: [100, 578], anchor: 'end' },
    { text: 'Nail bed', at: [280, 592], to: [100, 640], anchor: 'end' },
    { text: 'Toe bone', at: [328, 672], to: [100, 702], anchor: 'end' },
    { text: 'Nail fold', at: [534, 372], to: [810, 350] },
    { text: 'Nail root (matrix)', at: [528, 336], to: [810, 262] },
    { text: 'Thinned away', at: [328, 486], to: [100, 440], anchor: 'end', state: 'b' },
    { text: 'Laser handpiece', at: [236, 211], to: [320, 170], state: 'b' },
    { text: 'Light', at: [374, 430], to: [100, 372], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: [522, 566], text: 'The fungus lives in the skin under the nail (the nail bed) and the underside of the nail, where crumbly debris builds up.' },
    { state: 'a', at: [472, 515], text: 'A thick nail shields the infected area. Thick nails are usually trimmed and thinned first so the light can reach it.' },
    { state: 'a', at: [460, 415], text: 'Other conditions can look like fungus, so a clipping of the nail is often sent to a lab first.' },
    { state: 'b', at: [289, 296], text: 'The laser handpiece is passed over each affected nail. Protective eyewear is usually worn, and most people do not need numbing medicine.' },
    { state: 'b', at: [478, 452], text: 'Its light passes through the nail to the skin under it, where the fungus lives. Most of these lasers heat that area, with the aim of damaging the fungus.' },
    { state: 'b', at: [530, 568], text: 'You will usually feel warmth, sometimes a brief hot or pinprick feeling. Say so if it gets too hot, and tell your podiatrist if your feet have reduced feeling.' },
    { state: 'b', at: [466, 336], text: 'The nail you see does not change. Any clearer nail grows in from the base over many months. Repeat sessions are common, results vary and fungus can return.' },
  ],
  sources: [
    'Bristow IR. The effectiveness of lasers in the treatment of onychomycosis: a systematic review. J Foot Ankle Res. 2014;7:34.',
    'Ledon JA, Savas J, Franca K, Chacon A, Nouri K. Laser and light therapy for onychomycosis: a systematic review. Lasers Med Sci. 2014;29(2):823-829.',
    'de Berker D. Nail anatomy. Clin Dermatol. 2013;31(5):509-515.',
  ],
  art: `
<path class="x-skin-fill" d="${shape(skinTop)}"/>
<path class="x-skin-fill" d="${shape(faceSkin)}"/>
<path class="x-skin-faint" d="${line(root)}"/>
<path class="x-nail only-a" d="${nailTop(topA)}"/>
<path class="x-nail only-b" d="${nailTop(topB)}"/>
<path class="x-skin-line" d="${line(folds)}"/>
<path class="x-skin-line" d="${line(back.slice(tb).map(([u, v]) => pt(u, v, DEEP)))}"/>
<path class="x-skin-line" d="M${xy(pt(...frontL[tf]))} L${xy(pt(...back[tb], DEEP))}"/>
<path class="x-bone" d="${bone}"/>
<path class="x-bed" d="${bed}"/>
<path class="x-fault" d="${debris}"/>
${spores}
<path class="x-nail only-a" d="${nailFace(topA)}"/>
<path class="x-nail only-b" d="${nailFace(topB)}"/>
<path class="x-cut only-b" d="${line(inside(topA, FOLD).map(([u, v]) => pt(u, v)))}"/>
<path class="x-skin-line" d="${line(frontL.map(([u, v]) => pt(u, v)))}"/>
<path class="x-skin-line" d="${line(frontR.map(([u, v]) => pt(u, v)))}"/>
<path class="x-cut" d="M${xy(pt(-11, 11.8))} L${xy(pt(11, 11.8))} L${xy(pt(11, 11.8, DEEP))}"/>
<g class="only-b">
  <path class="x-tool" d="${spot}"/>
  <path class="x-tool" d="${cone}"/>
  <path class="x-tool" d="${beam}"/>
  <g>${ring(16, 5)}${ring(30, 9)}${ring(44, 13)}</g>
  <path class="x-tool" d="${body}"/>
  <path class="x-tool" d="${grip}"/>
</g>
`,
};

export default scene;
