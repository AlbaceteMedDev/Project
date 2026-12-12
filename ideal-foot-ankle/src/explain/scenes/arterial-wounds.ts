import { medial as m } from '../geometry.ts';
import type { XScene } from '../types';

/*
  The whole right leg from the inner side, lying on the back on a bed: hip on the left, toes pointing
  up on the right. Everything is drawn in the shared medial frame (a standing right foot from the inner
  side, about 31 units per centimetre, floor at y = 470) and then turned a quarter turn and scaled by
  0.42, so the foot is the shared drawing and the leg above it continues it at the same scale
  (about 13 units per centimetre on screen).
  Adult proportions: shin bone (tibia) about 37 cm from knee joint to ankle joint, thigh bone (femur)
  about 45 cm; thigh about 18 cm front to back at the groin, knee about 11 cm, calf about 11 cm.
  Arteries: the femoral artery enters the thigh at the groin in front of the hip, runs down the inner
  thigh and passes behind the thigh bone just above the knee to become the popliteal artery. Below the
  knee it divides: the anterior tibial artery passes forward between the two leg bones (here behind the
  shin bone, so drawn under it) and continues on the top of the foot as the dorsalis pedis; the
  posterior tibial artery runs deep in the calf, behind the inner ankle bone and along the sole to the
  big toe. The deep artery of the thigh (profunda femoris) branches off near the groin.
*/
const S = 0.42;
const TX = 1000;
const TY = 560;
const r1 = (n: number) => Math.round(n * 10) / 10;
/** Standing medial frame to the lying-down screen frame. */
const P = (x: number, y: number): [number, number] => [r1(TX + S * y), r1(TY - S * x)];
const tp = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, a: string, b: string) => P(+a, +b).join(','));

// The foot part of the shared skin outline, from the back of the leg at the cut round to the front.
const footSkin = m.skinLine.slice(m.skinLine.indexOf('C'));
const legSkin =
  'M112,-2150 C112,-1700 113,-1350 116,-1150 C120,-1050 142,-990 142,-940 C142,-890 120,-840 116,-780 ' +
  'C114,-600 114,-420 118,-330 C126,-220 158,-100 165,0 ' +
  footSkin +
  ' C428,-200 427,-500 432,-700 C436,-780 440,-830 448,-860 C462,-905 486,-930 500,-955 ' +
  'C512,-990 514,-1060 502,-1100 C492,-1140 500,-1220 520,-1320 C560,-1550 640,-1850 680,-2150';
const femur =
  'M335,-2150 L428,-2150 C434,-1900 440,-1600 432,-1350 C428,-1230 430,-1130 432,-1080 C436,-1030 428,-975 398,-950 ' +
  'C360,-938 300,-938 268,-952 C238,-966 226,-1004 236,-1036 C250,-1076 300,-1140 330,-1260 C340,-1500 336,-1900 335,-2150 Z';
const patella =
  'M440,-1092 C462,-1100 496,-1090 502,-1050 C506,-1010 494,-975 474,-960 C458,-952 440,-960 434,-985 C428,-1020 428,-1070 440,-1092 Z';
const patellarTendon =
  'M450,-962 C462,-955 476,-952 482,-958 C476,-920 462,-885 452,-862 L440,-866 C444,-900 448,-930 450,-962 Z';
const tibia =
  'M250,-925 C300,-940 380,-942 432,-928 C442,-910 450,-878 446,-852 C426,-780 410,-500 405,0 ' +
  'C406,90 412,160 428,205 C432,216 424,224 412,222 C405,232 398,250 382,262 C364,273 338,270 325,258 ' +
  'C312,246 305,228 300,214 C293,170 296,80 300,0 C304,-300 312,-600 300,-780 C288,-860 266,-900 250,-925 Z';
const fibula =
  'M232,-860 C236,-892 278,-894 286,-864 C292,-842 286,-818 280,-802 C276,-500 284,-200 300,120 ' +
  'C312,180 322,250 306,298 C292,318 262,312 252,290 C242,250 250,170 262,110 C262,-200 256,-500 240,-802 ' +
  'C230,-822 228,-842 232,-860 Z';
