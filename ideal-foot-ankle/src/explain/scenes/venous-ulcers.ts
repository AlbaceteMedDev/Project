import { medial as m } from '../geometry.ts';
import type { XScene } from '../types';

/*
  The lower right leg and foot from the inner side, standing, skin see-through: the shared medial
  drawing (about 31 units per centimetre, floor at y = 470) carried up the leg to mid-calf, about 40 cm
  above the floor (calf about 12 cm front to back at its widest), and cut there.
  Veins: the deep veins run with the artery deep in the calf, behind the inner ankle bone (medial
  malleolus, the lower end of the shin bone); the long surface vein (great saphenous vein) starts on
  the inner edge of the foot, passes in front of the inner ankle bone and climbs the inner side of the
  leg just under the skin. Both have one-way valves of two thin cusps, shown magnified on the right
  (a vein about 4 mm wide drawn about 30 times larger). The valve cusps hang from the wall with their
  free edges pointing towards the heart: blood going up pushes them flat against the wall (open);
  blood falling back fills the pockets behind them and pushes them together (closed).
  The soleus, the deep calf muscle, reaches down in front of the Achilles tendon to about 4 cm above
  the floor, just behind the deep vein.
  A venous ulcer usually forms on the inner side of the leg just above the inner ankle bone, in an
  area of swollen, stained, hardened skin.
*/
const r1 = (n: number) => Math.round(n * 10) / 10;
type Pt = [number, number];

// Skin. The foot is the shared outline; the leg above it is drawn here, healthy and swollen.
const sl = m.skinLine;
const footMid = sl.slice(sl.indexOf('C148,310'), sl.indexOf(' C478,230'));
const skinA =
  'M58,-760 C52,-690 50,-620 58,-560 C72,-470 106,-340 136,-230 C152,-160 165,-70 165,0 C160,90 152,190 150,260 ' +
  footMid +
  ' C478,230 466,216 462,200 C450,150 436,80 430,0 C428,-200 425,-450 428,-760';
const skinB =
  'M58,-760 C52,-690 50,-620 58,-560 C68,-470 90,-340 108,-240 C120,-160 130,-70 132,0 C132,90 136,190 150,260 ' +
  footMid +
  ' C490,234 486,214 486,192 C482,130 472,60 466,0 C458,-150 446,-320 436,-470 C430,-600 428,-700 428,-760';

// Bones.
const tibia =
  'M305,-760 L408,-760 C406,-500 404,-250 405,0 ' +
  m.tibia.slice(m.tibia.indexOf('C406,90'), m.tibia.indexOf(' Z')) +
  ' C302,-250 306,-500 305,-760 Z';
const fibula =
  'M262,-760 L292,-760 C288,-500 288,-200 300,120 C312,180 322,250 306,298 C292,318 262,312 252,290 ' +
  'C242,250 250,170 262,110 C262,-200 260,-500 262,-760 Z';
const calfMuscle =
  'M66,-760 L296,-760 C298,-620 290,-480 272,-360 C260,-280 252,-160 250,-60 C249,-20 248,0 246,10 ' +
  'C240,50 232,84 226,112 C222,72 222,32 222,0 C222,-60 222,-120 214,-170 L186,-170 ' +
  'C160,-240 128,-340 104,-440 C84,-540 66,-640 66,-760 Z';
const achilles =
  'M186,-200 L222,-200 C220,-100 222,-40 222,0 ' +
  m.achilles.slice(m.achilles.indexOf('C214,90'), m.achilles.indexOf(' Z')) +
  ' C180,-80 183,-140 186,-200 Z';

// Veins.
const deepVein = 'M300,330 C282,300 270,262 264,200 C258,100 252,-100 250,-300 C248,-500 252,-650 256,-760';
const surfaceVein =
  'M600,300 C548,290 488,262 446,226 C428,180 418,100 412,0 C402,-200 370,-430 330,-590 C316,-660 300,-720 290,-760';

