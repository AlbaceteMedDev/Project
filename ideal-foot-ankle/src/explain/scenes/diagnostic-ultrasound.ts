import { medial as m } from '../geometry.ts';
import type { XScene } from '../types';

/*
  Left: the inner side of the right foot of a person lying face down for the scan, foot over the end
  of the table, leg to the left, sole facing right, toes down (cut off below the arch). This is the
  shared medial drawing reflected across its diagonal, so the leg runs level and the foot is a true
  right foot; about 31 units per centimetre. A probe lies along the sole under the heel, over the
  start of the plantar fascia, the usual place to scan it. Its face is about 4 cm long, the width of the
  picture. A linear probe like this sends flat fronts of sound straight in, which is why the picture is
  a rectangle; they reach the bone surface and do not pass into it.

  Right: the live picture, as the screen shows it, with the probe's face along the top: skin, then
  the heel's fat pad, then the plantar fascia running from its start on the heel bone (left) toward
  the toes (right), the short muscle of the sole under it, and the bony surface of the heel bone, a
  bright line with a shadow beneath it because sound does not pass into bone. Picture about 4 cm
  wide and 2.7 cm deep, 110 units per centimetre. The fascia is about 3 mm thick away from the heel
  and about 4.5 mm where it starts, as in plantar fasciitis (a thickness over 4 mm is the usual sign;
  McMillan et al. 2009). The leg lies on the table, which follows the front of the shin.
*/

const r1 = (n: number) => Math.round(n * 10) / 10;
const tf = (d: string, f: (x: number, y: number) => [number, number]) =>
  d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, a: string, b: string) => {
    const [x, y] = f(+a, +b);
    return `${r1(x)},${r1(y)}`;
  });
/** The medial drawing reflected across its diagonal: standing x along the foot becomes Y, height becomes X. */
const P = (x: number, y: number): [number, number] => [y + 40, x - 60];
const F = (d: string) => tf(d, P);

// Probe on the sole under the heel; its face lies along X = SOLE + gel, 124 units (4 cm) long.
const SOLE = 511;
const Y0 = 150;
const Y1 = 274;
const YM = (Y0 + Y1) / 2;
const probe = `
<path class="x-tool" d="M${SOLE + 6},${Y0} L${SOLE + 64},${Y0 - 4} C${SOLE + 76},${Y0 - 4} ${SOLE + 82},${Y0 + 6} ${SOLE + 82},${Y0 + 18} L${SOLE + 82},${Y1 - 18} C${SOLE + 82},${Y1 - 6} ${SOLE + 76},${Y1 + 4} ${SOLE + 64},${Y1 + 4} L${SOLE + 6},${Y1} Z"/>
<path class="x-tool" d="M${SOLE + 82},${YM - 34} L${SOLE + 196},${YM - 20} L${SOLE + 196},${YM + 20} L${SOLE + 82},${YM + 34} Z"/>
<path class="x-tool" d="M${SOLE + 196},${YM - 5} C${SOLE + 224},${YM - 5} ${SOLE + 224},${YM + 40} ${SOLE + 248},${YM + 40} L${SOLE + 248},${YM + 50} C${SOLE + 214},${YM + 50} ${SOLE + 214},${YM + 5} ${SOLE + 196},${YM + 5} Z"/>
<path class="x-tool" d="M${SOLE},${Y0 + 2} L${SOLE + 6},${Y0} L${SOLE + 6},${Y1} L${SOLE},${Y1 - 2} Z"/>`;

// Sound going in: flat fronts parallel to the probe face, stopping short of the heel bone's surface
// (X about 466 at the top of the probe face, 432 at the bottom). Echoes coming back: small arcs from the
// bone surface, bulging toward the probe.
const out = [12, 24, 36]
  .map((d) => `<path class="x-wave" d="M${SOLE - d},${Y0 + 10} L${SOLE - d},${Y1 - 10}"/>`)
  .join('');
const echo = (x: number, y: number) =>
  [7, 14]
    .map((r) => `<path class="x-wave" d="M${x},${y - r} A${r},${r} 0 0 1 ${x},${y + r}"/>`)
    .join('');

