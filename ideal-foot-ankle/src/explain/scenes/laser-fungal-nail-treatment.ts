import type { XScene } from '../types';

/*
  A close-up slice across the right big toe through the middle of the nail, seen from the front of
  the toe, top of the toe up; the slice stops below the toe bone (dashed). Scale about 30 units per
  millimetre. Standard adult proportions: big toe about 22 mm wide at this level, big toenail about
  16 mm wide and curved from side to side, each edge tucked into a groove under a side fold of skin;
  the nail bed is a thin layer of skin between the nail and the toe bone (distal phalanx, about 10 mm
  wide here). A healthy big toenail is often under 2 mm thick; an infected one is drawn about 2.5 mm thick, with
  fungus and crumbly debris between it and the nail bed. Before a session a thick nail is usually
  trimmed and thinned. The handpiece is held above the nail and its light passes through the nail into
  the infected area beneath it, which most of these lasers heat.
*/
const lip = 'M200,700 C196,620 198,540 206,480 C212,420 220,372 236,346 C252,322 288,322 306,340 C311,345 313,347 312,349';
const lipR = 'M688,349 C687,347 689,345 694,340 C712,322 748,322 764,346 C780,372 788,420 794,480 C802,540 804,620 800,700';
const nailSides = 'C694,364 698,380 700,396 C680,384 590,374 500,374 C410,374 320,384 300,396 C302,380 306,364 312,346 Z';
const oldTop = 'M312,346 C370,314 440,298 500,298 C560,298 630,314 688,346';
const nailThick = `${oldTop} ${nailSides}`;
const nailThin = `M312,346 C380,326 440,322 500,322 C560,322 620,326 688,346 ${nailSides}`;
/** The edges of the nail, tucked into their grooves under the side folds of skin. */
const hiddenEdges =
  'M312,346 C300,350 280,366 262,392 L268,408 C276,404 288,399 300,396 M688,346 C700,350 720,366 738,392 L732,408 C724,404 712,399 700,396';
const debris =
  'M300,402 C360,384 430,376 500,376 C570,376 640,384 700,402 C690,408 676,404 664,410 C648,414 632,408 616,412 C596,416 578,410 560,413 C540,416 522,410 500,413 C480,416 462,410 442,413 C424,416 404,409 386,412 C366,415 350,408 334,411 C318,413 308,407 300,402 Z';
const spores = [
  [330, 396],
  [372, 388],
  [418, 384],
  [462, 380],
  [548, 381],
  [596, 385],
  [640, 392],
  [684, 398],
  [452, 418],
  [528, 419],
  [606, 418],
]
  .map(([x, y]) => `<circle class="x-fault" cx="${x}" cy="${y}" r="3.5"/>`)
  .join('');

