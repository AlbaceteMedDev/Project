import type { XScene } from '../types';

/*
  A block of tissue from the back of the right ankle, a few centimetres above the heel, cut straight
  across and drawn in an oblique view: the cut face toward the viewer, the skin surface on top (the
  patient lies face down for treatment). The Achilles tendon runs along the block, so the cut face
  shows it end-on. Cut face 600 units wide, about 40 mm: about 15 units per millimetre.
  Standard adult proportions, simplified: skin about 1.5 to 2 mm, fat under the skin about 3 mm,
  Achilles tendon about 14 mm wide and 5 to 6 mm thick at this level (its sore part marked orange),
  then the fat pad in front of the tendon (Kager's fat pad, trimmed) and the deep calf muscle.

  State b: a handheld laser held over the skin. Near-infrared light spreads out as it enters and
  weakens with depth, because each layer absorbs and scatters part of it (Ash et al. 2017); the
  nested shapes are drawn to show that, not to scale. The handpiece and beam are drawn schematically,
  not to the tissue scale, as the light shells are. Clinical evidence for laser treatment of sore
  tendons is mixed (Tumilty et al. 2010).
*/

const r1 = (n: number) => Math.round(n * 10) / 10;
const X0 = 180;
const X1 = 780;
const TOP = 330;
const BOT = 640;
const D: [number, number] = [170, -110]; // depth of the block, drawn up and to the right
/** Layer borders on the cut face (y), from the skin surface down. */
const SKIN = 356;
const FAT = 400;
const PAD = 590;
const T: [number, number] = [480, 446]; // centre of the tendon
const C = 480; // where the beam meets the skin, on the front edge

/** A band of the cut face between two depths. */
const band = (y0: number, y1: number) => `M${X0},${y0} L${X1},${y0} L${X1},${y1} L${X0},${y1} Z`;
/** The same band on the right-hand face of the block. */
const side = (y0: number, y1: number) =>
  `M${X1},${y0} L${X1 + D[0]},${y0 + D[1]} L${X1 + D[0]},${y1 + D[1]} L${X1},${y1} Z`;
const topFace = `M${X0},${TOP} L${X0 + D[0]},${TOP + D[1]} L${X1 + D[0]},${TOP + D[1]} L${X1},${TOP} Z`;
const tendon = `M${T[0] - 106},${T[1]} C${T[0] - 106},${T[1] - 30} ${T[0] - 60},${T[1] - 42} ${T[0]},${T[1] - 40} C${T[0] + 62},${T[1] - 42} ${T[0] + 106},${T[1] - 28} ${T[0] + 104},${T[1] + 2} C${T[0] + 102},${T[1] + 30} ${T[0] + 56},${T[1] + 40} ${T[0]},${T[1] + 38} C${T[0] - 58},${T[1] + 40} ${T[0] - 106},${T[1] + 30} ${T[0] - 106},${T[1]} Z`;
/** The sore, thickened part of the tendon (most of its cross-section here). */
const sore = `M${T[0] - 92},${T[1] + 2} C${T[0] - 92},${T[1] - 22} ${T[0] - 50},${T[1] - 32} ${T[0] + 4},${T[1] - 30} C${T[0] + 56},${T[1] - 32} ${T[0] + 92},${T[1] - 20} ${T[0] + 90},${T[1] + 4} C${T[0] + 88},${T[1] + 24} ${T[0] + 50},${T[1] + 30} ${T[0]},${T[1] + 28} C${T[0] - 50},${T[1] + 30} ${T[0] - 92},${T[1] + 24} ${T[0] - 92},${T[1] + 2} Z`;
/** Light in the tissue: nested half-ellipses under the entry point, so it is brightest near the skin. */
const glow = (rx: number, ry: number) => `M${C - rx},${TOP} A${rx},${ry} 0 0 0 ${C + rx},${TOP} Z`;
/** The lit spot on the skin surface behind the front edge (back half of a circle on the top face). */
const spot = (r: number) => {
  const u = [D[0] / 2 / 202.5, D[1] / 2 / 202.5];
  const pts = Array.from({ length: 13 }, (_, i) => {
    const t = (Math.PI * i) / 12;
    return `${r1(C + r * Math.cos(t) + r * Math.sin(t) * u[0])},${r1(TOP + r * Math.sin(t) * u[1])}`;
  });
  return `M${pts.join(' L')} Z`;
};
/** Handpiece: a pen-shaped body above the front edge of the skin, with a cable to the unit. */
const body = `M${C - 30},70 L${C + 30},70 L${C + 30},214 C${C + 30},230 ${C + 18},244 ${C + 14},252 L${C - 14},252 C${C - 18},244 ${C - 30},230 ${C - 30},214 Z`;
const nozzle = `M${C - 14},252 L${C + 14},252 L${C + 11},262 L${C - 11},262 Z`;
/** The cable, a thin band about 6 units wide (the centre line runs M480,70 C480,40 540,30 600,44). */
const cable = `M${C - 3},70 C${C - 3},37 ${C + 59},27 ${C + 120.7},41.1 L${C + 119.3},46.9 C${C + 61},33 ${C + 3},43 ${C + 3},70 Z`;
const beam = `M${C - 11},262 L${C + 11},262 L${C + 60},${TOP} L${C - 60},${TOP} Z`;