// The picture: origin at the top left of the image, u along the probe (heel on the left), v depth.
const PX = 780;
const PY = 150;
const W = 440;
const H = 300;
const S = (u: number, v: number): [number, number] => [PX + u, PY + v];
const Q = (d: string) => tf(d, S);
const frame = `M${PX - 22},${PY - 22} L${PX + W + 22},${PY - 22} L${PX + W + 22},${PY + H + 22} L${PX - 22},${PY + H + 22} Z M${PX},${PY} L${PX},${PY + H} L${PX + W},${PY + H} L${PX + W},${PY} Z`;
const skinBand = Q('M0,2 L440,2 L440,22 L0,22 Z');
const fatPad = Q('M0,22 L440,22 L440,170 C330,174 200,186 120,198 C80,204 40,214 0,222 Z');
const lobules = [
  'M20,60 C60,48 110,52 150,64', 'M180,50 C230,42 280,46 320,58', 'M350,64 C380,56 410,56 440,62',
  'M10,120 C50,104 100,108 140,122', 'M160,110 C210,98 260,100 300,114', 'M320,104 C360,96 400,98 440,106',
  'M40,170 C80,160 120,162 150,170', 'M200,152 C240,144 290,146 330,154',
]
  .map((d) => `<path class="x-soft" d="${Q(d)}"/>`)
  .join('');
// Heel bone surface: rises to the bump where the fascia starts, then falls away deeper toward the toes.
const boneLine = Q('M0,266 C30,250 60,238 90,234 C120,232 150,238 180,252 C210,266 238,284 258,300 L242,300 C226,290 202,278 176,266 C148,254 120,248 92,250 C62,252 32,262 0,280 Z');
const fascia = Q(
  'M40,214 C70,202 100,196 140,192 C200,186 300,176 440,170 L440,202 C300,206 210,210 170,216 C140,222 120,240 104,246 C80,250 56,244 40,236 Z',
);
const fibres = ['M60,222 C120,206 250,192 440,182', 'M70,232 C130,214 260,200 440,192']
  .map((d) => `<path class="x-marrow" d="${Q(d)}"/>`)
  .join('');
const thick = Q('M46,214 C74,202 104,196 140,192 C160,192 176,194 186,200 C188,210 180,216 170,218 C142,224 122,240 104,246 C80,250 58,244 46,236 Z');
const muscle = Q('M170,216 C220,210 320,204 440,202 L440,300 L254,300 C236,286 210,268 180,254 Z');
const striae = ['M220,236 C300,228 380,226 440,226', 'M250,262 C320,254 390,252 440,252']
  .map((d) => `<path class="x-muscle" d="${Q(d)}"/>`)
  .join('');
// Measuring marks the scanner places on the screen, top and bottom of the band.
const cross = (u: number, v: number) => {
  const [x, y] = S(u, v);
  return `<path class="x-tool" d="M${x - 8},${y - 1.5} L${x + 8},${y - 1.5} L${x + 8},${y + 1.5} L${x - 8},${y + 1.5} Z M${x - 1.5},${y - 8} L${x + 1.5},${y - 8} L${x + 1.5},${y + 8} L${x - 1.5},${y + 8} Z"/>`;
};