// Calf muscle: the two heads of the gastrocnemius arise from the back of the thigh bone's condyles,
// above the knee joint (y about -940), and the soleus joins below; together they end in the Achilles.
const calfMuscle =
  'M160,-1000 C186,-1020 218,-1030 238,-1018 C250,-996 250,-960 258,-920 C268,-880 284,-856 292,-830 ' +
  'C302,-700 296,-500 270,-330 C255,-250 235,-190 215,-150 L190,-150 ' +
  'C160,-200 130,-300 122,-400 C116,-560 120,-780 146,-900 C150,-940 152,-975 160,-1000 Z';
const achilles =
  'M192,-160 L222,-160 C220,-80 222,-30 222,0 C214,90 200,190 188,250 C180,290 172,320 166,368 L146,362 ' +
  'C146,330 150,295 158,250 C166,190 172,90 178,0 C182,-50 186,-110 192,-160 Z';
const kneeCartilage = 'M262,-934 C320,-944 390,-944 428,-934';

// Arteries.
const femoral =
  'M592,-2150 C584,-2020 548,-1820 510,-1680 C478,-1560 460,-1440 430,-1340 C400,-1250 300,-1170 250,-1090 ' +
  'C226,-1040 216,-930 224,-830';
const profunda = 'M582,-2040 C548,-1990 470,-1930 420,-1820 C392,-1740 372,-1640 350,-1520';
const anteriorTibial =
  'M224,-830 C262,-828 318,-822 336,-760 C348,-600 356,-300 364,-60 C370,60 398,160 440,204 ' +
  'C470,232 520,258 600,282 C640,296 680,318 720,340 C760,362 800,384 850,398';
const posteriorTibial =
  'M224,-830 C228,-700 236,-450 244,-200 C250,-60 256,100 266,190 C274,248 292,292 326,326 ' +
  'C370,362 430,386 500,398 C580,410 680,420 760,436 C806,445 852,451 886,449';

// Plaque in the femoral artery in the lower thigh, and the magnified view above the thigh.
const [px, py] = P(462, -1468);
const lens = { x0: 220, x1: 620, y0: 58, y1: 226, top: 106, bot: 178 };
const lensBox = `M${lens.x0 + 24},${lens.y0} L${lens.x1 - 24},${lens.y0} C${lens.x1 - 10},${lens.y0} ${lens.x1},${lens.y0 + 10} ${lens.x1},${lens.y0 + 24} L${lens.x1},${lens.y1 - 24} C${lens.x1},${lens.y1 - 10} ${lens.x1 - 10},${lens.y1} ${lens.x1 - 24},${lens.y1} L${lens.x0 + 24},${lens.y1} C${lens.x0 + 10},${lens.y1} ${lens.x0},${lens.y1 - 10} ${lens.x0},${lens.y1 - 24} L${lens.x0},${lens.y0 + 24} C${lens.x0},${lens.y0 + 10} ${lens.x0 + 10},${lens.y0} ${lens.x0 + 24},${lens.y0} Z`;
const mid = (lens.top + lens.bot) / 2;

// The sore on the pulp of the big toe's tip, inside the skin outline: round and sharp-edged
// (punched out), about 50 by 38 standing units (1.6 by 1.2 cm).
const SORE = { cx: 916, cy: 444, rx: 25, ry: 19 };
const sore =
  `M${SORE.cx - SORE.rx},${SORE.cy} C${SORE.cx - SORE.rx},${SORE.cy - 13} ${SORE.cx - 14},${SORE.cy - SORE.ry} ${SORE.cx},${SORE.cy - SORE.ry} ` +
  `C${SORE.cx + 15},${SORE.cy - SORE.ry} ${SORE.cx + SORE.rx},${SORE.cy - 11} ${SORE.cx + SORE.rx},${SORE.cy} ` +
  `C${SORE.cx + SORE.rx},${SORE.cy + 12} ${SORE.cx + 14},${SORE.cy + SORE.ry} ${SORE.cx},${SORE.cy + SORE.ry} ` +
  `C${SORE.cx - 14},${SORE.cy + SORE.ry} ${SORE.cx - SORE.rx},${SORE.cy + 13} ${SORE.cx - SORE.rx},${SORE.cy} Z`;
const [sx, sy] = P(SORE.cx, SORE.cy);
/** The rim of the sore facing up and towards the toe tip (screen up-right), away from marker 4. */
const soreRim = P(SORE.cx + SORE.rx * 0.72, SORE.cy + SORE.ry * 0.69);
// The femoral artery slopes down about 12 degrees on screen at the plaque.
const PLAQUE_ROT = 12;

