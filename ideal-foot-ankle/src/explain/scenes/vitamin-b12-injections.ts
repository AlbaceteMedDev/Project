import { medial as m } from '../geometry.ts';
import type { XScene } from '../types';

/*
  Two views. Below left: the right foot and lower leg from the inner side, small, toes to the left,
  to show where the nerve runs: the tibial nerve passes behind the inner ankle bone and on into the
  sole as the plantar nerves, which reach the toes. This is the shared medial drawing mirrored (so the
  inner side of a right foot has its toes on the viewer's left) at 0.55 of its size, about 17 units
  per centimetre.

  Above: one nerve fibre from that nerve, hugely magnified and not to scale. A central fibre (axon) is
  wrapped in layers of a fatty coating (myelin) made by the cells that sheath it; the coating comes in
  segments separated by short gaps (nodes), and signals jump from gap to gap. In a real fibre each
  segment is roughly a hundred times longer than the fibre is wide; here the segments are shortened.
  The coating is drawn a little thicker than usual (axon about 0.55 of the coated fibre's width; in
  real fibres about 0.6 to 0.7) so that its many wraps show.
  Low vitamin B12 can damage nerves, including the coating and the fibre within (Stabler 2013). In state b
  the coating along two segments is worn down to low, ragged fragments with bare fibre between them, and
  the fibre itself is thinner and beaded, with one short stretch at its thinnest (in the long nerves to
  the feet the damage is often mainly to the fibre). Cut across, the fibre is smaller and its coating has
  gaps. Azure marks the treatment: B12 from an injection, carried in the blood. Segments, gaps and
  signals jumping from gap to gap: Kandel et al. 2013.
*/

const r1 = (n: number) => Math.round(n * 10) / 10;
/** Apply a point map to every x,y pair of an absolute path. */
const tf = (d: string, f: (x: number, y: number) => [number, number]) =>
  d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, a: string, b: string) => {
    const [x, y] = f(+a, +b);
    return `${r1(x)},${r1(y)}`;
  });

// Locator: shared medial drawing mirrored and scaled.
const S = 0.55;
const loc = (x: number, y: number): [number, number] => [40 + (960 - x) * S, 385 + y * S];
const L = (d: string) => tf(d, loc);
const nerveMedial =
  'M215,0 C228,90 262,190 290,262 C305,300 330,330 380,360 C430,388 470,398 540,402 C640,408 740,412 820,418 C850,420 880,420 905,418';
const [lensX, lensY] = loc(560, 403);

// Magnified fibre: centre line y = C.
const C = 200;
const AX = 22; // axon half-height
/** Half-heights of the wraps of the coating, outer first (drawn a little thicker than usual so the layers show). */
const LAYERS = [40, 38.5, 37, 35.5, 34, 32.5, 31, 29.5, 28, 26.5, 25, 23.5];
/** One segment of coating from x0 to x1 with half-height h; ends taper onto the axon (half-height ax) over t unless cut. */
function wrap(x0: number, x1: number, h: number, cut0 = false, cut1 = false, ax = AX, t = 22): string {
  const AX = ax;
  const left = cut0
    ? `M${x0},${C - h}`
    : `M${x0},${C - AX} C${x0 + 2},${C - h} ${x0 + t / 2},${C - h} ${x0 + t},${C - h}`;
  const topRight = cut1
    ? `L${x1},${C - h} L${x1},${C + h}`
    : `L${x1 - t},${C - h} C${x1 - t / 2},${C - h} ${x1 - 2},${C - h} ${x1},${C - AX} L${x1},${C + AX} C${x1 - 2},${C + h} ${x1 - t / 2},${C + h} ${x1 - t},${C + h}`;
  const back = cut0 ? `L${x0},${C + h} Z` : `L${x0 + t},${C + h} C${x0 + t / 2},${C + h} ${x0 + 2},${C + h} ${x0},${C + AX} Z`;
  return `${left} ${topRight} ${back}`;
}
const segment = (x0: number, x1: number, cut0 = false, cut1 = false) =>
  LAYERS.map((h) => `<path class="x-soft" d="${wrap(x0, x1, h, cut0, cut1)}"/>`).join('');
