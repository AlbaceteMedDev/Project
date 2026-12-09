import type { Journey, Measure } from './types';

/*
 * Case: a neuropathic plantar ulcer under the 2nd metatarsal head in a person with diabetes and loss
 * of protective sensation, with a mild claw 2nd toe that has pulled the fat pad forward.
 * Wound area is drawn as an ellipse; the sizes named in the imaging findings match the area values.
 * Wound colours follow the desaturated clinical palette allowed for wound illustrations.
 */

const IQR_AREA: [number, number] = [0.6, 4.0];

const area = (value: number, extra: string[] = []): Measure => ({
  id: 'wound-area',
  label: 'Wound area',
  value,
  unit: 'cm2',
  ...(value > 0 ? { range: IQR_AREA } : {}),
  sourceIds: ['oyibo-2001', 'iwgdf-practical', ...extra],
});

const depth = (value: number): Measure => ({
  id: 'wound-depth',
  label: 'Wound depth',
  value,
  unit: 'mm',
  sourceIds: ['bus-2004', 'lintzeri-2022', 'iwgdf-practical'],
});

const ut = (value: number): Measure => ({
  id: 'ut-grade',
  label: 'University of Texas wound grade',
  value,
  unit: 'score',
  range: [0, 3],
  sourceIds: ['armstrong-1998', 'iwgdf-classification'],
});

const SAGITTAL = 'sagittal section along the 2nd ray, through the ulcer and the 2nd metatarsal head';
const TRANSVERSE = 'transverse (short-axis) section through the 2nd metatarsal head and the ulcer';
const SURFACE = 'plantar surface view of the forefoot, centred on the 2nd metatarsal head';