const scene: XScene = {
  slug: 'arterial-wounds',
  kind: 'inside',
  view: [-10, 30, 1350, 620],
  tile: [165, 55, 510, 340],
  // The magnified artery in its rounded box.
  panels: [{ frame: [lens.x0 - 4, lens.y0 - 4, lens.x1 - lens.x0 + 8, lens.y1 - lens.y0 + 8], picture: [lens.x0, lens.y0, lens.x1 - lens.x0, lens.y1 - lens.y0] }],
  viewName: 'the right leg from the inner side, lying on the back, skin see-through',
  states: { a: 'Healthy', b: 'Narrowed artery' },
  alt: {
    a: 'A right leg lying on its back, seen from the inner side. The femoral artery runs down the thigh and behind the knee, then divides into smaller arteries that reach the top and the sole of the foot and the toes. Arrows show blood flowing all the way to the toes; a magnified view shows the artery smooth and wide open inside.',
    b: 'Plaque, glowing orange, narrows the femoral artery in the lower thigh; the magnified view shows it nearly closing the inside of the artery. Past the narrowing only a short flow arrow is left in the calf, and a round sore glows orange on the pad of the big toe tip.',
  },
  labels: [
    { text: 'Femoral artery', at: P(566, -1930), to: [236, 262], anchor: 'end' },
    { text: 'Thigh bone (femur)', at: P(385, -1750), to: [265, 590], anchor: 'middle' },
    { text: 'Kneecap', at: P(470, -1025), to: [600, 286], anchor: 'start' },
    { text: 'Knee artery (popliteal)', at: P(227, -1000), to: [560, 634], anchor: 'middle' },
    { text: 'Shin bone (tibia)', at: P(395, -600), to: [790, 590], anchor: 'middle' },
    { text: 'Calf arteries', at: P(241, -340), to: [960, 634], anchor: 'middle' },
    { text: 'Artery on top of the foot', at: P(600, 282), to: [1030, 214], anchor: 'end' },
    { text: 'Inside the artery, magnified', at: [lens.x1 - 22, lens.top], to: [650, 104], anchor: 'start', state: 'a' },
    { text: 'Plaque', at: [470, lens.top + 18], to: [650, 104], anchor: 'start', state: 'b' },
    { text: 'Sore', at: soreRim, to: [1250, 116], anchor: 'start', state: 'b' },
  ],
  points: [
    { state: 'a', at: P(600, -1730), text: 'The femoral artery carries blood from the heart down the thigh.' },
    { state: 'a', at: P(165, -830), text: 'Behind the knee it divides into smaller arteries that run down the calf to the top and the sole of the foot.' },
    { state: 'a', at: P(890, 320), text: 'Blood reaches all the way to the toes, bringing what the skin needs to repair a small nick or blister.' },
    { state: 'b', at: [420, lens.y1 - 4], text: 'In peripheral artery disease, a waxy buildup called plaque narrows or blocks the arteries that carry blood to the legs and feet.' },
    { state: 'b', at: P(165, -830), text: 'Less blood gets past the narrowing. Walking can bring on aching or cramping in the legs that eases with rest, but often there are no leg symptoms, or unusual ones.' },
    { state: 'b', at: P(700, 560), text: 'The far end of the foot gets the least. The skin can be cool, pale or bluish, and the foot can hurt even at rest; with diabetes these signs can be missing.' },
    { state: 'b', at: P(1000, 360), text: 'A small injury there can become a sore that does not heal: often at a toe tip or over a bony spot, with a pale, dry base.' },
  ],
  sources: [
    'Grey JE, Harding KG, Enoch S. Venous and arterial leg ulcers. BMJ. 2006;332(7537):347-350.',
    'National Heart, Lung, and Blood Institute. Peripheral artery disease: symptoms. nhlbi.nih.gov/health/peripheral-artery-disease/symptoms.',
    'Schaper NC, van Netten JJ, Apelqvist J, et al. Practical guidelines on the prevention and management of diabetes-related foot disease (IWGDF 2023 update). Diabetes Metab Res Rev. 2024;40(3):e3657.',
  ],
  art: `
<path class="x-ground" d="M-10,514 L1350,514"/>
<path class="x-skin-fill" d="${tp(legSkin)} Z"/>
<path class="x-skin-line" d="${tp(legSkin)}"/>
<path class="x-cut" d="${tp('M112,-2150 L680,-2150')}"/>
<path class="x-artery" d="${tp(profunda)}"/>
<path class="x-artery" d="${tp(anteriorTibial)}"/>
<path class="x-bone" d="${tp(femur)}"/>
<path class="x-bone-far" d="${tp(fibula)}"/>
<path class="x-bone" d="${tp(tibia)}"/>
<path class="x-cart" d="${tp(kneeCartilage)}"/>
<path class="x-cart" d="${tp(m.ankleCartilage)}"/>
<path class="x-bone" d="${tp(patella)}"/>
<path class="x-tendon" d="${tp(patellarTendon)}"/>
<path class="x-bone" d="${tp(m.calcaneus)}"/>
<path class="x-bone" d="${tp(m.talus)}"/>
<path class="x-bone" d="${tp(m.navicular)}"/>
<path class="x-bone" d="${tp(m.medialCuneiform)}"/>
<path class="x-bone" d="${tp(m.metatarsal1)}"/>
<path class="x-bone" d="${tp(m.proximalPhalanx1)}"/>
<path class="x-bone" d="${tp(m.distalPhalanx1)}"/>
<path class="x-nail" d="${tp(m.nail)}"/>
<path class="x-artery" d="${tp(posteriorTibial)}"/>
<path class="x-muscle" d="${tp(calfMuscle)}"/>
<path class="x-tendon" d="${tp(achilles)}"/>
<path class="x-artery" d="${tp(femoral)}"/>
<path class="x-arrow" d="M${P(640, -2080).join(',')} L${P(604, -1880).join(',')}"/>
<g class="only-a">
  <path class="x-arrow" d="M${P(190, -700).join(',')} L${P(196, -470).join(',')}"/>
  <path class="x-arrow" d="M${P(470, 168).join(',')} L${P(580, 222).join(',')}"/>
  <path class="x-arrow" d="M${P(720, 506).join(',')} L${P(860, 506).join(',')}"/>
</g>
<circle class="x-cut" cx="${px}" cy="${py}" r="24"/>
<path class="x-cut" d="M${px - 14},${py - 20} L${lens.x0 + 70},${lens.y1} M${px + 14},${py - 20} L${lens.x1 - 70},${lens.y1}"/>
<path class="x-cut" d="${lensBox}"/>
<path class="x-artery" d="M${lens.x0 + 22},${lens.top} L${lens.x1 - 22},${lens.top} M${lens.x0 + 22},${lens.bot} L${lens.x1 - 22},${lens.bot}"/>
<g class="only-a">
  <path class="x-arrow" d="M262,${mid} L336,${mid}"/>
  <path class="x-arrow" d="M384,${mid} L458,${mid}"/>
  <path class="x-arrow" d="M506,${mid} L580,${mid}"/>
</g>
<g class="only-b">
  <path class="x-arrow" d="M${P(190, -700).join(',')} L${P(193, -585).join(',')}"/>
  <ellipse class="x-heat" cx="${px}" cy="${py}" rx="34" ry="22" transform="rotate(${PLAQUE_ROT} ${px} ${py})"/>
  <path class="x-fault" transform="rotate(${PLAQUE_ROT} ${px} ${py})" d="M${px - 16},${py - 6} C${px - 6},${py - 10} ${px + 6},${py - 10} ${px + 16},${py - 6} L${px + 16},${py + 6} C${px + 6},${py + 10} ${px - 6},${py + 10} ${px - 16},${py + 6} Z"/>
  <ellipse class="x-heat" cx="444" cy="${mid}" rx="110" ry="40"/>
  <path class="x-fault" d="M318,${lens.top + 3} C366,${lens.top + 4} 396,${mid + 14} 444,${mid + 15} C492,${mid + 16} 520,${lens.top + 4} 570,${lens.top + 3} Z"/>
  <path class="x-fault" d="M374,${lens.bot - 3} C408,${lens.bot - 4} 420,${mid + 26} 450,${mid + 25} C480,${mid + 24} 490,${lens.bot - 4} 522,${lens.bot - 3} Z"/>
  <path class="x-arrow" d="M256,${mid} L316,${mid}"/>
  <path class="x-arrow" d="M572,${mid + 20} L598,${mid + 20}"/>
  <ellipse class="x-heat" cx="${sx}" cy="${sy}" rx="36" ry="40"/>
  <path class="x-fault" d="${tp(sore)}"/>
</g>
`,
};

export default scene;
