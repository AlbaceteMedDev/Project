import { medial as m } from '../geometry.ts';
import type { XScene } from '../types';

/*
  The heel and the inner ankle of a right foot from the inner side, skin see-through (the shared
  medial drawing, about 31 units per centimetre, floor at y = 470), cropped wider than the shockwave
  diagram so the back of the heel and the inner ankle bone show as well as the sole.

  Added here: the heel fat pad under the heel bone, the fluid cushion
  (retrocalcaneal bursa) in front of the Achilles tendon just above where it attaches, and the tibial
  nerve. The nerve runs down between the Achilles tendon and the shin bone, passes behind and under
  the inner ankle bone (the tarsal tunnel), gives off small heel branches (medial calcaneal nerves)
  to the skin of the inner and under side of the heel, and splits into the medial and lateral plantar
  nerves, which run forward into the sole deep to the abductor hallucis muscle.

  The inner ankle bone (medial malleolus) is the lower end of the shin bone: the lobe of the tibia
  below the ankle joint, lying over the inner side of the talus. The ankle joint line is left out
  here: the talus is drawn faint where the lobe covers it and solid below and in front of the lobe
  (body, neck and head), so that the lobe reads as part of the tibia; a marrow line runs from the
  shaft into it. The heel branches leave the tibial nerve just before it splits.

  State b marks the four places of the common causes, after Tu and Bytomski (2011): under the heel
  (plantar fascia, fat pad), the back of the heel (Achilles insertion, bursa), the body of the heel
  bone (stress fracture, which usually runs across the back half of the bone) and the inner heel and
  ankle (nerve entrapment).
*/
const nerve = 'M246,30 C250,110 262,190 282,236 C292,262 306,290 334,312';
const medialPlantar = 'M334,312 C380,338 430,366 496,384 C560,398 620,410 700,420';
const lateralPlantar = 'M334,312 C352,348 380,388 430,410 C480,426 560,436 640,444';
/* The part of the talus not covered by the inner ankle bone: the body below the lobe, the neck and
   the head. Its top edge follows the lobe's lower edge, so no dome line crosses the tibia. */
const talusOpen =
  'M296,228 C305,232 312,246 325,258 C338,270 364,273 382,262 C398,250 405,232 414,224 C420,230 424,236 428,240 C442,256 458,268 472,276 C494,282 500,304 490,318 C482,328 462,330 450,322 C432,317 412,320 396,318 C382,310 372,303 356,300 C330,300 306,302 296,292 C288,280 288,262 292,238 Z';
const heelBranch = 'M318,298 C323,344 310,392 278,424';

