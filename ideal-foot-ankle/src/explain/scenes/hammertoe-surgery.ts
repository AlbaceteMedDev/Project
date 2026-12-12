import type { XScene } from '../types';

/*
  Hammertoe surgery on the second toe of the right foot, seen from the inner side, close up, toes to
  the left, skin see-through. Scale 14 units per millimetre.
  Proportions from standard adult measurements, as on the hammertoes page: second metatarsal tilted
  down about 15 degrees, its head about 13 mm tall; toe bones (phalanges) about 24, 10 and 8 mm long.
  Before: a rigid hammertoe, the middle joint (proximal interphalangeal) bent down about 76 degrees
  and the joint where the toe meets the foot (metatarsophalangeal) bent up about 27 degrees.
  After, one common way to fix a rigid hammertoe (Coughlin, Dorris and Polk 2000): the rounded head of
  the first toe bone and the cupped base of the middle one trimmed flat (about 5 mm of bone in all),
  the flat ends pressed together so they can heal as one piece (a fusion), and a pin about 1.1 to
  1.6 mm thick passed from the first toe bone out through the tip to hold the toe straight while it
  heals.
*/

type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;
const rad = (d: number) => (d * Math.PI) / 180;
const rot = ([x, y]: P, d: number): P => [x * Math.cos(rad(d)) - y * Math.sin(rad(d)), x * Math.sin(rad(d)) + y * Math.cos(rad(d))];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
/** A frame with its origin at o, turned by deg (0 = straight ahead toward the toes, positive = down). */
const frame =
  (o: P, deg: number) =>
  (p: P): P =>
    add(o, rot(p, deg));
const arc = (c: P, r: number, a0: number, a1: number, n = 8): P[] =>
  Array.from({ length: n + 1 }, (_, i): P => {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });

/** Smooth path through points (Catmull-Rom as cubic Beziers). */
function smooth(pts: P[], closed = true): string {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return closed ? d + ' Z' : d;
}
/** Dense points along the same Catmull-Rom curve (open). */
function dense(pts: P[], k = 10): P[] {
  const n = pts.length;
  const at = (i: number) => pts[Math.max(0, Math.min(n - 1, i))];
  const out: P[] = [];
  for (let i = 0; i < n - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[n - 1]);
  return out;
}
/** A band of width w along a centre line, rounded off at both ends: a tendon in side view. */
function band(center: P[], w: number): string {
  const pts = dense(center);
  const nrm = (i: number): P => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const left = pts.map((p, i): P => [p[0] + (nrm(i)[0] * w) / 2, p[1] + (nrm(i)[1] * w) / 2]);
  const right = pts.map((p, i): P => [p[0] - (nrm(i)[0] * w) / 2, p[1] - (nrm(i)[1] * w) / 2]).reverse();
  const f = (p: P) => `${r1(p[0])},${r1(p[1])}`;
  return `M${left.map(f).join(' L')} A${w / 2},${w / 2} 0 0 1 ${f(right[0])} L${right.map(f).join(' L')} A${w / 2},${w / 2} 0 0 1 ${f(left[0])} Z`;
}
/** An ellipse centred at c, tilted by deg. */
const ellipse = (c: P, rx: number, ry: number, deg: number) =>
  smooth(Array.from({ length: 16 }, (_, i): P => add(c, rot([rx * Math.cos(rad(i * 22.5)), ry * Math.sin(rad(i * 22.5))], deg))));


/* The toe is built facing right at 10 units per millimetre (as on the hammertoes page, seen from the
   outer side), then turned to face left, as seen from the inner side, and enlarged 1.4 times: g()
   makes that change. */
const S = 1.4;
const g = ([x, y]: P): P => [1240 - S * x, S * y - 330];
const G = (pts: P[]) => pts.map(g);

