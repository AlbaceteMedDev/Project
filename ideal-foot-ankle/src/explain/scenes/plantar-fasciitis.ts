import type { XScene } from '../types';

/*
  Inner (medial) side of a right foot, standing, toes to the right. Floor at y = 470.
  Scale about 31 units per centimetre (heel to toe tip 26 cm).
*/
const scene: XScene = {
  slug: 'plantar-fasciitis',
  kind: 'inside',
  view: [-220, -10, 1220, 540],
  tile: [100, 222, 456, 304],
  viewName: 'inner side of the right foot, skin see-through',
  states: { a: 'Healthy', b: 'Plantar fasciitis' },
  alt: {
    a: 'The plantar fascia runs as a thin band along the sole, from the underside of the heel bone to the base of the toes.',
    b: 'The band is thickened and glowing orange where it attaches to the underside of the heel bone. The calf tendon pulls on the back of the heel.',
  },
  labels: [
    { text: 'Shin bone (tibia)', at: [360, 110], to: [482, 100] },
    { text: 'Achilles tendon', at: [186, 150], to: [96, 122], anchor: 'end' },
    { text: 'Heel bone (calcaneus)', at: [196, 372], to: [70, 330], anchor: 'end' },
    { text: 'First metatarsal', at: [700, 352], to: [700, 262], anchor: 'middle' },
    { text: 'Big toe', at: [905, 410], to: [930, 340], anchor: 'middle' },
    { text: 'Plantar fascia', at: [540, 447], to: [600, 512] },
  ],
  points: [
    { state: 'a', at: [470, 446], text: 'The plantar fascia is a thick band that runs from the heel bone to the toes and helps hold up the arch.' },
    { state: 'a', at: [858, 452], text: 'When the heel lifts and the toes bend up, the band tightens like a bowstring and firms up the arch for push-off.' },
    { state: 'b', at: [232, 452], text: 'Overload strains the band where it attaches to the heel bone. The tissue there thickens and becomes sore.' },
    { state: 'b', at: [178, 205], text: 'A tight calf and Achilles tendon add pull on the heel, and so on the band.' },
    { state: 'b', at: [470, 446], text: 'Long hours standing, a sudden jump in activity, thin soles, and a very flat or very high arch all add strain.' },
  ],
  sources: [
    'Trojian T, Tucker AK. Plantar fasciitis. Am Fam Physician. 2019;99(12):744-750.',
    'Hicks JH. The mechanics of the foot. II. The plantar aponeurosis and the arch. J Anat. 1954;88(1):25-30.',
  ],
  art: `
<path class="x-ground" d="M-200,472 L990,472"/>
<path class="x-skin-fill" d="M165,0 C160,90 152,190 150,260 C148,310 126,345 121,385 C116,425 135,462 180,469 L285,470 C360,468 420,460 470,460 C560,460 610,468 660,470 L805,470 C830,467 848,462 868,463 C888,467 908,468 926,464 C946,458 954,438 946,422 C938,406 920,396 896,392 C872,386 846,378 826,374 C806,368 792,356 776,348 C730,326 670,298 612,276 C572,262 530,248 500,238 C478,230 466,216 462,200 C450,150 436,80 430,0 Z"/>
<path class="x-skin-line" d="M165,0 C160,90 152,190 150,260 C148,310 126,345 121,385 C116,425 135,462 180,469 L285,470 C360,468 420,460 470,460 C560,460 610,468 660,470 L805,470 C830,467 848,462 868,463 C888,467 908,468 926,464 C946,458 954,438 946,422 C938,406 920,396 896,392 C872,386 846,378 826,374 C806,368 792,356 776,348 C730,326 670,298 612,276 C572,262 530,248 500,238 C478,230 466,216 462,200 C450,150 436,80 430,0"/>
<path class="x-cut" d="M165,0 L430,0"/>
<path class="x-skin-faint" d="M292,466 C340,452 400,438 470,436 C540,434 600,450 652,466"/>
<path class="x-muscle" d="M222,0 L268,0 C256,40 240,82 226,112 C222,72 222,32 222,0 Z"/>
<path class="x-muscle" d="M215,414 C300,398 380,386 450,378 C540,372 640,398 720,428 L716,440 C640,436 540,432 450,432 C380,430 300,426 215,424 Z"/>
<path class="x-tendon" d="M178,0 L222,0 C214,90 200,190 188,250 C180,290 172,320 166,368 L146,362 C146,330 150,295 158,250 C166,190 172,90 178,0 Z"/>
<path class="x-bone" d="M178,292 C160,296 146,318 142,350 C138,385 144,412 165,425 C180,433 205,432 225,425 L300,405 C360,388 420,370 470,355 C482,350 486,338 480,328 C470,318 455,316 445,322 C430,332 412,338 395,333 C385,320 375,305 360,300 C330,294 300,296 275,300 C240,300 205,288 178,292 Z"/>
<path class="x-marrow" d="M175,330 C220,340 300,360 380,346"/>
<path class="x-bone" d="M290,250 C292,222 330,206 362,206 C394,206 420,218 428,240 C442,256 458,268 472,276 C494,282 500,304 490,318 C482,328 462,330 450,322 C432,317 412,320 396,318 C382,310 372,303 356,300 C330,300 306,302 296,292 C288,280 288,265 290,250 Z"/>
<path class="x-bone" d="M300,0 L405,0 C406,90 412,160 428,205 C432,216 424,224 412,222 C405,232 398,250 382,262 C364,273 338,270 325,258 C312,246 305,228 300,214 C293,170 296,80 300,0 Z"/>
<path class="x-cart" d="M300,214 C330,204 380,202 412,222"/>
<path class="x-bone" d="M496,284 C508,276 526,278 536,288 C546,302 546,330 538,348 C528,362 508,362 498,352 C490,342 494,322 492,306 C491,298 490,290 496,284 Z"/>
<path class="x-bone" d="M542,290 C562,282 592,284 606,292 L612,360 C602,372 572,374 550,366 C542,340 540,312 542,290 Z"/>
<path class="x-bone" d="M614,296 C640,300 665,310 690,322 C720,336 748,352 768,366 C790,364 812,376 816,396 C820,416 808,428 790,428 C772,429 760,424 752,416 C730,398 700,382 670,372 C650,366 632,364 616,362 Z"/>
<path class="x-cart" d="M800,370 C816,382 822,404 812,422"/>
<ellipse class="x-bone-far" cx="796" cy="438" rx="12" ry="9"/>
<ellipse class="x-bone" cx="780" cy="437" rx="13" ry="10"/>
<path class="x-bone" d="M822,384 C846,384 866,388 882,392 C890,398 892,416 884,422 C866,426 846,426 824,422 C814,412 814,394 822,384 Z"/>
<path class="x-bone" d="M889,396 C906,397 922,402 932,412 C936,420 930,428 918,430 C905,430 896,428 889,426 C885,416 885,404 889,396 Z"/>
<path class="x-nail" d="M886,395 C905,391 924,395 938,405 L935,410 C922,401 905,398 887,399 Z"/>
<path class="x-fascia" d="M198,425 C260,432 340,438 420,440 C520,442 620,446 700,450 C750,452 790,452 830,438 L833,446 C792,461 750,462 700,460 C620,456 520,452 420,450 C340,448 260,444 203,435 Z"/>
<g class="only-b">
  <ellipse class="x-heat" cx="236" cy="434" rx="70" ry="28"/>
  <path class="x-fault" d="M190,420 C230,414 284,424 334,431 L338,447 C292,450 240,449 198,443 C185,437 184,426 190,420 Z"/>
  <path class="x-arrow" d="M150,120 L150,200"/>
</g>
`,
};

export default scene;
