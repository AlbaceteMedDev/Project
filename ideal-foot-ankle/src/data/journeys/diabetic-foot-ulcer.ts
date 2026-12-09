import type { Journey, Measure } from './types';

/*
 * Case: a neuropathic plantar ulcer under the 2nd metatarsal head in a person with diabetes and loss
 * of protective sensation, with a mild claw 2nd toe that has pulled the fat pad forward.
 * Wound area is drawn as an ellipse; the sizes named in the imaging findings match the area values.
 * Wound colours follow the desaturated clinical palette allowed for wound illustrations.
 *
 * Layer stack under the 2nd metatarsal head, plantar to dorsal, weight-bearing, used by every section
 * finding below (depths from the skin surface after any callus is pared):
 *   1. plantar skin, about 2.4 mm: epidermis about 0.6 mm, then dermis        (Morrison 2021; Lintzeri 2022)
 *   2. sub-metatarsal-head fat pad, about 2.5 mm with claw toe: 2.4 to 4.9 mm (Bus 2004)
 *   3. digital slips of the plantar fascia (thin)
 *   4. flexor tendon sheath with FDB (plantar) and FDL (dorsal) of the 2nd toe
 *   5. plantar plate: the plantar part of the 2nd MTP joint capsule; the sheath is attached to its
 *      plantar surface
 *   6. 2nd MTP joint and the plantar articular surface of the 2nd metatarsal head, about 7.5 mm from
 *      the skin (plantar tissue of 7.85 mm or less under this head goes with high pressure: Abouaesha 2004)
 * Layers 3 to 5 have no separate published thickness in this setting; draw them thin, in this order,
 * between about 4.9 and 7.5 mm.
 * Wound depth is the deepest point a sterile probe reaches, so it includes a sinus tract.
 */

const IQR_AREA: [number, number] = [0.6, 4.0];

/** The Oyibo 2001 interquartile range describes ulcer size when first seen, so it is shown only at week 0. */
const area = (value: number, opts: { firstSeen?: boolean; extra?: string[] } = {}): Measure => ({
  id: 'wound-area',
  label: 'Wound area',
  value,
  unit: 'cm2',
  ...(opts.firstSeen ? { range: IQR_AREA } : {}),
  sourceIds: ['oyibo-2001', 'iwgdf-practical', ...(opts.extra || [])],
});

const depth = (value: number): Measure => ({
  id: 'wound-depth',
  label: 'Wound depth (deepest point a probe reaches)',
  value,
  unit: 'mm',
  sourceIds: ['morrison-2021', 'bus-2004', 'lintzeri-2022', 'abouaesha-2004', 'iwgdf-practical'],
});

const ut = (value: number): Measure => ({
  id: 'ut-grade',
  label: 'University of Texas grade (depth)',
  value,
  unit: 'score',
  range: [0, 3],
  sourceIds: ['armstrong-1998', 'oyibo-2001', 'iwgdf-classification'],
});

const SAGITTAL = 'sagittal section along the 2nd ray, through the ulcer and the 2nd metatarsal head';
const TRANSVERSE = 'transverse (short-axis) section through the 2nd metatarsal head and the ulcer';
const SURFACE = 'plantar surface view of the forefoot, centred on the 2nd metatarsal head';