/** Points along a path of M and C commands. */
function sample(d: string, n = 40): Pt[] {
  const v = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const p: Pt[] = [];
  for (let i = 0; i < v.length; i += 2) p.push([v[i], v[i + 1]]);
  const out: Pt[] = [p[0]];
  for (let k = 1; k + 2 < p.length; k += 3) {
    const [a, b, c, e] = [p[k - 1], p[k], p[k + 1], p[k + 2]];
    for (let j = 1; j <= n; j++) {
      const t = j / n;
      const u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * e[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * e[1],
      ]);
    }
  }
  return out;
}
/** The surface vein swollen and winding (varicose) up the lower leg. */
function winding(d: string): string {
  const pts = sample(d, 60);
  let s = 0;
  const out: string[] = [];
  pts.forEach((q, i) => {
    if (i > 0) s += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]);
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    // Winding only on the leg, fading in above the ankle and out below the cut.
    const y = q[1];
    const w = y > 170 || y < -700 ? 0 : Math.min(1, (170 - y) / 120, (y + 700) / 120);
    const off = 15 * w * Math.sin((2 * Math.PI * s) / 118);
    out.push(`${r1(q[0] + nx * off)},${r1(q[1] + ny * off)}`);
  });
  return 'M' + out.join(' L');
}
const gsvPts = sample(surfaceVein, 60);
const near = (y: number) => gsvPts.reduce((best, q) => (Math.abs(q[1] - y) < Math.abs(best[1] - y) ? q : best));
const [vx, vy] = near(-330).map(r1);

// The magnified vein.
const IN = { cx: 860, cy: -330, r: 260 };
const valveY = [-430, -190];
/** One valve: two cusps from the walls. Closed: the free edges meet in the middle. Leaky: they gape. */
function valve(y: number, half: number, closed: boolean): string {
  const c = IN.cx;
  const reach = closed ? half - 3 : half * 0.45;
  return [-1, 1]
    .map((side) => {
      const w = c + side * half;
      const tip = w - side * reach;
      const lift = closed ? 74 : 50;
      return `<path class="x-vein" d="M${w},${y + 40} C${w - side * 10},${y + 6} ${tip + side * 14},${y - lift + 22} ${tip},${y - lift}"/>`;
    })
    .join('');
}
/** An open valve: the cusps lie back along the walls, free edges up, so blood passes between them. */
function openValve(y: number, half: number): string {
  return [-1, 1]
    .map((side) => {
      const w = IN.cx + side * half;
      return `<path class="x-vein" d="M${w},${y + 40} C${w - side * 8},${y + 10} ${w - side * 14},${y - 28} ${w - side * 13},${y - 62}"/>`;
    })
    .join('');
}
const wall = (half: number) =>
  `<path class="x-vein" d="M${IN.cx - half},${IN.cy - 236} L${IN.cx - half},${IN.cy + 236} M${IN.cx + half},${IN.cy - 236} L${IN.cx + half},${IN.cy + 236}"/>`;

// Magnifier and its connecting lines.
const dx = IN.cx - vx;
const dy = IN.cy - vy;
const dl = Math.hypot(dx, dy);
const [ux, uy] = [dx / dl, dy / dl];
const ring = 34;
const links = [-1, 1]
  .map((k) => {
    const ox = -uy * k;
    const oy = ux * k;
    return `M${r1(vx + ox * ring)},${r1(vy + oy * ring)} L${r1(IN.cx - ux * IN.r * 0.97 + ox * IN.r * 0.24)},${r1(IN.cy - uy * IN.r * 0.97 + oy * IN.r * 0.24)}`;
  })
  .join(' ');

// The healthy outline of the lower leg, shown faintly when it is swollen.
const normalLeg = 'M58,-560 C72,-470 106,-340 136,-230 C152,-160 165,-70 165,0 C160,90 152,190 150,260 M462,200 C450,150 436,80 430,0 C428,-200 425,-450 428,-600';

