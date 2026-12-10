import { dorsal as d } from '../geometry.ts';
import type { XScene } from '../types';

/*
  The big toe and first metatarsal of a right foot, bones seen from above, toes up, big toe on the left.
  The shared dorsal bones (standard adult proportions, about 3.6 units per millimetre) enlarged 2
  times and cropped to the first ray, so about 7.2 units per millimetre here.
  Before: the bunion of the bunion diagram. The first metatarsal is turned 8 degrees toward the other
  foot about its base and the big toe a further 22 degrees toward the second toe (intermetatarsal angle
  about 15 degrees, big-toe angle about 34 degrees).
  During: a minimally invasive correction of the chevron-and-Akin family (Lewis et al. 2021), drawn as a
  cut across the neck of the first metatarsal about 15 mm behind the centre of its head. The head is
  shifted about 7 mm toward the second toe, back over the sesamoids, and the big toe comes back into
  line; two screws about 2.5 mm thick cross the cut from the inner side of the shaft into the head.
  Average angles in that series went from 15 to 6 degrees between the metatarsals and from 33 to 9
  degrees at the big toe, which is about what the drawing shows.
*/

type P = [number, number];
const K = 2;
const O: P = [100, 118];
const r1 = (n: number) => Math.round(n * 10) / 10;
/** Shared-geometry point to this scene's enlarged coordinates. */
const z = ([x, y]: P): P => [r1((x - O[0]) * K), r1((y - O[1]) * K)];
const mapPath = (path: string, fn: (p: P) => P) =>
  path.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => fn([+x, +y]).join(','));
const zp = (path: string) => mapPath(path, z);
const rot =
  (deg: number, [cx, cy]: P) =>
  ([x, y]: P): P => {
    const a = (deg * Math.PI) / 180;
    return [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];
  };