/* H: centre of the metatarsal head, where the toe turns where it meets the foot. */
const H: P = [300, 440];
const mt = frame(H, 15);
interface Pose {
  a1: number; // first toe bone (proximal phalanx)
  a2: number; // middle toe bone
  a3: number; // end toe bone
  pip: number; // where the middle bone's turning point sits along the first bone
}
const CUT_PP = 276; // the first toe bone is trimmed here, taking off its rounded head
const CUT_MP = 44; // the middle toe bone is trimmed here, taking off its cupped base
const A: Pose = { a1: -12, a2: 64, a3: 42, pip: 285 };
const B: Pose = { a1: 10, a2: 10, a3: 10, pip: CUT_PP - CUT_MP };
function frames(p: Pose) {
  const pp = frame(H, p.a1);
  const PIP = pp([p.pip, 0]);
  const mp = frame(PIP, p.a2);
  const DIP = mp([115, 0]);
  const dp = frame(DIP, p.a3);
  /** A point on top of (s = -1) or under (s = 1) the middle joint, halfway between the two bones. */
  const pip = (dist: number, s: number) => add(PIP, rot([0, s * dist], (p.a1 + p.a2) / 2));
  return { pp, mp, dp, PIP, DIP, pip };
}
type F = ReturnType<typeof frames>;
const fa = frames(A);
const fb = frames(B);

/* Bones, each drawn along its own axis (origin at the joint centre it turns about). */
const metatarsal = smooth(
  G(
    [
      [-560, -42], [-480, -41], [-260, -38], [-140, -35], [-92, -42],
      ...arc([0, 0], 65, -128, 60, 9),
      ...arc([0, 0], 70, 70, 128, 3),
      [-96, 50], [-150, 40], [-260, 42], [-480, 46], [-560, 47],
    ].map((p) => mt(p as P)),
  ),
);
const ppBase: P[] = [[63, 46], ...arc([0, 0], 78, 34, -34, 4).slice(1, -1), [63, -46], [100, -47], [145, -34], [200, -29], [248, -31]];
const ppFull = smooth(G([...ppBase, ...arc([285, 0], 35, -122, 122, 8), [248, 31], [200, 30], [145, 36], [100, 50]].map((p) => fa.pp(p as P))));
const ppCut = smooth(
  G([...ppBase, [CUT_PP - 6, -32], [CUT_PP, -29], [CUT_PP, -10], [CUT_PP, 10], [CUT_PP, 29], [CUT_PP - 6, 32], [200, 30], [145, 36], [100, 50]].map((p) => fa.pp(p as P))),
);
const mpHead: P[] = [[55, -29], [84, -24], ...arc([115, 0], 26, -118, 118, 7), [84, 25], [55, 30]];
const mpFull = smooth(G(([...mpHead, [31, 35], ...arc([0, 0], 44, 38, -38, 4).slice(1, -1), [31, -35]] as P[]).map(fa.mp)));
const mpCut = smooth(G(([...mpHead, [CUT_MP + 2, 29], [CUT_MP, 22], [CUT_MP, 0], [CUT_MP, -22], [CUT_MP + 2, -28]] as P[]).map(fa.mp)));
const dpBone = smooth(
  G(
    (
      [
        [27, -27], [52, -21], [82, -16], [106, -16], [119, -12], [125, 0], [119, 12], [106, 16], [82, 16], [52, 21], [27, 27],
        ...arc([0, 0], 34, 34, -34, 4).slice(1, -1),
      ] as P[]
    ).map(fa.dp),
  ),
);
const nail = smooth(G(([[46, -34], [90, -38], [124, -35], [143, -25], [140, -21], [122, -29], [90, -31], [48, -27]] as P[]).map(fa.dp)));
const cl = (pts: P[], only = '') => `<path class="x-cart${only}" d="${smooth(G(pts), false)}"/>`;

/* Skin: the forefoot stays put; the toe's skin follows its bones. */
function skin(f: F): string {
  return smooth(
    G([
      ...([[-560, -92], [-480, -90], [-260, -90], [-120, -98], [-24, -108]] as P[]).map(mt),
      f.pp([92, -86]), f.pp([195, -70]), ...(f === fa ? [f.pp([270, -68])] : []), f.pip(68, -1), f.mp([60, -55]), f.mp([110, -50]),
      f.dp([40, -42]), f.dp([100, -42]), f.dp([140, -33]), f.dp([155, -12]), f.dp([154, 10]), f.dp([136, 34]), f.dp([92, 48]), f.dp([40, 50]),
      f.mp([70, 52]), f.pip(f === fa ? 76 : 60, 1), f.pp([200, 62]), f.pp([130, 76]), f.pp([96, 98]),
      [372, 590], [300, 599], [150, 600], [0, 598], [-200, 594], [-560, 586],
    ]),
  );
}
/* Tendons: the one on top straightens the toe (extensor), the one underneath bends it (flexor). */
const extensor = (f: F) =>
  band(
    G([
      ...([[-560, -63], [-420, -61], [-160, -60], [-40, -80]] as P[]).map(mt),
      f.pp([70, -62]), f.pp([170, -44]), f.pip(46, -1), f.mp([45, -44]), f.mp([92, -36]), f.dp([22, -36]),
    ]),
    20,
  );
