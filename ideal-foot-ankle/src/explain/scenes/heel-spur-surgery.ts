import type { XScene } from '../types';

/*
  The right heel seen from below, as if looking up at the sole, skin see-through: toes up the page,
  the inner side of the heel on the right. Drawn for this diagram at 5 units per millimetre
  (x = 475 + 5X, y = 520 - 5Y, X millimetres across the heel with the inner side positive, Y millimetres
  forward from the back of the heel). Standard adult proportions: heel about 65 mm wide; heel bone
  (calcaneus) about 77 mm long and 40 mm wide across its back, with the inner shelf (sustentaculum
  tali) on its inner side.

  The plantar fascia starts on the inner knob (medial process) of the heel bone and widens toward the
  toes (its thin outer band is left out). A spur under the heel juts forward from the
  front of the knobs on the deep side of the fascia, so from below the fascia mostly hides it
  (Kumai and Benjamin 2002).

  State b shows the two steps the page describes for a spur under the heel: part of the fascia is
  released, here the inner part, cut across close to its start and leaving the rest of the band
  whole (Cheung et al. 2006 modelled partial and total release), and the spur is trimmed with a small
  instrument passed in through a small cut. Approaches vary (a cut on the inner side, small
  portals for an endoscope, a cut under the sole); the inner-side cut is drawn as one example.
*/
const scene: XScene = {
  slug: 'heel-spur-surgery',
  kind: 'how',
  view: [0, 60, 950, 510],
  tile: [395, 210, 330, 220],
  viewName: 'the right heel from below, looking up at the sole, skin see-through',
  states: { a: 'Before', b: 'During surgery' },
  alt: {
    a: 'The heel seen from below. The heel bone shows through the skin, with an orange spur jutting forward from its underside, partly hidden behind the white band of the plantar fascia.',
    b: 'A blue instrument passes through a small cut on the inner side of the heel to the spur, which is smaller. The inner part of the fascia band is cut across near the heel bone, leaving a gap, and the rest of the band is whole.',
  },
  labels: [
    { text: 'Plantar fascia', at: [470, 130], to: [265, 110], anchor: 'end' },
    { text: 'Heel bone (calcaneus)', at: [400, 210], to: [265, 190], anchor: 'end' },
    { text: 'Outer side', at: [308, 260], to: [265, 270], anchor: 'end' },
    { text: 'Spur', at: [459, 327], to: [265, 350], anchor: 'end' },
    { text: 'Inner side', at: [658.5, 150], to: [695, 100] },
    { text: 'Small cut', at: [648.5, 267.5], to: [695, 210], state: 'b' },
    { text: 'Instrument', at: [855, 300], to: [855, 365], anchor: 'middle', state: 'b' },
  ],
  points: [
    { state: 'a', at: [450, 250], text: 'A spur juts forward from the underside of the heel bone. It sits on the bone side of the plantar fascia, where the band starts, so from below the band hides most of it.' },
    { state: 'a', at: [485, 170], text: 'Heel pain usually comes from this strained band beside the spur, which is why the operation often treats the band as well as the bone.' },
    { state: 'a', at: [430, 400], text: 'Surgery is considered only when the spur or the band is clearly part of the problem and many months of non-surgical care have not helped enough.' },
    { state: 'b', at: [675, 340], text: 'Through a small cut, here on the inner side of the heel, the surgeon reaches the underside of the heel bone. Anesthesia options are discussed beforehand.' },
    { state: 'b', at: [545, 245], text: 'Usually part of the plantar fascia, not all of it, is released: cut across close to where it starts on the heel bone.' },
    { state: 'b', at: [450, 250], text: 'The spur may be removed as well, trimmed away with a small instrument. A spur at the back of the heel needs a different operation.' },
  ],
  sources: [
    'Thomas JL, Christensen JC, Kravitz SR, et al. The diagnosis and treatment of heel pain: a clinical practice guideline, revision 2010. J Foot Ankle Surg. 2010;49(3 Suppl):S1-S19.',
    'Cheung JT, An KN, Zhang M. Consequences of partial and total plantar fascia release: a finite element study. Foot Ankle Int. 2006;27(2):125-132.',
    'Kumai T, Benjamin M. Heel spur formation and the subcalcaneal enthesis of the plantar fascia. J Rheumatol. 2002;29(9):1957-1964.',
  ],
  art: `
<path class="x-skin-fill" d="M302,60 C304,140 308,270 317.5,370 C327.5,455 385,517.5 465,520 C545,517.5 617.5,470 632.5,390 C642.5,320 652.5,220 660,150 C664,115 667,85 669,60 Z"/>
<path class="x-skin-line" d="M302,60 C304,140 308,270 317.5,370 C327.5,455 385,517.5 465,520 C545,517.5 617.5,470 632.5,390 C642.5,320 652.5,220 660,150 C664,115 667,85 669,60"/>
<path class="x-cut" d="M302,60 L669,60"/>
<path class="x-bone" d="M470,465 C520,465 565,440 580,400 C590,370 580,345 560,330 C545,315 530,300 530,280 C555,275 585,270 595,250 C605,230 595,210 570,205 C545,200 520,200 500,190 C490,160 490,120 485,90 C450,80 410,80 375,90 C370,130 370,170 375,210 C380,250 380,290 375,330 C370,370 370,410 390,440 C410,460 440,465 470,465 Z"/>
<g class="only-a">
  <path class="x-fault" d="M445,340 C465,335 495,332.5 525,330 L555,330 C547.5,312.5 540,297.5 527.5,287.5 C512.5,280 497.5,282.5 487.5,277.5 C477.5,285 465,285 455,297.5 C447,310 442.5,327.5 445,340 Z"/>
</g>
<g class="only-b">
  <path class="x-fault" d="M445,340 C465,335 495,332.5 525,330 L555,330 C547.5,323 540,318.5 527.5,316 C507.5,314 487.5,315.5 472.5,317 C457.5,319.5 447.5,327 445,340 Z"/>
  <path class="x-cut" d="M555,330 C547.5,312.5 540,297.5 527.5,287.5 C512.5,280 497.5,282.5 487.5,277.5 C477.5,285 465,285 455,297.5 C447,310 442.5,327.5 445,340"/>
</g>
<g class="only-a">
  <path class="x-fascia" d="M435,60 C445,145 465,260 490,352.5 C500,362.5 515,367 530,367 C542.5,368 554,365 560,357 C562,270 564,160 565,60 Z"/>
</g>
<g class="only-b">
  <path class="x-fascia" d="M490,352.5 C500,362.5 515,367 530,367 C527,270 523,160 520,60 L435,60 C445,145 465,260 490,352.5 Z"/>
  <path class="x-fascia" d="M530,367 C542.5,368 554,365 560,357 C560.5,342.5 560.8,330 561,317.5 L528.8,317.5 C529.2,335 529.8,350 530,367 Z"/>
  <path class="x-fascia" d="M527.8,285 L561.8,285 C562.5,210 564,130 565,60 L520,60 C522.5,130 525.5,210 527.8,285 Z"/>
  <path class="x-cut" d="M525,301.2 L565,301.2"/>
  <path class="x-cut" d="M637,350 C654,320 657,280 649.5,250 C643,280 640.5,315 637,350 Z"/>
  <path class="x-tool" d="M740,322 L955,324 L955,276 L740,278 C730,284 730,316 740,322 Z"/>
  <path class="x-tool" d="M740,306.5 L557,306.5 L557,293.5 L740,293.5 Z"/>
  <path class="x-tool" d="M557,312.5 L535,312.5 C531,308 531,292 535,287.5 L557,287.5 Z"/>
  <path class="x-tool" d="M537,308 L544,308 M537,300 L544,300 M537,292 L544,292"/>
</g>
`,
};

export default scene;
