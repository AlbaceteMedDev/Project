import type { XScene } from '../types';

/*
  A long slice through the lower Achilles tendon and the heel, zoomed in, with the patient lying face
  down as for the procedure: skin of the back of the leg on top, the calf up the leg to the left, the
  heel to the right. Scale about 80 units per centimetre. Standard adult proportions: Achilles tendon
  about 5 to 6 mm thick front to back, fat under the skin about 6 mm, the fat pad in front of the
  tendon (Kager's fat pad) about 15 mm deep. The worn part sits in the middle portion of the tendon,
  about 4 cm above where it attaches to the heel bone, and is spindle-shaped and about twice the
  normal thickness, as in long-standing tendinosis (de Vos et al. 2010 enrolled tendinopathy 2 to
  7 cm above the attachment).

  Healthy tendon: tightly packed parallel bundles of fibres. Tendinosis: disorganised, broken fibres
  in a thickened, spindle-shaped segment (Khan et al. 1999). The procedure: a small probe passed
  through a stab incision, in line with the ultrasound picture, cuts and removes the damaged tissue
  with ultrasonic energy while fluid flows through the tip (Koh et al. 2013).
*/

const r1 = (n: number) => Math.round(n * 10) / 10;
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** Centre line of the tendon: level along the leg, dipping onto the heel bone near its attachment. */
const yc = (x: number) => 222 + 30 * smooth((x - 780) / 170);
/** The spindle-shaped thickening of the worn part. */
const bulge = (x: number) => Math.exp(-(((x - 630) / 78) ** 2));
const half = (x: number) => 21 + 20 * bulge(x);
const xs = (a: number, b: number, step = 10) => {
  const out: number[] = [];
  for (let x = a; x < b; x += step) out.push(x);
  out.push(b);
  return out;
};
/** A band between two offset curves around the centre line. */
function band(a: number, b: number, lo: (x: number) => number, hi: (x: number) => number): string {
  const top = xs(a, b).map((x) => `${r1(x)},${r1(yc(x) + lo(x))}`);
  const bot = xs(a, b)
    .reverse()
    .map((x) => `${r1(x)},${r1(yc(x) + hi(x))}`);
  return `M${top.join(' L')} L${bot.join(' L')} Z`;
}

// The tendon's front surface meets the heel bone; beyond x 920 its back surface slopes down onto the
// bone, so the tendon ends as a wedge attached along the back of the heel bone.
const ins = (x: number) => smooth((x - 910) / 120);
const topOff = (x: number) => -half(x) * (1 - 2 * ins(x));
const tendon = band(-60, 1030, topOff, (x) => half(x));
// Five bundles of fibres; the outer two bow round the worn part, the inner three are broken through it.
const off = (i: number) => (x: number) => ((i - 2) / 2) * (half(x) - 5);
/** Where a bundle meets the sloping back surface at the attachment. */
const endOf = (i: number) => {
  let x = 900;
  while (x < 1030 && topOff(x) < off(i)(x) - 2.6) x += 2;
  return x;
};
const fibre = (i: number, a: number, b: number) => band(a, b, (x) => Math.max(off(i)(x) - 2.6, topOff(x)), (x) => off(i)(x) + 2.6);
const fibres = [
  fibre(0, -60, endOf(0)),
  fibre(4, -60, endOf(4) - 4),
  fibre(1, -60, 566),
  fibre(1, 694, endOf(1)),
  fibre(2, -60, 556),
  fibre(2, 704, endOf(2)),
  fibre(3, -60, 562),
  fibre(3, 698, endOf(3)),
]
  .map((d) => `<path class="x-tendon" d="${d}"/>`)
  .join('\n');
// The worn, disorganised part: a spindle inside the thickened segment.
const spindle = (a: number, b: number, k: number) => {
  const t = (x: number) => Math.sin((Math.PI * (x - a)) / (b - a)) ** 0.6;
  return band(a, b, (x) => -(half(x) - 9) * t(x) * k, (x) => (half(x) - 9) * t(x) * k);
};
const wornA = spindle(548, 712, 1);
// Short, crooked fibre ends inside the worn part.
const scraps = [
  'M574,214 L586,208 L596,216',
  'M600,236 L612,244 L624,238',
  'M626,206 L640,212 L650,204',
  'M648,236 L660,230 L672,240',
  'M672,212 L684,218',
  'M590,226 L598,222',
]
  .map((d) => `<path class="x-marrow" d="${d}"/>`)
  .join('');