const scene: XScene = {
  slug: 'diagnostic-ultrasound',
  kind: 'shows',
  view: [-20, 40, 1300, 580],
  tile: [300, 80, 660, 440],
  panels: [{ frame: [PX - 22, PY - 22, W + 44, H + 44], picture: [PX, PY, W, H] }],
  viewName: 'the inner side of the right foot, lying face down with a probe under the heel, and the live picture on the screen',
  states: { a: 'How the picture is made', b: 'The picture on the screen' },
  alt: {
    a: 'A person lies face down with the foot over the end of the table. A probe rests on gel along the sole under the heel and sends flat fronts of sound into the heel, which stop at the heel bone; small echoes come back toward the probe. A screen beside it shows the live picture.',
    b: 'The picture on the screen: skin along the top, the heel fat pad, the plantar fascia as a bright band that is thickened and glowing orange where it starts on the heel bone, the muscle beneath it, and the bright surface of the heel bone with a dark shadow below.',
  },
  labels: [
    { text: 'Probe', at: [SOLE + 140, YM], to: [SOLE + 140, 86], anchor: 'middle' },
    { text: 'Gel', at: [SOLE + 3, Y1 - 6], to: [SOLE + 40, 380], state: 'a' },
    { text: 'Heel bone', at: P(260, 330), to: [180, 86], anchor: 'middle', state: 'a' },
    { text: 'Plantar fascia', at: P(400, 446), to: [580, 520], anchor: 'start', state: 'a' },
    { text: 'Screen', at: [PX + W + 11, PY + 200], to: [PX + W + 11, PY + H + 70], anchor: 'middle', state: 'a' },
    { text: 'Skin', at: S(300, 10), to: [PX + 300, 98], anchor: 'middle', state: 'b' },
    { text: 'Fat pad', at: S(330, 128), to: S(210, 92), anchor: 'middle', state: 'b' },
    { text: 'Plantar fascia', at: S(410, 186), to: [PX + 400, PY + H + 70], anchor: 'middle', state: 'b' },
    { text: 'Heel bone surface', at: S(40, 258), to: [PX + 60, PY + H + 70], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [SOLE + 40, Y0 - 34], text: 'A water-based gel lets sound pass from the probe into the skin. Here the small handheld probe lies along the sole, under the heel.' },
    { state: 'a', at: [487, Y0 - 20], text: 'The probe sends sound waves, pitched too high to hear, into the heel. No radiation is used.' },
    { state: 'a', at: [PX + 220, PY + 120], text: 'Each layer sends back echoes. The probe picks them up, and a computer turns them into a live picture on the screen.' },
    { state: 'b', at: S(320, 160), text: 'The plantar fascia shows as a bright band of fibres, and its thickness can be measured on the screen.' },
    { state: 'b', at: S(150, 165), text: 'Here the band is thickened and darker where it starts on the heel bone, a common finding in plantar fasciitis.' },
    { state: 'b', at: S(130, 280), text: 'Sound does not pass into bone, so its surface shows as a bright line with a dark shadow below. Problems inside a bone may need an X-ray, and an MRI may be ordered.' },
    { state: 'b', at: [SOLE + 150, YM + 40], text: 'The picture is live, so tissue can be watched as the foot moves. It can also help guide a needle during some injections.' },
  ],
  sources: [
    'McMillan AM, Landorf KB, Barrett JT, Menz HB, Bird AR. Diagnostic imaging for chronic plantar heel pain: a systematic review and meta-analysis. J Foot Ankle Res. 2009;2:32.',
    'Bushberg JT, Seibert JA, Leidholdt EM Jr, Boone JM. The Essential Physics of Medical Imaging. 3rd ed. Philadelphia: Lippincott Williams & Wilkins; 2012.',
  ],
  art: `
<path class="x-ground" d="M-20,363 L232,404"/>
<path class="x-skin-fill" d="${F(m.skin)}"/>
<path class="x-skin-line" d="${F(m.skinLine)}"/>
<path class="x-cut" d="${F(m.cut)}"/>
<path class="x-muscle" d="${F(m.soleus)}"/>
<path class="x-muscle" d="${F(m.abductorHallucis)}"/>
<path class="x-tendon" d="${F(m.achilles)}"/>
<path class="x-bone" d="${F(m.calcaneus)}"/>
<path class="x-bone" d="${F(m.talus)}"/>
<path class="x-bone" d="${F(m.tibia)}"/>
<path class="x-cart" d="${F(m.ankleCartilage)}"/>
<path class="x-bone" d="${F(m.navicular)}"/>
<path class="x-bone" d="${F(m.medialCuneiform)}"/>
<path class="x-bone" d="${F(m.metatarsal1)}"/>
<path class="x-fascia" d="${F(m.plantarFascia)}"/>
<g class="only-b"><path class="x-fault" d="${F('M198,425 C230,428 270,432 300,434 L302,446 C268,446 232,444 203,437 Z')}"/></g>
${probe}
<g class="only-a">${out}${echo(...P(260, 416))}${echo(...P(312, 402))}</g>
<path class="x-tool" d="${frame}" fill-rule="evenodd"/>
<path class="x-skin" d="${skinBand}"/>
<path class="x-soft" d="${fatPad}"/>
${lobules}
<path class="x-muscle" d="${muscle}"/>
${striae}
<path class="x-fascia" d="${fascia}"/>
${fibres}
<path class="x-bone" d="${boneLine}"/>
<g class="only-b">
  <ellipse class="x-heat" cx="${PX + 110}" cy="${PY + 222}" rx="80" ry="34"/>
  <path class="x-fault" d="${thick}"/>
  ${cross(92, 197)}${cross(92, 247)}
</g>
`,
};

export default scene;
