import type { XScene } from '../types';

/*
  The back of a right lower leg seen from behind, standing, from the middle of the calf down to the
  heel, skin see-through. Inner side (medial) on the left, outer side (lateral) on the right.
  Scale 30 units per centimetre, floor at y = 878, the tendon on the centre line x = 500.

  Standard adult proportions, simplified: calf about 11 cm wide 28 cm above the floor, leg about
  6.5 cm wide just above the ankle, 7.5 cm across the ankle bones, heel about 6 cm wide. The inner
  ankle bone (medial malleolus, the lower end of the tibia) ends about 6.5 cm above the floor, the
  outer ankle bone (lateral malleolus, the lower end of the fibula) about 1 cm lower. Heel bone
  (calcaneus) from about 1.2 to 6 cm above the floor, on a heel fat pad.

  Calf: the two heads of the gastrocnemius end about 18 cm (inner head) and 21 cm (outer head) above
  the floor; the soleus lies deeper and shows on each side of the tendon lower down. Both join into
  the Achilles tendon, which narrows to about 1.4 cm wide some 4 cm above its insertion and widens
  again to about 3 cm where it attaches to the middle of the back of the heel bone, about 2 to 4.5 cm
  above the floor (Doral et al. 2010).

  State b: the mid-portion type, thickened and sore about 2 to 6 cm above the insertion (Martin et
  al. 2018; Maffulli et al. 2004), and, marked separately, the insertional type, sore where the
  tendon attaches to the heel bone.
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

// Skin, from the top of the inner side down, round the heel and up the outer side.
const skinPts: P[] = [
  [338, 20], [333, 110], [338, 200], [352, 280], [372, 360], [390, 440], [400, 515], [401, 585], [397, 632],
  [391, 668], [393, 702], [402, 738], [410, 778], [421, 822], [440, 856], [472, 873], [528, 873], [560, 856],
  [579, 822], [590, 778], [598, 740], [609, 708], [610, 674], [604, 632], [601, 585], [602, 515], [610, 440],
  [626, 360], [646, 280], [660, 200], [666, 110], [663, 20],
];
const skinLine = smooth(skinPts, false);
const skinFill = `${skinLine} Z`;

const tibia = `${smooth([
  [425, 20], [423, 200], [420, 400], [415, 520], [405, 585], [398, 622], [396, 652], [402, 677], [416, 688],
  [432, 685], [442, 670], [448, 645], [462, 628], [500, 623], [540, 625], [555, 612], [550, 562], [528, 482],
  [510, 400], [506, 200], [506, 20],
], false)} Z`;
const fibula = `${smooth([
  [598, 20], [598, 200], [594, 400], [596, 520], [604, 600], [608, 650], [606, 690], [596, 711],
  [582, 716], [568, 705], [558, 680], [553, 640], [555, 600], [560, 520], [562, 400], [564, 200], [565, 20],
], false)} Z`;
const talus = smooth([
  [455, 630], [500, 624], [546, 630], [552, 664], [545, 698], [500, 706], [456, 698], [449, 664],
]);
// Seen from behind, the heel bone narrows towards its top (the posterior-superior tuberosity) and is
// broadest at the weight-bearing tuberosity below. The small shelf on the inner side, under the inner
// ankle bone, is the sustentaculum tali, which carries the talus.
const calcaneus = smooth([
  [500, 696], [530, 699], [546, 708], [553, 726], [558, 752], [564, 782], [569, 810], [568, 830],
  [558, 842], [530, 850], [500, 852], [470, 850], [442, 842], [432, 830], [431, 810], [434, 784],
  [440, 760], [440, 745], [430, 736], [425, 726], [431, 717], [445, 711], [458, 704], [474, 699],
]);
const fatPad = smooth([
  [440, 842], [468, 851], [500, 853], [532, 851], [560, 841], [558, 856], [536, 869], [500, 872], [464, 869], [442, 856],
]);

// Calf muscles: the soleus (deep), the tendon on top of it, the two heads of the gastrocnemius on top.
// Each muscle is cut straight across the top of the view.
const soleus = `${smooth([
  [352, 20], [350, 120], [362, 220], [380, 320], [408, 420], [440, 500], [468, 556], [490, 580], [510, 580],
  [532, 556], [560, 500], [592, 420], [620, 320], [638, 220], [650, 120], [650, 20],
], false)} Z`;
const gastroInner = `${smooth([
  [342, 20], [340, 100], [352, 180], [378, 255], [412, 315], [448, 342], [474, 310], [490, 230], [496, 130], [497, 20],
], false)} Z`;
const gastroOuter = `${smooth([
  [503, 20], [504, 130], [514, 215], [538, 262], [566, 276], [604, 250], [636, 196], [656, 120], [660, 20],
], false)} Z`;
const tendon = smooth([
  [500, 168], [538, 200], [562, 240], [556, 320], [544, 400], [534, 480], [527, 560], [522, 620], [521, 660],
  [526, 705], [535, 745], [543, 785], [544, 806], [528, 815], [500, 817], [472, 815], [456, 806], [457, 785],
  [465, 745], [474, 705], [479, 660], [478, 620], [473, 560], [466, 480], [456, 400], [444, 320], [438, 240],
  [462, 200],
]);
// Faint lines for the fibres of the tendon.
const fibres = [
  'M484,260 C490,450 492,600 490,700 C489,760 484,790 476,806',
  'M500,230 C500,450 500,600 500,700 C500,760 500,790 500,810',
  'M516,260 C510,450 508,600 510,700 C511,760 516,790 524,806',
];

// State b: the thickened middle of the tendon, and the sore attachment.
const midThick = smooth([
  [500, 588], [521, 603], [535, 628], [537, 654], [532, 682], [518, 703], [500, 714], [482, 703], [468, 682],
  [463, 654], [465, 628], [479, 603],
]);
const insertion = smooth([
  [460, 770], [478, 762], [500, 760], [522, 762], [540, 770], [546, 794], [540, 811], [500, 818], [460, 811],
  [454, 794],
]);

const scene: XScene = {
  slug: 'achilles-tendinitis',
  kind: 'inside',
  view: [100, 0, 800, 900],
  tile: [282, 588, 435, 290],
  viewName: 'the back of the right lower leg from behind, calf to heel, skin see-through',
  states: { a: 'Healthy tendon', b: 'Achilles tendinitis' },
  alt: {
    a: 'Seen from behind, the two calf muscles narrow into the Achilles tendon, a single smooth cord that runs down the back of the ankle and attaches to the back of the heel bone.',
    b: 'Two places on the tendon glow orange: a thickened, spindle-shaped stretch a few centimetres above the heel, and, lower down, the spot where the tendon attaches to the heel bone.',
  },
  labels: [
    { text: 'Calf muscles', at: [420, 210], to: [312, 150], anchor: 'end' },
    { text: 'Achilles tendon', at: [500, 470], to: [688, 440] },
    { text: 'Inner ankle bone', at: [412, 660], to: [312, 600], anchor: 'end' },
    { text: 'Outer ankle bone', at: [594, 688], to: [688, 640] },
    { text: 'Heel bone', at: [560, 790], to: [688, 808] },
    { text: 'Thickened middle', at: [534, 646], to: [688, 540], state: 'b' },
    { text: 'Sore attachment', at: [458, 792], to: [312, 800], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: [440, 262], text: 'The two calf muscles (gastrocnemius and soleus) narrow into one thick cord, the Achilles tendon, the largest tendon in the body.' },
    { state: 'a', at: [500, 790], text: 'It attaches to the back of the heel bone. Each time you push off to walk, climb stairs, run or jump, the calf pulls the heel up through it.' },
    { state: 'a', at: [500, 600], text: 'Tendons have a limited blood supply, which is one reason they repair slowly.' },
    { state: 'b', at: [500, 651], text: 'In one type, the middle of the tendon, about 2 to 6 cm above where it attaches, becomes sore and thickened, sometimes with a lump you can feel.' },
    { state: 'b', at: [500, 792], text: 'In the other, the trouble is lower, where the tendon attaches to the heel bone. A bony spur may form there, and a bump at the back of the heel can rub in shoes.' },
    { state: 'b', at: [440, 262], text: 'It usually builds gradually, when the tendon is asked to do more than it can recover from: a sudden increase in running, hills or stairs, or tight or weak calf muscles.' },
    { state: 'b', at: [500, 520], text: 'Pain and stiffness are often worst in the morning and at the start of activity. A sudden pop at the back of the ankle can mean a tear and needs care right away.' },
  ],
  sources: [
    'Maffulli N, Sharma P, Luscombe KL. Achilles tendinopathy: aetiology and management. J R Soc Med. 2004;97(10):472-476.',
    'Martin RL, Chimenti R, Cuddeford T, et al. Achilles pain, stiffness, and muscle power deficits: midportion Achilles tendinopathy revision 2018. J Orthop Sports Phys Ther. 2018;48(5):A1-A38.',
    'Doral MN, Alam M, Bozkurt M, et al. Functional anatomy of the Achilles tendon. Knee Surg Sports Traumatol Arthrosc. 2010;18(5):638-643.',
  ],
  art: `
<path class="x-ground" d="M140,878 L860,878"/>
<path class="x-skin-fill" d="${skinFill}"/>
<path class="x-skin-line" d="${skinLine}"/>
<path class="x-cut" d="M338,20 L663,20"/>
<path class="x-bone-far" d="${tibia}"/>
<path class="x-bone-far" d="${fibula}"/>
<path class="x-bone-far" d="${talus}"/>
<path class="x-soft" d="${fatPad}"/>
<path class="x-bone" d="${calcaneus}"/>
<path class="x-marrow" d="M446,760 C480,740 530,740 556,760"/>
<path class="x-muscle" d="${soleus}"/>
<path class="x-tendon" d="${tendon}"/>
${fibres.map((d) => `<path class="x-marrow" d="${d}"/>`).join('\n')}
<path class="x-muscle" d="${gastroInner}"/>
<path class="x-muscle" d="${gastroOuter}"/>
<g class="only-b">
  <ellipse class="x-heat" cx="500" cy="651" rx="62" ry="78"/>
  <ellipse class="x-heat" cx="500" cy="790" rx="70" ry="40"/>
  <path class="x-fault" d="${midThick}"/>
  <path class="x-fault" d="${insertion}"/>
</g>
`,
};

export default scene;