const skinFill = 'M-60,150 L850,150 C930,150 996,178 1030,236 C1056,284 1066,380 1070,480 L-60,480 Z';
const skinLine = 'M-60,150 L850,150 C930,150 996,178 1030,236 C1056,284 1066,380 1070,480';
const subFat = 'M-60,156 L850,156 C924,156 984,182 1016,236 C1030,262 1040,290 1044,320 L1000,280 C960,240 900,206 860,201 L-60,201 Z';
const deepMuscle = 'M-60,262 L826,372 L822,480 L-60,480 Z';
/** Back surface of the heel bone under the tendon, with a small gap (the bursa) at its upper corner. */
const boneTop = (x: number) => yc(x) + half(x) - 3 + 24 * (1 - smooth((x - 850) / 80));
const boneTopPts = xs(850, 1030).map((x) => `${r1(x)},${r1(boneTop(x))}`);
const kager = `M-60,244 L540,244 C640,252 760,252 820,262 C840,268 850,284 ${r1(850)},${r1(boneTop(850))} C838,318 830,344 826,372 L-60,262 Z`;
const heelBone =
  `M822,480 L824,400 C826,360 834,318 ${boneTopPts[0]} L${boneTopPts.slice(1).join(' L')} ` +
  `C1046,${r1(boneTop(1030) + 6)} 1058,330 1062,380 L1066,480 Z`;
// Probe in line with the ultrasound picture, entering just beyond the heel end of the transducer.
const entry: [number, number] = [790, 150];
const tip: [number, number] = [642, 224];
const dir = (() => {
  const dx = tip[0] - entry[0];
  const dy = tip[1] - entry[1];
  const l = Math.hypot(dx, dy);
  return [dx / l, dy / l];
})();
const along = (p: [number, number], d: number, n = 0): string =>
  `${r1(p[0] + dir[0] * d - dir[1] * n)},${r1(p[1] + dir[1] * d + dir[0] * n)}`;
const shaft = `M${along(entry, -170, -4)} L${along(tip, -3, -4)} L${along(tip, 3, 0)} L${along(tip, -3, 4)} L${along(entry, -170, 4)} Z`;
const handle = `M${along(entry, -360, -14)} L${along(entry, -170, -10)} L${along(entry, -170, 10)} L${along(entry, -360, 14)} Z`;

