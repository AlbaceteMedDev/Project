import type { XScene } from '../types';
import { medial as m } from '../geometry.ts';

/*
  A person lying on their back, seen from the side: the right lower leg and foot from the knee down,
  resting on a mattress, toes pointing up, inner side of the leg toward the viewer, skin see-through.
  Built from the shared medial geometry (a standing right foot, floor at y = 470, about 31 units per
  centimetre), carried up to the knee and turned a quarter turn so the leg lies along the bed, then
  scaled by 0.62 (about 19 units per centimetre).
  Approximate adult sizes used: floor to knee joint about 45 cm; heel to toe tip 26 cm; calf about
  10 to 11 cm deep where it rests on the bed; at the back of the heel only about 6 to 7 mm of soft
  tissue lies between the heel bone and the skin.
  Lying on the back, the back of the heel is the small bony spot that takes the weight of the leg.
  Pressure there squeezes the small blood vessels between the bone and the mattress; damage can begin
  in the deep tissue next to the bone (deep tissue pressure injury).
  State a: a pillow under the calf lifts the leg so the heel floats clear of the mattress. The art is
  drawn in this lifted position. State b: the leg lowers onto the bed and the heel takes the weight.
*/

const S = 0.62;
const X0 = 553;
const Y0 = 722;
const r1 = (n: number) => Math.round(n * 10) / 10;
/** Standing coordinates to lying ones: a quarter turn (leg to the left, toes up), then scale. */
const P = (x: number, y: number): [number, number] => [r1(X0 + S * y), r1(Y0 - S * x)];
const rest = (d: string) => d.slice(d.indexOf('C'));

// State a: the leg turns up a little about the knee and lifts, as when a pillow is under the calf.
const LIFT = -45;
const TURN = -2;
const KNEE: [number, number] = [-20, 540];
/** Where a point of the resting leg is when lifted (state a). */
const Q = ([x, y]: [number, number]): [number, number] => {
  const a = (TURN * Math.PI) / 180;
  const dx = x - KNEE[0];
  const dy = y - KNEE[1];
  return [r1(KNEE[0] + dx * Math.cos(a) - dy * Math.sin(a)), r1(KNEE[1] + LIFT + dx * Math.sin(a) + dy * Math.cos(a))];
};
/** Standing coordinates to the lifted leg (state a), where the art is drawn. */
const L = (x: number, y: number) => Q(P(x, y));
const T = (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => L(+x, +y).join(','));
// The pillow's top follows the underside of the lifted calf, pressed in a little.
const calfUnder = ([[130, -800], [120, -640], [118, -520], [122, -400], [134, -260], [148, -150], [158, -80]] as [number, number][]).map((p) => {
  const [x, y] = Q(P(...p));
  return [x, r1(y + 4)];
});
const pillow = `M100,640 C96,${calfUnder[0][1] + 20} 110,${calfUnder[0][1]} ${calfUnder[0].join(',')} ${calfUnder
  .slice(1)
  .map((p) => `L${p.join(',')}`)
  .join(' ')} C${calfUnder[6][0] + 40},${calfUnder[6][1] + 2} ${calfUnder[6][0] + 62},${calfUnder[6][1] + 30} ${calfUnder[6][0] + 60},620 C${calfUnder[6][0] + 58},636 ${calfUnder[6][0] + 44},640 ${calfUnder[6][0] + 30},640 Z`;

// The leg carried up to the knee (standing coordinates, knee cut at y = -925).
const skinOpen = `M140,-925 C130,-800 112,-640 118,-520 C124,-400 158,-120 165,0 ${rest(m.skinLine)} C436,-150 446,-500 452,-700 C458,-800 466,-880 470,-925`;
const tibia =
  'M300,0 C296,-300 296,-600 300,-790 C292,-840 282,-890 282,-925 L452,-925 C450,-890 444,-860 428,-830 C414,-810 408,-790 408,-760 C406,-500 405,-250 405,0 C406,90 412,160 428,205 C432,216 424,224 412,222 C405,232 398,250 382,262 C364,273 338,270 325,258 C312,246 305,228 300,214 C293,170 296,80 300,0 Z';