export default {
  id: 'diabetic-foot-ulcer',
  title: 'A diabetic foot ulcer under the ball of the foot',
  services: ['diabetic-foot-ulcers', 'wound-care', 'diabetic-foot-care', 'custom-orthotics'],
  requiresOffer: 'woundCare',
  problemArea: {
    zone: 'ball',
    structures: [
      'plantar skin over the 2nd metatarsal head',
      'sub-metatarsal-head fat pad',
      'plantar plate of the 2nd metatarsophalangeal joint',
      'flexor tendons of the 2nd toe',
      '2nd metatarsal head',
    ],
    description:
      'An ulcer (an open sore) on the sole under the 2nd metatarsal head, the rounded end of the long bone behind the 2nd toe. Diabetes has dulled feeling in the foot, a problem called loss of protective sensation. A bent 2nd toe has pulled the fat pad that cushions this bone forward, so the bone presses harder on the skin with each step.',
  },
  plan: {
    title: 'What wound care for this ulcer typically involves',
    intro:
      'This is the plan a podiatrist typically sets for a shallow ulcer of this kind, following international guidelines. It shows what wound care involves; it is not advice for you. Your own plan depends on the size and depth of your wound, infection, blood flow and your general health.',
    tasks: [
      {
        id: 'debride',
        who: 'podiatrist',
        what: 'Your podiatrist pares away the callus and any dead tissue in and around the ulcer with a sterile blade. This is called sharp debridement. In a numb foot it is usually done without numbing medicine.',
        when: 'At the first visit, then as often as the wound needs, often every 1 to 2 weeks',
        why: 'Callus raises the pressure on the wound and hides how deep it goes. Clearing it lowers that pressure and lets the wound be measured and heal from the base.',
        sourceIds: ['iwgdf-practical', 'iwgdf-wound-healing', 'young-1992'],
      },
      {
        id: 'offload',
        who: 'together',
        what: 'Wear a knee-high cast or walker boot that cannot be taken off. This can be a total contact cast (a cast moulded to the foot and leg) or a walker boot sealed shut. Use a cane, crutches or a walker if the device makes you unsteady.',
        when: 'Every step, day and night, until the ulcer has closed',
        why: 'Taking pressure off the ulcer is called offloading, and it is what lets the wound close. A device you cannot remove protects every step, at home too.',
        sourceIds: ['iwgdf-offloading', 'iwgdf-practical', 'armstrong-2005', 'katz-2005', 'armstrong-2001'],
      },
      {
        id: 'dressings',
        who: 'together',
        what: 'Keep the dressing your podiatrist chose in place and keep the cast dry. Wash your feet, but do not soak them.',
        when: 'Dressings are changed at each visit, or as your podiatrist shows you',
        why: 'A dressing that soaks up extra fluid and keeps the wound moist helps it heal. Soaking softens the skin and can break it down.',
        sourceIds: ['iwgdf-practical', 'iwgdf-wound-healing'],
      },
      {
        id: 'infection-check',
        who: 'podiatrist',
        what: 'Your podiatrist checks the wound for infection: redness, warmth, swelling, tenderness, pus and smell. A sterile metal probe is passed gently into the wound to feel whether it reaches bone (the probe-to-bone test). An X-ray is taken when the ulcer reaches below the skin. When bone infection is still in doubt, an MRI may be ordered.',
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
        when: 'Every 1 to 2 weeks, and at least every week if the wound is infected or blood flow is reduced',
        why: 'Each visit measures the wound, clears new callus, checks the cast and catches problems early.',
        sourceIds: ['iwgdf-wound-healing', 'iwgdf-offloading', 'iwgdf-practical'],
      },
      {
        id: 'self-check',
        who: 'you',
        what: 'Look at your other foot and the skin around the cast every day. Call your podiatrist the same day if you notice fever or chills, new redness or swelling, a bad smell, more drainage, blood sugar that runs higher than usual, or a cast that rubs, cracks or gets wet.',
        when: 'Every day',
        why: 'Nerve damage can hide pain, so looking is how you catch a problem early. Casts can also rub and cause new sores.',
        sourceIds: ['iwgdf-practical', 'iwgdf-offloading'],
      },
      {
        id: 'after-closure',
        who: 'together',
        what: 'Once the ulcer has closed, wear the prescribed shoes with custom orthotics every time you are on your feet, indoors and outdoors. Do not walk barefoot or go back to the shoes you wore when the ulcer formed.',
        when: 'Every day, from the day you leave the cast, for life',
        why: 'The foot is now in remission: healed, but at high risk of a new ulcer. Shoes and orthotics that take pressure off the old spot lower that risk, but only while they are on.',
        sourceIds: ['iwgdf-prevention', 'bus-2013', 'waaijman-2013', 'iwgdf-practical'],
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
        'Studies do not leave ulcers untreated, so this path is built from what studies show about ulcers that keep taking pressure, stay open longer or become infected. It shows what can happen, with how likely each step is. Many people never reach the later stages, and care can help at every stage.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'An ulcer hides under a callus',
          seeing:
            'A thick, yellow-white callus covers the ball of the foot under the 2nd toe, with dark red-brown specks of old blood showing through it. Under the callus, the cross-section shows an open sore about 16 by 12 mm across and about 2 mm deep, through the skin into the fat pad. The fat pad under the bone is thin and pushed forward toward the toe.',
          means:
            'Callus is thick, hard skin that builds up where pressure is high. In a foot with neuropathy (nerve damage that dulls feeling), the callus keeps raising the pressure until the tissue under it bleeds and breaks down into an ulcer. In one study, an ulcer was 11 times more likely to form under a callus than elsewhere. Blood under a callus is a warning sign that the skin may already be broken underneath.',
          feels:
            'Usually nothing. Loss of protective sensation means the foot does not send the pain that would make you limp. You may notice a stain on your sock.',
          likelihood: 'typical',
          measures: [area(1.5), depth(2), ut(1)],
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
                'Ulcer cavity 16 mm long and 2 mm deep, through epidermis and dermis into the superficial fat pad',
                'Thin layer of old blood (haematoma) under the callus roof',
                'Sub-metatarsal-head fat pad thinned to about 2.5 mm and displaced distally toward the base of the proximal phalanx',
                'Plantar plate, flexor tendons and metatarsal head intact',
                '2nd toe in mild claw posture: MTP joint extended, PIP joint flexed',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Ulcer 12 mm wide and 2 mm deep, centred under the 2nd metatarsal head',
                'FDL and FDB tendons of the 2nd toe in an intact sheath, plantar to the plantar plate',
                'Thin fat pad between the ulcer base and the plantar plate',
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
            { structure: 'sub-metatarsal-head fat pad', change: 'thinned (about 2.5 mm against about 6.0 mm in neuropathic feet without toe deformity) and displaced distally' },
            { structure: '2nd toe', change: 'claw posture: MTP extension, PIP flexion' },
            { structure: 'plantar plate, flexor tendons, 2nd metatarsal head', change: 'normal' },
          ],
          sourceIds: ['iwgdf-practical', 'murray-1996', 'young-1992', 'bus-2004', 'lintzeri-2022', 'oyibo-2001'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'The callus builds back over the edge',
          seeing:
            'The ulcer is a little wider, about 18 by 13 mm, and about 3 mm deep. A ring of callus has built up around it again. The edge is undermined: the skin overhangs a hollow under the rim. The base is pale pink with patches of slough, a soft yellow layer of dead cells and fluid.',
          means:
            'Each step presses the wound and pushes the callus back up. Walking on a foot that cannot feel is a main reason an ulcer on the sole does not heal.',
          feels: 'Still little or no pain. Some fluid may show on your sock.',
          likelihood: 'typical',
          measures: [area(1.8), depth(3), ut(1)],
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
                'Ulcer 3 mm deep, base within the thinned fat pad',
                'Callus rim overhanging the wound edge, with an undermined pocket beneath it',
                'Plantar plate, flexor tendons and metatarsal head intact',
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
            'The ulcer is about 19 by 15 mm and about 4 mm deep. Slough covers much of the base. The skin at the edge is white and soft from moisture, called maceration. The base now sits low in the fat pad, just above the plantar plate, the tough band under the joint at the base of the toe.',
          means:
            'A wound that is on track has usually shrunk by about half by week 4. This one has grown. In a large study, ulcers that shrank more than the middle amount by week 4 closed by week 12 about 6 times in 10. Ulcers that shrank less closed about 1 time in 10.',
          likelihood: 'possible',
          measures: [area(2.2, ['sheehan-2003']), depth(4), ut(1)],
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
                'Ulcer 4 mm deep, base in the deep fat pad just plantar to the plantar plate',
                'Slough layer lining the base',
                'Plantar plate and flexor tendon sheath intact but close to the base',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Ulcer 15 mm wide, base just above the plantar plate',
                'Flexor tendons intact in their sheath',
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
            'Redness spreads about 2.5 cm out from the wound edge, the ball of the foot is swollen, and cloudy yellow fluid (pus) sits in the wound. The cross-section shows the ulcer about 5 mm deep, reaching the plantar plate and the sheath around the flexor tendons of the 2nd toe. The X-ray shows soft-tissue swelling, but the bone still looks normal.',
          means:
            'Infection with redness 2 cm or more from the edge, or reaching tendon or joint, is graded moderate. Infection is common: about half of diabetic foot ulcers are already infected when people first seek care. In one study, wounds open more than 30 days had about 4.7 times the odds of infection. Fever is often absent, so redness, warmth, swelling, pus or a smell may be the only signs. An MRI may be ordered when a pocket of pus (an abscess) is suspected.',
          feels: 'The foot may feel warm and look swollen. Blood sugar may run higher than usual.',
          likelihood: 'possible',
          measures: [area(2.6), depth(5), ut(2)],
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
                'Ulcer 5 mm deep, base on the plantar plate of the 2nd MTP joint',
                'Oedematous, inflamed fat pad (cellulitis) tracking proximally along the flexor tendon sheath',
                'Flexor tendon sheath distended with fluid (tenosynovitis)',
                'Metatarsal head cortex intact',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Ulcer base on the plantar plate, 16 mm wide',
                'Fluid around the FDL and FDB tendons inside the sheath',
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
                'No marrow oedema in the 2nd metatarsal head',
                'No fluid collection (no abscess)',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar plate of the 2nd MTP joint', change: 'exposed at the ulcer base' },
            { structure: 'flexor tendon sheath of the 2nd toe', change: 'inflamed, fluid-filled' },
            { structure: 'plantar soft tissue of the forefoot', change: 'cellulitis and oedema' },
            { structure: '2nd metatarsal head', change: 'normal' },
          ],
          sourceIds: ['iwgdf-infection', 'iwgdf-practical', 'lavery-2006', 'prompers-2007'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Infection can reach the bone',
          seeing:
            'A sterile probe passed into the ulcer touches hard, gritty bone. The cross-section shows a narrow track, called a sinus tract, running from the ulcer base to the underside of the 2nd metatarsal head. An MRI is a scan that uses a magnet to show soft tissue and the marrow inside bone. Here the marrow is dark in a solid patch on one type of MRI image (T1) and bright on another (STIR), the pattern of infection. The X-ray still looks close to normal.',
          means:
            'Osteomyelitis is infection in the bone. In one study of foot infections in people with diabetes, about 1 in 5 had reached bone. X-rays are slow to show early bone infection, so a normal X-ray does not rule it out and is often repeated 2 to 3 weeks later. MRI shows the marrow change sooner. In one study, a solid dark patch of marrow on T1 images was found in 95% of bone infections. An MRI may be ordered when the diagnosis is still in doubt.',
          feels: 'Often still little pain. Fluid may keep draining, and the toe may look swollen.',
          likelihood: 'possible',
          measures: [area(3.0), depth(6), ut(3)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 22 x 17.5 mm with a central sinus opening at the base',
                'Slough and pale, unhealthy granulation',
                'Erythema around the wound and over the base of the 2nd toe',
                'Purulent drainage',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer 6 mm deep; sinus tract from the base through the plantar plate to the plantar cortex of the 2nd metatarsal head',
                'Plantar plate breached along the tract',
                'Inflamed marrow (osteomyelitis) in the metatarsal head under the tract',
                'Inflamed soft tissue around the flexor tendons',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Sinus tract reaching the plantar cortex of the 2nd metatarsal head',
                'Marrow change in the metatarsal head',
              ],
            },
            {
              modality: 'xray',
              view: 'DP and medial oblique, forefoot',
              findings: [
                'Soft-tissue swelling and the ulcer defect',
                'No definite cortical erosion of the 2nd metatarsal head yet; at most subtle loss of sharpness of the plantar cortex',
                'No periosteal reaction',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal T1 along the 2nd ray',
              findings: [
                'Confluent low T1 marrow signal in a medullary distribution in the 2nd metatarsal head',
                'Sinus tract from the ulcer to the plantar cortex',
                'Thinned plantar cortex at the tract',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal STIR along the 2nd ray',
              findings: [
                'High marrow signal in the 2nd metatarsal head matching the T1 abnormality',
                'High-signal sinus tract and surrounding soft-tissue oedema',
              ],
            },
          ],
          anatomy: [
            { structure: '2nd metatarsal head', change: 'osteomyelitis: marrow inflammation under the sinus tract' },
            { structure: 'plantar plate of the 2nd MTP joint', change: 'breached by the sinus tract' },
            { structure: 'plantar soft tissue of the forefoot', change: 'cellulitis' },
          ],
          sourceIds: ['lavery-2006', 'iwgdf-infection', 'iwgdf-practical', 'johnson-2009', 'donovan-2010'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Bone damage shows on the X-ray',
          seeing:
            'The X-ray now shows the underside of the 2nd metatarsal head worn away (cortical erosion), patchy thinning of the bone (demineralisation) and a thin line of new bone along the shaft (periosteal reaction). The ulcer is larger and drains through a track into the bone.',
          means:
            'Bone infection is treated with antibiotics, and sometimes with surgery to remove infected bone, which can mean losing a toe or part of the forefoot. In a study of people with an infected foot ulcer, about 46 in 100 had healed after a year and about 17 in 100 had an amputation on that leg. Care can still close the wound at this stage, but treatment is bigger and longer.',
          likelihood: 'uncommon',
          measures: [area(3.5), depth(7), ut(3)],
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
                'Ulcer 7 mm deep, sinus tract entering the 2nd metatarsal head',
                'Plantar cortical erosion of the metatarsal head',
                'Marrow change through the head and into the distal shaft',
              ],
            },
            {
              modality: 'xray',
              view: 'DP and medial oblique, forefoot',
              findings: [
                'Cortical erosion of the plantar 2nd metatarsal head',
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
                'Cortical break at the plantar surface with the sinus tract entering the bone',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal STIR along the 2nd ray',
              findings: [
                'High marrow signal matching the T1 abnormality',
                'Periosteal oedema along the distal shaft',
                'High-signal sinus tract and soft-tissue oedema',
              ],
            },
          ],
          anatomy: [
            { structure: '2nd metatarsal head', change: 'osteomyelitis with plantar cortical erosion and demineralisation' },
            { structure: '2nd metatarsal shaft', change: 'periosteal reaction distally' },
            { structure: 'plantar plate of the 2nd MTP joint', change: 'destroyed along the tract' },
          ],
          sourceIds: ['iwgdf-infection', 'iwgdf-practical', 'ndosi-2018'],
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
        'The same ulcer, with the plan followed: the callus cleared, the foot kept in a cast that cannot come off, the wound checked every 1 to 2 weeks, and then protective shoes and custom orthotics once it has closed.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'The callus is cleared and the foot goes into a cast',
          seeing:
            'With the callus pared away, the ulcer shows: about 16 by 12 mm and 2 mm deep, with a pink base and a firm edge. No redness spreads from it, and a sterile probe does not reach bone. The X-ray shows normal bone. A knee-high cast now holds the foot, shaped to keep weight off the ulcer.',
          means:
            'This is a shallow ulcer without infection, the kind that heals best when pressure is kept off it all the time. Clearing the callus lowers the pressure on the spot and shows the true size of the wound. Pulse checks and the ankle and toe pressures tell your podiatrist whether blood flow is enough to heal.',
          feels: 'The cast feels heavy and changes how you walk. A cane, crutches or a walker can help if you feel unsteady.',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.5), depth(2), ut(1)],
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
                'Ulcer 2 mm deep, base in the superficial fat pad; callus removed',
                'Sub-metatarsal-head fat pad thinned to about 2.5 mm and displaced distally',
                'Plantar plate, flexor tendons and metatarsal head intact',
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
          sourceIds: ['iwgdf-practical', 'iwgdf-offloading', 'iwgdf-pad', 'young-1992', 'oyibo-2001'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'The wound bed turns red and granular',
          seeing:
            'The ulcer is smaller, about 14 by 10 mm, and shallower. The base is filled with red, bumpy granulation tissue, new tissue full of tiny blood vessels. A thin pink rim of new skin has started at the edge. Very little callus has come back.',
          means:
            'Granulation tissue is the body rebuilding the wound from the bottom up; it starts to form about 4 days after an injury when healing is on track. Keeping the cast on for every step is what lets it grow.',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.1), depth(1.5), ut(1)],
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
                'Ulcer 1.5 mm deep, filling with granulation tissue',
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
            'The ulcer is about 11 by 7 mm, about 60% smaller than at the first visit. The base is almost level with the skin and filled with red granulation, and new skin covers the edges.',
          means:
            'Shrinking by half or more in 4 weeks is a good sign. In a large study, ulcers that shrank more than the middle amount by week 4 closed by week 12 about 6 times in 10, against about 1 in 10 for those that shrank less. If a wound does not shrink by half in 4 weeks, guidelines advise checking blood flow again and looking again at the plan.',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(0.6, ['sheehan-2003']), depth(1), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 11 x 7 mm',
                'Red granulation almost level with the skin',
                'Broad pink epithelial edge closing in from all sides',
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
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'small granulating ulcer, mostly re-epithelialised' }],
          sourceIds: ['sheehan-2003', 'iwgdf-pad'],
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
            'The thin fat pad and the lost feeling are still there, so the foot is now in remission: healed, but at high risk of a new ulcer. Shoes prescribed to lower the pressure at the old spot by at least 30% help prevent a new ulcer, but only while they are on. In one trial, people who wore them for at least 80% of their steps had about half the rate of new ulcers. Under the new skin, the scar keeps getting stronger for a year or more.',
          tasks: ['after-closure', 'follow-up', 'blood-sugar', 'self-check'],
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
          seeing: 'The scar is flat, pale and firm. There is no callus and no blood under the skin at the old site.',
          means:
            'About 4 in 10 people have a new ulcer within a year of healing, so foot checks go on every 1 to 3 months. Wear the prescribed shoes indoors as well as outdoors: in one study people wore them for only about 61% of their steps at home, where they walked the most.',
          tasks: ['after-closure', 'follow-up', 'blood-sugar'],
          measures: [area(0), depth(0), ut(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Pale, flat, mature scar', 'No callus, no subcutaneous haemorrhage, no fissures'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Mature scar under normal-thickness epidermis', 'Thinned fat pad and claw toe unchanged'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'mature scar; skin intact' }],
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
        'The same ulcer, treated with a walker boot that can be taken off and is worn for some steps but not others. This is common: in studies, people wore removable boots for between 28% and 59% of their daily steps. Every step without the boot puts pressure back on the ulcer. If the boot is hard to live with, tell your podiatrist; the plan can change.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'The same ulcer, with a removable boot',
          seeing:
            'The same clean ulcer, about 16 by 12 mm and 2 mm deep, after the callus is pared. This time the foot goes into a knee-high walker boot that can be taken off.',
          means:
            'A removable boot is used when a cast is not possible or not tolerated. It takes pressure off only while it is on. Many people take it off at home, for a few steps to the kitchen or bathroom, and those steps add up.',
          likelihood: 'typical',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.5), depth(2), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Callus pared away; ulcer 16 x 12 mm', 'Pink-red granulation with a thin film of slough', 'Attached edge, no erythema'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 2 mm deep in the superficial fat pad', 'Thinned, distally displaced fat pad'],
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
            'The ulcer is about 15 by 11 mm and still about 2 mm deep. The base has some red granulation with patches of slough, and a thin rim of callus is forming again at the edge.',
          means:
            'New callus at the edge is a sign the spot is still taking pressure. In one study, wearing the boot for more of the day was linked with a smaller ulcer at 6 weeks.',
          likelihood: 'typical',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.3), depth(2), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 15 x 11 mm', 'Mixed granulation and slough', 'Thin new callus rim at the margin'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 2 mm deep', 'Early callus rim at the edge'],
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
            'This is less than the halfway mark guidelines use at 4 weeks. In the study behind that marker, ulcers that did not heal had shrunk by about 25% at 4 weeks. This is the time to check blood flow and infection again and to talk about the boot. Feeling unsteady in it is a common reason people take it off, and a walking aid can help.',
          likelihood: 'typical',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(1.1, ['sheehan-2003']), depth(1.5), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 14 x 10 mm', 'Dull red granulation, some slough', 'Callus rim reformed'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 1.5 mm deep', 'Callus rim at the edge'],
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
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(0.9), depth(1.5), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 13 x 9 mm', 'Pale granulation', 'Callus rim and macerated edge'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 1.5 mm deep', 'Thick callus rim overhanging the edge'],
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
            'In one trial, about half of ulcers treated with a removable walker were still open at 12 weeks, against fewer than 2 in 10 when the same walker was sealed so it could not come off. At this point the plan is usually reset: a cast or sealed boot, another check of blood flow, and a look at anything else that slows healing.',
          likelihood: 'possible',
          tasks: ['debride', 'offload', 'dressings', 'infection-check', 'circulation', 'blood-sugar', 'visits', 'self-check'],
          measures: [area(0.7), depth(1), ut(1)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 11 x 8 mm', 'Pale granulation', 'Callus rim'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Ulcer 1 mm deep', 'Callus rim'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'small chronic ulcer with callus rim' }],
          sourceIds: ['armstrong-2005', 'iwgdf-pad', 'iwgdf-practical'],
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
          tasks: ['after-closure', 'follow-up', 'blood-sugar'],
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
    'This is a typical case built from published studies and guidelines, not a prediction for you. The pictures are illustrations, not images of a real patient. Your podiatrist will set your own plan and timeline.',
  sources: [
    {
      id: 'iwgdf-practical',
      label: 'IWGDF practical guidelines on diabetes-related foot disease, 2023 update (Schaper et al.)',
      pmid: '37243927',
      doi: '10.1002/dmrr.3657',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-01-Practical-Guidelines.pdf',
      supports:
        'Pathway from neuropathy and pressure to callus, subcutaneous haemorrhage and ulcer; continued walking impairs healing; measure area in cm2; depth categories; debride callus and necrotic tissue, usually without anaesthetic; X-ray when deeper than skin; probe-to-bone; MRI when in doubt; ABI 0.9-1.3 and TBI 0.70 or more make PAD less likely; non-removable knee-high device preferred; dressings to control exudate and keep moist; wash but do not soak; optimise glycaemic control; report fever, wound change, worsening hyperglycaemia; remission; risk 3 screening every 1-3 months; surgery for deep infection may remove infected bone.',
    },
    {
      id: 'iwgdf-offloading',
      label: 'IWGDF guideline on offloading foot ulcers, 2023 update (Bus et al.)',
      pmid: '37226568',
      doi: '10.1002/dmrr.3647',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-06-Offloading-Guideline.pdf',
      supports:
        'Non-removable knee-high device (TCC or non-removable walker) is first choice for neuropathic plantar forefoot ulcers; versus removable devices, more ulcers healed (RR 1.24), fewer infections (RR 0.58), more new lesions (RR 1.77); walking aid if unsteady; removable device when non-removable not tolerated; at least weekly visits when infected or ischaemic.',
    },
    {
      id: 'iwgdf-infection',
      label: 'IWGDF/IDSA guidelines on diabetes-related foot infections, 2023 (Senneville et al.)',
      pmid: '37779323',
      doi: '10.1002/dmrr.3687',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-04-Infection-Guideline.pdf',
      supports:
        'Infection grades: mild erythema over 0.5 and under 2 cm; moderate 2 cm or more or deeper than skin and subcutaneous tissue; about half of DFUs are clinically uninfected at presentation; probe-to-bone sensitivity 0.87, specificity 0.83; plain X-rays insensitive to acute osteomyelitis, repeat in 2 to 3 weeks; X-ray features: cortical loss with erosion or demineralisation, trabecular loss, periosteal reaction; MRI when diagnosis remains in doubt.',
    },
    {
      id: 'iwgdf-wound-healing',
      label: 'IWGDF guideline on interventions to enhance healing of foot ulcers, 2023 update (Chen et al.)',
      pmid: '37232034',
      doi: '10.1002/dmrr.3644',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-07-Wound-Healing-Guideline.pdf',
      supports:
        'Best standard of care includes sharp debridement and basic dressings that absorb exudate and keep a moist environment; frequency of sharp debridement by clinical need, with no difference shown between weekly and fortnightly.',
    },
    {
      id: 'iwgdf-pad',
      label: 'IWGDF/ESVS/SVS guidelines on peripheral artery disease in diabetes and a foot ulcer, 2023 (Fitridge et al.)',
      pmid: '37726988',
      doi: '10.1002/dmrr.3686',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-05-PAD-Guideline.pdf',
      supports:
        'When a wound fails to improve (for example less than 50% area reduction within 4 weeks) despite good care, reassess vascular status and consult a vascular specialist; over 50% reduction by 4 weeks predicts healing at 12 weeks.',
    },
    {
      id: 'iwgdf-prevention',
      label: 'IWGDF guideline on the prevention of foot ulcers, 2023 update (Bus et al.)',
      pmid: '37302121',
      doi: '10.1002/dmrr.3651',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-02-Prevention-Guideline.pdf',
      supports:
        'After healing, recurrence is 40% within a year and 65% within 3 years; after a healed plantar ulcer, prescribe footwear with demonstrated pressure relief (30% or more lower in-shoe peak pressure, or under 200 kPa) and wear it indoors and outdoors; integrated foot care every 1 to 3 months at high risk.',
    },
    {
      id: 'iwgdf-classification',
      label: 'IWGDF guideline on the classification of foot ulcers, 2023 update (Monteiro-Soares et al.)',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-03-Classification-Guideline.pdf',
      supports:
        'The University of Texas system grades ulcers by depth (grades 0 to 3) and stages them by infection (B), ischaemia (C) or both (D); SINBAD area cut-off 1 cm2.',
    },
    {
      id: 'armstrong-1998',
      label: 'Armstrong, Lavery, Harkless. Validation of a diabetic wound classification system. Diabetes Care 1998',
      pmid: '9589255',
      doi: '10.2337/diacare.21.5.855',
      supports:
        'University of Texas classification by depth and stage; amputation risk rises with grade and stage; wounds probing to bone carry higher risk.',
    },
    {
      id: 'oyibo-2001',
      label: 'Oyibo et al. Comparison of the Wagner and University of Texas classifications. Diabetes Care 2001',
      pmid: '11194247',
      doi: '10.2337/diacare.24.1.84',
      supports: 'Median ulcer area at presentation 1.5 cm2 (interquartile range 0.6 to 4.0 cm2); 67% of new ulcers were neuropathic.',
    },
    {
      id: 'sheehan-2003',
      label: 'Sheehan et al. Percent change in wound area over 4 weeks predicts healing. Diabetes Care 2003',
      pmid: '12766127',
      doi: '10.2337/diacare.26.6.1879',
      supports:
        'Ulcers with area reduction above the 4-week median healed by 12 weeks 58% of the time versus 9% below it; area fell 82% at 4 weeks in healers and 25% in non-healers; midpoint 53%.',
    },
    {
      id: 'armstrong-2005',
      label: 'Armstrong et al. Removable and irremovable cast walkers, randomized trial. Diabetes Care 2005',
      pmid: '15735186',
      doi: '10.2337/diacare.28.3.551',
      supports:
        'UT grade 1A ulcers: 82.6% healed at 12 weeks with an irremovable walker versus 51.9% with the same walker removable; healers took 41.6 versus 58.0 days; weekly evaluation.',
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
      supports: 'People with UT 1A ulcers wore a removable cast walker for 28% of their daily steps.',
    },
    {
      id: 'crews-2016',
      label: 'Crews et al. Adherence to off-loading and ulcer healing. Diabetes Care 2016',
      pmid: '27271185',
      doi: '10.2337/dc15-2373',
      supports:
        'Removable devices were used during 59% of activity; better adherence predicted a smaller ulcer at 6 weeks; postural instability predicted worse adherence.',
    },
    {
      id: 'lavery-2006',
      label: 'Lavery et al. Risk factors for foot infections in diabetes. Diabetes Care 2006',
      pmid: '16732010',
      doi: '10.2337/dc05-2425',
      supports: 'Wounds open more than 30 days had odds ratio 4.7 for infection; 19.9% of foot infections had bone-culture-proven osteomyelitis.',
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
      supports: 'At 12 months after an infected ulcer: 45.5% healed; 17.4% had an ipsilateral lower-extremity amputation.',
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
        'Osteomyelitis: low T1 and high T2 marrow signal along the path of an ulcer or sinus tract; secondary signs include periosteal reaction, skin ulcer, sinus tract, cellulitis and abscess.',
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
      supports: 'Relative risk 11.0 for an ulcer developing under an area of callus in neuropathic feet.',
    },
    {
      id: 'bus-2013',
      label: 'Bus et al. Custom-made footwear and ulcer recurrence, randomized trial. Diabetes Care 2013',
      pmid: '24130357',
      doi: '10.2337/dc13-0996',
      supports:
        'In patients with 80% or higher adherence, recurrence was 25.7% with offloading-improved footwear versus 47.8% with usual footwear; no difference without adherence.',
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
        'Granulation tissue begins to form about 4 days after injury; remodelling begins 2 to 3 weeks after injury and can last a year or more as the scar gains tensile strength.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'University of Texas grades as used here: 0 closed or pre-ulcer skin, 1 superficial, 2 reaching tendon or capsule (plantar plate counted as capsule), 3 reaching bone or joint; stage B infected.',
      'Ulcer area range 0.6 to 4.0 cm2 is the presentation interquartile range from Oyibo 2001, used as the illustrative range at every open stage; ellipse sizes in the imaging findings match each area value.',
      'Depth values (2 to 7 mm) against a sub-metatarsal-head fat pad of about 2.5 mm with toe deformity (Bus 2004) and plantar epidermis of about 0.6 mm (Lintzeri 2022): base in fat at 2 to 4 mm, plantar plate and tendon sheath at 5 mm, bone at 6 to 7 mm.',
      '4-week marker: 50% area reduction; 58% versus 9% healed at 12 weeks (Sheehan 2003); vascular reassessment below 50% (IWGDF PAD 2023 recommendation 15).',
      'Offloading: non-removable knee-high device first choice (IWGDF 2023 recommendation 1a); 12-week healing 82.6% versus 51.9% and mean 41.6 days (Armstrong 2005); 80% and 74% (Katz 2005); 89.5% TCC (Armstrong 2001); fewer infections with non-removable devices (RR 0.58).',
      'Removable boot use of 28% (Armstrong 2003) and 59% (Crews 2016) of steps, and adherence linked to ulcer size at 6 weeks.',
      'Infection: about half of ulcers infected at presentation (IWGDF/IDSA 2023; 58% in Eurodiale); moderate grade at erythema 2 cm or more or deeper tissue; odds ratio 4.7 for wounds over 30 days and 19.9% osteomyelitis among infections (Lavery 2006).',
      'Imaging: X-ray insensitive to early osteomyelitis and repeated at 2 to 3 weeks; MRI confluent medullary low T1 marrow 95% sensitive, 91% specific (Johnson 2009); high T2/STIR marrow and sinus tract (Donovan 2010); MRI is described only as something that may be ordered.',
      'Outcomes after an infected ulcer at 12 months: 45.5% healed, 17.4% ipsilateral amputation (Ndosi 2018). The study also reported 15.1% deaths, left off the page; confirm this choice.',
      'Visit frequency every 1 to 2 weeks, at least weekly when infected or ischaemic; follow-up every 1 to 3 months after healing (IWGDF risk 3).',
      'Remission: recurrence 40% in a year (IWGDF prevention 2023); footwear with 30% or more in-shoe peak pressure relief; 25.7% versus 47.8% recurrence at 80% adherence (Bus 2013); home adherence 61% (Waaijman 2013).',
      'Healing biology: granulation from about day 4; remodelling from 2 to 3 weeks, lasting a year or more (Gonzalez 2016).',
      'Practice offer: debridement, casts and sealed walkers, dressings, infection management and vascular referral are described as what wound care involves. Confirm which of these the practice provides before practice.offers.woundCare is set to yes.',
    ],
  },
} satisfies Journey;
