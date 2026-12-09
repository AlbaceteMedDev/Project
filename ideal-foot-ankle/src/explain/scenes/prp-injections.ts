import type { XScene } from '../types';

/*
  A process diagram in two steps. Left: a tube of the patient's own blood after spinning in a
  centrifuge, in layers: red cells at the bottom (a little under half the column), a thin pale layer
  of white cells and platelets on top of them, and the clear plasma above, with the platelets most
  crowded in the plasma just above the red cells (Dohan Ehrenfest et al. 2009). Right: the back of a
  right ankle and heel seen from behind, inner ankle bone on the left, outer ankle bone lower on the
  right. Scale about 30 units per centimetre, floor at y = 560: inner ankle bone tip about 7.5 cm and
  outer ankle bone tip about 6.5 cm above the floor; the Achilles tendon about 1.8 cm wide at its
  narrowest, widening to about 3 cm where it attaches to the heel bone about 3 cm above the floor;
  the heel pad under the heel bone about 1.5 to 2 cm thick (heel bone y 400 to 508).
  The sore part is a spindle-shaped swelling of the middle portion, about 4 to 5 cm above the
  attachment (the region studied in the Achilles trials cited).
*/

const r1 = (n: number) => Math.round(n * 10) / 10;

// Tube: inner wall x 262 to 338, rounded bottom centred at (300, 432), blood up to y 170.
const inTube = (x: number, y: number, pad: number) =>
  x > 262 + pad && x < 338 - pad && (y < 432 || Math.hypot(x - 300, y - 432) < 38 - pad);
const redCells: string[] = [];
for (let row = 0, y = 344; y < 468; row++, y += 11) {
  for (let x = 268 + (row % 2) * 6.5; x < 336; x += 13) {
    if (inTube(x, y, 6)) redCells.push(`<circle class="x-artery" cx="${r1(x)}" cy="${y}" r="3"/>`);
  }
}
/** Small deterministic scatter for platelet dots. */
const jitter = (i: number) => ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 4;
const platelets = (y0: number, y1: number, step: number, keep: number) => {
  const out: string[] = [];
  let i = 0;
  for (let y = y0; y < y1; y += step) {
    for (let x = 270 + ((y / step) % 2) * (step / 2); x < 334; x += step, i++) {
      if ((i * 7) % 10 < keep) out.push(`<circle class="x-tool" cx="${r1(x + jitter(i))}" cy="${r1(y + jitter(i + 3))}" r="1.6"/>`);
    }
  }
  return out.join('');
};

// Leg and heel from behind.
const leg =
  'M800,70 C810,150 836,220 842,280 C844,300 834,318 832,338 C830,362 842,382 850,402 C856,422 846,450 850,480 ' +
  'C856,530 890,560 940,560 C990,560 1024,530 1030,480 C1034,450 1026,422 1032,404 C1040,390 1054,380 1052,358 ' +
  'C1050,332 1036,302 1038,280 C1044,220 1070,150 1080,70';
const tibia =
  'M856,70 L936,70 C936,180 944,260 962,300 C966,316 958,326 946,326 L880,328 C876,340 868,350 858,350 C846,348 840,330 842,310 C846,240 852,160 856,70 Z';
const fibula =
  'M1004,70 L1024,70 C1026,180 1032,260 1040,320 C1044,346 1040,368 1028,374 C1014,372 1004,352 1004,330 C1002,260 1002,160 1004,70 Z';
const talus = 'M882,332 L998,332 C1010,350 1006,380 996,396 L888,398 C874,380 872,350 882,332 Z';
const heelBone = 'M870,412 C890,398 990,398 1010,412 C1024,434 1022,474 1008,496 C990,512 890,512 872,496 C858,474 856,434 870,412 Z';
const tendon =
  'M878,70 C888,130 906,176 910,232 C912,270 904,298 900,320 C896,346 906,362 910,382 C914,408 902,446 894,470 ' +
  'L986,470 C978,446 966,408 970,382 C974,362 984,346 980,320 C976,298 968,270 970,232 C974,176 992,130 1002,70 Z';