const scene: XScene = {
  slug: 'tenex',
  kind: 'how',
  view: [-80, 0, 1180, 560],
  tile: [470, 60, 390, 260],
  viewName: 'a long slice through the lower Achilles tendon, patient lying face down',
  states: { a: 'Before', b: 'During the procedure' },
  alt: {
    a: 'A long slice through the Achilles tendon above the heel. Healthy parts of the tendon are made of straight, parallel bundles of fibres. In the middle a spindle-shaped part is thickened, with broken, jumbled fibres, glowing orange.',
    b: 'An ultrasound probe rests on the skin over the worn part, sending sound waves in. A thin probe passes through a small cut in the skin beside it, in line with the picture, and its tip sits in the worn part, which is breaking up into small orange pieces.',
  },
  labels: [
    { text: 'Skin', at: [120, 150], to: [120, 92], anchor: 'middle' },
    { text: 'Achilles tendon', at: [330, 222], to: [330, 92], anchor: 'middle' },
    { text: 'Fat pad', at: [560, 300], to: [560, 530], anchor: 'middle' },
    { text: 'Heel bone', at: [950, 400], to: [950, 530], anchor: 'middle' },
    { text: 'Ultrasound probe', at: [630, 118], to: [520, 46], anchor: 'end', state: 'b' },
    { text: 'Thin probe', at: [880, 106], to: [960, 160], state: 'b' },
  ],
  points: [
    { state: 'a', at: [180, 222], text: 'Healthy tendon is made of tightly packed fibres that run side by side, like the strands of a rope.' },
    { state: 'a', at: [630, 222], text: 'After months of overload, part of the tendon can become worn and thickened, with jumbled fibres (tendinosis). It can keep hurting despite stretching and exercises.' },
    { state: 'b', at: [700, 126], text: 'Ultrasound imaging, which makes pictures with sound waves, shows the damaged area on a screen throughout.' },
    { state: 'b', at: [818, 182], text: 'After numbing medicine, a small cut is made, just large enough for a thin probe.' },
    { state: 'b', at: [600, 262], text: 'The tip vibrates very fast to break up the damaged tissue while a stream of fluid washes it away. The aim is to leave the healthy tendon around it in place.' },
    { state: 'b', at: [330, 222], text: 'The tendon still needs weeks to months of exercises to heal and regain strength. Results vary, and it does not repair a torn tendon.' },
  ],
  sources: [
    'Khan KM, Cook JL, Bonar F, Harcourt P, Astrom M. Histopathology of common tendinopathies: update and implications for clinical management. Sports Med. 1999;27(6):393-408.',
    'Koh JS, Mohan PC, Howe TS, et al. Fasciotomy and surgical tenotomy for recalcitrant lateral elbow tendinopathy: early clinical experience with a novel device for minimally invasive percutaneous microresection. Am J Sports Med. 2013;41(3):636-644.',
    'Vajapey S, Ghenbot S, Baria MR, Magnussen RA, Vasileff WK. Utility of percutaneous ultrasonic tenotomy for tendinopathies: a systematic review. Sports Health. 2021;13(3):258-264.',
  ],
  art: `
<path class="x-skin-fill" d="${skinFill}"/>
<path class="x-soft" d="${subFat}"/>
<path class="x-muscle" d="${deepMuscle}"/>
<path class="x-soft" d="${kager}"/>
<path class="x-bone" d="${heelBone}"/>
<path class="x-marrow" d="M846,330 C900,300 980,296 1030,330 C1046,360 1050,420 1052,480"/>
<path class="x-tendon" d="${tendon}"/>
${fibres}
<g class="only-a">
  <ellipse class="x-heat" cx="630" cy="222" rx="90" ry="40"/>
  <path class="x-fault" d="${wornA}"/>
  ${scraps}
</g>
<g class="only-b">
  <ellipse class="x-heat" cx="630" cy="222" rx="60" ry="28"/>
  <path class="x-fault" d="M584,214 C592,206 604,208 606,216 C604,226 590,228 584,222 Z"/>
  <path class="x-fault" d="M612,236 C620,230 632,232 632,240 C628,248 614,246 612,236 Z"/>
  <path class="x-fault" d="M650,204 C660,200 668,206 664,214 C656,218 648,212 650,204 Z"/>
  <path class="x-fault" d="M664,234 C672,230 682,234 680,242 C672,248 662,242 664,234 Z"/>
  <path class="x-fault" d="M600,196 C606,192 614,196 612,202 C606,206 600,202 600,196 Z"/>
  <path class="x-tool" d="${handle}"/>
  <path class="x-tool" d="${shaft}"/>
  <path class="x-wave" d="M627.3,217.6 Q622.6,233.8 638.3,239.6"/>
  <path class="x-wave" d="M616.3,212.9 Q608.1,240.9 635.5,251.2"/>
  <path class="x-tool" d="M546,150 L546,118 C546,110 552,104 560,104 L720,104 C728,104 734,110 734,118 L734,150 Z"/>
  <path class="x-tool" d="M626,104 L626,40 L654,40 L654,104 Z"/>
  <g>
    <path class="x-wave x-pulse" style="--wo:50% 0%" d="M570,158 Q640,163 710,158"/>
    <path class="x-wave x-pulse" style="--wo:50% 0%" d="M570,168 Q640,173 710,168"/>
    <path class="x-wave x-pulse" style="--wo:50% 0%" d="M570,178 Q640,183 710,178"/>
  </g>
</g>
<path class="x-skin-line" d="${skinLine}"/>
<path class="x-cut" d="M-60,150 L-60,480 L1070,480"/>
`,
};

export default scene;
