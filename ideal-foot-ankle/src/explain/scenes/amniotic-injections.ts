import type { XScene } from '../types';

/*
  A slice straight across the bottom of the right heel, through the bony bump on the underside of
  the heel bone where the plantar fascia starts (the medial process of the calcaneal tuberosity),
  seen from behind: the inner side of the foot is on the left. Only the lower 7 cm of the heel is
  shown; the cut runs across the top. Scale about 60 units per centimetre, standard adult sizes:
  heel about 7.5 cm wide at this level, heel bone about 3.6 cm wide, fat pad under the bone about
  1.8 cm deep, plantar fascia about 3 mm thick (thickened to about 6 mm here, as in long-lasting
  plantar fasciitis; McMillan et al. 2009).

  Order from the bone down: the inner (medial) bump of the heel bone, where the fascia and the short
  muscles of the sole start; the big-toe muscle (abductor hallucis) along the inner side; the
  little-toe muscle (abductor digiti minimi) under the outer bump; the plantar fascia; the heel's fat
  pad in small fat-filled pockets; skin. The plantar fascia is thickest in its central part, under the
  short muscles; it thins toward each side and wraps under the big-toe muscle (medial band) and the
  little-toe muscle (lateral band). The needle comes in from the inner side of the heel, the usual route
  to the start of the fascia.

  The statements that the product is not a stem cell treatment and that the FDA has not approved any
  amniotic product for these uses repeat the service page's own wording; the sources below cover the
  anatomy, the research and the thickened fascia.
*/

const r1 = (n: number) => Math.round(n * 10) / 10;

const skin =
  'M345,100 C338,170 326,230 327,290 C328,372 352,440 410,478 C460,506 650,508 704,478 C764,442 788,372 788,290 C788,230 778,170 770,100';
const skinFill = `${skin} Z`;
const calcaneus =
  'M468,100 C472,150 466,196 456,238 C444,290 442,344 476,384 C494,396 522,393 534,382 C552,368 584,366 604,372 C622,378 644,382 658,370 C682,342 684,292 674,244 C664,200 658,150 662,100 Z';
const abductorHallucis =
  'M452,240 C420,244 380,264 364,302 C352,340 368,378 406,392 C426,398 448,398 472,390 C446,362 440,312 452,240 Z';
const abductorDigitiMinimi =
  'M680,300 C708,310 744,330 754,358 C760,380 734,394 704,396 C684,396 668,390 658,378 C674,358 680,332 680,300 Z';
const flexorBrevis = 'M534,382 C552,368 584,366 604,372 C622,378 640,382 652,384 L652,392 C610,392 560,394 520,396 Z';
// Plantar fascia: thick central part under the short muscles, tapering into a thin medial band under the
// big-toe muscle and a thin lateral band under the little-toe muscle. Thick and sore where it starts on
// the inner bump.
const fascia =
  'M370,380 C384,390 404,398 430,400 C470,402 520,400 560,398 C620,396 670,394 704,398 C724,398 744,390 760,374 ' +
  'C746,396 724,404 700,404 C660,408 600,412 560,412 C510,412 470,410 440,406 C410,404 386,396 370,380 Z';
const faultFascia = 'M448,384 C468,392 500,396 540,396 C560,396 574,398 580,402 C574,412 556,416 532,418 C496,420 466,418 446,412 C440,404 442,392 448,384 Z';
const fatPad =
  'M370,400 C420,404 600,410 726,400 C716,446 700,470 680,484 C640,500 470,500 430,484 C400,466 380,436 370,400 Z';
// Fibrous walls of the fat pad's pockets.
const septa = [
  'M420,418 C430,440 436,462 446,486',
  'M470,420 C476,444 480,468 486,494',
  'M530,420 C532,446 534,470 536,498',
  'M590,418 C590,444 590,470 588,498',
  'M646,414 C642,440 638,466 632,494',
  'M700,410 C692,432 684,456 674,484',
  'M392,440 C440,446 500,452 560,452 C620,452 680,446 716,440',
]
  .map((d) => `<path class="x-soft" d="${d}"/>`)
  .join('');

