import { medial as m } from '../geometry.ts';
import type { XScene } from '../types';

/*
  Close-up of the heel from the inner side (the shared medial drawing, cropped), with the patient
  lying down for treatment, so no floor. The applicator presses on the skin under the heel and sends
  pulses into the sore start of the plantar fascia.
*/
const scene: XScene = {
  slug: 'shockwave-therapy',
  kind: 'how',
  view: [-80, 180, 700, 440],
  tile: [70, 330, 360, 240],
  viewName: 'the heel from the inner side, skin see-through',
  states: { a: 'Before', b: 'During a session' },
  alt: {
    a: 'The plantar fascia is thickened and glowing orange where it starts on the underside of the heel bone.',
    b: 'A handheld applicator presses against the skin under the heel, and rings of pressure spread up through the skin and fat into the sore start of the fascia.',
  },
  labels: [
    { text: 'Heel bone', at: [210, 372], to: [70, 300], anchor: 'end' },
    { text: 'Achilles tendon', at: [168, 250], to: [100, 214], anchor: 'end' },
    { text: 'Plantar fascia', at: [380, 443], to: [440, 540] },
    { text: 'Applicator', at: [214, 560], to: [300, 600], state: 'b' },
  ],
  points: [
    { state: 'a', at: [250, 452], text: 'In a long-lasting heel problem such as plantar fasciitis, the band is thick and sore where it starts on the heel bone.' },
    { state: 'a', at: [500, 380], text: 'Shockwave therapy is usually considered after stretching, supportive shoes and orthotics have had a fair trial.' },
    { state: 'b', at: [150, 540], text: 'Gel is spread on the skin, and a handheld applicator held against the sore spot delivers rapid pulses that feel like firm tapping.' },
    { state: 'b', at: [300, 410], text: 'The pulses pass through skin and fat into the sore tissue. They are thought to prompt the body’s own repair response; exactly how is still being studied.' },
    { state: 'b', at: [500, 380], text: 'A session takes minutes. Several sessions, often about a week apart, are typical, and any relief tends to build over weeks to months.' },
  ],
  sources: [
    'Sun J, Gao F, Wang Y, et al. Extracorporeal shock wave therapy is effective in treating chronic plantar fasciitis: a meta-analysis of RCTs. Medicine (Baltimore). 2017;96(15):e6621.',
    'Trojian T, Tucker AK. Plantar fasciitis. Am Fam Physician. 2019;99(12):744-750.',
  ],
  art: `
<path class="x-ground only-a" d="${m.ground}"/>
<path class="x-skin-fill" d="${m.skin}"/>
<path class="x-skin-line" d="${m.skinLine}"/>
<path class="x-muscle" d="${m.soleus}"/>
<path class="x-muscle" d="${m.abductorHallucis}"/>
<path class="x-tendon" d="${m.achilles}"/>
<path class="x-bone" d="${m.calcaneus}"/>
<path class="x-bone" d="${m.talus}"/>
<path class="x-bone" d="${m.tibia}"/>
<path class="x-cart" d="${m.ankleCartilage}"/>
<path class="x-bone" d="${m.navicular}"/>
<path class="x-bone" d="${m.medialCuneiform}"/>
<path class="x-bone" d="${m.metatarsal1}"/>
<path class="x-fascia" d="${m.plantarFascia}"/>
<ellipse class="x-heat" cx="236" cy="434" rx="70" ry="28"/>
<path class="x-fault" d="M190,420 C230,414 284,424 334,431 L338,447 C292,450 240,449 198,443 C185,437 184,426 190,420 Z"/>
<g class="only-b">
  <path class="x-tool" d="M178,478 C178,472 250,472 250,478 L262,640 L166,640 Z"/>
  <path class="x-tool" d="M182,474 C200,468 230,468 246,474 L246,480 C230,476 200,476 182,480 Z"/>
  <g>
    <path class="x-wave x-pulse" style="--wo:50% 100%" d="M174,468 A42,42 0 0 1 256,468"/>
    <path class="x-wave x-pulse" style="--wo:50% 100%" d="M150,468 A66,66 0 0 1 280,468"/>
    <path class="x-wave x-pulse" style="--wo:50% 100%" d="M126,468 A90,90 0 0 1 304,468"/>
  </g>
</g>
`,
};

export default scene;
