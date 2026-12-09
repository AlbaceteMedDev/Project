import type { XScene } from '../types';
import { medial as m } from '../geometry.ts';

/*
  The inner (medial) side of a standing right foot and the lower leg, toes to the right, using the
  shared medial geometry (floor at y = 470, about 31 units per centimetre, heel to toe tip 26 cm).
  The leg is carried up to y = -220, about 22 cm above the floor, so the main nerve and artery of the
  leg show on their way into the foot.
  - The tibial nerve and the posterior tibial artery run down the back of the leg, deep to the calf
    muscles, pass behind the inner ankle bone (the medial malleolus, the lower end of the tibia) and
    continue into the sole as the plantar nerves and arteries, which reach the big toe.
  - The anterior tibial artery runs down the front of the leg on the outer side of the tibia (drawn
    behind the bone), crosses the front of the ankle and becomes the dorsalis pedis artery on the top
    of the foot. A branch of the superficial fibular nerve runs along the top of the foot to the big toe.
  - Diabetic nerve damage is length-dependent: it usually starts in the toes and spreads up in a "stocking"
    pattern. Narrowing of the arteries in diabetes is most often below the knee.
*/

const rest = (d: string) => d.slice(d.indexOf('C'));
const skinOpen = `M128,-220 C140,-150 158,-60 165,0 ${rest(m.skinLine)} C432,-80 434,-150 438,-220`;
const tibia =
  'M306,-220 L401,-220 C402,-150 404,-70 405,0 C406,90 412,160 428,205 C432,216 424,224 412,222 C405,232 398,250 382,262 C364,273 338,270 325,258 C312,246 305,228 300,214 C293,170 296,80 300,0 C301,-80 303,-150 306,-220 Z';
const calf = 'M134,-220 L268,-220 C262,-150 246,-70 222,0 L178,0 C166,-70 148,-150 134,-220 Z';

// Arteries. Posterior tibial: down the back of the leg, behind the inner ankle bone, into the sole.
const ptUpper = 'M283,-220 C283,-160 283,-100 283,-50';
const ptLower =
  'M283,-50 C283,20 285,100 288,150 C291,215 296,250 306,282 C318,322 350,352 400,372 C450,390 520,398 600,408 C670,416 730,430 790,442 C832,448 872,444 918,436';
// Anterior tibial (behind the tibia) becoming the dorsalis pedis on the top of the foot.
const atLeg = 'M392,-220 C394,-120 398,20 404,120 C408,170 418,196 436,212';
const dp = 'M436,212 C462,242 500,262 540,272 C580,282 612,294 648,308 C656,314 660,324 660,338';

// Nerves. Tibial nerve behind the artery, then the plantar nerve to the big toe.
const tnNear =
  'M269,-220 C268,-120 269,-20 273,80 C276,160 281,232 293,284 C305,330 340,364 394,384 C446,400 520,408 640,423';
const tnFar = 'M640,423 C690,430 740,442 790,454 C832,460 874,454 922,444';
// Branch of the superficial fibular nerve along the top of the foot: just under the skin, above the
// artery, then along the top of the first metatarsal and the big toe, 6 to 10 units inside the skin.
const sfNear = 'M421,-220 C419,-100 419,40 424,130 C428,172 436,198 452,214 C466,228 484,241 504,248 C540,260 590,275 646,297';
const sfFar = 'M646,297 C690,315 736,339 772,358 C804,375 836,387 866,391';

// The front of the foot, where the numbness starts (a haze, so the edge need not be exact).
const forefoot =
  'M640,286 C690,304 740,330 776,348 C792,356 806,368 826,374 C846,378 872,386 896,392 C920,396 938,406 946,422 C954,438 946,458 926,464 C908,468 888,467 868,463 C848,462 830,467 805,470 L660,470 C650,420 644,340 640,286 Z';

const dash = 'stroke-dasharray:4 10;opacity:0.55';