// Syringe, in line with the needle: tip in the sore part of the tendon, coming in from the inner side.
const tip: [number, number] = [934, 336];
const d = [Math.cos((14 * Math.PI) / 180), Math.sin((14 * Math.PI) / 180)];
const at = (s: number, n = 0) => `${r1(tip[0] - d[0] * s - d[1] * n)},${r1(tip[1] - d[1] * s + d[0] * n)}`;
const needle = `M${at(0)} L${at(6, -2)} L${at(190, -2)} L${at(190, 2)} L${at(6, 2)} Z`;
const hub = `M${at(190, -7)} L${at(214, -10)} L${at(214, 10)} L${at(190, 7)} Z`;
const barrel = `M${at(214, -24)} L${at(424, -24)} L${at(424, 24)} L${at(214, 24)} Z`;
const fluid = `M${at(220, -19)} L${at(380, -19)} L${at(380, 19)} L${at(220, 19)} Z`;
const plunger = `M${at(384, -19)} L${at(392, -19)} L${at(392, -4)} L${at(484, -4)} L${at(484, -22)} L${at(492, -22)} L${at(492, 22)} L${at(484, 22)} L${at(484, 4)} L${at(392, 4)} L${at(392, 19)} L${at(384, 19)} Z`;
const flange = `M${at(424, -40)} L${at(432, -40)} L${at(432, 40)} L${at(424, 40)} Z`;
const syringeDots = Array.from({ length: 18 }, (_, i) => {
  const s = 232 + (i % 9) * 17;
  const n = (Math.floor(i / 9) ? 7 : -8) + jitter(i) - 2;
  const [x, y] = at(s, n).split(',');
  return `<circle class="x-tool" cx="${x}" cy="${y}" r="1.6"/>`;
}).join('');