const scene: XScene = {
  slug: 'laser-fungal-nail-treatment',
  kind: 'how',
  view: [-60, 80, 1120, 650],
  tile: [282, 176, 435, 290],
  viewName: 'a close-up slice across the big toe through the nail, seen from the front',
  states: { a: 'Before', b: 'During a session' },
  alt: {
    a: 'A slice across the big toe shows a thick, curved nail. Orange fungus and crumbly debris fill the space between the underside of the nail and the pink nail bed, above the toe bone.',
    b: 'The nail has been thinned, with a dashed line showing its old surface. A laser handpiece above the nail shines an azure cone of light through the nail into the fungus and nail bed beneath it, where rings mark the area being heated.',
  },
  labels: [
    { text: 'Nail', at: [330, 364], to: [180, 290], anchor: 'end' },
    { text: 'Fungus and debris', at: [400, 396], to: [180, 380], anchor: 'end' },
    { text: 'Nail fold', at: [762, 366], to: [850, 340] },
    { text: 'Nail bed', at: [690, 430], to: [850, 450] },
    { text: 'Toe bone', at: [620, 560], to: [850, 580] },
    { text: 'Thinned away', at: [420, 304], to: [180, 214], anchor: 'end', state: 'b' },
    { text: 'Laser handpiece', at: [548, 176], to: [640, 140], state: 'b' },
    { text: 'Light', at: [556, 290], to: [850, 240], state: 'b' },
  ],
  points: [
    { state: 'a', at: [620, 396], text: 'The fungus lives in the skin under the nail (the nail bed) and the underside of the nail, where crumbly debris builds up.' },
    { state: 'a', at: [500, 272], text: 'A thick nail shields the infected area. Thick nails are usually trimmed and thinned first so the light can reach it.' },
    { state: 'a', at: [676, 358], text: 'Other conditions can look like fungus, so a clipping of the nail is often sent to a lab first.' },
    { state: 'b', at: [500, 108], text: 'The laser handpiece is passed over each affected nail. Protective eyewear is usually worn, and most people do not need numbing medicine.' },
    { state: 'b', at: [500, 268], text: 'Its light passes through the nail to the skin under it, where the fungus lives. Most of these lasers heat that area, with the aim of damaging the fungus.' },
    { state: 'b', at: [614, 434], text: 'You will usually feel warmth, sometimes a brief hot or pinprick feeling. Say so if it gets too hot, and tell your podiatrist if your feet have reduced feeling.' },
    { state: 'b', at: [404, 346], text: 'The nail you see does not change. Any clearer nail grows in from the base over many months. Repeat sessions are common, results vary and fungus can return.' },
  ],
  sources: [
    'Bristow IR. The effectiveness of lasers in the treatment of onychomycosis: a systematic review. J Foot Ankle Res. 2014;7:34.',
    'Ledon JA, Savas J, Franca K, Chacon A, Nouri K. Laser and light therapy for onychomycosis: a systematic review. Lasers Med Sci. 2014;29(2):823-829.',
    'de Berker D. Nail anatomy. Clin Dermatol. 2013;31(5):509-515.',
  ],
  art: `
<path class="x-skin-fill" d="${lip} L262,392 L268,410 C320,384 410,374 500,374 C590,374 680,384 732,408 L738,392 L688,349 ${lipR.replace('M688,349', '')} Z"/>
<path class="x-bed" d="M268,410 C330,404 420,410 500,410 C580,410 670,404 732,410 L732,440 C650,446 580,452 500,452 C420,452 350,446 268,440 Z"/>
<path class="x-bone" d="M360,474 C400,462 600,462 640,474 C668,486 676,528 664,566 C650,604 580,618 500,618 C420,618 350,604 336,566 C324,528 332,486 360,474 Z"/>
<path class="x-marrow" d="M384,500 C430,490 570,490 616,500 C640,512 642,552 628,574 C610,594 560,600 500,600 C440,600 390,594 372,574 C358,552 360,512 384,500 Z"/>
<path class="x-fault" d="${debris}"/>
${spores}
<path class="x-nail only-a" d="${nailThick}"/>
<path class="x-nail only-b" d="${nailThin}"/>
<path class="x-cut only-b" d="${oldTop}"/>
<path class="x-skin-faint" d="${hiddenEdges}"/>
<path class="x-skin-line" d="${lip}"/>
<path class="x-skin-line" d="${lipR}"/>
<path class="x-cut" d="M200,700 L800,700"/>
<g class="only-b">
  <path class="x-tool" d="M478,222 L522,222 L572,322 L580,446 L420,446 L428,322 Z"/>
  <path class="x-tool" d="M452,-20 L548,-20 L548,170 C548,190 536,206 524,222 L476,222 C464,206 452,190 452,170 Z"/>
  <path class="x-tool" d="M452,134 L548,134 L548,152 L452,152 Z"/>
  <g>
    <path class="x-wave x-pulse" style="--wo:50% 100%" d="M480,424 A20,14 0 0 1 520,424"/>
    <path class="x-wave x-pulse" style="--wo:50% 100%" d="M466,428 A34,22 0 0 1 534,428"/>
    <path class="x-wave x-pulse" style="--wo:50% 100%" d="M452,432 A48,30 0 0 1 548,432"/>
  </g>
</g>
`,
};

export default scene;
