import type { XScene } from '../types';

/*
  A lengthwise slice down the middle of the right big toe, seen from the inner side: toe tip to the
  right, top of the toe up. Scale about 16 units per millimetre. Standard adult proportions: distal
  phalanx of the big toe about 23 mm long and 10 mm tall at its base; nail plate about 1.5 mm thick,
  about 25 mm long, of which the last 6 mm hide under the fold of skin at the base. The nail root
  (matrix) sits under that fold, just beyond where the toe-lifting tendon attaches to the bone; the
  nail bed holds the nail to the bone; the skin under the free edge (hyponychium) seals the space
  beneath the nail at the tip. The most common fungal infection enters there and spreads back along
  the nail bed (distal subungual onychomycosis).
*/
const tipSkin =
  'M770,262 C788,270 806,282 814,306 C822,336 822,380 808,420 C792,462 760,494 716,514 C660,538 580,546 500,544 C440,542 400,536 372,528 C340,520 300,522 260,524 C220,526 190,528 170,528';
const topSkin = 'M170,206 C240,204 300,200 340,198 C400,196 456,202 484,214 C496,220 500,228 494,234';

const scene: XScene = {
  slug: 'fungal-nails',
  kind: 'inside',
  view: [150, 80, 990, 490],
  tile: [560, 140, 300, 200],
  viewName: 'a lengthwise slice through the tip of the right big toe, seen from the inner side',
  states: { a: 'Healthy', b: 'Fungal nail' },
  alt: {
    a: 'A thin nail lies flat on the pink nail bed over the toe bone. Its root is tucked under a fold of skin at the base, sealed by the cuticle, and the skin under the tip of the nail closes the space beneath it.',
    b: 'Orange-yellow debris has built up under the tip of the nail and spreads back along the nail bed toward the root. The nail is lifted, thick and ragged at its edge.',
  },
  labels: [
    { text: 'Nail root (matrix)', at: [450, 266], to: [400, 125], anchor: 'end' },
    { text: 'Cuticle', at: [506, 230], to: [500, 125], anchor: 'middle' },
    { text: 'Nail', at: [592, 248], to: [600, 125], anchor: 'middle' },
    { text: 'Thick, crumbly nail', at: [776, 206], to: [870, 175], state: 'b' },
    { text: 'Fungus and debris', at: [764, 258], to: [870, 255], state: 'b' },
    { text: 'Nail bed', at: [700, 292], to: [870, 335] },
    { text: 'Toe bone', at: [620, 340], to: [870, 415] },
  ],
  points: [
    { state: 'a', at: [452, 312], text: 'New nail is made at the root (matrix), hidden under the fold of skin at the base, and slides forward over the nail bed.' },
    { state: 'a', at: [534, 202], text: 'The cuticle seals the gap where the nail comes out from under the fold of skin.' },
    { state: 'a', at: [818, 296], text: 'At the tip, the skin under the free edge of the nail (hyponychium) seals the space beneath it.' },
    { state: 'b', at: [830, 312], text: 'Fungus, often the same kind that causes athlete’s foot, gets in under the tip of the nail and works its way back toward the root.' },
    { state: 'b', at: [722, 300], text: 'Chalky debris builds up under the nail and lifts it away from the skin beneath it.' },
    { state: 'b', at: [744, 176], text: 'The nail turns yellow, white or brown, thickens, and becomes brittle and crumbly at the edge. A thick nail can press in a shoe.' },
    { state: 'b', at: [452, 312], text: 'Clear nail can only grow in from the root, and toenails grow slowly, so a treated nail takes many months to grow out.' },
  ],
  sources: [
    'Elewski BE. Onychomycosis: pathogenesis, diagnosis, and management. Clin Microbiol Rev. 1998;11(3):415-429.',
    'de Berker D. Nail anatomy. Clin Dermatol. 2013;31(5):509-515.',
    'Westerberg DP, Voyack MJ. Onychomycosis: current trends in diagnosis and treatment. Am Fam Physician. 2013;88(11):762-770.',
  ],
  art: `
<path class="x-skin-fill" d="${topSkin} L600,240 L720,250 ${tipSkin.replace('M', 'L')} Z"/>
<path class="x-skin-line" d="${topSkin}"/>
<path class="x-skin-line" d="${tipSkin}"/>
<path class="x-cut" d="M170,206 L170,528"/>
<path class="x-soft" d="M380,470 C440,440 520,404 600,396 C660,392 700,396 730,380 C760,362 780,330 786,300 C806,320 814,370 800,416 C784,458 752,488 708,506 C650,528 570,534 500,532 C450,530 410,522 388,510 C372,500 370,480 380,470 Z"/>
<path class="x-tendon" d="M170,218 C230,218 290,222 330,232 C356,240 378,254 396,268 L386,276 C368,264 346,256 322,252 C280,244 230,240 170,240 Z"/>
<path class="x-tendon" d="M170,432 C240,434 300,440 340,444 C370,446 396,440 416,428 L424,438 C400,454 370,462 340,462 C300,462 240,456 170,454 Z"/>
<path class="x-bone" d="M170,300 C220,298 250,294 268,290 C300,282 330,292 342,318 C352,342 350,372 340,396 C328,424 296,432 268,424 C250,420 220,414 170,412 Z"/>
<path class="x-cart" d="M300,285 C330,294 350,330 348,360 C346,392 330,418 300,427"/>
<path class="x-bone" d="M356,274 C366,264 388,262 404,270 C444,284 500,292 560,294 C620,296 670,300 704,308 C724,314 732,338 724,358 C716,376 698,384 676,384 C640,384 610,380 580,378 C520,376 470,392 430,412 C410,422 384,430 362,426 C356,404 366,376 366,350 C366,326 356,300 356,274 Z"/>
<path class="x-cart" d="M358,280 C366,302 368,330 367,352 C367,380 364,404 362,420"/>
<path class="x-marrow" d="M400,350 C480,336 600,334 690,340"/>
<path class="x-bed" d="M520,262 C600,266 700,272 772,276 C774,284 768,296 756,302 C740,306 720,308 704,308 C670,300 620,296 560,294 C540,292 524,290 520,290 Z"/>
<path class="x-bed" d="M398,250 C412,256 440,260 480,262 C500,263 515,263 525,263 L525,291 C500,290 460,286 432,282 C412,278 402,270 398,260 Z"/>
<path class="x-bed" d="M398,250 C412,256 440,260 480,262 C500,263 515,263 525,263 L525,291 C500,290 460,286 432,282 C412,278 402,270 398,260 Z"/>
<path class="x-nail only-a" d="M398,240 C430,236 470,232 500,232 C580,234 680,242 740,250 C768,254 784,258 790,262 C792,268 790,274 782,276 C760,274 730,272 700,270 C620,266 540,262 480,260 C440,258 412,254 398,246 Z"/>
<path class="x-skin" d="M486,226 C500,228 520,230 536,234 C522,236 506,236 494,236 Z"/>
<g class="only-b">
  <ellipse class="x-heat" cx="730" cy="236" rx="96" ry="44"/>
  <path class="x-fault" d="M560,262 C620,262 680,256 730,248 C756,244 776,240 792,240 L800,248 L792,256 L802,264 L790,272 L778,279 C756,277 728,274 700,272 C640,268 590,265 560,263 Z"/>
  <path class="x-nail" d="M398,240 C430,236 470,232 500,232 C560,232 612,228 662,220 C712,212 752,198 784,192 L794,200 L786,208 L798,216 L788,224 L798,232 L784,240 C752,242 712,248 664,254 C604,260 540,262 480,260 C440,258 412,254 398,246 Z"/>
  <path class="x-nail" d="M808,226 L820,222 L822,232 L810,234 Z"/>
  <path class="x-nail" d="M812,246 L824,248 L818,256 Z"/>
  <circle class="x-fault" cx="796" cy="288" r="4"/>
  <circle class="x-fault" cx="808" cy="302" r="3"/>
  <circle class="x-fault" cx="790" cy="300" r="3"/>
  <path class="x-arrow" d="M800,150 C740,136 680,138 640,152"/>
</g>
`,
};

export default scene;