const flexor = (f: F) =>
  band(
    G([
      ...([[-560, 62], [-420, 58], [-160, 58], [-40, 82]] as P[]).map(mt),
      // Bent: the tendon curves round the underside of the bent joint, held close to it by its sheath.
      f.pp([70, 70]), f.pp([160, 44]), ...(f === fa ? [f.pp([215, 48]), f.pip(62, 1), f.mp([62, 44]), f.mp([90, 36])] : [f.pip(44, 1), f.mp([90, 34])]), f.dp([22, 36]),
    ]),
    20,
  );

/* The pin runs along the straightened toe from the first toe bone out through the tip. */
const PIN_IN = g(fb.pp([110, 0]));
const PIN_OUT = g(fb.dp([215, 0]));
const pin = band([PIN_IN, PIN_OUT], 15);
const CAP = g(fb.dp([222, 0]));

const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const KNUCKLE = g(add(mid(fa.pp([270, -68]), fa.pip(68, -1)), [0, -6])); // top of the bent middle joint
const JOINT = g(fa.PIP);
/* The bone to be taken out, outlined on the bent toe just inside the bone edges: the rounded head of
   the first toe bone beyond its cut, the joint, and the lips of the middle bone's cupped base before
   its cut. */
const linePath = (pts: P[]) => `M${pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' L')} Z`;
const removed = linePath(
  G([
    fa.pp([CUT_PP + 2, -30]),
    ...arc([285, 0], 31, -103, 25, 10).map(fa.pp),
    fa.mp([34, -31]), fa.mp([CUT_MP - 2, -28]), fa.mp([CUT_MP - 2, 0]), fa.mp([CUT_MP - 2, 28]), fa.mp([34, 31]),
    fa.pp([CUT_PP + 2, 29]),
  ]),
);

/* Turns in the picture are mirrored, so their signs flip. */
const ROT1 = -(B.a1 - A.a1);
const ROT2 = -(B.a2 - A.a2 - (B.a1 - A.a1));
const ROT3 = -(B.a3 - A.a3 - (B.a2 - A.a2));
/* The middle bone also slides back along the first bone by the length of bone taken out. */
const SLIDE: P = [g(fa.pp([B.pip, 0]))[0] - JOINT[0], g(fa.pp([B.pip, 0]))[1] - JOINT[1]];
const o = (p: P) => `${r1(p[0])}px ${r1(p[1])}px`;

