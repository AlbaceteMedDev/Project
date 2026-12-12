import type { XScene } from '../types';

/*
  The outer side of a right lower leg and foot, toes to the right, seen as the skin surface with the
  bones faint beneath it. Scale 2.6 units per millimetre, floor at y = 700. Proportions from standard
  adult measurements: foot 260 mm long; leg cut about 270 mm above the floor, where it is about
  108 mm from front to back; about 80 mm deep just above the ankle; tip of the outer ankle bone
  (lateral malleolus) about 60 mm above the floor and about 50 mm in front of the back of the heel;
  ankle joint about 77 mm above the floor; ankle bone (talus) about 57 mm long, its head reaching
  forward under the instep; heel bone about 84 mm long; heel pad about 15 mm. The shin bone (tibia)
  lies in front of and beyond the fibula, so it is drawn behind it, ending at the ankle joint. The front outer ankle ligament (anterior talofibular) runs forward from the
  front edge of the outer ankle bone, after Golano et al. (2010).
  The tape is drawn as strips 25 mm wide, as when a 50 mm roll is split: one runs from under the heel
  up the outer side of the leg over the outer ankle bone; one wraps around the outer ankle from the
  top of the foot, below the ankle bone, to the back of the heel. Strip placement varies with the
  problem being taped; this is one common pattern, not the only one.
*/

type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Smooth path through points (Catmull-Rom as cubic Beziers). */
function smooth(pts: P[], closed: boolean): string {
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
  return closed ? d + ' Z' : d;
}

/** A strip of tape of half-width h along a centre line, with rounded ends where asked. */
function strip(line: P[], h: number, roundStart: boolean, roundEnd: boolean): string {
  const n = line.length;
  const normal = (i: number): P => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(n - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(-(b[1] - a[1]) / len) * h, ((b[0] - a[0]) / len) * h];
  };
  const left: P[] = line.map((p, i): P => [p[0] + normal(i)[0], p[1] + normal(i)[1]]);
  const right: P[] = line.map((p, i): P => [p[0] - normal(i)[0], p[1] - normal(i)[1]]).reverse();
  const cap = (round: boolean, to: P) => (round ? ` A${h},${h} 0 0 0 ${r1(to[0])},${r1(to[1])}` : ` L${r1(to[0])},${r1(to[1])}`);
  const side = (pts: P[]) => smooth(pts, false).replace(/^M[^C]*/, '');
  return (
    `M${r1(left[0][0])},${r1(left[0][1])}` +
    side(left) +
    cap(roundEnd, right[0]) +
    side(right) +
    cap(roundStart, left[0]) +
    ' Z'
  );
}

const outline: P[] = [
  [118, -10], [124, 80], [140, 170], [166, 260], [188, 340], [200, 420], [202, 480], [196, 540],
  [184, 590], [174, 630], [178, 668], [200, 692], [240, 700], [320, 701], [420, 700], [520, 698],
  [620, 699], [720, 700], [790, 699], [830, 694], [850, 682], [852, 668], [840, 658], [800, 652],
  [740, 640], [680, 622], [610, 596], [540, 568], [480, 540], [440, 512], [420, 480], [414, 440],
  [412, 380], [408, 300], [404, 200], [400, 100], [398, -10],
];
const skinLine = smooth(outline, false);
const skinFill = skinLine + ' Z';

const fibula = smooth(
  [
    [256, -10], [292, -10], [296, 120], [300, 260], [304, 380], [318, 430], [332, 476], [332, 516],
    [318, 542], [302, 554], [288, 546], [276, 516], [270, 470], [266, 400], [262, 260], [258, 120],
  ],
  true,
);
const tibia = smooth(
  [
    [384, -10], [388, 120], [392, 280], [396, 400], [402, 460], [408, 492], [406, 502], [380, 497],
    [350, 497], [324, 503], [316, 490], [312, 440], [310, 360], [307, 240], [305, 120], [304, -10],
  ],
  true,
);
const calcaneus = smooth(
  [
    [200, 566], [262, 556], [326, 560], [372, 574], [402, 600], [414, 628], [398, 650], [330, 660],
    [262, 662], [210, 652], [192, 622], [192, 590],
  ],
  true,
);
const talus = smooth(
  [[320, 518], [360, 505], [404, 509], [436, 524], [460, 544], [452, 564], [420, 572], [380, 570], [340, 566], [320, 548]],
  true,
);
const met5 = smooth([[490, 650], [514, 636], [600, 646], [690, 656], [712, 664], [700, 676], [600, 672], [510, 668]], true);
const atfl = smooth([[328, 512], [372, 516], [374, 532], [326, 530]], true);
const achillesEdge = 'M222,250 C232,330 236,420 226,500 C220,540 212,570 204,600';