/** Points along an absolute M/C/L/Z path. */
function sample(path: string): P[] {
  const out: P[] = [];
  let cur: P = [0, 0];
  for (const [, cmd, args] of path.matchAll(/([MCLZ])([^MCLZ]*)/g)) {
    const n = (args.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (cmd === 'M' || cmd === 'L') {
      cur = [n[0], n[1]];
      out.push(cur);
    } else if (cmd === 'C') {
      const [a, b, c] = [[n[0], n[1]], [n[2], n[3]], [n[4], n[5]]] as P[];
      for (let i = 1; i <= 12; i++) {
        const t = i / 12;
        const u = 1 - t;
        out.push([
          u * u * u * cur[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * c[0],
          u * u * u * cur[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * c[1],
        ]);
      }
      cur = c;
    }
  }
  return out;
}

/** The part of a closed outline on the side of the line through c that normal nv points to. */
function clip(pts: P[], c: P, nv: P): P[] {
  const s = (p: P) => (p[0] - c[0]) * nv[0] + (p[1] - c[1]) * nv[1];
  const out: P[] = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    const sp = s(p);
    const sq = s(q);
    if (sp >= 0) out.push(p);
    if (sp >= 0 !== sq >= 0) {
      const t = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}
const poly = (pts: P[]) => 'M' + pts.map((p) => z(p).join(',')).join(' L') + ' Z';
const line = (pts: P[]) => 'M' + pts.map((p) => z(p).join(',')).join(' L');

/* The bunion: first metatarsal turned about its base, big toe turned about the metatarsal head. */
const B = d.firstBase as unknown as P;
const turnMt = rot(-8, B);
const H = turnMt(d.heads[1] as unknown as P); // centre of the first metatarsal head, about 273.8, 394.4
const turnToe = rot(22, H);
const mt1 = sample(mapPath(d.metatarsals[1], turnMt));
const toe1 = (d.toes[1] as readonly string[]).map((p) => mapPath(mapPath(p, turnMt), turnToe));

/* The cut: across the neck, 55 units (about 15 mm) behind the head centre, square to the shaft. */
const len = Math.hypot(H[0] - B[0], H[1] - B[1]);
const ax: P = [(H[0] - B[0]) / len, (H[1] - B[1]) / len]; // along the shaft, toward the head
const side: P = [-ax[1], ax[0]]; // square to the shaft, toward the second toe
const C: P = [H[0] - ax[0] * 55, H[1] - ax[1] * 55];
const head = clip(mt1, C, ax);
const shaft = clip(mt1, C, [-ax[0], -ax[1]]);
/* Where the cut line meets the outline of the bone, a little beyond each side. */
const across = shaft
  .map((p) => (p[0] - C[0]) * side[0] + (p[1] - C[1]) * side[1])
  .filter((_, i) => Math.abs((shaft[i][0] - C[0]) * ax[0] + (shaft[i][1] - C[1]) * ax[1]) < 0.5);
const cutA: P = [C[0] + side[0] * (Math.min(...across) - 4), C[1] + side[1] * (Math.min(...across) - 4)];
const cutB: P = [C[0] + side[0] * (Math.max(...across) + 4), C[1] + side[1] * (Math.max(...across) + 4)];
/* The bump: the inner part of the head itself (the medial eminence), more than 14 units in from its
   centre, tapering off into the neck behind the head. */
const inner: P = [H[0] - side[0] * 14 - ax[0] * 18, H[1] - side[1] * 14 - ax[1] * 18];
const bump = clip(clip(head, inner, [-side[0], -side[1]]), inner, [-0.883, -0.469]);
const SHIFT = 26; // about 7 mm
const T: P = [side[0] * SHIFT * K, side[1] * SHIFT * K];
const H2: P = [H[0] + side[0] * SHIFT, H[1] + side[1] * SHIFT];

/** A screw from its head end a to its tip b, about 2.5 mm thick. */
function screw(a: P, b: P): string {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const v: P = [-u[1], u[0]];
  const at = (s: number, w: number): P => [a[0] + u[0] * s + v[0] * w, a[1] + u[1] * s + v[1] * w];
  const body = [at(7, -4.5), at(l - 6, -4.5), at(l, 0), at(l - 6, 4.5), at(7, 4.5)];
  const cap = [at(0, -7), at(7, -7), at(7, 7), at(0, 7)];
  const threads = [];
  for (let s = l * 0.45; s < l - 8; s += 6) threads.push(line([at(s, -4.5), at(s + 3, 4.5)]));
  return `<path class="x-tool" d="${poly(body)}"/><path class="x-tool" d="${poly(cap)}"/>${threads.map((t) => `<path class="x-tool" style="stroke-width:1.2" d="${t}"/>`).join('')}`;
}
/* Both start on the inner side of the shaft and cross the cut into the shifted head. */
const screwA: [P, P] = [[279, 528], [306, 400]];
const screwB: [P, P] = [[273, 487], [296, 382]];
/** Where a point on the big toe sits before and during. */
const toeAt = (p: P): [P, P] => {
  const a = turnToe(turnMt(p));
  const b = rot(-21, H)(a);
  return [a, [b[0] + side[0] * SHIFT, b[1] + side[1] * SHIFT]];
};
const [toeA, toeB] = toeAt([300, 300]);
const [tipA] = toeAt([316, 190]);

const skinBunion =
  'M225.1,337.1 C224.7,341.0 225.7,351.2 224.3,355.6 C222.8,359.9 216.7,364.5 214.9,367.4 C213.0,370.3 212.0,370.7 211.5,375.6 C210.9,380.6 209.7,394.9 210.9,402.0 C212.2,409.1 216.3,417.6 220.2,425.2 C224.0,432.9 234.3,447.4 238.0,455.5 C241.8,463.6 244.6,472.4 246.6,481.9 C248.5,491.4 250.0,511.4 251.7,521.8 C253.5,532.2 257.7,546.2 259.0,554.4 C260.3,562.7 261.9,572.2 261.1,579.4 C260.4,586.7 254.9,597.9 254.0,605.1 C253.2,612.4 256.0,625.2 255.4,630.3 C254.8,635.4 250.8,630.3 250.0,640.7 C249.2,651.0 250.7,691.9 249.8,702.8 C248.9,713.6 245.1,712.9 243.9,716.8 C242.8,720.7 241.7,725.5 241.6,729.9 C241.5,734.4 242.1,742.6 243.3,748.1 C244.5,753.6 249.0,746.8 250.0,768.5 C251.0,790.2 200.1,881.2 250.1,899.9 C300.1,918.7 549.9,937.0 599.9,899.9 C649.9,862.9 601.2,678.1 600.0,640.7 C598.8,603.2 593.4,639.4 591.2,637.8 C589.1,636.2 586.0,631.6 585.2,629.3 C584.4,627.0 584.5,625.1 585.6,621.4 C586.6,617.8 591.5,608.2 592.4,603.7 C593.4,599.2 593.4,594.2 592.4,589.9 C591.5,585.6 588.4,577.7 585.9,573.7 C583.5,569.6 577.2,564.3 575.5,561.5 C573.8,558.7 573.2,563.8 573.9,554.1 C574.6,544.5 578.5,507.1 580.6,494.1 C582.6,481.2 584.8,474.7 588.1,463.7 C591.5,452.6 601.4,427.5 604.0,416.8 C606.5,406.1 605.1,394.8 606.0,388.7 C607.0,382.5 610.7,380.3 610.5,373.9 C610.4,367.5 604.8,353.6 604.8,343.6 C604.8,333.6 609.8,311.1 610.4,303.7 C611.0,296.4 609.0,299.4 609.0,292.1 C608.9,284.8 610.8,260.2 610.3,252.6 C609.8,245.0 607.7,242.3 605.3,239.0 C603.0,235.6 599.5,231.5 594.1,229.0 C588.7,226.6 572.2,224.0 567.8,222.0 C563.3,220.1 563.9,218.2 563.0,215.6 C562.2,213.1 562.6,207.5 561.8,204.4 C561.0,201.3 558.7,196.2 557.4,193.9 C556.2,191.6 555.0,190.0 553.0,188.4 C550.9,186.7 547.5,183.8 543.3,182.4 C539.1,181.0 527.9,178.8 523.6,178.3 C519.2,177.9 515.8,178.5 512.7,179.1 C509.6,179.7 504.2,182.2 501.9,182.6 C499.5,183.0 498.0,182.7 496.3,181.9 C494.5,181.1 491.8,179.5 489.5,176.9 C487.2,174.4 483.0,166.6 480.2,163.9 C477.4,161.2 473.6,159.4 469.7,158.1 C465.7,156.9 457.7,155.2 452.7,155.2 C447.6,155.2 437.8,157.6 434.1,157.9 C430.3,158.1 428.1,157.4 426.4,156.8 C424.7,156.3 424.5,156.7 422.1,153.9 C419.7,151.1 413.1,140.2 409.7,137.1 C406.3,133.9 402.3,132.7 398.0,131.6 C393.8,130.5 384.0,129.7 379.8,129.6 C375.6,129.6 372.4,130.2 368.6,131.3 C364.8,132.3 358.5,136.3 353.2,136.8 C348.0,137.3 336.2,134.8 331.7,134.7 C327.2,134.5 324.8,134.8 322.0,135.6 C319.2,136.5 315.3,138.4 312.2,140.9 C309.2,143.4 302.8,150.0 300.8,153.0 C298.7,156.0 298.4,158.9 297.9,161.8 C297.5,164.7 298.3,169.4 297.6,173.1 C296.9,176.9 294.7,184.0 293.1,188.2 C291.5,192.4 289.7,197.7 286.4,202.7 C283.1,207.8 272.7,218.8 270.1,223.5 C267.4,228.3 269.1,232.3 267.8,236.0 C266.5,239.7 263.1,242.4 260.8,249.6 C258.6,256.8 254.8,278.9 252.1,286.3 C249.4,293.7 244.2,297.3 242.0,301.5 C239.8,305.6 238.9,311.5 236.9,315.3 C234.8,319.1 229.3,325.2 227.6,328.3 C225.9,331.4 225.6,333.2 225.1,337.1 Z';

const others = [
  ...[2, 3, 4].map((n) => d.metatarsals[n as 2]),
  ...[2, 3].flatMap((n) => d.toes[n as 2] as readonly string[]),
  d.midfoot.medcun,
  d.midfoot.intcun,
]
  .map((p) => `<path class="x-bone" d="${zp(p)}"/>`)
  .join('\n');

const scene: XScene = {
  slug: 'bunion-surgery',
  kind: 'how',
  view: [0, 0, 740, 894],
  tile: [230, 412, 468, 312],
  viewName: 'bones of the big toe and first metatarsal of the right foot, seen from above',
  states: { a: 'Before', b: 'During surgery' },
  alt: {
    a: 'The first metatarsal has turned toward the other foot and the big toe angles toward the second toe. The end of the metatarsal sticks out at the side of the foot as a bump, glowing orange.',
    b: 'A blue line marks a cut across the first metatarsal just behind its end. The end has slid over toward the second toe, the big toe points straighter, and two small blue screws cross the cut to hold it.',
  },
  labels: [
    { text: 'Big toe', at: z(toeA), to: z([200, 250]), anchor: 'end', state: 'a' },
    { text: 'Big toe', at: z(toeB), to: z([200, 250]), anchor: 'end', state: 'b' },
    { text: 'The bump', at: z([243, 388]), to: z([190, 380]), anchor: 'end', state: 'a' },
    { text: 'Cut', at: z(cutA), to: z([200, 422]), anchor: 'end', state: 'b' },
    { text: 'Small incisions', at: z([256, 487]), to: z([200, 470]), anchor: 'end', state: 'b' },
    { text: 'Screws', at: z([276, 520]), to: z([200, 515]), anchor: 'end', state: 'b' },
    { text: 'First metatarsal', at: z([300, 552]), to: z([200, 556]), anchor: 'end' },
  ],
  points: [
    { state: 'a', at: z([254, 413]), text: 'The bump is the end of the first metatarsal, which has drifted toward the other foot. Shaving it off alone is rarely enough.' },
    { state: 'a', at: z(tipA), text: 'The big toe angles toward the second toe and can crowd it.' },
    { state: 'a', at: z([330, 470]), text: 'There are many bunion procedures. The right one depends on how far the joint has shifted, whether it is arthritic and how flexible the foot is.' },
    { state: 'b', at: z([240, 500]), text: 'With a minimally invasive approach the surgeon works through a few small incisions, guided by live X-ray.' },
    { state: 'b', at: z([C[0] + side[0] * 22 - ax[0] * 9, C[1] + side[1] * 22 - ax[1] * 9]), text: 'The first metatarsal is cut across near its end.' },
    { state: 'b', at: z([266, 398]), text: 'The end of the bone slides toward the second toe, back over the two small bones beneath the joint (sesamoids), bringing the big toe joint back into line.' },
    { state: 'b', at: z([303, 528]), text: 'Small screws or pins hold the bone in its new position while it heals.' },
  ],
  sources: [
    'Lewis TL, Ray R, Miller G, Gordon DJ. Third-generation minimally invasive chevron and Akin osteotomies (MICA) in hallux valgus surgery: two-year follow-up of 292 cases. J Bone Joint Surg Am. 2021;103(13):1203-1211.',
    'Easley ME, Trnka HJ. Current concepts review: hallux valgus part II: operative treatment. Foot Ankle Int. 2007;28(6):748-758.',
  ],
  art: `
<path class="x-skin only-a" d="${zp(skinBunion)}"/>
<path class="x-skin only-b" d="${zp(d.skin)}"/>
<g class="x-bones">
${others}
</g>
<ellipse class="x-bone-far" cx="${z([285.4, 403.5])[0]}" cy="${z([285.4, 403.5])[1]}" rx="${13 * K}" ry="${17 * K}"/>
<ellipse class="x-bone-far" cx="${z([317.4, 403.5])[0]}" cy="${z([317.4, 403.5])[1]}" rx="${12 * K}" ry="${16 * K}"/>
<path class="x-bone only-a" d="${poly(mt1)}"/>
<path class="x-bone only-b" d="${poly(shaft)}"/>
<path class="x-tool only-b" style="stroke-width:4" d="${line([cutA, cutB])}"/>
<g class="x-move" style="--tx:${r1(T[0])}px;--ty:${r1(T[1])}px;transform-origin:${z(H).join('px ')}px">
  <path class="x-bone only-b" d="${poly(head)}"/>
  <g class="x-move" style="--rot:-21deg;transform-origin:${z(H).join('px ')}px">
    ${toe1.map((p) => `<path class="x-bone" d="${zp(p)}"/>`).join('\n    ')}
  </g>
</g>
<g class="only-a">
  <ellipse class="x-heat" cx="${z([243.8, 394.4])[0]}" cy="${z([243.8, 394.4])[1]}" rx="${34 * K}" ry="${44 * K}"/>
  <path class="x-fault" d="${poly(bump)}"/>
</g>
<g class="only-b">
  ${screw(...screwA)}
  ${screw(...screwB)}
  <path class="x-tool" style="stroke-width:5" d="${line([[250, 446], [262, 446]])}"/>
  <path class="x-tool" style="stroke-width:5" d="${line([[255, 487], [267, 487]])}"/>
  <path class="x-tool" style="stroke-width:5" d="${line([[256, 528], [268, 528]])}"/>
  <path class="x-arrow" d="${line([[H2[0] + 40, H2[1] - 9.7], [H2[0] + 55, H2[1] - 13.5]])}"/>
</g>
`,
};

export default scene;