const scene: XScene = {
  slug: 'hammertoe-surgery',
  kind: 'how',
  view: [-80, 0, 1160, 560],
  tile: [-40, 190, 510, 340],
  viewName: 'the second toe of the right foot from the inner side, close up, skin see-through',
  states: { a: 'Before', b: 'Straightened and pinned' },
  alt: {
    a: 'Seen from the inner side, the toe points left and is bent sharply down at its middle joint, which glows orange, with an orange corn on top of the raised knuckle. A dashed outline marks the bone ends at that joint that are to be trimmed.',
    b: 'The toe is straight. The rounded bone ends at the middle joint have been trimmed and the flat ends meet. A thin blue pin runs from the first toe bone out through the tip of the toe, where its end is capped.',
  },
  labels: [
    { text: 'Long foot bone (metatarsal)', at: g(mt([60, -20])), to: [880, 545], anchor: 'middle' },
    { text: 'Tendons', at: g(fa.pp([100, -57])), to: [700, 48], anchor: 'start', state: 'a' },
    { text: 'Tendons', at: g(fb.pp([100, -57])), to: [700, 48], anchor: 'start', state: 'b' },
    { text: 'Stiff, bent middle joint', at: JOINT, to: [250, 48], anchor: 'end', state: 'a' },
    { text: 'Corn', at: add(KNUCKLE, [12, -8]), to: [560, 48], anchor: 'start', state: 'a' },
    { text: 'Bone to be trimmed', at: g(fa.pp([306, 8])), to: [420, 545], anchor: 'start', state: 'a' },
    { text: 'Trimmed ends, joined', at: g(fb.pp([CUT_PP, -26])), to: [440, 120], anchor: 'middle', state: 'b' },
    { text: 'Pin', at: g(fb.pp([200, 0])), to: [560, 480], anchor: 'start', state: 'b' },
    { text: 'Capped pin end', at: add(CAP, [14, -8]), to: [10, 250], anchor: 'start', state: 'b' },
  ],
  points: [
    { state: 'a', at: g(fa.pp([215, 0])), text: 'The middle joint has stiffened in its bent position and can no longer be straightened by hand.' },
    { state: 'a', at: add(KNUCKLE, [-62, -30]), text: 'Corns or sores keep coming back where the knuckle rubs. Surgery may be discussed when pain continues after roomier shoes, padding and supports.' },
    { state: 'b', at: g(fb.mp([72, 0])), text: 'For a rigid toe, a small piece of bone is removed at the bent joint, or the joint is fused: the bone ends are joined so they heal as one straight piece.' },
    { state: 'b', at: g(fb.dp([196, 34])), text: 'A thin pin or a small implant may hold the toe straight while it heals. A pin may stick out from the tip; it stays covered and is taken out once the toe has healed enough.' },
    { state: 'b', at: g(fb.pp([150, 60])), text: 'If the toe can still be straightened by hand, releasing or repositioning a tight tendon may be enough instead.' },
    { state: 'b', at: g(fb.dp([70, -70])), text: 'The aim is a straighter toe that rubs less in shoes. It may stay stiff, end up a little shorter or sit slightly off the ground.' },
  ],
  sources: [
    'Shirzad K, Kiesau CD, DeOrio JK, Parekh SG. Lesser toe deformities. J Am Acad Orthop Surg. 2011;19(8):505-514.',
    'Coughlin MJ, Dorris J, Polk E. Operative repair of the fixed hammertoe deformity. Foot Ankle Int. 2000;21(2):94-104.',
  ],
  art: `
<path class="x-skin only-a" d="${skin(fa)}"/>
<path class="x-skin only-b" d="${skin(fb)}"/>
<g class="only-a"><ellipse class="x-heat" cx="${r1(JOINT[0])}" cy="${r1(JOINT[1])}" rx="58" ry="52"/></g>
<path class="x-bone" d="${metatarsal}"/>
${cl(arc([0, 0], 65.5, -60, 60, 6).map(mt))}
<path class="x-tendon only-a" d="${extensor(fa)}"/>
<path class="x-tendon only-a" d="${flexor(fa)}"/>
<path class="x-tendon only-b" d="${extensor(fb)}"/>
<path class="x-tendon only-b" d="${flexor(fb)}"/>
<g class="x-move" style="--rot:${ROT1}deg;transform-origin:${o(g(H))}">
  <path class="x-bone only-a" d="${ppFull}"/>
  <path class="x-bone only-b" d="${ppCut}"/>
  ${cl(arc([0, 0], 77, -30, 30, 4).map(fa.pp))}
  ${cl(arc([285, 0], 35.5, -80, 80, 6).map(fa.pp), ' only-a')}
  <g class="x-move" style="--tx:${r1(SLIDE[0])}px;--ty:${r1(SLIDE[1])}px;--rot:${ROT2}deg;transform-origin:${o(JOINT)}">
    <path class="x-bone only-a" d="${mpFull}"/>
    <path class="x-bone only-b" d="${mpCut}"/>
    ${cl(arc([0, 0], 43, -34, 34, 4).map(fa.mp), ' only-a')}
    ${cl(arc([115, 0], 26.5, -80, 80, 6).map(fa.mp))}
    <g class="x-move" style="--tx:0px;--ty:0px;--rot:${ROT3}deg;transform-origin:${o(g(fa.DIP))}">
      <path class="x-bone" d="${dpBone}"/>
      ${cl(arc([0, 0], 33, -30, 30, 4).map(fa.dp))}
      <path class="x-nail" d="${nail}"/>
    </g>
  </g>
</g>
<g class="only-a">
  <path class="x-cut" style="stroke-width:2.5" d="${removed}"/>
  <path class="x-fault" d="${ellipse(add(KNUCKLE, [0, 3]), 50, 15, 4)}"/>
</g>
<g class="only-b">
  <path class="x-tool" d="${pin}"/>
  <circle class="x-tool" cx="${r1(CAP[0])}" cy="${r1(CAP[1])}" r="20"/>
</g>
`,
};

export default scene;
