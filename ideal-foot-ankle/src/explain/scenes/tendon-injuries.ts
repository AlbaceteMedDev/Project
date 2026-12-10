import { medial as m } from '../geometry.ts';
import type { XScene } from '../types';

/*
  A close-up of the inner ankle of a right foot from the inner side, skin see-through: the shared
  medial drawing (floor at y = 470, about 31 units per centimetre), cropped to the ankle and midfoot.

  Added here: the three tendons that pass behind and under the inner ankle bone (medial malleolus,
  the lower end of the tibia), in their usual order from front to back: the posterior tibial tendon
  (tibialis posterior), the long flexor of the toes (flexor digitorum longus) and the long flexor of
  the big toe (flexor hallucis longus); the artery and nerve that run between the second and third
  are left out. Each tendon glides in its own sleeve (synovial sheath) from a few centimetres above
  the ankle bone to the midfoot. The posterior tibial tendon curves forward under the ankle bone and
  attaches mainly to the knob on the inner side of the navicular (navicular tuberosity), with slips
  to the other midfoot bones (Bloome et al. 2003). The flexor of the big toe runs under the shelf of
  the heel bone (sustentaculum tali); the two flexors cross in the sole on their way to the toes.
  Tendons about 6 mm thick, drawn 18 units.

  State b, posterior tibial tendon dysfunction (Kohls-Gatzoulis et al. 2004; Bubra et al. 2015):
  the tendon is thickened and frayed behind and below the ankle bone, and lengthened; the head of
  the talus tips down 8 degrees, the front of the heel bone 2 degrees, and the navicular, first
  cuneiform and first metatarsal swing down 5 degrees about the head of the first metatarsal, so the
  arch drops by about 8 mm at the navicular.
  As in the heel-pain diagram, the talus is drawn faint behind the inner ankle bone so that the
  lobe of the tibia reads as the ankle bone.
*/
type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Smooth path through points (Catmull-Rom as cubic Beziers). */
function smooth(pts: P[], closed = true): string {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return closed ? `${d} Z` : d;
}

/** A tendon-like band around a centre line, half-width w (one value, or one per point). */
function band(pts: P[], w: number | number[]): string {
  const ws = typeof w === 'number' ? pts.map(() => w) : w;
  const left: P[] = [];
  const right: P[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    left.push([p[0] + nx * ws[i], p[1] + ny * ws[i]]);
    right.push([p[0] - nx * ws[i], p[1] - ny * ws[i]]);
  });
  return smooth([...left, ...right.reverse()]);
}

// Centre lines, from above the ankle down and forward.
const pttA: P[] = [[296, 30], [297, 120], [300, 200], [310, 248], [328, 282], [360, 304], [410, 318], [460, 332], [490, 340], [506, 344]];
// State b: the same tendon, lengthened, ending on the lowered navicular.
const pttB: P[] = [[296, 30], [297, 120], [300, 200], [311, 250], [331, 288], [366, 312], [418, 332], [462, 352], [488, 364], [500, 369]];
const fdl: P[] = [[279, 30], [280, 120], [284, 200], [294, 250], [312, 290], [342, 320], [390, 346], [445, 370], [500, 393], [560, 412], [620, 426], [700, 440], [800, 452]];
const fhl: P[] = [[261, 30], [263, 120], [268, 200], [276, 255], [290, 295], [318, 330], [360, 352], [410, 367], [470, 384], [530, 400], [600, 414], [680, 426], [780, 438]];

const sheath = (pts: P[], from: number, to: number, w: number) => band(pts.slice(from, to), w);

// The worn stretch of the posterior tibial tendon in state b, with a ragged edge.
const worn = band(
  [[302, 214], [306, 236], [316, 260], [330, 282], [348, 300], [368, 314], [390, 322]],
  [8, 11, 13, 13, 12, 10, 7],
);
const frays = [
  'M318,262 L306,272', 'M330,280 L322,294', 'M346,298 L342,312', 'M310,246 L298,252',
  'M336,284 L348,276', 'M356,304 L366,296',
];

