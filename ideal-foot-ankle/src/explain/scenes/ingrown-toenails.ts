import type { XScene } from '../types';

/*
  A slice across the big toe through the nail, seen from the front: nail on top, the toe bone (distal
  phalanx) under the nail bed, the fat pad of the toe below, and the nerve and artery that run along
  each side. Toe about 25 mm wide; scale about 22 units per millimetre.
*/
const skinA =
  'M336,198 C326,186 316,170 300,166 C270,166 244,205 236,270 C222,340 240,440 300,500 C360,552 640,552 700,500 C760,440 778,340 764,270 C756,205 730,166 700,166 C684,170 674,186 664,198 C615,164 385,164 336,198 Z';
const skinB =
  'M336,198 C326,186 316,170 300,166 C270,166 244,205 236,270 C222,340 240,440 300,500 C360,552 640,552 700,500 C766,440 796,340 790,262 C786,196 752,150 712,150 C694,156 684,178 680,196 C628,164 385,164 336,198 Z';
const scene: XScene = {
  slug: 'ingrown-toenails',
  kind: 'inside',
  view: [-40, 50, 1080, 540],
  tile: [470, 90, 360, 240],
  viewName: 'a slice across the big toe through the nail, seen from the front',
  states: { a: 'Healthy', b: 'Ingrown toenail' },
  alt: {
    a: 'The nail sits on top of the toe on the nail bed, and each edge of the nail rests in a groove under a soft fold of skin.',
    b: 'One edge of the nail has curled down into the fold of skin beside it. The fold is swollen and glowing orange, with a lump of extra tissue over the nail edge.',
  },
  labels: [
    { text: 'Nail', at: [500, 157], to: [500, 95], anchor: 'middle' },
    { text: 'Nail fold', at: [300, 168], to: [190, 130], anchor: 'end' },
    { text: 'Toe bone', at: [400, 292], to: [190, 270], anchor: 'end' },
    { text: 'Nerve and artery', at: [298, 428], to: [190, 400], anchor: 'end' },
    { text: 'Fat pad', at: [470, 460], to: [190, 500], anchor: 'end' },
    { text: 'Nail edge in skin', at: [689, 214], to: [830, 265], state: 'b' },
    { text: 'Swollen fold', at: [726, 168], to: [830, 120], state: 'b' },
  ],
  points: [
    { state: 'a', at: [324, 214], text: 'Each side of the nail rests in a groove under a soft fold of skin.' },
    { state: 'a', at: [560, 214], text: 'The nail grows forward over the nail bed, slowly: about 1.6 mm a month on the toes.' },
    { state: 'b', at: [700, 250], text: 'An edge of the nail grows into the fold instead of along the groove. Nails cut short or rounded at the corners, tight shoes and naturally curved nails make this more likely.' },
    { state: 'b', at: [742, 196], text: 'The fold swells and reddens, and extra tissue can grow over the nail edge.' },
    { state: 'b', at: [770, 330], text: 'If germs get into the broken skin it can become infected, with pus, warmth and spreading redness.' },
  ],
  sources: [
    'Mayeaux EJ Jr, Carter C, Murphy TE. Ingrown toenail management. Am Fam Physician. 2019;100(3):158-164.',
    'Yaemsiri S, Hou N, Slining MM, He K. Growth rate of human fingernails and toenails in healthy American young adults. J Eur Acad Dermatol Venereol. 2010;24(4):420-423.',
  ],
  art: `
<path class="x-skin only-a" d="${skinA}"/>
<path class="x-skin only-b" d="${skinB}"/>
<path class="x-soft" d="M258,372 C330,352 670,352 742,372 C735,450 690,522 600,538 C540,548 460,548 400,538 C310,522 265,450 258,372 Z"/>
<ellipse class="x-bone" cx="500" cy="292" rx="135" ry="60"/>
<ellipse class="x-marrow" cx="500" cy="294" rx="108" ry="40"/>
<circle class="x-artery" cx="290" cy="420" r="5"/>
<circle class="x-nerve-fill" cx="312" cy="436" r="8"/>
<circle class="x-artery" cx="710" cy="420" r="5"/>
<circle class="x-nerve-fill" cx="688" cy="436" r="8"/>
<circle class="x-artery" cx="282" cy="250" r="3"/>
<circle class="x-artery" cx="718" cy="250" r="3"/>
<path class="x-bed" d="M336,198 C385,164 615,164 664,198 L650,224 C610,198 390,198 350,224 Z"/>
<path class="x-nail only-a" d="M330,190 C380,150 620,150 670,190 L664,199 C615,164 385,164 336,199 Z"/>
<g class="only-b">
  <ellipse class="x-heat" cx="720" cy="220" rx="70" ry="70"/>
  <path class="x-nail" d="M330,190 C380,150 620,150 676,192 C690,204 698,222 696,240 L686,238 C686,222 678,210 668,202 C615,164 385,164 336,199 Z"/>
  <path class="x-fault" d="M700,156 C726,140 760,150 760,178 C760,200 734,206 714,196 C702,188 694,168 700,156 Z"/>
</g>
`,
};

export default scene;