const fibula =
  'M268,-880 C266,-905 296,-912 302,-890 C304,-862 294,-842 290,-800 L282,0 C284,120 296,230 300,284 C292,302 268,298 262,272 C256,200 254,100 256,0 L264,-800 C266,-840 270,-860 268,-880 Z';
const calf =
  'M178,-40 C164,-200 130,-420 132,-540 C134,-680 150,-820 158,-905 L270,-905 C270,-700 272,-420 252,-170 C244,-100 230,-40 222,0 L178,0 Z';

// A small blood vessel in the thin tissue at the back of the heel, between bone and skin, and its
// continuation under the heel toward the sole. When the heel rests on the bed, the part at the back
// of the heel is squeezed (drawn dashed).
const backVessel = 'M139.5,334 C134,350 129.5,366 129,384 C128.5,404 131,420 140,436 C145,442 152,446 160,449';
const plantarVessel = 'M160,449 C176,454 196,455 216,454 C224,453.5 230,453 236,452';
const vessel = `${backVessel} ${plantarVessel.slice(plantarVessel.indexOf('C'))}`;
// Deep damage starts in a band of tissue against the heel bone, where it presses toward the bed.
const deepBand =
  'M141.5,352 C139.5,368 139.4,386 144.6,401 C150,415 160,424 172,429 C176,430.5 179,431 182,431.5 L182,433.5 C176,434.5 170,434.5 164,433 C150,428 140,416 136.5,401 C134,389 134.5,371 141.5,352 Z';