const scene: XScene = {
  slug: 'prp-injections',
  kind: 'how',
  view: [-70, 0, 1200, 600],
  tile: [236, 40, 852, 568],
  viewName: 'a tube of your own spun blood, and the back of the right ankle seen from behind',
  states: { a: 'Preparing the PRP', b: 'The injection' },
  alt: {
    a: 'A tube of blood after spinning, in layers: red cells at the bottom, a thin pale layer above them, and clear plasma on top, with tiny blue dots for platelets crowded just above the red cells. Beside it, the back of the ankle with the Achilles tendon running down to the heel bone, swollen and glowing orange part way down.',
    b: 'The platelet-rich layer is drawn from the tube into a syringe, shown blue. The needle comes in from the inner side of the ankle and its tip sits in the sore, orange part of the Achilles tendon, where a small blue pool of platelet-rich plasma has been injected.',
  },
  labels: [
    { text: 'Plasma', at: [300, 210], to: [230, 200], anchor: 'end' },
    { text: 'Platelet-rich layer', at: [300, 300], to: [230, 290], anchor: 'end' },
    { text: 'Red blood cells', at: [300, 400], to: [230, 410], anchor: 'end' },
    { text: 'Achilles tendon', at: [940, 130], to: [940, 44], anchor: 'middle' },
    { text: 'Heel bone', at: [884, 488], to: [830, 590], anchor: 'end' },
    { text: 'Inner ankle bone', at: [858, 334], to: [800, 450], anchor: 'end', state: 'a' },
    { text: 'Syringe of PRP', at: [624, 258], to: [600, 140], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [300, 128], text: 'A small amount of your blood is drawn from your arm, as for a blood test. It is spun in a centrifuge, a machine that separates blood into layers.' },
    { state: 'a', at: [355, 318], text: 'Red cells sink to the bottom. Platelets, tiny cell fragments that carry growth factors for repair, gather in the plasma just above them.' },
    { state: 'a', at: [940, 270], text: 'PRP may be considered for a long-lasting tendon or heel problem, such as a worn Achilles tendon, after simpler care has had a fair trial.' },
    { state: 'b', at: [470, 314], text: 'The layer richest in platelets is drawn off into a syringe. This is platelet-rich plasma (PRP), made from your own blood.' },
    { state: 'b', at: [880, 380], text: 'After cleaning, and numbing if needed, the PRP is injected into the sore tissue. Ultrasound may be used to guide the needle.' },
    { state: 'b', at: [940, 240], text: 'Research is mixed. For the Achilles tendon, some careful trials found PRP did no better than an injection with no active treatment.' },
    { state: 'b', at: [940, 412], text: 'The area is often more sore for a few days. Any improvement tends to come gradually, over weeks to months, alongside exercises.' },
  ],
  sources: [
    'Dohan Ehrenfest DM, Rasmusson L, Albrektsson T. Classification of platelet concentrates: from pure platelet-rich plasma (P-PRP) to leucocyte- and platelet-rich fibrin (L-PRF). Trends Biotechnol. 2009;27(3):158-167.',
    'de Vos RJ, Weir A, van Schie HT, et al. Platelet-rich plasma injection for chronic Achilles tendinopathy: a randomized controlled trial. JAMA. 2010;303(2):144-149.',
    'Kearney RS, Ji C, Warwick J, et al. Effect of platelet-rich plasma injection vs sham injection on tendon dysfunction in patients with chronic midportion Achilles tendinopathy: a randomized clinical trial. JAMA. 2021;326(2):137-144.',
  ],
  art: `
<path class="x-soft" d="M262,170 L338,170 L338,329 L262,329 Z"/>
<path class="x-tool" d="M262,272 L338,272 L338,329 L262,329 Z"/>
${platelets(180, 266, 22, 3)}
${platelets(276, 326, 9, 10)}
<path class="x-fascia" d="M262,329 L338,329 L338,335 L262,335 Z"/>
${redCells.join('')}
<path class="x-tool" d="M258,112 L258,432 A42,42 0 0 0 342,432 L342,112 L338,112 L338,432 A38,38 0 0 1 262,432 L262,112 Z"/>
<path class="x-tool" d="M250,96 L350,96 L350,118 L250,118 Z"/>
<path class="x-arrow only-a" d="M384,150 A40,40 0 1 1 404,214"/>
<path class="x-skin" d="${leg}"/>
<path class="x-cut" d="M800,70 L1080,70"/>
<path class="x-bone-far" d="${tibia}"/>
<path class="x-bone-far" d="${fibula}"/>
<path class="x-bone-far" d="${talus}"/>
<path class="x-bone" d="${heelBone}"/>
<path class="x-muscle" d="M812,70 L880,70 C890,116 902,150 908,190 C876,160 836,116 812,70 Z"/>
<path class="x-muscle" d="M1068,70 L1000,70 C990,116 978,150 972,190 C1004,160 1044,116 1068,70 Z"/>
<path class="x-tendon" d="${tendon}"/>
<ellipse class="x-heat" cx="940" cy="336" rx="40" ry="62"/>
<path class="x-fault" d="M922,296 C934,288 946,288 958,296 C968,316 968,356 958,376 C946,384 934,384 922,376 C912,356 912,316 922,296 Z"/>
<g class="only-b">
  <path class="x-arrow" d="M346,300 C420,316 520,310 590,290"/>
  <path class="x-tool" d="${barrel}"/>
  <path class="x-tool" d="${fluid}"/>
  ${syringeDots}
  <path class="x-tool" d="${plunger}"/>
  <path class="x-tool" d="${flange}"/>
  <path class="x-tool" d="${hub}"/>
  <path class="x-tool" d="${needle}"/>
  <ellipse class="x-tool" cx="940" cy="338" rx="14" ry="24"/>
</g>
`,
};

export default scene;