const stripUp = strip(
  [[322, 700], [312, 620], [302, 540], [292, 460], [284, 360], [276, 240], [270, 120]],
  32,
  false,
  true,
);
const stripAround = strip(
  [[512, 556], [448, 544], [386, 542], [326, 560], [264, 582], [208, 594]],
  30,
  true,
  false,
);

const scene: XScene = {
  slug: 'kinesiology-taping',
  kind: 'how',
  view: [-60, -20, 1000, 760],
  tile: [150, 380, 420, 280],
  viewName: 'the outer side of the right lower leg and foot, skin surface',
  states: { a: 'Before', b: 'Taped' },
  alt: {
    a: 'The outer side of a lower leg and foot, with the bones faint beneath the skin. A ligament just in front of the outer ankle bone glows orange where it is sore after a sprain.',
    b: 'Two strips of thin, stretchy tape are stuck to the skin: one runs from under the heel up the outer side of the leg over the ankle bone, the other wraps around the outer ankle from the top of the foot to the back of the heel.',
  },
  labels: [
    { text: 'Outer ankle bone', at: [304, 500], to: [150, 470], anchor: 'end' },
    { text: 'Heel bone', at: [250, 642], to: [150, 650], anchor: 'end' },
    { text: 'Sore ligament', at: [352, 522], to: [540, 420], state: 'a' },
    { text: 'Tape up the leg', at: [282, 300], to: [520, 260], state: 'b' },
    { text: 'Tape around the ankle', at: [474, 550], to: [540, 404], state: 'b' },
  ],
  points: [
    { state: 'a', at: [372, 470], text: 'After an ankle sprain, the outer side of the ankle can stay sore and feel unsteady while it heals. Tape may be suggested once the ankle has been examined.' },
    { state: 'a', at: [340, 220], text: 'The skin is checked first. It needs to be clean, dry and free of lotion, and tape is not put over open wounds, infected skin or fragile skin.' },
    { state: 'b', at: [290, 420], text: 'Thin, stretchy strips are laid on the skin with a set amount of stretch, then rubbed so the adhesive grips. Where they go depends on the area being taped.' },
    { state: 'b', at: [832, 608], text: 'The tape stretches with you, so the ankle still moves normally. It gives light support, not the firm hold of a brace or stiff athletic tape.' },
    { state: 'b', at: [410, 546], text: 'It gives a steady feeling on the skin that may change how the ankle feels as you move. Research is limited, and any benefit tends to be small and short-lived.' },
    { state: 'b', at: [274, 170], text: 'It usually stays on for a few days, even in the shower. Take it off sooner if the skin itches, burns or blisters, or the toes feel numb, cold or change color.' },
  ],
  sources: [
    'Williams S, Whatman C, Hume PA, Sheerin K. Kinesio taping in treatment and prevention of sports injuries: a meta-analysis of the evidence for its effectiveness. Sports Med. 2012;42(2):153-164.',
    'Parreira PCS, Costa LCM, Hespanhol LC Jr, et al. Current evidence does not support the use of Kinesio Taping in clinical practice: a systematic review. J Physiother. 2014;60(1):31-39.',
    'Golanó P, Vega J, de Leeuw PAJ, et al. Anatomy of the ankle ligaments: a pictorial essay. Knee Surg Sports Traumatol Arthrosc. 2010;18(5):557-569.',
  ],
  art: `
<path class="x-ground" d="M-60,702 L940,702"/>
<path class="x-skin-fill" d="${skinFill}"/>
<path class="x-skin-line" d="${skinLine}"/>
<path class="x-skin-faint" d="${achillesEdge}"/>
<path class="x-bone-far" d="${tibia}"/>
<path class="x-bone-far" d="${fibula}"/>
<path class="x-bone-far" d="${talus}"/>
<path class="x-bone-far" d="${calcaneus}"/>
<path class="x-bone-far" d="${met5}"/>
<ellipse class="x-heat only-a" cx="352" cy="524" rx="54" ry="40"/>
<path class="x-fault" d="${atfl}"/>
<g class="only-b">
  <path class="x-tool" d="${stripUp}"/>
  <path class="x-tool" d="${stripAround}"/>
  <path class="x-arrow" d="M876.4,646.9 A510,510 0 0 0 888.1,574.4"/>
  <path class="x-arrow" d="M876.4,646.9 A510,510 0 0 1 863.6,691.8"/>
</g>
`,
};

export default scene;