const scene: XScene = {
  slug: 'pressure-injuries',
  kind: 'inside',
  view: [170, 40, 900, 740],
  tile: [590, 482, 300, 200],
  viewName: 'the right lower leg of a person lying on their back, seen from the side, skin see-through',
  states: { a: 'Heel floated', b: 'Heel resting on the bed' },
  alt: {
    a: 'A pillow under the calf lifts the leg, and the heel hangs clear of the mattress with a gap beneath it. A small blood vessel runs unbroken through the thin tissue at the back of the heel, and nothing glows orange.',
    b: 'The lower leg lies on the mattress with the toes pointing up, and the back of the heel presses into it, with an arrow showing the mattress pushing up. The tissue next to the heel bone glows orange, and the small blood vessel between it and the skin is pinched into a dashed line.',
  },
  labels: [
    { text: 'Shin bone (tibia)', at: L(352, -300), to: [360, 330], anchor: 'middle', state: 'a' },
    { text: 'Shin bone (tibia)', at: P(352, -300), to: [360, 330], anchor: 'middle', state: 'b' },
    { text: 'Calf muscle', at: L(170, -420), to: [260, 712], anchor: 'middle', state: 'a' },
    { text: 'Calf muscle', at: P(170, -420), to: [260, 712], anchor: 'middle', state: 'b' },
    { text: 'Heel bone', at: L(260, 360), to: [880, 470], state: 'a' },
    { text: 'Heel bone', at: P(260, 360), to: [880, 500], state: 'b' },
    { text: 'Squeezed tissue', at: P(143, 408), to: [900, 624], state: 'b' },
    { text: 'Mattress', at: [990, 641], to: [990, 724], anchor: 'middle' },
    { text: 'Pillow', at: [440, 612], to: [440, 712], anchor: 'middle', state: 'a' },
  ],
  points: [
    { state: 'a', at: [330, 616], text: 'A pillow under the calf lifts the heel so it floats clear of the bed, with the knee slightly bent. A heel-protection boot is another way to do this.' },
    { state: 'a', at: [806, 616], text: 'With the pressure off, the small blood vessels are no longer squeezed. Early injuries can recover once pressure is relieved.' },
    { state: 'a', at: [640, 690], text: 'Position is changed often, and a pressure-relieving mattress may be used. Ring- or donut-shaped cushions are avoided: they press on the skin around a sore.' },
    { state: 'b', at: [750, 654], text: 'Lying on your back, the back of the heel carries the weight of the leg on a small, bony area where the bone lies close under the skin.' },
    { state: 'b', at: [856, 656], text: 'Steady pressure squeezes the small blood vessels that feed the skin and the tissue under it. If it lasts too long, the tissue breaks down.' },
    { state: 'b', at: [796, 596], text: 'Damage can begin deep, next to the bone, and show on the skin only later, as a red, purple or maroon patch.' },
    { state: 'b', at: P(250, 476), text: 'Check the heels every day. A red, purple or maroon patch that does not fade once pressure is off needs a call the same day.' },
  ],
  sources: [
    'Edsberg LE, Black JM, Goldberg M, McNichol L, Moore L, Sieggreen M. Revised National Pressure Ulcer Advisory Panel pressure injury staging system. J Wound Ostomy Continence Nurs. 2016;43(6):585-597.',
    'Bowers S, Franco E. Chronic wounds: evaluation and management. Am Fam Physician. 2020;101(3):159-166.',
    'European Pressure Ulcer Advisory Panel, National Pressure Injury Advisory Panel, Pan Pacific Pressure Injury Alliance. Prevention and Treatment of Pressure Ulcers/Injuries: Clinical Practice Guideline. The International Guideline. Haesler E, ed. EPUAP/NPIAP/PPPIA; 2019.',
  ],
  art: `
<path class="x-ground" d="M-80,744 L1100,744"/>
<path class="x-ground only-b" d="M-80,640 L40,640 C120,640 160,650 240,650 C320,650 380,640 440,640 L700,640 C740,640 760,650 800,650 C840,650 860,640 900,640 L1060,640"/>
<path class="x-ground only-a" d="M-80,640 L1100,640"/>
<path class="x-tool only-a" d="${pillow}"/>
<g class="x-move" style="--ty:${-LIFT}px;--rot:${-TURN}deg;transform-origin:${KNEE[0]}px ${KNEE[1] + LIFT}px">
  <path class="x-skin-fill" d="${T(skinOpen)} Z"/>
  <path class="x-skin-line" d="${T(skinOpen)}"/>
  <path class="x-cut" d="${T('M140,-925 L470,-925')}"/>
  <path class="x-muscle" d="${T(calf)}"/>
  <path class="x-tendon" d="${T(m.achilles)}"/>
  <path class="x-bone-far" d="${T(fibula)}"/>
  <path class="x-bone" d="${T(tibia)}"/>
  <path class="x-cart" d="${T(m.ankleCartilage)}"/>
  <path class="x-bone" d="${T(m.talus)}"/>
  <path class="x-bone" d="${T(m.calcaneus)}"/>
  <path class="x-marrow" d="${T('M175,330 C220,340 300,360 380,346')}"/>
  <path class="x-bone" d="${T(m.navicular)}"/>
  <path class="x-bone" d="${T(m.medialCuneiform)}"/>
  <path class="x-bone" d="${T(m.metatarsal1)}"/>
  <ellipse class="x-bone" cx="${L(m.sesamoid.cx, m.sesamoid.cy)[0]}" cy="${L(m.sesamoid.cx, m.sesamoid.cy)[1]}" rx="${r1(S * m.sesamoid.ry)}" ry="${r1(S * m.sesamoid.rx)}"/>
  <path class="x-bone" d="${T(m.proximalPhalanx1)}"/>
  <path class="x-bone" d="${T(m.distalPhalanx1)}"/>
  <path class="x-nail" d="${T(m.nail)}"/>
  <path class="x-artery only-a" style="stroke-width:2.6" d="${T(vessel)}"/>
  <g class="only-b">
    <ellipse class="x-heat" cx="${L(136, 404)[0]}" cy="${L(136, 404)[1]}" rx="40" ry="22"/>
    <path class="x-fault" d="${T(deepBand)}"/>
    <path class="x-artery" style="stroke-width:2.2;stroke-dasharray:4 4" d="${T(backVessel)}"/>
    <path class="x-artery" style="stroke-width:2.6" d="${T(plantarVessel)}"/>
  </g>
</g>
<path class="x-arrow only-b" d="M${P(120, 410)[0]},730 L${P(120, 410)[0]},${P(120, 410)[1] + 18}"/>
`,
};

export default scene;