// The ulcer and the stained, hardened skin around it.
const ulcer = 'M324,104 C322,80 344,66 368,66 C392,62 420,70 428,92 C436,116 420,142 394,146 C372,152 346,148 334,134 C326,126 324,116 324,104 Z';
// Its left edge stays inside the shin bone, clear of the bone's back border (x about 300).
const stained = 'M322,-200 C370,-214 428,-200 444,-150 C452,-60 456,60 454,172 C420,200 350,206 318,182 C311,96 311,-96 322,-200 Z';

const scene: XScene = {
  slug: 'venous-ulcers',
  kind: 'inside',
  view: [-470, -880, 1890, 1430],
  tile: [150, -64, 420, 280],
  // The magnified vein in its round lens: a crop holds the whole lens, stays inside the square within it, or leaves it out.
  panels: [{ frame: [IN.cx - IN.r - 4, IN.cy - IN.r - 4, 2 * IN.r + 8, 2 * IN.r + 8], picture: [r1(IN.cx - IN.r / Math.SQRT2), r1(IN.cy - IN.r / Math.SQRT2), r1(IN.r * Math.SQRT2), r1(IN.r * Math.SQRT2)] }],
  viewName: 'the lower right leg from the inner side, skin see-through, with one vein magnified',
  states: { a: 'Healthy veins', b: 'Venous ulcer' },
  alt: {
    a: 'The lower leg from the inner side, with the deep vein in the calf and a long vein just under the skin climbing from the inner ankle. A magnified piece of vein shows blood moving up through an open one-way valve, while the valve below has closed behind it.',
    b: 'The surface vein is swollen and winding, the ankle is swollen, and a shallow sore glows orange just above the inner ankle bone inside a shaded patch of stained, hardened skin. The magnified vein is wider, its valves gape, and arrows show blood falling back.',
  },
  labels: [
    { text: 'Calf muscles', at: [150, -560], to: [10, -610], anchor: 'end' },
    { text: 'Deep vein', at: [251, -420], to: [10, -440], anchor: 'end' },
    { text: 'Shin bone (tibia)', at: [356, -700], to: [360, -800], anchor: 'middle' },
    { text: 'Surface vein', at: [r1(near(-120)[0]), -120], to: [10, -250], anchor: 'end', state: 'a' },
    { text: 'Inner ankle bone', at: [356, 254], to: [10, 120], anchor: 'end' },
    { text: 'Inside a vein, magnified', at: [IN.cx - 150, r1(IN.cy - Math.sqrt(IN.r ** 2 - 150 ** 2))], to: [IN.cx - 40, IN.cy - IN.r - 30], anchor: 'middle' },
    { text: 'Valve open', at: [IN.cx + 41, valveY[0] - 20], to: [1140, -560], anchor: 'start', state: 'a' },
    { text: 'Valve closed', at: [IN.cx + 26, valveY[1] - 22], to: [1140, -200], anchor: 'start', state: 'a' },
    { text: 'Valve leaks', at: [IN.cx - 62, valveY[0] - 30], to: [1140, -560], anchor: 'start', state: 'b' },
    { text: 'Swollen, winding vein', at: [r1(near(-470)[0]), -470], to: [10, -250], anchor: 'end', state: 'b' },
    { text: 'Stained, hard skin', at: [334, -20], to: [10, -60], anchor: 'end', state: 'b' },
    { text: 'Swelling', at: [132, 40], to: [10, 34], anchor: 'end', state: 'b' },
    { text: 'Ulcer', at: [420, 96], to: [520, 70], anchor: 'start', state: 'b' },
  ],
  points: [
    { state: 'a', at: [IN.cx + 130, valveY[0] + 40], text: 'Leg veins carry blood uphill to the heart. One-way valves inside them close behind the blood so it cannot fall back.' },
    { state: 'a', at: [170, -470], text: 'With each step the calf muscles squeeze the deep veins and push the blood upward.' },
    { state: 'a', at: [470, -40], text: 'Veins just under the skin, like this long one on the inner side of the leg, have one-way valves too.' },
    { state: 'b', at: [IN.cx + 130, valveY[0] + 40], text: 'When the valves are damaged they no longer close. Blood flows backward and pools in the lower leg.' },
    { state: 'b', at: [462, -40], text: 'Pressure in the veins stays high and fluid leaks into the tissue, so the ankle and lower leg swell.' },
    { state: 'b', at: [362, -92], text: 'Over time the skin around the ankle stains brown, hardens and can become red and itchy.' },
    { state: 'b', at: [470, 160], text: 'Finally the skin breaks down into a shallow, often weepy sore, usually just above the inner ankle bone.' },
  ],
  sources: [
    'Bowers S, Franco E. Chronic wounds: evaluation and management. Am Fam Physician. 2020;101(3):159-166.',
    'Grey JE, Harding KG, Enoch S. Venous and arterial leg ulcers. BMJ. 2006;332(7537):347-350.',
    'MedlinePlus Medical Encyclopedia. Venous insufficiency. US National Library of Medicine. medlineplus.gov/ency/article/000203.htm.',
  ],
  art: `
<path class="x-ground" d="M-120,472 L1000,472"/>
<path class="x-skin-fill only-a" d="${skinA} Z"/>
<path class="x-skin-line only-a" d="${skinA}"/>
<path class="x-skin-fill only-b" d="${skinB} Z"/>
<path class="x-skin-line only-b" d="${skinB}"/>
<path class="x-cut" d="M58,-760 L428,-760"/>
<path class="x-bone-far" d="${fibula}"/>
<path class="x-bone" d="${m.calcaneus}"/>
<path class="x-bone-far" d="${m.talus}"/>
<path class="x-bone" d="${tibia}"/>
<path class="x-bone" d="${m.navicular}"/>
<path class="x-bone" d="${m.medialCuneiform}"/>
<path class="x-bone" d="${m.metatarsal1}"/>
<ellipse class="x-bone" cx="${m.sesamoid.cx}" cy="${m.sesamoid.cy}" rx="${m.sesamoid.rx}" ry="${m.sesamoid.ry}"/>
<path class="x-bone" d="${m.proximalPhalanx1}"/>
<path class="x-bone" d="${m.distalPhalanx1}"/>
<path class="x-nail" d="${m.nail}"/>
<path class="x-vein" d="${deepVein}"/>
<path class="x-muscle" d="${calfMuscle}"/>
<path class="x-tendon" d="${achilles}"/>
<g class="only-a">
  <path class="x-vein" d="${surfaceVein}"/>
  <path class="x-arrow" d="M214,-250 L212,-380"/>
  <path class="x-arrow" d="M452,-170 L432,-320"/>
</g>
<g class="only-b">
  <path class="x-skin-faint" d="${normalLeg}"/>
  <path class="x-soft" d="${stained}"/>
  <path class="x-vein" d="${winding(surfaceVein)}"/>
  <path class="x-arrow" d="M478,-380 L484,-240"/>
  <ellipse class="x-heat" cx="376" cy="104" rx="70" ry="52"/>
  <path class="x-fault" d="${ulcer}"/>
</g>
<circle class="x-cut" cx="${vx}" cy="${vy}" r="${ring}"/>
<path class="x-cut" d="${links}"/>
<circle class="x-cut" cx="${IN.cx}" cy="${IN.cy}" r="${IN.r}"/>
<g class="only-a">
  ${wall(46)}
  ${openValve(valveY[0], 46)}
  ${valve(valveY[1], 46, true)}
  <path class="x-arrow" d="M${IN.cx},${valveY[1] - 102} L${IN.cx},${valveY[0] - 124}"/>
</g>
<g class="only-b">
  ${wall(74)}
  ${valve(valveY[0], 74, false)}
  ${valve(valveY[1], 74, false)}
  <path class="x-arrow" d="M${IN.cx},${valveY[0] - 110} L${IN.cx},${valveY[0] + 20}"/>
  <path class="x-arrow" d="M${IN.cx},${valveY[1] - 110} L${IN.cx},${valveY[1] + 20}"/>
</g>
`,
};

export default scene;