// Damaged stretch (state b), x 346 to 862: the fibre thins to half-height TH, with beads, and is thinnest
// (half-height 8) for a short stretch; the coating is reduced to low, ragged fragments hugging it.
const TH = 14;
/** Remaining fragments of coating: from, to, half-height (all at most 27, against 40 for healthy coating). */
const FRAGS: [number, number, number][] = [
  [350, 398, 26], [458, 494, 23], [556, 596, 27], [612, 652, 22], [712, 748, 26], [806, 858, 24],
];
const broken = FRAGS.map(([a, b, hh]) => {
  const layers: number[] = [];
  for (let h = hh; h > TH + 0.5; h -= 1) layers.push(h);
  return layers.map((h) => `<path class="x-soft" d="${wrap(a, b, h, false, false, TH, 10)}"/>`).join('');
}).join('');
/** Orange frayed edge at one end of a fragment: a ragged tongue above and below the fibre; dir 1 = right end. */
const frayed = (xe: number, hh: number, dir: 1 | -1) =>
  [-1, 1]
    .map((sg) => {
      const y = (v: number) => r1(C + sg * v);
      return `<path class="x-fault" d="M${xe - dir * 12},${y(hh)} L${xe + dir * 3},${y(hh - 2)} L${xe - dir * 2},${y(hh - 5)} L${xe + dir * 10},${y(TH + 6)} L${xe + dir * 2},${y(TH + 3)} L${xe - dir * 12},${y(TH + 2)} Z"/>`;
    })
    .join('');
const frays = FRAGS.map(([a, b, hh], i) => (i > 0 ? frayed(a, hh, -1) : '') + (i < FRAGS.length - 1 ? frayed(b, hh, 1) : '')).join('');
/** The thinned fibre in the damaged stretch, narrowing from AX to TH and to 8 for a short stretch. */
const thinAxon = (() => {
  const top = `M338,${C - AX} C346,${C - AX} 348,${C - TH} 356,${C - TH} L510,${C - TH} C518,${C - TH} 520,${C - 8} 528,${C - 8} L540,${C - 8} C548,${C - 8} 550,${C - TH} 558,${C - TH} L852,${C - TH} C860,${C - TH} 862,${C - AX} 870,${C - AX}`;
  const bottom = `L870,${C + AX} C862,${C + AX} 860,${C + TH} 852,${C + TH} L558,${C + TH} C550,${C + TH} 548,${C + 8} 540,${C + 8} L528,${C + 8} C520,${C + 8} 518,${C + TH} 510,${C + TH} L356,${C + TH} C348,${C + TH} 346,${C + AX} 338,${C + AX} Z`;
  return `${top} ${bottom}`;
})();
// Beads (swellings) along the thinned fibre, in bare stretches.
const beads = [[428, 10, 19], [682, 9, 18], [777, 10, 19]]
  .map(([x, rx, ry]) => `<ellipse class="x-nerve-fill" cx="${x}" cy="${C}" rx="${rx}" ry="${ry}"/>`)
  .join('');

