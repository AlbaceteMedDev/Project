import type { XScene } from '../types';

/*
  The right big toe seen from above, tip up, inner side on the left, skin over the base of the nail
  see-through. Scale about 16 units per millimetre. Standard adult proportions: big toe about 26 mm
  wide at the nail; big toenail about 17 mm wide with about 20 mm showing, its root running about
  5 mm back under the fold of skin at the base, where the nail root (matrix) makes it; each side of
  the nail tucks under a side fold of skin. A partial nail removal takes a strip about 2 to 3 mm wide
  along the ingrown side, from the free edge back to the root; the root of that strip can then be
  treated, usually with a chemical, so the edge is less likely to grow back.
*/
const skinLine =
  'M296,760 C298,700 300,640 298,560 C296,470 294,380 298,300 C302,220 322,158 364,114 C400,80 450,64 506,64 C562,64 612,80 648,114 C690,156 710,220 714,300 C718,380 718,470 716,560 C715,620 718,668 732,698 C744,720 770,730 800,726';
const nailFull =
  'M378,424 C373,330 369,220 371,150 C372,128 382,118 400,115 C460,106 552,106 612,115 C630,118 640,128 641,150 C643,220 639,330 634,424 C590,454 422,454 378,424 Z';
const nailNarrow =
  'M418,437 L412,113 C470,106 552,106 612,115 C630,118 640,128 641,150 C643,220 639,330 634,424 C600,448 480,453 418,437 Z';
const strip =
  'M412,113 L418,437 L421,504 C404,505 390,502 382,494 C376,486 376,466 378,424 C373,330 369,220 371,150 C372,128 382,118 400,115 Z';
const groove = 'M371,150 C372,128 382,118 400,115 L412,113 L418,437 C404,438 390,434 378,424 C373,330 369,220 371,150 Z';
const ingrownEdge = 'M369,146 C365,206 366,272 372,334 L385,330 C381,272 380,206 382,146 Z';
/** The inner side fold, swollen: it stays swollen during the procedure and settles while the toe heals. */
const swollenFold = 'M336,150 C324,230 328,330 348,420 C354,432 370,434 384,428 C386,340 392,250 392,160 C384,136 346,130 336,150 Z';
const matrix =
  'M372,430 C368,462 374,496 392,508 C450,526 562,526 620,508 C638,496 644,462 640,430 C590,466 422,466 372,430 Z';

