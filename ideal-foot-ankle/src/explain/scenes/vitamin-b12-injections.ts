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
  Low vitamin B12 can damage nerves, including the coating and the fibre within (Stabler 2013).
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
/** One segment of coating from x0 to x1 with half-height h; ends taper onto the axon unless cut. */
function wrap(x0: number, x1: number, h: number, cut0 = false, cut1 = false): string {
  const t = 22;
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
/** A damaged segment: thinner, broken into pieces with bare stretches between them. */
const broken = (pieces: [number, number][]) =>
  pieces.map(([a, b]) => [31, 29.5, 28, 26.5, 25, 23.5].map((h) => `<path class="x-soft" d="${wrap(a, b, h)}"/>`).join('')).join('');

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
const ringsB = [55, 52.5, 50, 47.5, 45, 42.5, 40].map(ring).join('');
/** A ring sector between radii r0 and r1, from angle a0 to a1 in degrees (0 = right, clockwise). */
function sector(r0: number, r1: number, a0: number, a1: number): string {
  const p = (r: number, a: number) => `${r1n(XS[0] + r * Math.cos((a * Math.PI) / 180))},${r1n(XS[1] + r * Math.sin((a * Math.PI) / 180))}`;
  return `M${p(r1, a0)} A${r1},${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0},${r0} 0 0 0 ${p(r0, a0)} Z`;
}
const r1n = r1;
const hop = (a: number, b: number) => `<path class="x-arrow" d="M${a + 8},${C - 44} Q${(a + b) / 2},${C - 120} ${b - 8},${C - 48}"/>`;

const scene: XScene = {
  slug: 'vitamin-b12-injections',
  kind: 'how',
  view: [0, 40, 1200, 630],
  tile: [330, 40, 450, 300],
  viewName: 'one nerve fibre, magnified, and the right foot from the inner side to show where the nerve runs',
  states: { a: 'Enough vitamin B12', b: 'Low vitamin B12' },
  alt: {
    a: 'A nerve runs down behind the inner ankle bone and along the sole to the toes. Magnified, one fibre of it is wrapped in even layers of a fatty coating, in segments with small gaps between them, and a small blood vessel runs alongside.',
    b: 'With too little vitamin B12, two segments of the fatty coating are thinned and broken, glowing orange, and the sole and toes glow to show tingling and numbness.',
  },
  labels: [
    { text: 'Nerve to the foot', at: loc(288, 255) as [number, number], to: [520, 404] },
    { text: 'Fibre cut across', at: [XS[0] + 50, XS[1] + 50], to: [850, 648], anchor: 'start' },
    { text: 'Nerve fibre (axon)', at: [X0, C], to: [70, 96], anchor: 'start' },
    { text: 'Fatty coating (myelin)', at: [470, C - 38], to: [560, 96], anchor: 'middle', state: 'a' },
    { text: 'Gap in the coating', at: [1136, C - 20], to: [1160, 96], anchor: 'end' },
    { text: 'Small blood vessel', at: [980, 282], to: [1040, 366], anchor: 'middle' },
    { text: 'Damaged coating', at: [530, C - 32], to: [560, 96], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: loc(250, 120) as [number, number], text: 'Long nerves run down the leg to the feet and toes. They carry feeling from the skin and signals to the foot muscles.' },
    { state: 'a', at: [700, C - 2], text: 'Many nerve fibres are wrapped in a fatty coating (myelin), in segments with small gaps between them. Signals jump quickly from gap to gap.' },
    { state: 'a', at: [300, 277], text: 'The blood brings vitamin B12, which comes from foods such as meat, fish, eggs and dairy. Nerves need it to stay healthy.' },
    { state: 'b', at: [700, C - 2], text: 'When B12 runs low, nerves can be damaged, including the fatty coating and the fibre inside it. Signals may then not travel normally.' },
    { state: 'b', at: loc(760, 370) as [number, number], text: 'The long nerves to the feet can be affected, with numbness, tingling, burning or unsteadiness. These have many causes, so a blood test comes first.' },
    { state: 'b', at: [300, 277], text: 'If the level is low, an injection into a muscle, often in the upper arm, puts B12 back into the blood. For many people, high-dose tablets work about as well.' },
    { state: 'b', at: [XS[0] + 100, XS[1]], text: 'Symptoms, if they improve, do so slowly over weeks to months and may not clear completely. B12 does not treat nerve damage caused by diabetes itself.' },
  ],
  sources: [
    'Stabler SP. Vitamin B12 deficiency. N Engl J Med. 2013;368(2):149-160.',
    'Langan RC, Goodbred AJ. Vitamin B12 deficiency: recognition and management. Am Fam Physician. 2017;96(6):384-389.',
  ],
  art: `
<path class="x-ground" d="${tf('M-200,472 L990,472', (x, y) => [40 + (960 - x) * S, 385 + y * S])}"/>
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
  <ellipse class="x-tingle" cx="${r1(loc(890, 420)[0])}" cy="${r1(loc(890, 420)[1])}" rx="34" ry="18"/>
  <ellipse class="x-tingle" cx="${r1(loc(700, 452)[0])}" cy="${r1(loc(700, 452)[1])}" rx="44" ry="14"/>
</g>
<circle class="x-cut" cx="${r1(lensX)}" cy="${r1(lensY)}" r="22"/>
<path class="x-cut" d="M${r1(lensX)},${r1(lensY - 22)} L${r1(lensX)},326"/>
<path class="x-cut" d="M44,60 L1186,60 L1186,326 L44,326 Z"/>
<path class="x-artery" d="M${X0},284 C300,272 520,296 720,282 C900,270 1040,292 ${X1},280"/>
<path class="x-nerve-fill" d="M${X0},${C - AX} L${X1},${C - AX} L${X1},${C + AX} L${X0},${C + AX} Z"/>
${segA}${segD}${segE}
<g class="only-a">${segB}${segC}</g>
<g class="only-b">
  <ellipse class="x-heat" cx="600" cy="${C}" rx="230" ry="60"/>
  ${broken([[346, 410], [452, 500], [560, 596], [612, 660], [716, 760], [808, 862]])}
  <path class="x-fault" d="M412,${C - 30} C430,${C - 40} 444,${C - 40} 450,${C - 28} L450,${C + 28} C444,${C + 40} 430,${C + 40} 412,${C + 30} Z"/>
  <path class="x-fault" d="M502,${C - 30} C520,${C - 42} 548,${C - 42} 558,${C - 30} L558,${C + 30} C548,${C + 42} 520,${C + 42} 502,${C + 30} Z"/>
  <path class="x-fault" d="M662,${C - 30} C680,${C - 42} 704,${C - 42} 714,${C - 30} L714,${C + 30} C704,${C + 42} 680,${C + 42} 662,${C + 30} Z"/>
  <path class="x-fault" d="M762,${C - 30} C776,${C - 40} 796,${C - 40} 806,${C - 28} L806,${C + 28} C796,${C + 40} 776,${C + 40} 762,${C + 30} Z"/>
</g>
<ellipse class="x-soft" cx="${X0}" cy="${C}" rx="11" ry="40"/>
<ellipse class="x-soft" cx="${X0}" cy="${C}" rx="10" ry="35"/>
<ellipse class="x-soft" cx="${X0}" cy="${C}" rx="9" ry="30"/>
<ellipse class="x-soft" cx="${X0}" cy="${C}" rx="8" ry="26"/>
<ellipse class="x-nerve-fill" cx="${X0}" cy="${C}" rx="7" ry="${AX}"/>
<path class="x-cut" d="M${XS[0]},${C - 52} L${XS[0]},${C + 52} M${XS[0]},${C + 52} L${XS[0]},${XS[1] - 78}"/>
<g class="only-a">${ringsA}</g>
<g class="only-b">${ringsB}
  <path class="x-fault" d="${sector(40, 68, -75, -10)}"/>
  <path class="x-fault" d="${sector(40, 62, 115, 180)}"/>
</g>
<circle class="x-nerve-fill" cx="${XS[0]}" cy="${XS[1]}" r="38"/>
<path class="x-cut" d="M${X1},${C - 50} L${X1},${C + 50}"/>
<g class="only-a">${hop(338, 604)}${hop(604, 870)}${hop(870, 1136)}</g>
`,
};

export default scene;
