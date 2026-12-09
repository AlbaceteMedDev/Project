import type { XScene } from '../types';

/*
  The outer (lateral) side of the right heel and ankle, drawn for this diagram, skin see-through,
  toes to the right, floor at y = 464. Scale 4 units per millimetre (x = 4X + 316, y = 464 - 4Z, with
  X millimetres forward and Z millimetres up). Standard adult proportions: heel bone (calcaneus) about
  77 mm long and 45 mm tall, its underside rising toward the front; a fat pad of about 1.3 cm under it;
  talus about 60 mm long with its dome about 88 mm above the floor; the lower end of the fibula (outer
  ankle bone, lateral malleolus) reaching down to about 56 mm above the floor, near the joint between
  the talus and the heel bone, over the back half of the talus; its shaft overlaps the back of the
  tibia. A few millimetres of skin and fat lie behind the Achilles tendon. This is the view a side
  X-ray of the heel gives.

  The plantar fascia starts on the underside of the heel bone (the tubercles of the calcaneus), and
  the short toe flexor (flexor digitorum brevis) starts there too, just above it. A spur under the
  heel grows forward from the front edge of those tubercles, on the deep (upper) side of the fascia,
  in the start of the short toe flexor (Kumai and Benjamin 2002; Kirkpatrick et al. 2017). A spur at
  the back grows upward into the Achilles tendon from the top of its attachment.
*/
const scene: XScene = {
  slug: 'heel-spurs',
  kind: 'inside',
  view: [0, 8, 1060, 512],
  tile: [292, 256, 264, 176],
  viewName: 'the outer side of the right heel, skin see-through',
  states: { a: 'Healthy heel', b: 'With heel spurs' },
  alt: {
    a: 'The heel bone seen from the outer side, below the outer ankle bone. The Achilles tendon attaches to its back, and the plantar fascia and a short toe muscle start on its underside and run forward.',
    b: 'Two bony points glow orange: one juts forward from the underside of the heel bone, just above the plantar fascia, and one points up into the Achilles tendon where it attaches at the back.',
  },
  labels: [
    { text: 'Achilles tendon', at: [342.4, 96], to: [276, 80], anchor: 'end' },
    { text: 'Spur at the back', at: [352.8, 276], to: [276, 224], anchor: 'end', state: 'b' },
    { text: 'Heel bone (calcaneus)', at: [404, 392], to: [276, 416], anchor: 'end' },
    { text: 'Outer ankle bone (fibula)', at: [504, 212], to: [700, 48] },
    { text: 'Short toe flexor', at: [732, 382.4], to: [788, 344] },
    { text: 'Plantar fascia', at: [748, 404.8], to: [788, 436] },
    { text: 'Spur under the heel', at: [488, 403.2], to: [436, 504], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [480, 442], text: 'Under the heel, the plantar fascia and the short toe flexor (flexor digitorum brevis) start on the heel bone and run forward toward the toes.' },
    { state: 'a', at: [288, 336], text: 'At the back, the Achilles tendon attaches to the heel bone.' },
    { state: 'a', at: [412, 196], text: 'This is the outer side of the heel, below the outer ankle bone. A side X-ray shows the heel from this same angle.' },
    { state: 'b', at: [538, 401.6], text: 'A spur under the heel is a bony point that builds up slowly, over months or years, where soft tissue attaches to the bone. It points forward along the foot, not down.' },
    { state: 'b', at: [288, 276], text: 'A spur at the back forms where the Achilles tendon attaches. It can make a bump that rubs on shoes and irritates the tendon and the skin.' },
    { state: 'b', at: [412, 442], text: 'Many spurs cause no pain and are found by chance on an X-ray. Heel pain usually comes from the strained tissue beside the spur, so care usually targets that tissue.' },
  ],
  sources: [
    'Kirkpatrick J, Yassaie O, Mirjalili SA. The plantar calcaneal spur: a review of anatomy, histology, etiology and key associations. J Anat. 2017;230(6):743-751.',
    'Kumai T, Benjamin M. Heel spur formation and the subcalcaneal enthesis of the plantar fascia. J Rheumatol. 2002;29(9):1957-1964.',
    'Tu P, Bytomski JR. Diagnosis of heel pain. Am Fam Physician. 2011;84(8):909-916.',
  ],
  art: `
<path class="x-ground" d="M-4,466.4 L1076,466.4"/>
<path class="x-skin-fill" d="M328,16 C324,80 318,160 315,224 C313,256 312,296 310,320 C306,368 312,416 336,444 C348,456 368,462.8 392,464 L772,464 L772,164 C754,148 736,132 720,112 C700,88 684,56 676,16 Z"/>
<path class="x-skin-line" d="M328,16 C324,80 318,160 315,224 C313,256 312,296 310,320 C306,368 312,416 336,444 C348,456 368,462.8 392,464 L772,464"/>
<path class="x-skin-line" d="M772,164 C754,148 736,132 720,112 C700,88 684,56 676,16"/>
<path class="x-cut" d="M328,16 L676,16"/>
<path class="x-cut" d="M772,464 L772,164"/>
<path class="x-soft" d="M312.4,296 C308.4,344 309.6,400 334,438 C348,453.6 368,460 392,461.2 L452,461.2 C484,459.2 512,444 536,419.6 C508,420.8 476,422 444,423.2 C420,423.6 400,420.8 388,409.6 C376,402 366,390 357.6,370.8 L341.6,366.4 C335.2,352 328.8,328 312.4,296 Z"/>
<path class="x-bone-far" d="M508,16 C504,56 496,88 488,120 C516,106 612,104 644,120 C652,96 648,64 644,40 L640,16 Z"/>
<path class="x-bone-far" d="M706,208 C714,192 714,168 706,152 C720,144 736,146 748,156 C754,176 754,200 746,220 C732,224 716,220 706,208 Z"/>
<path class="x-bone" d="M492,122 C516,108 612,106 640,122 C652,128 664,134 676,140 C692,148 704,160 704,176 C704,192 692,204 676,206 C652,208 628,212 604,216 C584,220 564,226 548,228 C528,229.2 508,228 488,225.6 C472,223.2 456,218 452,208 C448,196 456,184 464,172 C476,156 484,140 492,122 Z"/>
<path class="x-cart" d="M492,120 C516,106.8 612,105.2 642,120"/>
<path class="x-bone" d="M370,238 C361,238 356,262 356,288 C356,312 356,336 358,356 C360,376 368,396 384,406 C396,412 408,412.8 420,412 C436,410.8 448,408 460,404 C484,396 508,386 532,378 C556,370 580,364 604,358 C628,352 648,346 660,340 C664,320 666,300 664,280 C652,274 640,270 628,266 C612,262.8 596,260.8 584,258 C572,254 564,246 552,238 C536,232 516,230 496,230.8 C476,232 464,236 452,240 C436,244.8 420,248 404,248 C388,248 380,238 370,238 Z"/>
<path class="x-marrow" d="M380,368 C436,344 516,328 628,304"/>
<path class="x-bone" d="M667.2,340 C669.2,316 671.2,296 667.2,278 C688,270 712,268 732,274 L756,288 C760,312 760,336 754,356 C732,370 704,370 680,356 Z"/>
<path class="x-bone" d="M478,16 C478,64 474,104 466,144 C462,176 466,206 478,224 C486,234 496,240 508,240 C520,236 532,226 540,212 C552,190 558,160 550,128 C542,96 530,56 526,16 Z"/>
<path class="x-muscle" d="M412,410 C436,407.2 460,403.2 484,397.6 C524,388.8 564,380.8 612,375.2 C668,369.6 716,367.6 772,366.8 L772,397.6 C732,396.8 692,397.2 644,399.6 C580,402.4 516,406.4 468,408.8 C444,410 428,410.4 412,410 Z"/>
<path class="x-fascia" d="M388,409.6 C404,412 424,412.4 444,411.2 C492,409.6 556,405.6 636,401.6 C692,399.2 740,398.4 772,398.8 L772,410.8 C740,410.4 692,411.6 636,413.6 C556,417.6 492,421.6 444,423.2 C420,423.6 400,420.8 388,409.6 Z"/>
<path class="x-tendon" d="M336,16 L370,16 C366,80 358,160 353.2,216 C352,248 352.8,272 356,296 L356,344 C356.8,356 356,364 352,372 L340.8,368 C334,344 330,304 329.6,256 C329.2,200 332,112 336,16 Z"/>
<g class="only-b">
  <path class="x-fault" d="M426,410.8 C448,409.6 476,407.6 496,406 L518,404.4 C506,401.6 492,398.8 480,396.8 C470,394.8 460,395.2 450,397.6 C440,400 432,404.8 426,410.8 Z"/>
  <path class="x-fault" d="M356.8,324 C353.6,304 350.4,282 347.6,260 C353.6,267.2 359.2,276.8 362.4,287.2 C363.6,292 364,296.8 364,302 Z"/>
</g>
`,
};

export default scene;