const scene: XScene = {
  slug: 'tendon-injuries',
  kind: 'inside',
  view: [105, 40, 665, 470],
  tile: [276, 196, 300, 200],
  viewName: 'a close-up of the inner side of the right ankle, skin see-through',
  states: { a: 'Healthy tendons', b: 'Worn posterior tibial tendon' },
  alt: {
    a: 'Three tendons curve behind and under the inner ankle bone, each in a sleeve. The front one, the posterior tibial tendon, attaches to the navicular at the top of the arch; the two long toe flexor tendons run on into the sole.',
    b: 'The posterior tibial tendon glows orange where it is thickened and frayed behind and below the inner ankle bone. It is longer, and the midfoot bones have sagged, so the arch is lower.',
  },
  labels: [
    { text: 'Shin bone (tibia)', at: [372, 96], to: [486, 74] },
    { text: 'Inner ankle bone', at: [352, 252], to: [486, 118] },
    { text: 'Posterior tibial tendon', at: [452, 330], to: [560, 176], state: 'a' },
    { text: 'Posterior tibial tendon', at: [452, 348], to: [560, 176], state: 'b' },
    { text: 'Midfoot bone (navicular)', at: [522, 326], to: [575, 228] },
    { text: 'Tendon sheaths', at: [333, 353], to: [340, 500], anchor: 'middle' },
    { text: 'Long toe flexor tendons', at: [600, 418], to: [620, 500], anchor: 'middle' },
    { text: 'Heel bone', at: [206, 398], to: [196, 500], anchor: 'middle' },
  ],
  points: [
    { state: 'a', at: [299, 160], text: 'Tendons join muscle to bone. When a muscle tightens, its tendon pulls on the bone and the joint moves.' },
    { state: 'a', at: [478, 338], text: 'The posterior tibial tendon passes behind the inner ankle bone and attaches to the navicular, a bone on the inner side of the midfoot. It helps hold up the arch.' },
    { state: 'a', at: [380, 360], text: 'Just behind it, the long toe flexor tendons take the same path into the sole. Each tendon glides inside a slippery sleeve (tendon sheath).' },
    { state: 'b', at: [334, 286], text: 'With overuse or wear, the tendon can become sore, thickened and frayed, and it can partly tear. Pain runs along the inner ankle and arch.' },
    { state: 'b', at: [520, 352], text: 'A worn tendon can stretch and hold up the arch less well, so the arch may gradually flatten and the ankle may roll inward more than it used to.' },
    { state: 'b', at: [300, 200], text: 'Fluid can collect around a sore tendon inside its sleeve. A diagnostic ultrasound can show thickening, fluid and tears.' },
    { state: 'b', at: [190, 150], text: 'Where it hurts points to the tendon: the Achilles at the back of the heel, or the peroneal tendons behind the outer ankle bone, on the other side.' },
  ],
  sources: [
    'Kohls-Gatzoulis J, Angel JC, Singh D, Haddad F, Livingstone J, Berry G. Tibialis posterior dysfunction: a common and treatable cause of adult acquired flatfoot. BMJ. 2004;329(7478):1328-1333.',
    'Bubra PS, Keighley G, Rateesh S, Carmody D. Posterior tibial tendon dysfunction: an overlooked cause of foot deformity. J Family Med Prim Care. 2015;4(1):26-29.',
    'Bloome DM, Marymont JV, Varner KE. Variations on the insertion of the posterior tibialis tendon: a cadaveric study. Foot Ankle Int. 2003;24(10):780-783.',
  ],
  art: `
<path class="x-ground" d="${m.ground}"/>
<path class="x-skin-fill" d="${m.skin}"/>
<path class="x-skin-line" d="${m.skinLine}"/>
<path class="x-skin-faint only-a" d="${m.archEdge}"/>
<path class="x-skin-faint only-b" d="M292,468 C340,462 400,457 470,456 C540,455 600,461 652,468"/>
<path class="x-muscle" d="${m.soleus}"/>
<path class="x-tendon" d="${m.achilles}"/>
<g class="x-move" style="--rot:2deg;transform-origin:180px 430px">
  <path class="x-bone" d="${m.calcaneus}"/>
  <path class="x-marrow" d="M175,330 C220,340 300,360 380,346"/>
</g>
<g class="x-move" style="--rot:8deg;transform-origin:330px 250px">
  <path class="x-bone-far" d="${m.talus}"/>
</g>
<path class="x-bone" d="${m.tibia}"/>
<path class="x-marrow" d="M352,40 C352,120 352,190 350,250"/>
<g class="x-move" style="--rot:-5deg;transform-origin:790px 430px">
  <path class="x-bone" d="${m.navicular}"/>
  <path class="x-bone" d="${m.medialCuneiform}"/>
  <path class="x-bone" d="${m.metatarsal1}"/>
</g>
<path class="x-soft" d="${sheath(fhl, 1, 8, 13)}"/>
<path class="x-soft" d="${sheath(fdl, 1, 8, 12)}"/>
<path class="x-soft only-a" d="${sheath(pttA, 1, 8, 13)}"/>
<path class="x-soft only-b" d="${sheath(pttB, 1, 8, 13)}"/>
<path class="x-tendon" d="${band(fhl, 6)}"/>
<path class="x-tendon" d="${band(fdl, 5)}"/>
<path class="x-tendon only-a" d="${band(pttA, [7, 7, 7, 7, 7, 7, 7, 8, 9, 8])}"/>
<path class="x-tendon only-b" d="${band(pttB, [7, 7, 8, 9, 8, 6, 6, 6, 8, 7])}"/>
<g class="only-b">
  <ellipse class="x-heat" cx="336" cy="272" rx="54" ry="62"/>
  <path class="x-fault" d="${worn}"/>
  ${frays.map((d) => `<path class="x-fault-line" style="stroke-width:2" d="${d}"/>`).join('')}
  <path class="x-arrow" d="M522,250 L522,292"/>
</g>
`,
};

export default scene;