// Syringe drawn level, pointing right with its tip at T, then turned so it rises toward the tip.
const T: [number, number] = [486, 404];
const ANG = -10;
const [tx, ty] = T;
const syringe = `
<g transform="rotate(${ANG} ${tx} ${ty})">
  <path class="x-tool" d="M${tx},${ty} L${tx - 170},${ty - 3} L${tx - 170},${ty + 3} Z"/>
  <path class="x-tool" d="M${tx - 170},${ty - 8} L${tx - 186},${ty - 12} L${tx - 186},${ty + 12} L${tx - 170},${ty + 8} Z"/>
  <path class="x-tool" d="M${tx - 186},${ty - 24} L${tx - 356},${ty - 24} L${tx - 356},${ty + 24} L${tx - 186},${ty + 24} Z"/>
  <path class="x-tool" d="M${tx - 364},${ty - 34} L${tx - 356},${ty - 34} L${tx - 356},${ty + 34} L${tx - 364},${ty + 34} Z"/>
  <path class="x-tool" d="M${tx - 300},${ty - 4} L${tx - 420},${ty - 4} L${tx - 420},${ty + 4} L${tx - 300},${ty + 4} Z"/>
  <path class="x-tool" d="M${tx - 300},${ty - 20} L${tx - 292},${ty - 20} L${tx - 292},${ty + 20} L${tx - 300},${ty + 20} Z"/>
  <path class="x-tool" d="M${tx - 420},${ty - 26} L${tx - 428},${ty - 26} L${tx - 428},${ty + 26} L${tx - 420},${ty + 26} Z"/>
  ${Array.from({ length: 18 }, (_, i) => {
    const x = tx - 196 - (i % 9) * 10 - (i > 8 ? 5 : 0);
    const y = ty + (i > 8 ? 8 : -8) + ((i * 7) % 5) - 2;
    return `<circle class="x-tool" cx="${x}" cy="${y}" r="2.6"/>`;
  }).join('')}
</g>`;
/** Where a point a distance d behind the tip ends up after the turn. */
const along = (d: number): [number, number] => {
  const a = (ANG * Math.PI) / 180;
  return [r1(tx - d * Math.cos(a)), r1(ty - d * Math.sin(a))];
};
// Product spread round the start of the fascia.
const spread = [
  [470, 392], [482, 384], [498, 390], [510, 398], [494, 404], [478, 410], [462, 404], [506, 412], [522, 392],
  [488, 420], [468, 420], [454, 394], [516, 380], [530, 404], [500, 378],
]
  .map(([x, y]) => `<circle class="x-tool" cx="${x}" cy="${y}" r="3.2"/>`)
  .join('');

const scene: XScene = {
  slug: 'amniotic-injections',
  kind: 'how',
  view: [0, 50, 1100, 540],
  tile: [290, 290, 390, 260],
  viewName: 'a slice across the bottom of the right heel, seen from behind, inner side on the left',
  states: { a: 'Before', b: 'During the injection' },
  alt: {
    a: 'A slice across the heel shows the heel bone, the muscles beside and below it, and the thick fat pad above the skin of the sole. The plantar fascia runs across under the bone and glows orange, thickened, where it starts on the inner bump of the heel bone.',
    b: 'A syringe of processed amniotic product comes in from the inner side of the heel, and its needle tip rests at the sore start of the fascia, with small dots of product spread around it.',
  },
  labels: [
    { text: 'Heel bone (calcaneus)', at: [600, 220], to: [800, 170] },
    { text: 'Plantar fascia', at: [698, 400], to: [800, 330] },
    { text: 'Fat pad', at: [620, 470], to: [800, 430] },
    { text: 'Outer side', at: [786, 300], to: [800, 250] },
    { text: 'Inner side', at: [328, 250], to: [300, 140], anchor: 'end' },
    { text: 'Big toe muscle', at: [400, 320], to: [300, 240], anchor: 'end', state: 'a' },
    { text: 'Amniotic product', at: along(250), to: [210, 560], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [515, 436], text: 'In long-lasting plantar fasciitis, the band under the heel (plantar fascia) is thickened and sore where it starts on the heel bone.' },
    { state: 'a', at: [560, 250], text: 'An amniotic injection is generally considered only after stretching, supportive shoes, orthotics and guided exercises have had a fair trial.' },
    { state: 'b', at: along(300), text: 'The product is made from the membrane around a baby, donated after a birth, then tested and processed. It is not a stem cell treatment.' },
    { state: 'b', at: along(120), text: 'After the skin is cleaned, and numbed if needed, it is injected into or around the sore tissue. Ultrasound may be used to guide the needle.' },
    { state: 'b', at: [542, 428], text: 'The tissue holds natural proteins (growth factors) involved in healing. Whether injecting them eases pain is still being studied; they have not been shown to regrow tissue.' },
    { state: 'b', at: [560, 250], text: 'Studies so far are small and results vary. The FDA has not approved any amniotic product as a treatment for heel pain, tendon problems or arthritis.' },
  ],
  sources: [
    'Zelen CM, Poka A, Andrews J. Prospective, randomized, blinded, comparative study of injectable micronized dehydrated amniotic/chorionic membrane allograft for plantar fasciitis: a feasibility study. Foot Ankle Int. 2013;34(10):1332-1339.',
    'Riboh JC, Saltzman BM, Yanke AB, Cole BJ. Human amniotic membrane-derived products in sports medicine: basic science, early results, and potential clinical applications. Am J Sports Med. 2016;44(9):2425-2434.',
    'McMillan AM, Landorf KB, Barrett JT, Menz HB, Bird AR. Diagnostic imaging for chronic plantar heel pain: a systematic review and meta-analysis. J Foot Ankle Res. 2009;2:32.',
  ],
  art: `
<path class="x-skin-fill" d="${skinFill}"/>
<path class="x-soft" d="${fatPad}"/>
${septa}
<path class="x-muscle" d="${abductorHallucis}"/>
<path class="x-muscle" d="${abductorDigitiMinimi}"/>
<path class="x-muscle" d="${flexorBrevis}"/>
<path class="x-bone" d="${calcaneus}"/>
<path class="x-marrow" d="M486,130 C500,220 500,300 498,360 M640,130 C626,220 622,300 632,350 M520,170 C560,220 600,220 636,180"/>
<path class="x-fascia" d="${fascia}"/>
<ellipse class="x-heat" cx="500" cy="404" rx="70" ry="30"/>
<path class="x-fault" d="${faultFascia}"/>
<path class="x-skin-line" d="${skin}"/>
<path class="x-cut" d="M345,100 L770,100"/>
<g class="only-b">
  ${spread}
  ${syringe}
</g>
`,
};

export default scene;