// Segments: A (cut at the left), B, C, D, E (cut at the right); nodes at 338, 604, 870, 1136.
const X0 = 80;
const X1 = 1160;
const segA = segment(X0, 330, true);
const segB = segment(346, 596);
const segC = segment(612, 862);
const segD = segment(878, 1128);
const segE = segment(1144, X1, false, true);
// The same fibre cut straight across, below segment C: the coating's wraps as rings round the axon.
const XS: [number, number] = [737, 524];
const ring = (r: number) => `<circle class="x-soft" cx="${XS[0]}" cy="${XS[1]}" r="${r}"/>`;
const ringsA = [70, 67.5, 65, 62.5, 60, 57.5, 55, 52.5, 50, 47.5, 45, 42.5, 40].map(ring).join('');
/** An annular sector between radii r0 and r1, from angle a0 to a1 in degrees (0 = right, clockwise). */
const annulus = (ra: number, rb: number, a0: number, a1: number) => {
  const p = (r: number, a: number) => `${r1(XS[0] + r * Math.cos((a * Math.PI) / 180))},${r1(XS[1] + r * Math.sin((a * Math.PI) / 180))}`;
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${p(rb, a0)} A${rb},${rb} 0 ${big} 1 ${p(rb, a1)} L${p(ra, a1)} A${ra},${ra} 0 ${big} 0 ${p(ra, a0)} Z`;
};
// Low B12, cut across: a smaller, uneven fibre (radius about 24 against 38) inside a thinner coating
// band (to radius 42 against 70) with two gaps, where thin orange fragments of coating remain.
const ringsB = [42, 40.5, 39, 37.5, 36, 34.5, 33, 31.5, 30, 28.5, 27, 25.5]
  .map((r) => [[-80, 100], [160, 280]].map(([a0, a1]) => `<path class="x-soft" d="${annulus(23, r, a0, a1)}"/>`).join(''))
  .join('');
const coreB = (() => {
  const dr = [2, -1, 1, -3, 1, 0, -2, 2, -1, -2, 2, -1, 1, -2];
  const pts = dr.map((d, i) => {
    const a = (i / dr.length) * 2 * Math.PI;
    return [XS[0] + (24 + d) * Math.cos(a), XS[1] + (24 + d) * Math.sin(a)];
  });
  // Smooth closed outline: quadratic curves through the midpoints, with each point as the control.
  const mid = (i: number) => {
    const [a, b] = [pts[i % pts.length], pts[(i + 1) % pts.length]];
    return `${r1((a[0] + b[0]) / 2)},${r1((a[1] + b[1]) / 2)}`;
  };
  return `M${mid(pts.length - 1)} ${pts.map((q, i) => `Q${r1(q[0])},${r1(q[1])} ${mid(i)}`).join(' ')} Z`;
})();
const gapsB = [
  [26, 34, 108, 122], [26, 31, 138, 150], [26, 33, 288, 300], [26, 30, 316, 328],
]
  .map(([ra, rb, a0, a1]) => `<path class="x-fault" d="${annulus(ra, rb, a0, a1)}"/>`)
  .join('');

const hop = (a: number, b: number) => `<path class="x-arrow" d="M${a + 8},${C - 44} Q${(a + b) / 2},${C - 120} ${b - 8},${C - 48}"/>`;

// The treatment (state b): B12 from an injection into a muscle reaches the blood. A small syringe icon,
// rising toward the vessel, and azure B12 dots carried in the vessel.
const ST: [number, number] = [228, 296];
const syringe = (() => {
  const [tx, ty] = ST;
  const box = (a: number, b: number, h: number) => `M${tx - a},${ty - h} L${tx - b},${ty - h} L${tx - b},${ty + h} L${tx - a},${ty + h} Z`;
  return `<g transform="rotate(-10 ${tx} ${ty})">
  <path class="x-tool" d="M${tx},${ty} L${tx - 40},${ty - 1.6} L${tx - 40},${ty + 1.6} Z"/>
  <path class="x-tool" d="${box(40, 46, 5)}"/>
  <path class="x-tool" d="${box(46, 106, 9)}"/>
  <path class="x-tool" d="${box(106, 109, 13)}"/>
  <path class="x-tool" d="${box(109, 126, 2)}"/>
  <path class="x-tool" d="${box(126, 129, 8)}"/>
</g>`;
})();
// Vessel centre line: y about 280.5 at x 230 rising to 284.6 at x 440 (from its path below).
const b12 = [
  [237, 290], [249, 283.5], [264, 280.6], [282, 281], [304, 281.3], [328, 281.9], [352, 282.4], [376, 283], [400, 283.6], [424, 284.2],
]
  .map(([x, y]) => `<circle class="x-tool" cx="${x}" cy="${y}" r="3.2"/>`)
  .join('');

const scene: XScene = {
  slug: 'vitamin-b12-injections',
  kind: 'how',
  view: [0, 40, 1200, 630],
  tile: [330, 40, 450, 300],
  // The magnified nerve fibre in its box.
  panels: [{ frame: [40, 56, 1150, 274], picture: [44, 60, 1142, 266] }],
  viewName: 'one nerve fibre, magnified, and the right foot from the inner side to show where the nerve runs',
  states: { a: 'Enough vitamin B12', b: 'Low vitamin B12' },
  alt: {
    a: 'A nerve runs down behind the inner ankle bone and along the sole to the toes. Magnified, one fibre of it is wrapped in even layers of a fatty coating, in segments with small gaps between them, and a small blood vessel runs alongside.',
    b: 'With too little vitamin B12, the fatty coating along two segments is worn down to low, ragged fragments with orange frayed edges, and the fibre inside is thinner and beaded; cut across, the fibre is smaller and its coating has gaps. The sole and toes glow to show tingling and numbness, and B12 from an injection travels in the small blood vessel.',
  },
  labels: [
    { text: 'Nerve to the foot', at: loc(288, 255) as [number, number], to: [520, 404] },
    { text: 'Fibre cut across', at: [XS[0] + 28, XS[1] + 28], to: [850, 648], anchor: 'start' },
    { text: 'Nerve fibre (axon)', at: [X0, C], to: [70, 96], anchor: 'start' },
    { text: 'Fatty coating (myelin)', at: [470, C - 38], to: [560, 96], anchor: 'middle', state: 'a' },
    { text: 'Gap in the coating', at: [1136, C - 20], to: [1160, 96], anchor: 'end' },
    { text: 'Small blood vessel', at: [980, 282], to: [1040, 366], anchor: 'middle' },
    { text: 'Damaged coating', at: [492, C - 19], to: [560, 96], anchor: 'middle', state: 'b' },
    { text: 'B12 from an injection', at: [304, 281], to: [330, 366], anchor: 'start', state: 'b' },
  ],
  points: [
    { state: 'a', at: loc(250, 120) as [number, number], text: 'Long nerves run down the leg to the feet and toes. They carry feeling from the skin and signals to the foot muscles.' },
    { state: 'a', at: [700, C - 2], text: 'Many nerve fibres are wrapped in a fatty coating (myelin), in segments with small gaps between them. Signals jump quickly from gap to gap.' },
    { state: 'a', at: [300, 277], text: 'The blood brings vitamin B12, which comes from foods such as meat, fish, eggs and dairy. Nerves need it to stay healthy.' },
    { state: 'b', at: [690, 252], text: 'When B12 runs low, nerves can be damaged, including the fatty coating and the fibre inside it. Signals may then not travel normally.' },
    { state: 'b', at: loc(780, 300) as [number, number], text: 'The long nerves to the feet can be affected, with numbness, tingling, burning or unsteadiness. These have many causes, so a blood test comes first.' },
    { state: 'b', at: [380, 256], text: 'If the level is low, an injection into a muscle, often in the upper arm, puts B12 back into the blood. For many people, high-dose tablets work about as well.' },
    { state: 'b', at: [XS[0] + 76, XS[1]], text: 'Symptoms, if they improve, do so slowly over weeks to months and may not clear completely. B12 does not treat nerve damage caused by diabetes itself.' },
  ],
  sources: [
    'Stabler SP. Vitamin B12 deficiency. N Engl J Med. 2013;368(2):149-160.',
    'Langan RC, Goodbred AJ. Vitamin B12 deficiency: recognition and management. Am Fam Physician. 2017;96(6):384-389.',
    'Kandel ER, Schwartz JH, Jessell TM, Siegelbaum SA, Hudspeth AJ, eds. Principles of Neural Science. 5th ed. New York: McGraw-Hill; 2013.',
  ],
  art: `
<path class="x-ground" d="${L('M90,472 L990,472')}"/>
<path class="x-skin-fill" d="${L(m.skin)}"/>
<path class="x-skin-line" d="${L(m.skinLine)}"/>
<path class="x-cut" d="${L(m.cut)}"/>
<path class="x-bone" d="${L(m.calcaneus)}"/>
<path class="x-bone" d="${L(m.talus)}"/>
<path class="x-bone" d="${L(m.tibia)}"/>
<path class="x-bone" d="${L(m.navicular)}"/>
<path class="x-bone" d="${L(m.medialCuneiform)}"/>
<path class="x-bone" d="${L(m.metatarsal1)}"/>
<path class="x-bone" d="${L(m.proximalPhalanx1)}"/>
<path class="x-bone" d="${L(m.distalPhalanx1)}"/>
<path class="x-nerve" d="${L(nerveMedial)}"/>
<g class="only-b">
  <ellipse class="x-tingle" cx="${r1(loc(890, 420)[0])}" cy="${r1(loc(890, 420)[1])}" rx="58" ry="28"/>
  <ellipse class="x-tingle" cx="${r1(loc(890, 420)[0])}" cy="${r1(loc(890, 420)[1])}" rx="34" ry="16"/>
  <ellipse class="x-tingle" cx="${r1(loc(700, 452)[0])}" cy="${r1(loc(700, 452)[1])}" rx="70" ry="20"/>
  <ellipse class="x-tingle" cx="${r1(loc(700, 452)[0])}" cy="${r1(loc(700, 452)[1])}" rx="42" ry="11"/>
</g>
<circle class="x-cut" cx="${r1(lensX)}" cy="${r1(lensY)}" r="22"/>
<path class="x-cut" d="M${r1(lensX)},${r1(lensY - 22)} L${r1(lensX)},326"/>
<path class="x-cut" d="M44,60 L1186,60 L1186,326 L44,326 Z"/>
<path class="x-artery" d="M${X0},284 C300,272 520,296 720,282 C900,270 1040,292 ${X1},280"/>
<path class="x-nerve-fill" d="M${X0},${C - AX} L338,${C - AX} L338,${C + AX} L${X0},${C + AX} Z M870,${C - AX} L${X1},${C - AX} L${X1},${C + AX} L870,${C + AX} Z"/>
<path class="x-nerve-fill only-a" d="M337,${C - AX} L871,${C - AX} L871,${C + AX} L337,${C + AX} Z"/>
${segA}${segD}${segE}
<g class="only-a">${segB}${segC}</g>
<g class="only-b">
  <ellipse class="x-heat" cx="604" cy="${C}" rx="230" ry="44"/>
  <path class="x-nerve-fill" d="${thinAxon}"/>
  ${beads}
  ${broken}
  ${frays}
  <path class="x-fault" d="M520,${C - 9} L548,${C - 9} L548,${C + 9} L520,${C + 9} Z"/>
  ${syringe}
  ${b12}
</g>
<ellipse class="x-soft" cx="${X0}" cy="${C}" rx="11" ry="40"/>
<ellipse class="x-soft" cx="${X0}" cy="${C}" rx="10" ry="35"/>
<ellipse class="x-soft" cx="${X0}" cy="${C}" rx="9" ry="30"/>
<ellipse class="x-soft" cx="${X0}" cy="${C}" rx="8" ry="26"/>
<ellipse class="x-nerve-fill" cx="${X0}" cy="${C}" rx="7" ry="${AX}"/>
<path class="x-cut" d="M${XS[0]},${C - 52} L${XS[0]},${C + 52} M${XS[0]},${C + 52} L${XS[0]},${XS[1] - 78}"/>
<g class="only-a">${ringsA}</g>
<g class="only-b">${ringsB}${gapsB}<path class="x-nerve-fill" d="${coreB}"/></g>
<circle class="x-nerve-fill only-a" cx="${XS[0]}" cy="${XS[1]}" r="38"/>
<path class="x-cut" d="M${X1},${C - 50} L${X1},${C + 50}"/>
<g class="only-a">${hop(338, 604)}${hop(604, 870)}${hop(870, 1136)}</g>
`,
};

export default scene;