const scene: XScene = {
  slug: 'diabetic-foot-care',
  kind: 'inside',
  view: [-60, -240, 1080, 800],
  tile: [584, 255, 405, 270],
  viewName: 'the inner side of the right foot and lower leg, skin see-through to show a nerve and an artery',
  states: { a: 'Healthy', b: 'Diabetes affecting the foot' },
  alt: {
    a: 'The inner side of the right leg and foot. A yellow nerve and a red artery run down the back of the leg, behind the inner ankle bone and along the sole to the big toe. A second artery and nerve run along the top of the foot.',
    b: 'The nerves in the toes and the front of the foot are broken and faded under a yellow haze. An orange deposit narrows the artery in the leg and the arteries below it are thinner. An orange callus has built up under the ball of the foot, where an arrow shows the floor pressing up.',
  },
  labels: [
    { text: 'Nerve', at: [270, -110], to: [100, -120], anchor: 'end' },
    { text: 'Shin bone (tibia)', at: [345, -170], to: [480, -196] },
    { text: 'Artery', at: [284, -10], to: [480, -40], state: 'a' },
    { text: 'Narrowed artery', at: [284, -10], to: [480, -40], state: 'b' },
    { text: 'Inner ankle bone', at: [352, 258], to: [500, 140] },
    { text: 'Artery on top of the foot', at: [590, 287], to: [620, 200] },
    { text: 'Ball of the foot', at: [782, 464], to: [730, 536], anchor: 'end', state: 'a' },
    { text: 'Callus', at: [790, 466], to: [820, 540], state: 'b' },
    { text: 'Numb, tingling toes', at: [912, 432], to: [1000, 318], anchor: 'end', state: 'b' },
  ],
  points: [
    { state: 'a', at: [500, 402], text: 'Nerves carry feeling from the toes and sole up the leg. They warn you of a stone in your shoe, a blister or a spot that is rubbing.' },
    { state: 'a', at: [252, 262], text: 'Arteries bring blood down to the foot. At a foot exam the pulses are felt behind the inner ankle bone and on top of the foot.' },
    { state: 'a', at: [900, 468], text: 'Feeling is tested with simple tools, such as a thin nylon filament touched to the sole and a tuning fork.' },
    { state: 'b', at: [700, 436], text: 'High blood sugar over time can damage the nerves (peripheral neuropathy). It usually starts in the toes and spreads up, so a blister, cut or stone may go unnoticed.' },
    { state: 'b', at: [322, 20], text: 'The leg arteries can narrow (peripheral artery disease). Less blood reaches the skin, which then heals and fights infection more slowly.' },
    { state: 'b', at: [744, 500], text: 'Pressure on a bony spot such as the ball of the foot builds thick callus. A rubbed spot that goes unnoticed can become an open sore (ulcer).' },
    { state: 'b', at: [716, 372], text: 'Look at the tops, soles, heels and between the toes every day, with a mirror for the soles. A full foot exam at least once a year is the usual advice.' },
  ],
  sources: [
    'Boulton AJM, Armstrong DG, Albert SF, et al. Comprehensive foot examination and risk assessment: a report of the task force of the foot care interest group of the American Diabetes Association, with endorsement by the American Association of Clinical Endocrinologists. Diabetes Care. 2008;31(8):1679-1685.',
    'Pop-Busui R, Boulton AJM, Feldman EL, et al. Diabetic neuropathy: a position statement by the American Diabetes Association. Diabetes Care. 2017;40(1):136-154.',
    'Schaper NC, van Netten JJ, Apelqvist J, et al. Practical guidelines on the prevention and management of diabetes-related foot disease (IWGDF 2023 update). Diabetes Metab Res Rev. 2024;40(3):e3657.',
  ],
  art: `
<path class="x-ground" d="${m.ground}"/>
<path class="x-skin-fill" d="${skinOpen} Z"/>
<path class="x-skin-line" d="${skinOpen}"/>
<path class="x-cut" d="M128,-220 L438,-220"/>
<path class="x-muscle" d="${calf}"/>
<path class="x-tendon" d="${m.achilles}"/>
<path class="x-artery" style="opacity:0.5" d="${atLeg}"/>
<path class="x-bone" d="${m.calcaneus}"/>
<path class="x-bone-far" d="${m.talus}"/>
<path class="x-bone" d="${tibia}"/>
<path class="x-bone" d="${m.navicular}"/>
<path class="x-bone" d="${m.medialCuneiform}"/>
<path class="x-bone" d="${m.metatarsal1}"/>
<ellipse class="x-bone" cx="${m.sesamoid.cx}" cy="${m.sesamoid.cy}" rx="${m.sesamoid.rx}" ry="${m.sesamoid.ry}"/>
<path class="x-bone" d="${m.proximalPhalanx1}"/>
<path class="x-bone" d="${m.distalPhalanx1}"/>
<path class="x-nail" d="${m.nail}"/>
<path class="x-artery" d="${ptUpper}"/>
<path class="x-artery only-a" d="${ptLower}"/>
<path class="x-artery only-a" d="${dp}"/>
<path class="x-nerve" d="${tnNear}"/>
<path class="x-nerve" d="${sfNear}"/>
<path class="x-nerve only-a" d="${tnFar}"/>
<path class="x-nerve only-a" d="${sfFar}"/>
<g class="only-b">
  <path class="x-tingle" d="${forefoot}"/>
  <path class="x-nerve" style="${dash}" d="${tnFar}"/>
  <path class="x-nerve" style="${dash}" d="${sfFar}"/>
  <ellipse class="x-fault" cx="283" cy="-8" rx="11" ry="44"/>
  <path class="x-artery" style="stroke-width:2.5" d="${ptLower}"/>
  <path class="x-artery" style="stroke-width:3" d="${dp}"/>
  <path class="x-fault" d="M722,470 C740,459 812,457 838,466 C816,471 752,471 722,470 Z"/>
  <path class="x-arrow" d="M782,552 L782,486"/>
</g>
`,
};

export default scene;