const scene: XScene = {
  slug: 'ingrown-toenail-removal',
  kind: 'how',
  view: [-40, 10, 1100, 780],
  tile: [130, 96, 645, 430],
  viewName: 'the right big toe from above, skin at the base of the nail see-through',
  states: { a: 'Before', b: 'During the procedure' },
  alt: {
    a: 'Seen from above, the inner edge of the big toenail digs into the fold of skin beside it. The fold is swollen and glowing orange, with extra tissue growing over the nail edge.',
    b: 'A syringe numbs the base of the toe and a band circles it. A narrow strip along the inner edge of the nail has been cut free along an azure line and lifted out, and the root of that strip, under the skin at the base, is shaded azure where it is treated. The side fold is still swollen.',
  },
  labels: [
    { text: 'Nail', at: [566, 250], to: [790, 200] },
    { text: 'Nail fold', at: [648, 330], to: [790, 330] },
    { text: 'Nail root (matrix)', at: [600, 494], to: [790, 470] },
    { text: 'Ingrown edge', at: [378, 196], to: [250, 140], anchor: 'end', state: 'a' },
    { text: 'Swollen fold', at: [340, 336], to: [250, 392], anchor: 'end', state: 'a' },
    { text: 'Removed strip', at: [212, 290], to: [176, 244], anchor: 'end', state: 'b' },
    { text: 'Cut line', at: [412, 150], to: [330, 40], anchor: 'end', state: 'b' },
    { text: 'Treated root', at: [392, 486], to: [250, 560], anchor: 'end', state: 'b' },
    { text: 'Snug band', at: [314, 610], to: [250, 664], anchor: 'end', state: 'b' },
    { text: 'Numbing injection', at: [876, 644], to: [876, 596], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [326, 246], text: 'One edge of the nail has grown into the fold of skin beside it. The fold is swollen and sore, and extra tissue can grow over the nail edge.' },
    { state: 'a', at: [540, 300], text: 'Removal is usually suggested when the nail is infected or very painful, or keeps growing in after soaks, roomier shoes and trimming straight across.' },
    { state: 'a', at: [506, 486], text: 'The nail grows forward from its root, under the skin at the base, so an edge that is only cut away grows back over the following months.' },
    { state: 'b', at: [876, 716], text: 'Numbing medicine is injected at the base of the toe. It stings, then the toe goes numb. A snug band may be placed around the toe for a short time to limit bleeding.' },
    { state: 'b', at: [454, 300], text: 'In most cases only the ingrown strip is freed and removed, along its full length. The remainder of the nail stays in place.' },
    { state: 'b', at: [448, 540], text: 'If the edge keeps growing in, a chemical is usually applied to the root of that strip so it is less likely to grow back. A small spike can still return.' },
    { state: 'b', at: [560, 190], text: 'The toe is wrapped in a padded dressing. Healing takes weeks, and longer if the root was treated or with diabetes or poor circulation.' },
  ],
  sources: [
    'Mayeaux EJ Jr, Carter C, Murphy TE. Ingrown toenail management. Am Fam Physician. 2019;100(3):158-164.',
    'Heidelbaugh JJ, Lee H. Management of the ingrown toenail. Am Fam Physician. 2009;79(4):303-308.',
    'de Berker D. Nail anatomy. Clin Dermatol. 2013;31(5):509-515.',
  ],
  art: `
<path class="x-skin-fill" d="${skinLine} L800,760 Z"/>
<path class="x-skin-line" d="${skinLine}"/>
<path class="x-cut" d="M800,726 L800,760 L296,760"/>
<path class="x-skin-faint" d="M372,552 C440,566 540,568 620,554 M420,574 C470,582 540,582 590,572"/>
<path class="x-bed" d="${matrix}"/>
<path class="x-skin-faint" d="M420,446 L421,500 C470,508 582,508 632,494 L636,436"/>
<path class="x-skin-faint only-a" d="M376,436 L380,492 C392,498 404,500 421,500"/>
<path class="x-nail only-a" d="${nailFull}"/>
<g class="only-b">
  <path class="x-bed" d="${groove}"/>
  <path class="x-nail" d="${nailNarrow}"/>
</g>
<path class="x-skin" d="M636,150 C636,240 634,340 632,428 L650,428 C656,340 660,240 662,150 C656,134 640,134 636,150 Z"/>
<path class="x-skin only-b" d="${swollenFold}"/>
<path class="x-skin-line" d="M364,428 C420,462 592,462 650,428"/>
<g class="only-a">
  <ellipse class="x-heat" cx="356" cy="270" rx="56" ry="150"/>
  <path class="x-fault" d="${ingrownEdge}"/>
  <path class="x-skin" d="${swollenFold}"/>
  <path class="x-fault" d="M382,194 C398,202 404,234 400,264 C396,290 384,300 375,292 C368,262 370,218 382,194 Z"/>
</g>
<g class="only-b">
  <path class="x-tool" d="M372,432 C368,462 374,496 392,508 C401,512 411,514 423,514 L421,446 C404,446 386,441 372,432 Z"/>
  <path class="x-tool" d="M409,100 L415,100 L425,518 L419,518 Z"/>
  <path class="x-tool" d="M297,590 C400,602 612,602 717,590 L717,610 C612,622 400,622 297,610 Z"/>
  <path class="x-tool" d="M700,658 L792,657 L792,663 L700,662 Z"/>
  <path class="x-tool" d="M792,651 L806,651 L806,669 L792,669 Z"/>
  <rect class="x-tool" x="806" y="643" width="140" height="34" rx="5"/>
  <rect class="x-tool" x="814" y="649" width="84" height="22" rx="3"/>
  <path class="x-tool" d="M946,632 L954,632 L954,688 L946,688 Z"/>
  <path class="x-tool" d="M898,654 L1004,654 L1004,666 L898,666 Z"/>
  <path class="x-tool" d="M1004,640 L1012,640 L1012,680 L1004,680 Z"/>
</g>
<g class="x-move only-b" style="--tx:-160px;--ty:10px;--rot:-6deg;transform-origin:395px 320px">
  <path class="x-nail" d="${strip}"/>
  <path class="x-fault" d="${ingrownEdge}"/>
</g>
`,
};

export default scene;