const scene: XScene = {
  slug: 'heel-pain',
  kind: 'inside',
  view: [-170, 30, 900, 530],
  tile: [112, 242, 312, 208],
  viewName: 'the heel and inner ankle of the right foot from the inner side, skin see-through',
  states: { a: 'Healthy heel', b: 'Common causes, by place' },
  alt: {
    a: 'The heel bone sits under the ankle, with the Achilles tendon at the back, the plantar fascia and a pad of fat underneath, and a yellow nerve curving behind and under the inner ankle bone into the sole.',
    b: 'Four places glow orange: the start of the plantar fascia under the heel, the lower end of the Achilles tendon and the fluid cushion in front of it, a crack line across the heel bone, and the nerve where it passes behind and under the inner ankle bone.',
  },
  labels: [
    { text: 'Achilles tendon', at: [192, 112], to: [96, 96], anchor: 'end' },
    { text: 'Nerve (tibial nerve)', at: [258, 166], to: [96, 166], anchor: 'end' },
    { text: 'Fluid cushion (bursa)', at: [188, 282], to: [96, 236], anchor: 'end' },
    { text: 'Heel bone (calcaneus)', at: [172, 392], to: [96, 404], anchor: 'end' },
    { text: 'Shin bone (tibia)', at: [398, 120], to: [452, 96] },
    { text: 'Inner ankle bone', at: [374, 254], to: [470, 184] },
    { text: 'Fat pad', at: [176, 452], to: [96, 506], anchor: 'end' },
    { text: 'Plantar fascia', at: [420, 446], to: [470, 520] },
  ],
  points: [
    { state: 'a', at: [264, 352], text: 'The heel bone takes the first impact of nearly every step. The plantar fascia, the Achilles tendon, nerves and a pad of fat all meet around it.' },
    { state: 'a', at: [258, 262], text: 'On the inner side, a nerve runs behind and under the inner ankle bone (medial malleolus), the lower end of the shin bone, then branches under the heel and into the sole.' },
    { state: 'a', at: [236, 456], text: 'A thick pad of fat under the heel cushions each step.' },
    { state: 'b', at: [300, 462], text: 'Under the heel: most often the plantar fascia, sore where it starts on the heel bone and worst with the first steps of the day. A thinned fat pad is another cause.' },
    { state: 'b', at: [124, 320], text: 'Back of the heel: the Achilles tendon where it attaches, or the fluid cushion between the tendon and the bone.' },
    { state: 'b', at: [258, 340], text: 'The heel bone itself: a stress fracture, a small crack from repeated impact. The pain tends to build during a walk or run.' },
    { state: 'b', at: [268, 262], text: 'Inner heel and ankle: a pinched or irritated nerve. This tends to burn, tingle or feel numb rather than ache.' },
  ],
  sources: [
    'Tu P, Bytomski JR. Diagnosis of heel pain. Am Fam Physician. 2011;84(8):909-916.',
    'Thomas JL, Christensen JC, Kravitz SR, et al. The diagnosis and treatment of heel pain: a clinical practice guideline, revision 2010. J Foot Ankle Surg. 2010;49(3 Suppl):S1-S19.',
  ],
  art: `
<path class="x-ground" d="${m.ground}"/>
<path class="x-skin-fill" d="${m.skin}"/>
<path class="x-skin-line" d="${m.skinLine}"/>
<path class="x-soft" d="M140,396 C132,430 148,460 184,467 L290,468 C326,466 352,460 352,452 C320,450 260,446 204,438 C178,432 154,418 140,396 Z"/>
<path class="x-muscle" d="${m.soleus}"/>
<path class="x-bone" d="${m.calcaneus}"/>
<path class="x-marrow" d="M175,330 C220,340 300,360 380,346"/>
<path class="x-bone-far" d="${m.talus}"/>
<path class="x-bone" d="${talusOpen}"/>
<path class="x-bone" d="${m.navicular}"/>
<path class="x-bone" d="${m.medialCuneiform}"/>
<path class="x-bone" d="${m.metatarsal1}"/>
<path class="x-bone" d="${m.tibia}"/>
<path class="x-marrow" d="M352,30 C349,110 350,180 358,252"/>
<path class="x-nerve" d="${nerve}"/>
<path class="x-nerve" style="stroke-width:3" d="${heelBranch}"/>
<path class="x-nerve" style="stroke-width:4" d="${medialPlantar}"/>
<path class="x-nerve" style="stroke-width:4" d="${lateralPlantar}"/>
<path class="x-muscle" d="${m.abductorHallucis}"/>
<path class="x-tendon" d="${m.achilles}"/>
<path class="x-soft" d="M186,268 C196,270 200,286 194,298 C188,304 180,300 180,290 C180,280 180,270 186,268 Z"/>
<path class="x-fascia" d="${m.plantarFascia}"/>
<g class="only-b">
  <ellipse class="x-heat" cx="246" cy="436" rx="56" ry="20"/>
  <path class="x-fault" d="M192,421 C228,416 270,424 306,429 L309,444 C274,447 236,447 199,442 C187,437 186,427 192,421 Z"/>
  <ellipse class="x-heat" cx="170" cy="320" rx="26" ry="46"/>
  <path class="x-fault" d="M152,300 L178,300 C174,322 170,344 166,366 L146,361 C146,340 148,318 152,300 Z"/>
  <path class="x-fault" d="M186,268 C196,270 200,286 194,298 C188,304 180,300 180,290 C180,280 180,270 186,268 Z"/>
  <path class="x-fault-line" d="M232,304 L225,326 L231,342 L222,362 L227,380 L216,406"/>
  <ellipse class="x-heat" cx="300" cy="276" rx="30" ry="40"/>
  <path class="x-fault-line" d="M276,214 C282,240 292,262 304,282 C314,296 324,306 334,312"/>
  <path class="x-fault-line" style="stroke-width:3" d="${heelBranch}"/>
</g>
`,
};

export default scene;