export default {
  id: 'diabetic-foot-ulcer',
  title: 'A diabetic foot ulcer under the ball of the foot',
  services: ['diabetic-foot-ulcers', 'wound-care'],
  requiresOffer: 'woundCare',
  problemArea: {
    zone: 'ball',
    structures: [
      'plantar skin over the 2nd metatarsal head',
      'sub-metatarsal-head fat pad',
      'digital slips of the plantar fascia',
      'flexor tendon sheath of the 2nd toe (FDB and FDL)',
      'plantar plate of the 2nd metatarsophalangeal joint',
      '2nd metatarsophalangeal joint',
      '2nd metatarsal head',
    ],
    description:
      'An ulcer (an open sore) on the sole under the 2nd metatarsal head, the rounded end of the long bone behind the 2nd toe. Diabetes has dulled feeling in the foot, a problem called loss of protective sensation. A bent 2nd toe has pulled the fat pad that cushions this bone forward, so the bone presses harder on the skin with each step.',
  },
  plan: {
    title: 'What wound care for this ulcer typically involves',
    intro:
      'This is the plan a podiatrist typically sets for a shallow ulcer of this kind, without infection and with good blood flow, following international guidelines. It shows what wound care involves; it is not advice for you. Your own plan depends on the size and depth of your wound, infection, blood flow and your general health.',
    tasks: [
      {
        id: 'debride',
        who: 'podiatrist',
        what: 'Your podiatrist pares away the callus and any dead tissue in and around the ulcer with a sterile blade. This is called sharp debridement. In a numb foot it is usually done without numbing medicine. It is held back if blood flow to the foot is very poor.',
        when: 'At the first visit, then as often as the wound needs',
        why: 'Callus raises the pressure on the wound and hides how deep it goes. Clearing it lowers that pressure and lets the wound be measured and heal from the base.',
        sourceIds: ['iwgdf-practical', 'iwgdf-wound-healing', 'young-1992'],
      },
      {
        id: 'offload',
        who: 'together',
        what: 'Wear a knee-high cast or walker boot that cannot be taken off. This can be a total contact cast (a cast moulded to the foot and leg) or a walker boot sealed shut. Use a cane, crutches or a walker if the device makes you unsteady.',
        when: 'Every step, day and night, until the ulcer has closed',
        why: 'Taking pressure off the ulcer is called offloading, and it is what lets the wound close. A device you cannot remove protects every step, at home too. It is used when the wound has no more than a mild infection and blood flow is good enough to heal. When infection or poor blood flow is more serious, or the wound drains so much that the dressing needs changing often, a boot you can take off is used so the wound can be checked often, and the infection or blood flow is treated first.',
        sourceIds: ['iwgdf-offloading', 'iwgdf-practical', 'iwgdf-pad', 'armstrong-2005', 'katz-2005', 'armstrong-2001'],
      },
      {
        id: 'offload-removable',
        who: 'together',
        what: 'Wear the knee-high walker boot for every step, including short trips at home, such as to the kitchen or to the bathroom at night. Keep a cane, crutches or a walker by the bed if the boot makes you unsteady. Take it off only when your podiatrist says you may, for example to wash.',
        when: 'Every time you stand or take a step, until the ulcer has closed',
        why: 'A removable boot protects the ulcer only while it is on. If it is hard to wear, tell your podiatrist; a walking aid or a different device may help.',
        sourceIds: ['iwgdf-offloading', 'armstrong-2003', 'crews-2016'],
      },
      {
        id: 'dressings',
        who: 'together',
        what: 'Keep the dressing your podiatrist chose in place. Keep the cast or boot and the dressing dry, and use a cast cover to bathe. Wash your other foot every day, but do not soak it.',
        when: 'Dressings are changed at each visit, or as your podiatrist shows you',
        why: 'A dressing that soaks up extra fluid and keeps the wound moist helps it heal. Soaking softens the skin and can break it down.',
        sourceIds: ['iwgdf-practical', 'iwgdf-wound-healing'],
      },
      {
        id: 'infection-check',
        who: 'podiatrist',
        what: 'Your podiatrist checks the wound for infection: redness, warmth, swelling, tenderness, pus and smell. A sterile metal probe is passed gently into the wound to feel whether it reaches bone (the probe-to-bone test). If the wound looks infected, a small piece of tissue is taken from the cleaned wound for the lab, rather than a swab, and blood tests may be ordered. An X-ray is taken when the ulcer reaches below the skin. When bone infection is still in doubt, an MRI may be ordered.',
        when: 'At every visit',
        why: 'Infection can spread fast in a foot with diabetes, and nerve damage can hide the usual signs such as pain.',
        sourceIds: ['iwgdf-practical', 'iwgdf-infection'],
      },
      {
        id: 'circulation',
        who: 'podiatrist',
        what: 'Your podiatrist checks the blood flow to the foot: feels the pulses, listens to the pulse sound with a Doppler probe, and measures the blood pressure at the ankle and the toe. When blood flow is low, or the wound is not getting smaller, you are referred to a vascular specialist.',
        when: 'At the first visit, and again if the wound has not shrunk by half in 4 weeks',
        why: 'A wound cannot heal without enough blood flow, and poor flow changes the plan.',
        sourceIds: ['iwgdf-practical', 'iwgdf-pad'],
      },
      {
        id: 'blood-sugar',
        who: 'together',
        what: 'Keep your blood sugar in the range your diabetes care team has set, and tell them about the ulcer.',
        when: 'Every day',
        why: 'Good blood sugar control supports healing, and blood sugar that suddenly runs high can be a sign of infection.',
        sourceIds: ['iwgdf-practical'],
      },
      {
        id: 'visits',
        who: 'together',
        what: 'Come to every wound check, even when the foot looks fine to you.',
        when: 'Usually every week while you are in a cast or boot, and at least every week if the wound is infected or blood flow is reduced',
        why: 'Each visit measures the wound, clears new callus, checks the cast or boot and catches problems early.',
        sourceIds: ['iwgdf-offloading', 'iwgdf-wound-healing', 'iwgdf-practical', 'armstrong-2005', 'sheehan-2003'],
      },
      {
        id: 'self-check',
        who: 'you',
        what: 'Look at your other foot and the skin around the cast or boot every day. Call your podiatrist the same day if you notice a new sore, blister or break in the skin, new redness, warmth or swelling, more drainage, pus or a bad smell, or new pain or throbbing in the foot. Also call the same day about a toe or patch of skin turning dark, purple, gray or black, a foot that is suddenly red, warm and swollen, blood sugar that runs higher than usual, or a cast or boot that rubs, cracks, gets wet or feels too tight. If the office is closed, go to urgent care or an emergency room. Seek emergency care for fever, chills, feeling unwell, blood sugar that is suddenly hard to control, or red streaks running up the foot or leg. Call 911 or go to an emergency room if your foot becomes suddenly cold, pale or blue, or suddenly numb or weak, whether or not it hurts.',
        when: 'Every day, and as soon as you notice a change',
        why: 'Nerve damage can hide pain, so looking is how you catch a problem early. Infection in a foot with diabetes can spread fast; fever, chills or red streaks can mean it is spreading through the body. Skin that turns dark or black can mean the tissue is dying. A foot that turns suddenly cold, pale or weak can mean its blood supply is blocked, and nerve damage can hide the pain. Casts can also rub, or press too tightly, and cause new sores.',
        sourceIds: ['iwgdf-practical', 'iwgdf-infection', 'iwgdf-offloading', 'iwgdf-pad', 'medlineplus-foot-ulcer', 'medlineplus-cellulitis', 'medlineplus-gangrene', 'medlineplus-embolism'],
      },
      {
        id: 'after-closure',
        who: 'together',
        what: 'Once the ulcer has closed, wear the prescribed shoes with custom orthotics every time you are on your feet, indoors and outdoors. Do not walk barefoot, in socks only or in thin slippers, and do not go back to the shoes you wore when the ulcer formed.',
        when: 'Every day, from the day you leave the cast, for life',
        why: 'The foot is now in remission: healed, but at high risk of a new ulcer. Shoes and orthotics that take pressure off the old spot lower that risk, but only while they are on.',
        sourceIds: ['iwgdf-prevention', 'bus-2013', 'waaijman-2013', 'iwgdf-practical'],
      },
      {
        id: 'daily-foot-check',
        who: 'you',
        what: 'Look at both feet every day, soles included, using a mirror or a helper. Call your podiatrist the same day about blood under a callus, a blister, a crack or any open skin, new redness, warmth or swelling, a toe or patch of skin turning dark, purple, gray or black, or a foot that is suddenly red, warm and swollen, even without a wound. If the office is closed, go to urgent care or an emergency room. Seek emergency care for fever, chills, feeling unwell or red streaks running up the foot or leg. Call 911 or go to an emergency room if your foot becomes suddenly cold, pale or blue, or suddenly numb or weak, whether or not it hurts.',
        when: 'Every day, for life',
        why: 'A healed ulcer often comes back, and early signs can be treated before the skin breaks. A foot that turns suddenly cold, pale or weak can mean its blood supply is blocked, and nerve damage can hide the pain.',
        sourceIds: ['iwgdf-prevention', 'iwgdf-practical', 'iwgdf-pad', 'medlineplus-cellulitis', 'medlineplus-gangrene', 'medlineplus-embolism'],
      },
      {
        id: 'temperature',
        who: 'you',
        what: 'If your podiatrist suggests it, check the skin temperature of the same spots on both feet with an infrared thermometer. If one spot is more than 2.2 °C (4 °F) warmer than the same spot on the other foot two days in a row, walk less and call your podiatrist.',
        when: 'Once a day, if advised',
        why: 'A warm spot can be the first sign of inflammation under the skin, before anything shows.',
        sourceIds: ['iwgdf-prevention'],
      },
      {
        id: 'follow-up',
        who: 'together',
        what: 'Keep regular foot checks after healing: callus and nail care, a footwear check and a look at both feet.',
        when: 'Every 1 to 3 months',
        why: 'A healed ulcer puts you in the highest risk group, and early signs of a new ulcer can be treated before the skin breaks.',
        sourceIds: ['iwgdf-practical', 'iwgdf-prevention'],
      },
    ],
  },
  paths: [
    {
      id: 'left-alone',
      label: 'Left alone',
      kind: 'natural-history',
      adherence: 'none',
      services: [],
      summary:
        'Studies do not leave ulcers untreated, so this path is built from what studies show about ulcers that keep taking pressure, stay open longer or become infected. The weeks shown are an example; no study follows untreated ulcers week by week. It shows what can happen, with how likely each step is. Many people never reach the later stages, and care can help at every stage.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'An ulcer hides under a callus',
          seeing:
            'A thick, yellow-white callus covers the ball of the foot under the 2nd toe, with dark red-brown specks of old blood showing through it. Under the callus, the cross-section shows an open sore about 16 by 12 mm across and about 3 mm deep, through the skin into the fat pad. The fat pad under the bone is thin and pushed forward toward the toe.',
          means:
            'Callus is thick, hard skin that builds up where pressure is high. In a foot with neuropathy (nerve damage that dulls feeling), the callus keeps raising the pressure until the tissue under it bleeds and breaks down into an ulcer. In one small study, ulcers were about 11 times more likely to form under a callus than elsewhere. Blood under a callus is a warning sign that the skin may already be broken underneath. If you see blood under a callus, call your podiatrist the same day.',
          feels:
            'Usually nothing. Loss of protective sensation means the foot does not send the pain that would make you limp. You may notice a stain on your sock.',
          likelihood: 'typical',
          measures: [area(1.5, { firstSeen: true }), depth(3), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Hyperkeratotic callus plaque centred on the 2nd metatarsal head, white-yellow, desaturated',
                'Subcallus haemorrhage: dark red-brown speckled discolouration within the callus',
                'Ulcer outline under the callus shown as a dotted ellipse, 16 x 12 mm, long axis along the 2nd ray',
                'Surrounding skin normal in colour; no erythema; no maceration',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Thickened stratum corneum (callus) forming a roof over the ulcer',
                'Ulcer cavity 16 mm long and 3 mm deep: through the epidermis and the full dermis (skin about 2.4 mm) into the superficial fat pad',
                'Thin layer of old blood (haematoma) under the callus roof',
                'Sub-metatarsal-head fat pad thinned to about 2.5 mm and displaced distally toward the base of the proximal phalanx',
                'Deep to the fat pad, in order: digital slips of the plantar fascia, flexor tendon sheath with FDB and FDL, plantar plate, metatarsal head; all intact',
                '2nd toe in mild claw posture: MTP joint extended, PIP joint flexed',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Ulcer 12 mm wide and 3 mm deep, centred under the 2nd metatarsal head',
                'FDL and FDB tendons of the 2nd toe in an intact sheath, plantar to the plantar plate',
                'Between the ulcer base and the flexor sheath: the deep fat pad and the digital slips of the plantar fascia',
              ],
            },
            {
              modality: 'xray',
              view: 'DP and medial oblique, forefoot',
              findings: [
                'Normal bone density and a smooth cortical outline of the 2nd metatarsal head',
                'Mild hyperextension at the 2nd MTP joint, in keeping with a claw toe',
                'No soft-tissue gas and no foreign body',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'callus with subcallus haemorrhage; full-thickness skin break under the callus' },
            { structure: 'sub-metatarsal-head fat pad', change: 'thinned (about 2.5 mm against about 6.0 mm in neuropathic feet without toe deformity) and displaced distally; ulcer base in its superficial part' },
            { structure: '2nd toe', change: 'claw posture: MTP extension, PIP flexion' },
            { structure: 'plantar fascia slips, flexor tendon sheath, plantar plate, 2nd metatarsal head', change: 'normal' },
          ],
          sourceIds: ['iwgdf-practical', 'iwgdf-prevention', 'murray-1996', 'young-1992', 'bus-2004', 'lintzeri-2022', 'morrison-2021', 'oyibo-2001', 'armstrong-1998'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'The callus builds back over the edge',
          seeing:
            'The ulcer is a little wider, about 18 by 13 mm, and about 3.5 mm deep. A ring of callus has built up around it again. The edge is undermined: the skin overhangs a hollow under the rim. The base is pale pink with patches of slough, a soft yellow layer of dead cells and fluid.',
          means:
            'Each step presses the wound and pushes the callus back up. Walking on a foot that cannot feel is a main reason an ulcer on the sole does not heal.',
          feels: 'Still little or no pain. Some fluid may show on your sock.',
          likelihood: 'typical',
          measures: [area(1.8), depth(3.5), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 18 x 13 mm with a raised white callus rim',
                'Undermined edge at the distal margin',
                'Wound bed mostly pale, dull granulation with patches of yellow slough',
                'No erythema beyond the rim',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer 3.5 mm deep, base within the thinned fat pad',
                'Callus rim overhanging the wound edge, with an undermined pocket beneath it',
                'Plantar fascia slips, flexor tendon sheath, plantar plate and metatarsal head intact',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'ulcer with callus rim and undermined edge' },
            { structure: 'sub-metatarsal-head fat pad', change: 'ulcer base within the fat pad' },
          ],
          sourceIds: ['iwgdf-practical', 'young-1992', 'oyibo-2001'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'The ulcer deepens instead of shrinking',
          seeing:
            'The ulcer is about 19 by 15 mm and about 4.5 mm deep. Slough covers much of the base. The skin at the edge is white and soft from moisture, called maceration. The base now sits deep in the fat pad, just short of the plantar fascia (a tough band along the sole) and the sheath around the tendons that bend the 2nd toe.',
          means:
            'A wound that is on track has usually shrunk by about half by week 4. This one has grown. In a study of about 200 people with foot ulcers, ulcers that shrank more than the middle amount by week 4 closed by week 12 about 6 times in 10. Ulcers that shrank less closed about 1 time in 10.',
          likelihood: 'possible',
          measures: [area(2.2, { extra: ['sheehan-2003'] }), depth(4.5), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 19 x 15 mm with a thick callus rim',
                'Yellow slough over most of the bed; a little dull granulation at one margin',
                'Macerated white edge',
                'No spreading erythema',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer 4.5 mm deep, base in the deep fat pad, plantar to the digital slips of the plantar fascia and the flexor tendon sheath',
                'Slough layer lining the base',
                'Fascial slips and flexor sheath intact but close to the base; plantar plate and metatarsal head intact deeper still',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Ulcer 15 mm wide, base in the deep fat pad',
                'Flexor tendons intact in their sheath just dorsal to the base, with the plantar plate dorsal to the sheath',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'larger ulcer, macerated edge, callus rim' },
            { structure: 'sub-metatarsal-head fat pad', change: 'mostly lost under the ulcer' },
          ],
          sourceIds: ['sheehan-2003', 'iwgdf-pad', 'iwgdf-practical', 'oyibo-2001'],
        },
        {
          id: 'w8',
          label: 'Week 8',
          at: { value: 8, unit: 'week' },
          title: 'Infection spreads into deeper tissue',
          seeing:
            'Redness spreads about 2.5 cm out from the wound edge, the ball of the foot is swollen, and cloudy yellow fluid (pus) sits in the wound. The cross-section shows the ulcer about 5.5 mm deep, through the plantar fascia and into the sheath around the flexor tendons of the 2nd toe. The plantar plate, the tough underside of the joint at the base of the toe, lies just beyond the sheath and is still intact. The X-ray shows soft-tissue swelling, but the bone still looks normal.',
          means:
            'Infection with redness 2 cm or more from the edge, or reaching tendon or joint, is graded moderate. On the University of Texas scale this ulcer is now grade 2 (it reaches tendon), stage B (infected). Infection is common: about half of diabetic foot ulcers are already infected when people first seek care. In one study, wounds open more than 30 days had about 4.7 times the odds of infection. Fever is often absent, so redness, warmth, swelling, pus or a smell may be the only signs. These signs need care the same day. With fever, chills, feeling unwell or red streaks up the leg, seek emergency care. A moderate infection is treated with antibiotics, usually started through a vein, sometimes in hospital, and sometimes with surgery to drain pus or remove dead tissue. An MRI may be ordered when a pocket of pus (an abscess) is suspected.',
          feels: 'The foot may feel warm and look swollen. Blood sugar may run higher than usual.',
          likelihood: 'possible',
          measures: [area(2.6), depth(5.5), ut(2)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 21 x 16 mm',
                'Erythema extending about 25 mm from the wound margin, desaturated pink-red, irregular border',
                'Cream-yellow purulent exudate on the wound bed',
                'Periwound oedema; macerated edge; slough over most of the bed',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer 5.5 mm deep: through the fat pad and the digital slips of the plantar fascia, base opening the flexor tendon sheath (UT grade 2)',
                'Flexor tendon sheath distended with fluid (tenosynovitis); FDB and FDL tendons intact',
                'Oedematous, inflamed fat pad (cellulitis) tracking proximally along the flexor tendon sheath',
                'Plantar plate dorsal to the sheath intact; metatarsal head cortex intact',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Ulcer 16 mm wide, base at the flexor tendon sheath',
                'Fluid around the FDL and FDB tendons inside the sheath',
                'Plantar plate intact dorsal to the sheath',
                'No abscess cavity',
              ],
            },
            {
              modality: 'xray',
              view: 'DP and medial oblique, forefoot',
              findings: [
                'Plantar soft-tissue swelling over the 2nd metatarsal head',
                'Soft-tissue defect at the ulcer site',
                'No cortical erosion, periosteal reaction or demineralisation: bone appears normal',
                'No soft-tissue gas and no foreign body',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal T1 along the 2nd ray',
              findings: [
                'Ulcer crater in the plantar soft tissue',
                'Low T1 signal replacing the plantar fat around the ulcer (cellulitis)',
                'Normal high T1 marrow signal in the 2nd metatarsal head',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal STIR along the 2nd ray',
              findings: [
                'High-signal soft-tissue oedema around the ulcer and along the flexor tendon sheath',
                'Fluid within the tendon sheath',
                'No 2nd MTP joint effusion',
                'No marrow oedema in the 2nd metatarsal head',
                'No fluid collection (no abscess)',
              ],
            },
          ],
          anatomy: [
            { structure: 'digital slips of the plantar fascia', change: 'breached under the ulcer' },
            { structure: 'flexor tendon sheath of the 2nd toe', change: 'exposed at the ulcer base; inflamed and fluid-filled (tenosynovitis)' },
            { structure: 'plantar soft tissue of the forefoot', change: 'cellulitis and oedema' },
            { structure: 'plantar plate of the 2nd MTP joint, 2nd metatarsal head', change: 'normal' },
          ],
          sourceIds: ['iwgdf-infection', 'iwgdf-practical', 'lavery-2006', 'prompers-2007', 'armstrong-1998', 'oyibo-2001'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Infection can reach the joint and the bone',
          seeing:
            'A sterile probe passed into the ulcer touches hard, gritty bone. The cross-section shows a narrow track, called a sinus tract, running from the ulcer base through the tendon sheath and the plantar plate into the joint at the base of the 2nd toe, against the underside of the 2nd metatarsal head. An MRI is a scan that uses a magnet to show soft tissue and the marrow inside bone. Here it shows fluid in the joint, and marrow that is dark in a solid patch on one type of image (T1) and bright on another (STIR), the pattern of infection. The X-ray still looks close to normal.',
          means:
            'Osteomyelitis is infection in the bone; septic arthritis is infection in a joint. The plantar plate is part of the joint lining, so a track through it lets infection into the joint. On the University of Texas scale this is grade 3 (it reaches bone or joint), stage B (infected). In one study of foot infections in people with diabetes, about 1 in 5 had reached bone. X-rays are slow to show early bone infection, so a normal X-ray does not rule it out and is often repeated 2 to 3 weeks later. MRI shows the marrow change sooner. In one study, a solid dark patch of marrow on T1 images was found in 95% of bone infections. An MRI may be ordered when the diagnosis is still in doubt. An ulcer that drains, or that is getting bigger or deeper, needs prompt care.',
          feels: 'Often still little pain. Fluid may keep draining, and the toe may look swollen.',
          likelihood: 'possible',
          measures: [area(3.0), depth(7.5), ut(3)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 22 x 17.5 mm with a central sinus opening at the base',
                'Slough and pale, unhealthy granulation',
                'Erythema around the wound and over the base of the 2nd toe; 2nd toe swollen',
                'Purulent drainage',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer crater 5.5 mm deep; sinus tract from its base through the flexor tendon sheath and the plantar plate into the 2nd MTP joint, ending on the plantar articular surface of the metatarsal head about 7.5 mm from the skin',
                'Plantar plate breached along the tract; joint capsule distended with fluid (septic arthritis)',
                'Inflamed marrow (osteomyelitis) in the plantar metatarsal head under the tract',
                'Inflamed tendon sheath and soft tissue around the flexor tendons',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Sinus tract passing through the flexor sheath and plantar plate to the plantar surface of the 2nd metatarsal head',
                'Fluid in the 2nd MTP joint',
                'Marrow change in the plantar metatarsal head',
              ],
            },
            {
              modality: 'xray',
              view: 'DP and medial oblique, forefoot',
              findings: [
                'Soft-tissue swelling and the ulcer defect',
                'No definite cortical erosion of the 2nd metatarsal head yet; at most subtle loss of sharpness of the plantar cortex',
                '2nd MTP joint space preserved',
                'No periosteal reaction',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal T1 along the 2nd ray',
              findings: [
                'Confluent low T1 marrow signal in a medullary distribution in the 2nd metatarsal head',
                'Sinus tract from the ulcer through the plantar plate to the plantar articular surface',
                'Thinned plantar cortex at the tract',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal STIR along the 2nd ray',
              findings: [
                'High marrow signal in the 2nd metatarsal head matching the T1 abnormality',
                '2nd MTP joint effusion with synovitis (septic arthritis)',
                'High-signal sinus tract and surrounding soft-tissue oedema',
              ],
            },
          ],
          anatomy: [
            { structure: '2nd metatarsal head', change: 'osteomyelitis: marrow inflammation under the sinus tract' },
            { structure: '2nd MTP joint', change: 'septic arthritis: joint effusion and synovitis' },
            { structure: 'plantar plate of the 2nd MTP joint', change: 'breached by the sinus tract' },
            { structure: 'flexor tendon sheath of the 2nd toe', change: 'crossed by the sinus tract; inflamed' },
            { structure: 'plantar soft tissue of the forefoot', change: 'cellulitis' },
          ],
          sourceIds: ['lavery-2006', 'iwgdf-infection', 'iwgdf-practical', 'johnson-2009', 'donovan-2010', 'armstrong-1998'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Bone and joint damage show on the X-ray',
          seeing:
            'The X-ray now shows the underside of the 2nd metatarsal head worn away (cortical erosion), patchy thinning of the bone (demineralisation), a narrowed joint at the base of the 2nd toe and a thin line of new bone along the shaft (periosteal reaction). The ulcer is larger and drains through a track into the joint and the bone.',
          means:
            'Bone infection is treated with antibiotics, and sometimes with surgery to remove infected bone, which can mean losing a toe or part of the forefoot. Even with treatment, the outlook after an infected ulcer is guarded. In a study of people treated with antibiotics for an infected foot ulcer, nearly half of whom also had poor blood flow, about 46 in 100 had healed a year later, and about 17 in 100 had an amputation of some part of that foot, from a toe to more. Care can still close the wound at this stage, but treatment is bigger and longer. An ulcer that is getting bigger or deeper needs prompt care.',
          likelihood: 'uncommon',
          measures: [area(3.5), depth(8.5), ut(3)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 24 x 18.5 mm with a sinus opening',
                'Slough-covered bed, purulent drainage',
                'Erythema and swelling over the forefoot and 2nd toe',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer crater 5.5 mm deep; sinus tract through the destroyed plantar plate and the 2nd MTP joint into the eroded metatarsal head, about 8.5 mm from the skin',
                'Plantar subchondral and cortical erosion of the metatarsal head',
                'Marrow change through the head and into the distal shaft',
                'Joint space narrowed; smaller erosion at the plantar base of the proximal phalanx',
              ],
            },
            {
              modality: 'xray',
              view: 'DP and medial oblique, forefoot',
              findings: [
                'Cortical erosion of the plantar 2nd metatarsal head',
                '2nd MTP joint-space narrowing with subchondral erosion of the metatarsal head and a smaller erosion at the base of the proximal phalanx',
                'Focal demineralisation (loss of trabecular pattern) in the head',
                'Periosteal reaction along the distal 2nd metatarsal shaft',
                'Soft-tissue swelling and the ulcer defect',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal T1 along the 2nd ray',
              findings: [
                'Confluent low T1 medullary marrow signal through the 2nd metatarsal head and distal shaft',
                'Smaller area of low T1 marrow signal at the base of the 2nd proximal phalanx',
                'Cortical break at the plantar surface with the sinus tract entering the bone',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal STIR along the 2nd ray',
              findings: [
                'High marrow signal matching the T1 abnormality in the metatarsal head, distal shaft and proximal phalanx base',
                '2nd MTP joint effusion and synovitis',
                'Periosteal oedema along the distal shaft',
                'High-signal sinus tract and soft-tissue oedema',
              ],
            },
          ],
          anatomy: [
            { structure: '2nd metatarsal head', change: 'osteomyelitis with plantar subchondral and cortical erosion and demineralisation' },
            { structure: '2nd metatarsal shaft', change: 'periosteal reaction distally' },
            { structure: '2nd MTP joint', change: 'septic arthritis with joint-space narrowing' },
            { structure: 'base of the 2nd proximal phalanx', change: 'early osteomyelitis spread from the infected joint' },
            { structure: 'plantar plate of the 2nd MTP joint', change: 'destroyed along the tract' },
          ],
          sourceIds: ['iwgdf-infection', 'iwgdf-practical', 'ndosi-2018', 'donovan-2010'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['wound-care', 'diabetic-foot-ulcers', 'digital-x-ray', 'custom-orthotics', 'diabetic-foot-care'],
      summary:
        'The same ulcer, with the plan followed. The callus is cleared, the foot stays in a cast that cannot come off, and the wound is checked every week. Once it closes, protective shoes and custom orthotics follow. Healing is not certain: in trials, about 1 to 3 in 10 ulcers like this were still open at 12 weeks.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'The callus is cleared and the foot goes into a cast',
          seeing:
            'With the callus pared away, the ulcer shows: about 16 by 12 mm and 3 mm deep, with a pink base and a firm edge. No redness spreads from it, and a sterile probe does not reach bone. The X-ray shows normal bone. A knee-high cast now holds the foot, shaped to keep weight off the ulcer.',
          means:
            'This is a shallow ulcer without infection or poor blood flow, grade 1, stage A on the University of Texas scale: the kind that heals best when pressure is kept off it all the time. Clearing the callus lowers the pressure on the spot and shows the true size of the wound. Strong foot pulses and normal ankle and toe pressures show that blood flow is good enough to heal, so a cast can be used.',
          feels: 'The cast feels heavy and changes how you walk. A cane, crutches or a walker can help if you feel unsteady.',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.5, { firstSeen: true }), depth(3), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Callus pared away; ulcer 16 x 12 mm fully visible',
                'Wound bed pink-red granulation with a thin film of slough',
                'Edge attached and firm, no undermining',
                'No erythema, no maceration',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer 3 mm deep, base in the superficial fat pad just beneath the dermis; callus removed',
                'Sub-metatarsal-head fat pad thinned to about 2.5 mm and displaced distally',
                'Plantar fascia slips, flexor tendon sheath, plantar plate and metatarsal head intact',
              ],
            },
            {
              modality: 'xray',
              view: 'DP and medial oblique, forefoot',
              findings: [
                'Normal bone density and cortical outline of the 2nd metatarsal head',
                'Mild 2nd MTP hyperextension (claw toe)',
                'No soft-tissue gas and no foreign body',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'clean shallow ulcer, callus removed' },
            { structure: 'sub-metatarsal-head fat pad', change: 'thinned and displaced distally' },
            { structure: '2nd toe', change: 'claw posture' },
          ],
          sourceIds: ['iwgdf-practical', 'iwgdf-offloading', 'iwgdf-pad', 'young-1992', 'oyibo-2001', 'armstrong-1998'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'The wound bed turns red and granular',
          seeing:
            'The ulcer is smaller, about 14 by 10 mm, and shallower. The base is filled with red, bumpy granulation tissue, new tissue full of tiny blood vessels. A thin pink rim of new skin has started at the edge. Very little callus has come back.',
          means:
            'Granulation tissue is the body rebuilding the wound from the bottom up. In a fresh wound it starts to form about 4 days after the injury. Once pressure is off and the dead tissue is cleared, a stalled ulcer can move into this rebuilding phase too. Keeping the cast on for every step is what lets it grow.',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.1), depth(2), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 14 x 10 mm',
                'Bright red, moist, granular wound bed',
                'Thin pink epithelial rim advancing from the edge',
                'Minimal callus at the margin',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer 2 mm deep, base back at the level of the dermis and filling with granulation tissue',
                'New epithelium starting at the wound edges',
              ],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'granulating ulcer with an advancing epithelial edge' }],
          sourceIds: ['gonzalez-2016', 'oyibo-2001', 'armstrong-2005'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'Past the 4-week marker',
          seeing:
            'The ulcer is about 11 by 7 mm, about 60% smaller than at the first visit. The base is almost level with the skin and filled with red granulation. The edges draw inward, which is called contraction, as new skin grows across from them.',
          means:
            'Shrinking by half or more in 4 weeks is a good sign. In a study of about 200 people with foot ulcers, ulcers that shrank more than the middle amount by week 4 closed by week 12 about 6 times in 10, against about 1 in 10 for those that shrank less. If a wound does not shrink by half in 4 weeks, guidelines advise checking blood flow again and looking again at the plan.',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(0.6, { extra: ['sheehan-2003'] }), depth(1), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 11 x 7 mm',
                'Red granulation almost level with the skin',
                'Wound edges drawn inward (contraction); broad pink epithelial edge closing in from all sides',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer 1 mm deep',
                'Granulation tissue filling the defect; epithelium covering the margins',
              ],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'small granulating ulcer, contracting, mostly re-epithelialised' }],
          sourceIds: ['sheehan-2003', 'iwgdf-pad', 'gonzalez-2016'],
        },
        {
          id: 'w8',
          label: 'Week 8',
          at: { value: 8, unit: 'week' },
          title: 'The ulcer has closed',
          seeing:
            'New skin covers the whole wound. The spot is pink, thin and flat, a little shiny, with no fluid coming from it.',
          means:
            'In trials of casts and sealed boots that cannot be taken off, between about 7 and 9 in 10 ulcers like this one closed within 12 weeks, and in one trial those that closed took about 6 weeks on average. New skin is thin and tears easily, so your podiatrist decides when you are ready to leave the cast.',
          tasks: ['offload', 'infection-check', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(0), depth(0), ut(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Closed wound: thin, pink, slightly shiny new epithelium over the old ulcer site',
                'No exudate, no callus',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Continuous thin new epidermis over immature scar tissue',
                'Thinned fat pad and claw toe unchanged',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'closed with thin new epithelium over immature scar' },
            { structure: 'sub-metatarsal-head fat pad', change: 'still thinned and displaced' },
          ],
          sourceIds: ['armstrong-2005', 'katz-2005', 'armstrong-2001'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Protective shoes and custom orthotics take over',
          seeing:
            'The skin over the 2nd metatarsal head is closed. The cross-section shows thin new skin over firmer scar tissue, above the same thin fat pad. The foot now sits in an extra-depth shoe on a custom orthotic with extra relief under the old ulcer site.',
          means:
            'The thin fat pad and the lost feeling are still there, so the foot is now in remission: healed, but at high risk of a new ulcer. Guidelines advise shoes shown to lower the pressure at the old spot, for example by 30% or more compared with ordinary therapeutic shoes. They help only while they are on. In one trial, among people who wore their shoes for at least 80% of their steps, those whose shoes had been adjusted to lower the pressure had about half as many new ulcers as those in standard custom shoes (about 1 in 4 against about 1 in 2). Across everyone in the trial the adjusted shoes made no clear difference, because shoes cannot help when they are off. Under the new skin, the scar keeps getting stronger for a year or more.',
          tasks: ['after-closure', 'daily-foot-check', 'temperature', 'follow-up', 'blood-sugar'],
          measures: [area(0), depth(0), ut(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Healed scar, pink and flat', 'No callus, no haemorrhage'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Epidermis thickening over a maturing scar',
                'Custom orthotic under the forefoot with a relief zone beneath the 2nd metatarsal head',
                'Fat pad and toe posture unchanged',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'maturing scar (remodelling)' },
            { structure: 'sub-metatarsal-head fat pad', change: 'still thinned; load spread by the orthotic' },
          ],
          sourceIds: ['iwgdf-prevention', 'bus-2013', 'gonzalez-2016', 'iwgdf-practical'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Healed and in remission',
          seeing: 'The scar is flatter and paler, and still firm. There is no callus and no blood under the skin at the old site.',
          means:
            'About 4 in 10 people have a new ulcer within a year of healing, so foot checks go on every 1 to 3 months. Wear the prescribed shoes indoors as well as outdoors: in one study people wore them for only about 61% of their steps at home, where they walked the most. The scar is still gaining strength.',
          tasks: ['after-closure', 'daily-foot-check', 'temperature', 'follow-up', 'blood-sugar'],
          measures: [area(0), depth(0), ut(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Maturing scar, paler and flatter than at week 12', 'No callus, no subcutaneous haemorrhage, no fissures'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Maturing scar under intact epidermis', 'Thinned fat pad and claw toe unchanged'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'maturing scar, still remodelling; skin intact' }],
          sourceIds: ['iwgdf-prevention', 'iwgdf-practical', 'waaijman-2013', 'gonzalez-2016'],
        },
      ],
    },
    {
      id: 'plan-partly-followed',
      label: 'Plan partly followed',
      kind: 'treatment',
      adherence: 'partial',
      services: ['wound-care', 'diabetic-foot-ulcers', 'digital-x-ray', 'custom-orthotics', 'diabetic-foot-care'],
      summary:
        'The same ulcer, treated with a walker boot that can be taken off and is worn for some steps but not others. This is common: in two studies, people wore removable boots for, on average, 28% and 59% of their daily steps. Every step without the boot puts pressure back on the ulcer. If the boot is hard to live with, tell your podiatrist; the plan can change.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'The same ulcer, with a removable boot',
          seeing:
            'The same clean ulcer, about 16 by 12 mm and 3 mm deep, after the callus is pared. This time the foot goes into a knee-high walker boot that can be taken off.',
          means:
            'A removable boot is used when a cast is not possible or not tolerated. It takes pressure off only while it is on. Many people take it off at home, for a few steps to the kitchen or bathroom, and those steps add up.',
          likelihood: 'typical',
          tasks: ['debride', 'offload-removable', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.5, { firstSeen: true }), depth(3), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Callus pared away; ulcer 16 x 12 mm', 'Pink-red granulation with a thin film of slough', 'Attached edge, no erythema'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 3 mm deep, base in the superficial fat pad', 'Thinned, distally displaced fat pad'],
            },
            {
              modality: 'xray',
              view: 'DP and medial oblique, forefoot',
              findings: ['Normal bone', 'Mild 2nd MTP hyperextension (claw toe)'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'clean shallow ulcer, callus removed' }],
          sourceIds: ['iwgdf-practical', 'iwgdf-offloading', 'armstrong-2003', 'crews-2016', 'oyibo-2001'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'A slower start',
          seeing:
            'The ulcer is about 15 by 11 mm and still about 3 mm deep. The base has some red granulation with patches of slough, and a thin rim of callus is forming again at the edge.',
          means:
            'New callus at the edge is a sign the spot is still taking pressure. In one study, wearing the boot for more of the day was linked with a smaller ulcer at 6 weeks.',
          likelihood: 'typical',
          tasks: ['debride', 'offload-removable', 'dressings', 'infection-check', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.3), depth(3), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 15 x 11 mm', 'Mixed granulation and slough', 'Thin new callus rim at the margin'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 3 mm deep', 'Early callus rim at the edge'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'ulcer with returning callus rim' }],
          sourceIds: ['crews-2016', 'young-1992', 'oyibo-2001'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'Below the 4-week marker',
          seeing:
            'The ulcer is about 14 by 10 mm, about 27% smaller than at the first visit. The callus rim is back and is pared again.',
          means:
            'This is less than the halfway mark guidelines use at 4 weeks. In the study behind that marker, ulcers that did not heal had shrunk by about 25% at 4 weeks. This is the time to check blood flow and infection again and to talk about the boot. In one study, people who felt unsteady in the boot wore it less. A walking aid or a different device can help, so tell your podiatrist.',
          likelihood: 'typical',
          tasks: ['debride', 'offload-removable', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.1, { extra: ['sheehan-2003'] }), depth(2.5), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 14 x 10 mm', 'Dull red granulation, some slough', 'Callus rim reformed'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 2.5 mm deep, base at the junction of dermis and fat pad', 'Callus rim at the edge'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'slowly shrinking ulcer with callus rim' }],
          sourceIds: ['sheehan-2003', 'iwgdf-pad', 'crews-2016', 'iwgdf-offloading'],
        },
        {
          id: 'w8',
          label: 'Week 8',
          at: { value: 8, unit: 'week' },
          title: 'The ulcer stalls',
          seeing:
            'The ulcer is about 13 by 9 mm. The base is pale pink instead of bright red, and a callus rim and soft white skin surround it.',
          means:
            'A wound that stays open stays open to germs. In trials, casts and boots that cannot be taken off were linked with fewer infections than removable ones.',
          likelihood: 'possible',
          tasks: ['debride', 'offload-removable', 'dressings', 'infection-check', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(0.9), depth(2.5), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 13 x 9 mm', 'Pale granulation', 'Callus rim and macerated edge'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 2.5 mm deep', 'Thick callus rim overhanging the edge'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'stalled ulcer with callus rim and maceration' }],
          sourceIds: ['iwgdf-offloading'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Still open at 12 weeks',
          seeing: 'The ulcer is about 11 by 8 mm and shallow, with a callus rim.',
          means:
            'In one trial, about half of ulcers treated with a removable walker were still open at 12 weeks, against fewer than 2 in 10 when the same walker was sealed so it could not come off. At this point the plan is usually reset: a cast or sealed boot, another check of blood flow, and a look at anything else that slows healing. If an ulcer still does not heal, or keeps coming back, surgery to take pressure off the bone may be discussed with a specialist.',
          likelihood: 'possible',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(0.7), depth(2), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 11 x 8 mm', 'Pale granulation', 'Callus rim'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 2 mm deep', 'Callus rim'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'small chronic ulcer with callus rim' }],
          sourceIds: ['armstrong-2005', 'iwgdf-pad', 'iwgdf-practical', 'iwgdf-offloading'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Closed after the reset',
          seeing: 'New skin covers the old ulcer site.',
          means:
            'With a cast or sealed boot after the reset, the ulcer can still close, later than it might have. The same prevention plan follows: protective shoes, custom orthotics, regular foot checks and looking at your feet every day.',
          likelihood: 'possible',
          tasks: ['after-closure', 'daily-foot-check', 'temperature', 'follow-up', 'blood-sugar'],
          measures: [area(0), depth(0), ut(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Closed wound with thin pink new epithelium', 'No callus'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Thin new epidermis over immature scar', 'Thinned fat pad unchanged'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'recently closed, immature scar' }],
          sourceIds: ['iwgdf-offloading', 'iwgdf-prevention'],
        },
      ],
    },
  ],
  caveat:
    'This is a typical case built from published studies and guidelines, not a prediction for you. The pictures are illustrations, not images of a real patient. Healing times vary. Your podiatrist will set your own plan and timeline.',
  sources: [
    {
      id: 'iwgdf-practical',
      label: 'IWGDF practical guidelines on diabetes-related foot disease, 2023 update (Schaper et al.)',
      pmid: '37243927',
      doi: '10.1002/dmrr.3657',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-01-Practical-Guidelines.pdf',
      supports:
        'Pathway from neuropathy and pressure to callus, subcutaneous haemorrhage and ulcer; continued walking impairs healing; measure area in cm2; depth categories; debride callus and necrotic tissue, usually without anaesthetic, but do not debride a non-infected ulcer with signs of severe ischaemia; X-ray when deeper than skin; probe-to-bone; for infected wounds take a tissue specimen, not a swab; high ESR, CRP or procalcitonin support osteomyelitis; MRI when in doubt; ABI 0.9-1.3 and TBI 0.70 or more make PAD less likely; non-removable knee-high device preferred; dressings to control exudate and keep moist; wash but do not soak; optimise glycaemic control; teach people to report fever, wound change, worsening hyperglycaemia; foot infection is an immediate threat to the foot and limb needing prompt treatment, sometimes in hospital; moderate or severe infection: urgent surgical evaluation and parenteral antibiotics; a red, hot, swollen foot may be active Charcot neuro-osteoarthropathy; remission; risk 3 screening every 1-3 months; surgery for deep infection may remove infected bone.',
    },
    {
      id: 'iwgdf-offloading',
      label: 'IWGDF guideline on offloading foot ulcers, 2023 update (Bus et al.)',
      pmid: '37226568',
      doi: '10.1002/dmrr.3647',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-06-Offloading-Guideline.pdf',
      supports:
        'Non-removable knee-high device (TCC or non-removable walker) is first choice for neuropathic plantar forefoot ulcers (rec 1a); removable knee-high or ankle-high device as second choice, worn for all weight-bearing (rec 2); versus removable devices, more ulcers healed (RR 1.24), fewer infections (RR 0.58), more new lesions (RR 1.77); walking aid if unsteady; non-removable device with mild infection or mild ischaemia (rec 7a); removable device with both mild infection and mild ischaemia, moderate infection or ischaemia, or heavy exudate (rec 7b); with severe infection or ischaemia treat these first (rec 7c); at least weekly visits when infected or ischaemic; if non-surgical offloading fails for a metatarsal head ulcer, consider Achilles tendon lengthening, metatarsal head resection, joint arthroplasty or metatarsal osteotomy (recs 5a-5d).',
    },
    {
      id: 'iwgdf-infection',
      label: 'IWGDF/IDSA guidelines on diabetes-related foot infections, 2023 (Senneville et al.)',
      pmid: '37779323',
      doi: '10.1002/dmrr.3687',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-04-Infection-Guideline.pdf',
      supports:
        'Infection grades: mild erythema over 0.5 and under 2 cm; moderate 2 cm or more or deeper than skin and subcutaneous tissue; severe with systemic signs (SIRS, such as temperature over 38 °C); infection can spread contiguously to fascia, tendons, muscles, joints and bones; about half of DFUs are clinically uninfected at presentation; probe-to-bone sensitivity 0.87, specificity 0.83; plain X-rays insensitive to acute osteomyelitis, repeat in 2 to 3 weeks; X-ray features: cortical loss with erosion or demineralisation, trabecular loss, periosteal reaction; MRI when diagnosis remains in doubt.',
    },
    {
      id: 'iwgdf-wound-healing',
      label: 'IWGDF guideline on interventions to enhance healing of foot ulcers, 2023 update (Chen et al.)',
      pmid: '37232034',
      doi: '10.1002/dmrr.3644',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-07-Wound-Healing-Guideline.pdf',
      supports:
        'Best standard of care includes sharp debridement and basic dressings that absorb exudate and keep a moist environment; frequency of sharp debridement by clinical need, with no difference shown between weekly and fortnightly, in a trial where all participants attended clinic weekly.',
    },
    {
      id: 'iwgdf-pad',
      label: 'IWGDF/ESVS/SVS guidelines on peripheral artery disease in diabetes and a foot ulcer, 2023 (Fitridge et al.)',
      pmid: '37726988',
      doi: '10.1002/dmrr.3686',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-05-PAD-Guideline.pdf',
      supports:
        'Examine pulses, Doppler waveforms, ankle and toe pressures; when a wound fails to improve (for example less than 50% area reduction within 4 weeks) despite good care, reassess vascular status and consult a vascular specialist; over 50% reduction by 4 weeks predicts healing at 12 weeks; PAD may be asymptomatic in diabetes, and peripheral neuropathy can mask pain symptoms.',
    },
    {
      id: 'iwgdf-prevention',
      label: 'IWGDF guideline on the prevention of foot ulcers, 2023 update (Bus et al.)',
      pmid: '37302121',
      doi: '10.1002/dmrr.3651',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-02-Prevention-Guideline.pdf',
      supports:
        'After healing, recurrence is 40% within a year and 65% within 3 years; pre-ulcerative haemorrhage, blisters and fissures are strong predictors of ulceration and require immediate treatment (rec 9); daily foot inspection and rapid contact for pre-ulcerative lesions (rec 5); no barefoot walking, socks only or thin slippers (rec 3); daily temperature monitoring at risk 2-3 with a 2.2 °C (4.0 °F) threshold on two consecutive days (rec 7); after a healed plantar ulcer, prescribe footwear with demonstrated pressure relief and wear it indoors and outdoors (rec 8c), with relief defined as 30% or more lower in-shoe peak pressure compared with current therapeutic footwear, or under 200 kPa; integrated foot care every 1 to 3 months at high risk (rec 14).',
    },
    {
      id: 'iwgdf-classification',
      label: 'IWGDF guideline on the classification of foot ulcers, 2023 update (Monteiro-Soares et al.)',
      pmid: '37179483',
      doi: '10.1002/dmrr.3648',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-03-Classification-Guideline.pdf',
      supports:
        'The University of Texas system grades ulcers by depth (grades 0 to 3) and stages them by infection (B), ischaemia (C) or both (D). IWGDF 2023 recommends SINBAD for communication between professionals and IWGDF/IDSA for infection; UTWCS was not selected for clinical use or audits.',
    },
    {
      id: 'armstrong-1998',
      label: 'Armstrong, Lavery, Harkless. Validation of a diabetic wound classification system. Diabetes Care 1998',
      pmid: '9589255',
      doi: '10.2337/diacare.21.5.855',
      supports:
        'University of Texas classification by depth (grade 1 superficial, 2 to tendon or capsule, 3 to bone or joint) and stage (A clean, B infected, C ischaemic, D both); amputation risk rises with grade and stage; wounds probing to bone carry higher risk.',
    },
    {
      id: 'oyibo-2001',
      label: 'Oyibo et al. Comparison of the Wagner and University of Texas classifications. Diabetes Care 2001',
      pmid: '11194247',
      doi: '10.2337/diacare.24.1.84',
      supports:
        'Median ulcer area at presentation 1.5 cm2 (interquartile range 0.6 to 4.0 cm2); 67% of new ulcers were neuropathic; increasing UT stage, regardless of grade, was associated with higher amputation risk and longer healing time.',
    },
    {
      id: 'sheehan-2003',
      label: 'Sheehan et al. Percent change in wound area over 4 weeks predicts healing. Diabetes Care 2003',
      pmid: '12766127',
      doi: '10.2337/diacare.26.6.1879',
      supports:
        'In 203 patients seen weekly, ulcers with area reduction above the 4-week median healed by 12 weeks 58% of the time versus 9% below it; area fell 82% at 4 weeks in healers and 25% in non-healers; midpoint 53%.',
    },
    {
      id: 'armstrong-2005',
      label: 'Armstrong et al. Removable and irremovable cast walkers, randomized trial. Diabetes Care 2005',
      pmid: '15735186',
      doi: '10.2337/diacare.28.3.551',
      supports:
        'UT grade 1A ulcers: 82.6% healed at 12 weeks with an irremovable walker versus 51.9% with the same walker removable; healers took 41.6 versus 58.0 days; evaluated weekly.',
    },
    {
      id: 'katz-2005',
      label: 'Katz et al. Two irremovable off-loading devices, randomized trial. Diabetes Care 2005',
      pmid: '15735187',
      doi: '10.2337/diacare.28.3.555',
      supports: 'Neuropathic plantar ulcers healed within 12 weeks in 80% with an irremovable walker and 74% with a total contact cast.',
    },
    {
      id: 'armstrong-2001',
      label: 'Armstrong et al. Off-loading the diabetic foot wound, randomized trial. Diabetes Care 2001',
      pmid: '11375363',
      doi: '10.2337/diacare.24.6.1019',
      supports: 'Healed at 12 weeks: total contact cast 89.5%, removable cast walker 65.0%, half-shoe 58.3%.',
    },
    {
      id: 'armstrong-2003',
      label: 'Armstrong et al. Activity patterns with removable off-loading. Diabetes Care 2003',
      pmid: '12941724',
      doi: '10.2337/diacare.26.9.2595',
      supports: 'People with UT 1A ulcers wore a removable cast walker for 28% of their total daily activity (study mean).',
    },
    {
      id: 'crews-2016',
      label: 'Crews et al. Adherence to off-loading and ulcer healing. Diabetes Care 2016',
      pmid: '27271185',
      doi: '10.2337/dc15-2373',
      supports:
        'Removable devices were used during 59 ± 22% of activity (study mean); better adherence predicted a smaller ulcer at 6 weeks; greater postural instability predicted worse adherence.',
    },
    {
      id: 'lavery-2006',
      label: 'Lavery et al. Risk factors for foot infections in diabetes. Diabetes Care 2006',
      pmid: '16732010',
      doi: '10.2337/dc05-2425',
      supports: 'Wounds open more than 30 days had odds ratio 4.7 for infection; 19.9% of foot infections had bone-culture-proven osteomyelitis. Risk factors only; no time course.',
    },
    {
      id: 'prompers-2007',
      label: 'Prompers et al. Eurodiale baseline data. Diabetologia 2007',
      pmid: '17093942',
      doi: '10.1007/s00125-006-0491-1',
      supports: 'Infection was present in 58% of people presenting with a new diabetic foot ulcer.',
    },
    {
      id: 'ndosi-2018',
      label: 'Ndosi et al. Prognosis of the infected diabetic foot ulcer. Diabetic Medicine 2018',
      pmid: '29083500',
      doi: '10.1111/dme.13537',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5765512/',
      supports:
        'People with a clinically infected ulcer being treated with antibiotics (47.5% ischaemic or neuro-ischaemic; 34.4% PEDIS depth grade 3, bone or joint). At 12 months: 45.5% healed; 17.4% had an amputation of some part of the foot (ipsilateral lower-extremity amputation); 15.1% had died.',
    },
    {
      id: 'johnson-2009',
      label: 'Johnson et al. T1-weighted MRI characteristics of foot osteomyelitis. AJR 2009',
      pmid: '19098186',
      doi: '10.2214/AJR.08.1376',
      supports: 'Confluent low T1 marrow signal in a medullary distribution was 95% sensitive and 91% specific for pedal osteomyelitis.',
    },
    {
      id: 'donovan-2010',
      label: 'Donovan and Schweitzer. MR imaging of diabetes-related pedal osteomyelitis. Radiographics 2010',
      pmid: '20462990',
      doi: '10.1148/rg.303095111',
      supports:
        'Osteomyelitis: follow the ulcer or sinus tract to the bone; low T1 and high T2 marrow signal; secondary signs include periosteal reaction, skin ulcer, sinus tract, cellulitis and abscess.',
    },
    {
      id: 'bus-2004',
      label: 'Bus et al. Plantar fat-pad displacement with toe deformity, MRI study. Diabetes Care 2004',
      pmid: '15451903',
      doi: '10.2337/diacare.27.10.2376',
      supports:
        'In neuropathic feet with claw or hammer toes, sub-metatarsal-head fat pads were 2.5 mm thick against 6.0 mm without deformity, displaced distally.',
    },
    {
      id: 'morrison-2021',
      label: 'Morrison et al. Ultrasound of the plantar skin and fat pad in diabetes, reliability study. PLoS One 2021',
      pmid: '34555088',
      doi: '10.1371/journal.pone.0257790',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8459958/',
      supports: 'Unloaded ultrasound under the 2nd metatarsal head: skin (epidermis and dermis) 2.41 ± 0.28 mm; total soft-tissue depth to bone 13.95 ± 2.11 mm.',
    },
    {
      id: 'abouaesha-2004',
      label: 'Abouaesha et al. Plantar soft-tissue thickness predicts high peak plantar pressure. J Am Podiatr Med Assoc 2004',
      pmid: '14729989',
      doi: '10.7547/87507315-94-1-39',
      supports:
        'In neuropathic diabetic feet measured standing, plantar tissue thickness of 7.85 mm or less under the 2nd metatarsal head predicted peak pressure above 700 kPa.',
    },
    {
      id: 'lintzeri-2022',
      label: 'Lintzeri et al. Epidermal thickness in healthy humans, meta-analysis. JEADV 2022',
      pmid: '35366353',
      doi: '10.1111/jdv.18123',
      supports: 'Plantar foot epidermis is the thickest measured, about 0.6 mm (596.6 micrometres).',
    },
    {
      id: 'young-1992',
      label: 'Young et al. Callus removal and plantar pressures in diabetes. Diabetic Medicine 1992',
      pmid: '1551311',
      doi: '10.1111/j.1464-5491.1992.tb01714.x',
      supports: 'Removing forefoot callus lowered peak plantar pressure by 26%; callus may act as a foreign body raising pressure.',
    },
    {
      id: 'murray-1996',
      label: 'Murray et al. Callus, high pressures and neuropathy in foot ulceration. Diabetic Medicine 1996',
      pmid: '8946157',
      doi: '10.1002/(SICI)1096-9136(199611)13:11<979::AID-DIA267>3.0.CO;2-A',
      supports: 'In 63 neuropathic patients with 7 new ulcers, relative risk 11.0 for an ulcer developing under an area of callus.',
    },
    {
      id: 'bus-2013',
      label: 'Bus et al. Custom-made footwear and ulcer recurrence, randomized trial. Diabetes Care 2013',
      pmid: '24130357',
      doi: '10.2337/dc13-0996',
      supports:
        'Offloading-improved custom footwear (about 20% extra peak pressure relief) versus usual custom footwear: intention to treat 38.8% versus 44.2% recurrence (P = 0.48, no significant difference); in patients with 80% or higher adherence, 25.7% versus 47.8%.',
    },
    {
      id: 'waaijman-2013',
      label: 'Waaijman et al. Adherence to custom-made footwear. Diabetes Care 2013',
      pmid: '23321218',
      doi: '10.2337/dc12-1330',
      supports: 'Footwear adherence was 61% of steps at home and 87% away from home; people took more steps at home.',
    },
    {
      id: 'gonzalez-2016',
      label: 'Gonzalez et al. Wound healing, a literature review. An Bras Dermatol 2016',
      pmid: '27828635',
      doi: '10.1590/abd1806-4841.20164741',
      supports:
        'General cutaneous wound biology: granulation tissue begins to form about 4 days after injury; the proliferative phase reduces wound area by myofibroblast contraction and re-epithelialisation; remodelling begins 2 to 3 weeks after injury and can last a year or more as the scar gains tensile strength.',
    },
    {
      id: 'medlineplus-foot-ulcer',
      label: 'MedlinePlus (US National Library of Medicine). Diabetes - foot ulcers',
      url: 'https://medlineplus.gov/ency/patientinstructions/000077.htm',
      supports:
        'Contact your provider for signs of infection: redness, increased warmth or swelling around the wound, extra drainage, pus, odor, fever or chills, increased pain, increased firmness around the wound.',
    },
    {
      id: 'medlineplus-cellulitis',
      label: 'MedlinePlus (US National Library of Medicine). Cellulitis',
      url: 'https://medlineplus.gov/ency/article/000855.htm',
      supports: 'Contact your provider right away for persistent fever, drowsiness, lethargy, blistering over the cellulitis or red streaks that spread.',
    },
    {
      id: 'medlineplus-embolism',
      label: 'MedlinePlus (US National Library of Medicine). Arterial embolism',
      url: 'https://medlineplus.gov/ency/article/001102.htm',
      supports:
        'Symptoms of an arterial embolism in a leg may include a cold leg, a weak or absent pulse, lack of movement, pain, numbness and tingling, pale colour and weakness; some people have no symptoms. Go to the emergency room or call 911 if you have symptoms of arterial embolism.',
    },
    {
      id: 'medlineplus-gangrene',
      label: 'MedlinePlus (US National Library of Medicine). Gangrene',
      url: 'https://medlineplus.gov/ency/article/007218.htm',
      supports: 'Skin affected by gangrene turns blue or black. Contact your provider right away if an area of your skin turns blue or black, or if a wound has a foul-smelling discharge or does not heal.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'University of Texas grades as used here: 0 closed or pre-ulcer skin, 1 superficial, 2 reaching tendon or capsule, 3 reaching bone or joint; stages A clean, B infected; this ulcer is 1A, then 2B at week 8 and 3B from week 12. The chart shows the grade only, labelled as depth; the stage is named in the text. IWGDF 2023 prefers SINBAD for communication and does not select UTWCS for clinical use; UT is shown as a teaching depth scale. Confirm.',
      'Ulcer area range 0.6 to 4.0 cm2 is the presentation interquartile range from Oyibo 2001, shown only at the week 0 stages; later stages have no range. Ellipse sizes in the imaging findings match each area value.',
      'Layer stack under the 2nd metatarsal head, plantar to dorsal: skin about 2.4 mm (Morrison 2021; epidermis about 0.6 mm, Lintzeri 2022), fat pad about 2.5 mm with toe deformity (Bus 2004), digital slips of the plantar fascia, flexor sheath with FDB and FDL, plantar plate, then the MTP joint and metatarsal head at about 7.5 mm (consistent with the 7.85 mm high-pressure cut-off, Abouaesha 2004). Fascia, sheath and plate thicknesses are not sourced. Confirm the order and the depths: 3 to 4.5 mm in fat, 5.5 mm opening the flexor sheath, 7.5 mm reaching bone through the plantar plate and joint, 8.5 mm into eroded bone.',
      'Joint route: the week-12 sinus tract crosses the flexor sheath and the plantar plate into the 2nd MTP joint, so the path shows septic arthritis (effusion and synovitis) at week 12, and at month 6 joint-space narrowing, subchondral erosion of the metatarsal head and a smaller erosion with marrow change at the base of the proximal phalanx. Contiguous spread to joints and bones: IWGDF/IDSA 2023. Confirm this course.',
      'Left-alone timing (week 2 to month 6) and the area growth from 1.5 to 3.5 cm2 are illustrative. Sources support only the order of events: risk of infection rises with wounds open more than 30 days (Lavery 2006, OR 4.7); X-ray lags MRI by 2 to 3 weeks or more (IWGDF/IDSA 2023). The path summary says so.',
      '4-week marker: 50% area reduction; 58% versus 9% healed at 12 weeks in 203 patients (Sheehan 2003); vascular reassessment below 50% (IWGDF PAD 2023 recommendation 15).',
      'Offloading: non-removable knee-high device first choice (IWGDF 2023 recommendation 1a); used with no more than mild infection or mild ischaemia, removable device with both mild infection and mild ischaemia, moderate infection or ischaemia, or heavy exudate, and infection or ischaemia treated first when severe (recommendations 7a-7c); 12-week healing 82.6% versus 51.9% and mean 41.6 days (Armstrong 2005); 80% and 74% (Katz 2005); 89.5% TCC (Armstrong 2001); fewer infections with non-removable devices (RR 0.58). The plan-followed first visit states that blood flow was found adequate.',
      'Plan partly followed uses its own removable-boot task (offload-removable) from week 0 to week 8 and the non-removable task from the week 12 reset; removable boot use of 28% (Armstrong 2003) and 59% (Crews 2016) of steps are study means; postural instability predicted lower adherence (Crews 2016).',
      'Week 12 of the partly-followed path mentions, without naming a service, that surgery to offload the bone may be discussed with a specialist if the ulcer does not heal or keeps returning (IWGDF offloading recommendations 5a-5d). Confirm the practice wants this referral mentioned.',
      'Warning signs in the self-check and daily-foot-check tasks and in the left-alone week 0, week 8 and week 12 text follow the current When to call today list on the diabetic-foot-ulcers page. Same day: a new sore, blister or break in the skin; spreading redness, warmth or swelling, new pain, pus or a bad smell; a cast or boot that rubs, feels too tight or gets wet; a toe or patch of skin turning dark, purple, gray or black; a suddenly red, warm, swollen foot. Emergency care: fever, chills, feeling unwell, blood sugar suddenly hard to control, or red streaks up the leg. 911 or an emergency room: a foot that is suddenly cold, pale or blue, or suddenly numb or weak, whether or not it hurts (MedlinePlus arterial embolism; neuropathy can mask pain, IWGDF PAD 2023). The journey adds "if the office is closed, go to urgent care or an emergency room", which the diabetic-foot-care page uses but the diabetic-foot-ulcers page does not. The same-day tier for darkening skin follows MedlinePlus Gangrene ("contact your provider right away"); NHS advice is to call 999 for suspected gangrene. The wound-care page, where this journey also appears, words its 911 item as "suddenly cold, pale or blue, numb or very painful". Confirm the tiers and which page wording governs.',
      'Infection: about half of ulcers infected at presentation (IWGDF/IDSA 2023; 58% in Eurodiale); moderate grade at erythema 2 cm or more or deeper tissue; moderate infection treated with antibiotics usually started through a vein, sometimes in hospital, and surgical evaluation (IWGDF practical 2023, 4.2.1); tissue specimen rather than swab and ESR/CRP for suspected osteomyelitis; odds ratio 4.7 for wounds over 30 days and 19.9% osteomyelitis among infections (Lavery 2006).',
      'Imaging: X-ray insensitive to early osteomyelitis and repeated at 2 to 3 weeks; MRI confluent medullary low T1 marrow 95% sensitive, 91% specific (Johnson 2009); high T2/STIR marrow and sinus tract (Donovan 2010); MRI is described only as something that may be ordered.',
      'Outcomes after an infected ulcer at 12 months, in a treated cohort with 47.5% ischaemic or neuro-ischaemic ulcers: 45.5% healed, 17.4% amputation of some part of the foot (Ndosi 2018), framed on the page as an outcome with treatment. The study also reported 15.1% deaths, left off the page; confirm this choice.',
      'Visits usually every week in a cast or boot, at least weekly when infected or ischaemic (trials evaluated weekly: Armstrong 2005, Sheehan 2003; IWGDF offloading 2023); debridement as often as the wound needs; follow-up every 1 to 3 months after healing (IWGDF risk 3).',
      'Remission: recurrence 40% in a year (IWGDF prevention 2023); daily inspection of both feet and optional temperature monitoring at 2.2 °C on two days (recommendations 5 and 7); footwear with 30% or more in-shoe peak pressure relief against current therapeutic footwear (recommendation 8c); Bus 2013 adjusted shoes gave about 20% relief, no ITT difference, 25.7% versus 47.8% recurrence in people with 80% or higher adherence; home adherence 61% (Waaijman 2013).',
      'Healing: 12-week non-closure of about 1 to 3 in 10 with non-removable devices (Armstrong 2005, Katz 2005, Armstrong 2001); granulation from about day 4 in fresh wounds, contraction, and remodelling from 2 to 3 weeks lasting a year or more (Gonzalez 2016, a general wound-biology review); the month 6 scar is described as maturing, not mature.',
      'Page placement: the journey lists only the diabetic-foot-ulcers and wound-care pages, so the infection and bone stages do not appear on the diabetic foot care or custom orthotics pages.',
      'Practice offer: debridement, casts and sealed walkers, dressings, infection management and vascular referral are described as what wound care involves. Confirm which of these the practice provides before practice.offers.woundCare is set to yes.',
    ],
  },
} satisfies Journey;