const scene: XScene = {
  slug: 'laser-therapy',
  kind: 'how',
  view: [-40, 20, 1040, 690],
  tile: [290, 215, 420, 280],
  viewName: 'a block of tissue from the back of the ankle, cut across, skin on top as when lying face down',
  states: { a: 'A sore tendon', b: 'During a session' },
  alt: {
    a: 'A block of tissue cut across: skin on top, a layer of fat, the Achilles tendon seen end-on and glowing orange, then a deep fat pad and the deep calf muscle.',
    b: 'A handheld laser above the skin shines a blue cone of light onto it. Inside the block the light spreads out in nested shells that are brightest near the skin and fainter deeper down, reaching the tendon.',
  },
  labels: [
    { text: 'Skin', at: [200, 343], to: [160, 336], anchor: 'end' },
    { text: 'Fat', at: [200, 380], to: [160, 388], anchor: 'end' },
    { text: 'Achilles tendon', at: [392, 446], to: [160, 452], anchor: 'end' },
    { text: 'Deep fat pad', at: [200, 540], to: [160, 546], anchor: 'end' },
    { text: 'Deep calf muscle', at: [200, 615], to: [160, 622], anchor: 'end' },
    { text: 'Handpiece', at: [510, 140], to: [570, 110], state: 'b' },
    { text: 'Light', at: [512, 296], to: [580, 196], state: 'b' },
  ],
  points: [
    { state: 'a', at: [606, 446], text: 'Here the Achilles tendon above the heel is sore. Laser therapy may be suggested for a tendon like this that has been slow to settle.' },
    { state: 'a', at: [300, 378], text: 'Skin and a layer of fat lie over the tendon, so light aimed at it has to pass through them first.' },
    { state: 'a', at: [700, 270], text: 'First the podiatrist examines the area and confirms the cause: laser therapy is aimed at easing symptoms and does not replace a diagnosis.' },
    { state: 'b', at: [420, 150], text: 'Everyone in the room wears protective eyewear. The handpiece is moved slowly over the bare skin, and most people feel gentle warmth. Say so if it feels hot.' },
    { state: 'b', at: [604, 300], text: 'The light is spread over the skin, not focused to cut. There are no needles and no incisions.' },
    { state: 'b', at: [660, 520], text: 'Each layer absorbs and scatters some light, so it fades with depth. Researchers think absorbed light may ease pain and inflammation for a time; this is still being studied.' },
    { state: 'b', at: [606, 446], text: 'Several sessions over a few weeks are typical, alongside stretching and strengthening. Results vary, and it does not repair a torn tendon.' },
  ],
  sources: [
    'Tumilty S, Munn J, McDonough S, et al. Low level laser treatment of tendinopathy: a systematic review with meta-analysis. Photomed Laser Surg. 2010;28(1):3-16.',
    'Ash C, Dubec M, Donne K, Bashford T. Effect of wavelength and beam width on penetration in light-tissue interaction using computational methods. Lasers Med Sci. 2017;32(8):1909-1918.',
  ],
  art: `
<path class="x-muscle" d="${side(PAD, BOT)}"/>
<path class="x-soft" d="${side(SKIN, PAD)}"/>
<path class="x-skin" d="${side(TOP, SKIN)}"/>
<path class="x-skin" d="${topFace}"/>
<path class="x-muscle" d="${band(PAD, BOT)}"/>
<path class="x-soft" d="${band(FAT, PAD)}"/>
<path class="x-soft" d="${band(SKIN, FAT)}"/>
<path class="x-skin" d="${band(TOP, SKIN)}"/>
<path class="x-tendon" d="${tendon}"/>
<g class="only-b">
  <path class="x-tool" d="${glow(196, 236)}"/>
  <path class="x-tool" d="${glow(160, 166)}"/>
  <path class="x-tool" d="${glow(120, 104)}"/>
  <path class="x-tool" d="${glow(80, 50)}"/>
</g>
<ellipse class="x-heat" cx="${T[0]}" cy="${T[1]}" rx="120" ry="52"/>
<path class="x-fault" d="${sore}"/>
<g class="only-b">
  <path class="x-tool" d="${spot(60)}"/>
  <path class="x-tool" d="${beam}"/>
  <path class="x-tool" d="${body}"/>
  <path class="x-tool" d="${nozzle}"/>
  <path class="x-tool" d="${cable}"/>
</g>
`,
};

export default scene;
