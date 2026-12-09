import type { Journey, Measure } from './types';

/*
 * Case: an arterial (ischaemic) ulcer at the tip of the 2nd toe in a person with diabetes and peripheral artery
 * disease, with weak foot pulses and a low toe pressure. The wound is not infected at the first visit.
 * Wound area is drawn as an ellipse (pi/4 x length x width), labelled as an ellipse estimate; the sizes named in the
 * imaging findings match the area values. Ischaemic tissue is shown by colour change only, in the desaturated
 * clinical palette. The main section is sagittal (along the toe), because the depth of a tip ulcer runs along the
 * toe's long axis toward the tuft; a secondary transverse slice through the shaft of the distal phalanx shows the
 * paired plantar digital arteries.
 */

const area = (value: number): Measure => ({
  id: 'wound-area',
  label: 'Wound area (ellipse estimate)',
  value,
  unit: 'cm2',
  sourceIds: ['iwgdf-practical-2023'],
});

const SURFACE = 'dorsal-distal view of the 2nd toe, centred on the tip';
const SAGITTAL = 'sagittal (longitudinal) section of the 2nd toe through the distal phalanx and the ulcer at the tip';
const DIGITAL_TRANSVERSE = 'transverse section through the shaft of the distal phalanx of the 2nd toe, proximal to the ulcer';
const DOPPLER = 'Doppler ultrasound of the posterior tibial artery behind the medial malleolus, long axis with spectral waveform';

const ULCER_SURFACE = [
  'Round, punched-out ulcer 11 x 9 mm at the tip of the 2nd toe, sharply demarcated edge',
  'Pale, dry wound base with little granulation, little exudate and no bleeding',
  'Pallor of the forefoot skin, desaturated; sparse hair on the toes',
  'No erythema, no pus, no swelling',
];

const ULCER_SECTION = {
  modality: 'section' as const,
  view: SAGITTAL,
  findings: [
    'Layers in line along the toe at the tip: skin, then thin pulp fat, then the distal phalangeal tuft',
    'Ulcer through the epidermis and dermis, with its base in the pulp fat at the tip of the toe',
    'Distal phalanx tuft intact and covered by pulp fat',
    'Thin skin with little subcutaneous fat',
  ],
};

const DIGITAL_ARTERIES = {
  modality: 'section' as const,
  view: DIGITAL_TRANSVERSE,
  findings: [
    'Paired plantar digital arteries on the medial and lateral sides of the phalanx, narrowed with a small lumen',
    'Distal phalanx shaft normal; skin and fat intact at this level',
  ],
};

const ULCER_ANATOMY = [
  { structure: 'skin at the tip of the 2nd toe', change: 'punched-out ulcer with a pale base' },
  { structure: 'pulp fat of the toe tip', change: 'thin; ulcer base in the fat' },
  { structure: 'distal phalanx of the 2nd toe', change: 'normal, covered' },
  { structure: 'digital and pedal arteries', change: 'narrowed; low flow to the toe' },
];

export default {
  id: 'arterial-toe-wound',
  title: 'A toe wound caused by poor blood flow',
  services: ['arterial-wounds', 'wound-care'],
  requiresOffer: 'woundCare',
  problemArea: {
    zone: 'toes',
    structures: [
      'skin at the tip of the 2nd toe',
      'pulp fat of the toe tip',
      'distal phalanx of the 2nd toe',
      'digital arteries of the 2nd toe',
      'posterior tibial and dorsalis pedis arteries',
    ],
    description:
      'A small open sore at the tip of the 2nd toe that does not heal because too little blood reaches it. The arteries that carry blood down the leg to the foot have narrowed, a condition called peripheral artery disease (PAD). The pulses in the foot are weak, and the foot is often pale and cool. PAD is common in people with diabetes, and with diabetes and nerve damage the pain and coldness can be missing.',
  },
  plan: {
    title: 'What wound care for a toe wound with poor blood flow typically involves',
    intro:
      'This is the plan a podiatrist typically sets for a toe wound caused by poor blood flow, following international guidelines. It shows what wound care involves; it is not advice for you. Your own plan depends on your blood flow tests, whether the wound is infected, your general health, and what the vascular specialist finds.',
    tasks: [
      {
        id: 'vascular-tests',
        who: 'podiatrist',
        what: 'Your podiatrist feels the pulses in your feet and listens to them with a handheld Doppler, a small ultrasound probe that turns blood flow into sound. They measure the blood pressure at your ankle and at your big toe and compare each with your arm. These give the ankle-brachial index (ABI) and the toe-brachial index (TBI).',
        when: 'At the first visit',
        why: 'The tests show whether enough blood reaches the toe to heal it. A toe pressure of 30 mmHg or more makes healing more likely. An ABI that looks normal does not rule out poor flow when you have diabetes, so the toe pressure matters.',
        sourceIds: ['iwgdf-practical-2023', 'chuter-2023', 'forsythe-2020', 'bowers-2020', 'fitridge-2023'],
      },
      {
        id: 'vascular-referral',
        who: 'together',
        what: 'When the tests show poor blood flow, your podiatrist refers you to a vascular specialist, a doctor who treats arteries, without delay. The specialist grades how much the limb is at risk from the wound, the blood flow and any foot infection, a system called WIfI, and may order an ultrasound scan of the leg arteries or an X-ray dye test of the arteries (an angiogram). They may open a narrowed artery from inside with a balloon (angioplasty) or carry blood around a blocked one with a graft (bypass).',
        when: 'As soon as poor blood flow is found, and the same day if the wound becomes infected or tissue turns black',
        why: 'A wound needs blood flow to heal. Guidelines advise urgent referral to a vascular specialist for anyone who may have this severe stage of PAD, and urgent consultation when there is infection or gangrene.',
        sourceIds: ['conte-2019', 'bowers-2020', 'iwgdf-practical-2023', 'fitridge-2023', 'mills-2014'],
      },
      {
        id: 'protect-dry',
        who: 'podiatrist',
        what: 'While blood flow is low, your podiatrist keeps the wound clean and covered with a simple protective dressing, and keeps any dry, black dead tissue dry. They do not cut away dead tissue or trim into the wound until blood flow has been checked and, if needed, restored. If the wound becomes infected, this changes: infected or wet dead tissue may need to be drained or removed the same day, with the timing agreed with the vascular specialist.',
        when: 'From the first visit until blood flow has been restored',
        why: 'Cutting into tissue that has too little blood can make a larger wound that cannot heal. Guidelines advise against debriding (cutting away dead tissue from) a wound that is not infected and has severe ischaemia, meaning too little blood flow. Infection is different: with poor blood flow it can spread fast, so infected tissue is treated urgently.',
        sourceIds: ['iwgdf-practical-2023', 'bowers-2020', 'edsberg-2016', 'fitridge-2023'],
      },
      {
        id: 'protect-toe',
        who: 'together',
        what: 'Wear roomy shoes with a deep toe box, or the protective shoe your podiatrist recommends, so nothing presses on the toe. Do not walk barefoot, in socks only or in thin slippers, at home or outside.',
        when: 'Every time you are on your feet',
        why: 'Tight shoes and walking barefoot often lead to sores, even in wounds caused mainly by poor blood flow.',
        sourceIds: ['iwgdf-practical-2023'],
      },
      {
        id: 'keep-warm',
        who: 'you',
        what: 'Look at both feet every day, including between the toes. Keep your feet warm with socks, but do not use a heater, heating pad or hot-water bottle on them. Do not wear compression stockings or wraps unless a clinician who has checked your blood flow says so. If your foot hurts at rest or at night, hanging it over the side of the bed or raising the head end of the bed may ease it. Raising your legs is advice for vein problems, not for poor arterial blood flow.',
        when: 'Every day',
        why: 'Daily checks catch new sores early. A foot with poor blood flow, and often less feeling, can burn without you noticing. Compression squeezes arteries that are already narrowed, and pain from poor blood flow often eases when the foot hangs down.',
        sourceIds: ['iwgdf-practical-2023', 'bowers-2020', 'grey-2006'],
      },
      {
        id: 'risk-factors',
        who: 'together',
        what: 'Stop smoking, and take the medicines your doctors prescribe for blood pressure, cholesterol, blood sugar and to prevent clots, such as an antiplatelet medicine. Ask your doctor or podiatrist for help to quit.',
        when: 'Every day, starting now',
        why: 'These steps lower the high risk of heart attack and stroke that comes with PAD, and they are part of the care of the leg arteries too.',
        sourceIds: ['conte-2019', 'iwgdf-practical-2023'],
      },
      {
        id: 'wound-care-after',
        who: 'podiatrist',
        what: 'Once blood flow is restored, your podiatrist cleans the wound, removes dead tissue as needed and chooses a dressing that keeps it moist. They measure the wound at each visit.',
        when: 'At each wound check after blood flow has been restored',
        why: 'With blood flow back, clearing dead tissue lets the wound heal from the base, and a moist wound heals faster than one left to dry out.',
        sourceIds: ['bowers-2020', 'iwgdf-practical-2023'],
      },
      {
        id: 'recheck-flow',
        who: 'together',
        what: 'After the artery is treated, the blood flow is measured again. If the wound shows no sign of healing within 4 to 6 weeks of good care, the blood flow is looked at again. Checks of the leg arteries and both feet continue after the wound heals.',
        when: 'After artery treatment, then at the intervals the vascular specialist sets',
        why: 'Treatment does not always restore enough flow, and treated arteries can narrow again.',
        sourceIds: ['iwgdf-practical-2023', 'conte-2019'],
      },
      {
        id: 'warning-signs',
        who: 'you',
        what: 'Call your podiatrist the same day if you notice new redness, swelling or warmth, pus or a bad smell, a dark area that spreads, or new pain at rest or at night. Seek emergency care for a fever, chills, feeling unwell, or red streaks running up the foot or leg. Call 911 or go to the emergency room if your foot or leg suddenly turns cold, pale or blue, goes numb or weak, or becomes very painful.',
        when: 'Between visits',
        why: 'With poor blood flow, infection can spread fast, and an infected foot with poor blood flow can need surgery the same day. A sudden cold, pale, painful limb can mean an artery has blocked and needs emergency care.',
        sourceIds: ['iwgdf-practical-2023', 'fitridge-2023', 'medlineplus-embolism', 'nhlbi-pad', 'conte-2019'],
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
        'This path is built from studies of people with severe PAD who did not have treatment to restore blood flow. It shows what can happen, with how likely each step is. Dry gangrene is possible, not certain, and treatment can help at any point.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'A small sore at the tip of a toe',
          seeing:
            'A round, punched-out sore about 11 by 9 mm sits at the tip of the 2nd toe. Its edges are sharp, and the base is pale with little bleeding. The foot looks pale and feels cool, and there is little hair on the toes.',
          means:
            'This is an arterial ulcer. Narrowed arteries let too little blood reach the toe. Arterial ulcers usually form at the tips or sides of the toes and look punched out. PAD is common with diabetes: about half of people with diabetes and a foot ulcer have it.',
          feels:
            'The sore may hurt. In severe PAD the foot can hurt even at rest, and one foot may feel colder than the other.',
          likelihood: 'typical',
          measures: [area(0.8)],
          imaging: [{ modality: 'surface', view: SURFACE, findings: ULCER_SURFACE }, ULCER_SECTION],
          anatomy: ULCER_ANATOMY,
          sourceIds: ['bowers-2020', 'fitridge-2023', 'nhlbi-pad'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'The sore has not changed',
          seeing: 'The sore is the same size, about 11 by 9 mm. The base is still pale, with no red, bumpy healing tissue.',
          means:
            'A wound with PAD that has not healed in 2 weeks is one sign of chronic limb-threatening ischaemia, the most severe stage of PAD. Guidelines advise urgent referral to a vascular specialist for anyone who may have it.',
          likelihood: 'typical',
          measures: [area(0.8)],
          imaging: [{ modality: 'surface', view: SURFACE, findings: ULCER_SURFACE }, ULCER_SECTION],
          anatomy: ULCER_ANATOMY,
          sourceIds: ['conte-2019', 'bowers-2020'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'The sore widens and its edge darkens',
          seeing:
            'The sore is a little larger, about 13 by 10 mm, and its edge has turned dark. The skin of the toe tip around it is dusky blue-grey.',
          means:
            'Without more blood flow, the tissue at the edge runs short of oxygen and breaks down. In a review of people with severe PAD who did not have treatment to restore blood flow, about 1 in 3 had a wound that got worse within about a year.',
          feels: 'The foot may hurt even when you rest. Sores like this may heal slowly or not at all.',
          likelihood: 'possible',
          measures: [area(1.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 13 x 10 mm at the tip of the 2nd toe',
                'Dark, dry rim at the wound edge',
                'Dusky blue-grey discolouration of the toe tip, desaturated',
                'No erythema, no pus',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Ulcer base in the pulp fat, with a dry, dark edge',
                'Distal phalanx tuft intact and covered',
                'Narrow digital arteries',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin at the tip of the 2nd toe', change: 'larger ulcer with a dark, dry edge; dusky skin around it' },
            { structure: 'distal phalanx of the 2nd toe', change: 'normal, covered' },
            { structure: 'digital and pedal arteries', change: 'narrowed; low flow' },
          ],
          sourceIds: ['abu-dabrh-2015', 'nhlbi-pad', 'bowers-2020'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'The toe tip turns black and dry',
          seeing:
            'The tip of the 2nd toe, about 15 by 13 mm, has turned black, hard and dry, and has shrunk a little. A thin pink-red line marks the edge between the dead tip and the living skin.',
          means:
            'This is dry gangrene: dead tissue that has dried out. Gangrene is common in toe wounds with severe PAD: in one study of people having artery treatment for foot wounds, about 4 in 10 toe and forefoot wounds had gangrene. Guidelines advise keeping dry dead tissue dry and not cutting it away while blood flow is low.',
          likelihood: 'possible',
          measures: [area(1.5)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Dry black eschar (dry gangrene) 15 x 13 mm covering the tip of the 2nd toe',
                'Thin line of demarcation, pink-red, desaturated, between necrotic and viable skin',
                'Dusky skin proximal to the line',
                'No moisture, no pus, no swelling',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Dry, full-thickness necrosis of the skin and pulp fat at the tip',
                'Distal phalanx tuft beneath the necrotic tissue',
                'Viable tissue proximal to the demarcation line',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin and pulp fat at the tip of the 2nd toe', change: 'dry necrosis (dry gangrene)' },
            { structure: 'distal phalanx of the 2nd toe', change: 'under the dead tissue; outline normal' },
          ],
          sourceIds: ['darling-2021', 'iwgdf-practical-2023', 'bowers-2020', 'edsberg-2016'],
        },
        {
          id: 'w24',
          label: 'Week 24',
          at: { value: 24, unit: 'week' },
          title: 'Infection can set in at the edge',
          seeing:
            'At the line between the black tip and the living skin, the skin is red and swollen, and a little cloudy fluid seeps out. The X-ray shows the bone of the toe tip under the dead tissue.',
          means:
            'Germs can get into dead tissue. With poor blood flow, infection can spread fast into the deeper tissue of the foot, so redness, swelling, pus or a smell need care the same day. An X-ray may be ordered to check the bone under the wound.',
          feels: 'The toe may throb and feel warm at the edge of the dark area. You may feel unwell.',
          likelihood: 'possible',
          measures: [area(1.5)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Dry black eschar 15 x 13 mm at the toe tip',
                'Erythema and swelling at the demarcation line, desaturated pink-red',
                'Small amount of cream-yellow purulent drainage at the margin',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Necrotic tip with moist, inflamed tissue at the demarcation line',
                'Soft-tissue swelling of the toe',
              ],
            },
            {
              modality: 'xray',
              view: 'DP and oblique, forefoot',
              findings: [
                'Soft-tissue loss and swelling at the tip of the 2nd toe',
                'Distal phalanx tuft cortex intact; an early X-ray can miss bone infection',
                'Linear calcification along the pedal arteries',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin at the tip of the 2nd toe', change: 'dry gangrene with infection at the demarcation line' },
            { structure: 'distal phalanx of the 2nd toe', change: 'intact on X-ray' },
          ],
          sourceIds: ['iwgdf-practical-2023', 'nhlbi-pad'],
        },
        {
          id: 'w52',
          label: 'Week 52',
          at: { value: 52, unit: 'week' },
          title: 'A year on, the outcome varies',
          seeing: 'In this picture, the dead tip is still in place, dry and shrunken, and the edge where it meets living skin has not healed.',
          means:
            'In a review of people with severe PAD who did not have treatment to restore blood flow, over about a year about 1 in 3 had a worse wound and about 1 in 5 had a major amputation, meaning removal of the leg above the ankle. These figures come from older, lower-quality studies, and outcomes have improved over time. Treatment to restore blood flow can help at any point on this path.',
          likelihood: 'possible',
          measures: [area(1.5)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Dry black eschar 15 x 13 mm at the toe tip, shrunken',
                'Raw, non-healing margin at the demarcation line',
                'Pale, cool forefoot skin, desaturated',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Necrotic tip with no granulation at the demarcation line', 'Narrow digital arteries'],
            },
          ],
          anatomy: [
            { structure: 'skin and pulp fat at the tip of the 2nd toe', change: 'dry gangrene with a non-healing margin' },
            { structure: 'digital and pedal arteries', change: 'narrowed; low flow' },
          ],
          sourceIds: ['abu-dabrh-2015', 'iwgdf-practical-2023'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['arterial-wounds', 'wound-care', 'diabetic-foot-care'],
      summary:
        'The blood flow is tested at the first visit, you are referred to a vascular specialist without delay, and the wound is protected but not cut while flow is low. Once the specialist has restored blood flow, wound care starts, and checks continue after the wound heals.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'Blood flow is tested and an urgent referral is made',
          seeing:
            'The same punched-out sore, about 11 by 9 mm, sits at the tip of the 2nd toe under a light dressing. The ultrasound picture of the artery behind the ankle bone shows weak, slow flow with a single soft wave.',
          means:
            'In this example your toe pressure is below 30 mmHg, the level at which guidelines advise urgent assessment for treatment to restore blood flow. You are referred to a vascular specialist right away. The sore is kept dry and covered, and it is not cut.',
          likelihood: 'typical',
          tasks: ['vascular-tests', 'vascular-referral', 'protect-dry', 'protect-toe', 'keep-warm', 'risk-factors', 'warning-signs'],
          measures: [area(0.8)],
          imaging: [
            { modality: 'surface', view: SURFACE, findings: [...ULCER_SURFACE, 'Light dry dressing shown lifted back'] },
            ULCER_SECTION,
            {
              modality: 'us',
              view: DOPPLER,
              findings: [
                'Monophasic, damped spectral Doppler waveform with a slow upstroke',
                'Low peak systolic velocity',
                'Echogenic, calcified arterial wall',
              ],
            },
          ],
          anatomy: ULCER_ANATOMY,
          sourceIds: ['iwgdf-practical-2023', 'chuter-2023', 'conte-2019', 'bowers-2020'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'Blood flow is restored',
          seeing:
            'The vascular specialist has opened the narrowed artery. The wound looks the same, about 11 by 9 mm, but the skin of the foot is pinker and warmer. The ultrasound now shows strong, pulsing flow.',
          means:
            'The specialist chose the treatment: a balloon to open the artery from inside (angioplasty) or a graft to carry blood around the blockage (bypass). After the treatment, the blood flow is measured again to check that it is enough to heal the wound.',
          likelihood: 'typical',
          tasks: ['recheck-flow', 'protect-dry', 'protect-toe', 'keep-warm', 'risk-factors', 'warning-signs'],
          measures: [area(0.8)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 11 x 9 mm at the tip of the 2nd toe, base beginning to pink',
                'Forefoot skin pink, desaturated; no pallor',
                'No erythema, no pus',
              ],
            },
            ULCER_SECTION,
            {
              modality: 'us',
              view: DOPPLER,
              findings: [
                'Biphasic spectral Doppler waveform with a brisk upstroke',
                'Higher peak systolic velocity than at week 0',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin at the tip of the 2nd toe', change: 'ulcer unchanged in size; base pinker' },
            { structure: 'digital and pedal arteries', change: 'in-line flow to the foot restored' },
          ],
          sourceIds: ['iwgdf-practical-2023', 'conte-2019'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Healing tissue appears',
          seeing: 'Red, bumpy healing tissue called granulation now lines the base, and the sore is about 10 by 8 mm.',
          means:
            'With blood flow back, your podiatrist can clean the wound and remove dead tissue at the edge, and a dressing keeps it moist.',
          likelihood: 'typical',
          tasks: ['wound-care-after', 'protect-toe', 'keep-warm', 'risk-factors', 'warning-signs'],
          measures: [area(0.6)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 10 x 8 mm with a red, moist granulation bed', 'Clean edge; no slough, no erythema'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Granulation tissue in the ulcer base', 'Distal phalanx tuft intact and covered'],
            },
          ],
          anatomy: [{ structure: 'skin at the tip of the 2nd toe', change: 'granulating ulcer' }],
          sourceIds: ['bowers-2020', 'iwgdf-practical-2023'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'The sore is nearly closed',
          seeing: 'The sore is about 6 by 4 mm. Pink new skin is growing in from the edges.',
          means:
            'Healing after artery treatment takes time, and it varies with the wound and the treatment. In studies, wounds took from a median of about 2 months after a vein bypass to an average of about 5 months after artery treatment in general.',
          likelihood: 'typical',
          tasks: ['wound-care-after', 'protect-toe', 'keep-warm', 'risk-factors', 'warning-signs'],
          measures: [area(0.2)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 6 x 4 mm with a red granulation bed', 'Pink new epithelium advancing from the margins'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Shallow defect almost filled; new epidermis at the edges'],
            },
          ],
          anatomy: [{ structure: 'skin at the tip of the 2nd toe', change: 'small ulcer closing from the edges' }],
          sourceIds: ['kobayashi-2023', 'okazaki-2018'],
        },
        {
          id: 'w24',
          label: 'Week 24',
          at: { value: 24, unit: 'week' },
          title: 'The wound has healed',
          seeing: 'Thin, pink new skin covers the tip of the toe.',
          means:
            'In one study, about 7 in 10 toe and forefoot wounds had healed 6 months after a first artery treatment. In another, 64 in 100 wounds had healed by 1 year. New skin is thin, so keep protecting the toe.',
          likelihood: 'typical',
          tasks: ['protect-toe', 'keep-warm', 'risk-factors', 'recheck-flow'],
          measures: [area(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Closed wound: thin, pink new epithelium at the tip of the 2nd toe', 'Normal colour of the forefoot skin'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Thin new epidermis over scar tissue at the toe tip', 'Distal phalanx normal'],
            },
          ],
          anatomy: [{ structure: 'skin at the tip of the 2nd toe', change: 'recently closed, immature scar' }],
          sourceIds: ['darling-2021', 'okazaki-2018'],
        },
        {
          id: 'w52',
          label: 'Week 52',
          at: { value: 52, unit: 'week' },
          title: 'The toe stays healed, and checks continue',
          seeing: 'The toe tip is closed with a small, pale scar. The ultrasound check shows the artery still open.',
          means:
            'Treated arteries can narrow again, so guidelines advise long-term checks of the leg and foot after treatment. Keep up the daily foot checks, the shoes that protect your toes, and the medicines that protect your arteries.',
          likelihood: 'typical',
          tasks: ['protect-toe', 'keep-warm', 'risk-factors', 'recheck-flow', 'warning-signs'],
          measures: [area(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Mature pale scar at the tip of the 2nd toe', 'Normal colour of the forefoot skin'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Scar tissue at the toe tip', 'Distal phalanx normal'],
            },
            {
              modality: 'us',
              view: DOPPLER,
              findings: ['Biphasic spectral Doppler waveform maintained', 'No new narrowing'],
            },
          ],
          anatomy: [
            { structure: 'skin at the tip of the 2nd toe', change: 'healed scar' },
            { structure: 'digital and pedal arteries', change: 'flow maintained' },
          ],
          sourceIds: ['conte-2019', 'iwgdf-practical-2023'],
        },
      ],
    },
  ],
  caveat:
    'This is a typical case built from published studies and guidelines, not a prediction for you. The pictures are illustrations, not images of a real patient. Your podiatrist will set your own plan and timeline.',
  sources: [
    {
      id: 'iwgdf-practical-2023',
      label: 'IWGDF practical guidelines on the prevention and management of diabetes-related foot disease, 2023 update (Schaper et al.)',
      pmid: '37243927',
      doi: '10.1002/dmrr.3657',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-01-Practical-Guidelines.pdf',
      supports:
        'Measure ulcer area in cm2; pulses, Doppler waveforms, ankle and toe pressures, ABI and TBI (PAD less likely with ABI 0.9-1.3 and TBI 0.70 or more); do not debride a non-infected ulcer with signs of severe ischaemia; infection can spread rapidly, in particular with PAD; X-ray for ulcers deeper than skin; consider urgent assessment for revascularisation if toe pressure is under 30 mmHg; consider angiography and revascularisation if an ulcer fails to show healing in 4-6 weeks; major amputation means above the ankle; evaluate revascularisation with an objective perfusion measurement; reduce cardiovascular risk (stop smoking, blood pressure, lipids, antiplatelet drugs); ill-fitting shoes and walking barefoot frequently lead to ulceration; inspect feet daily; do not use any heater or hot-water bottle to warm feet.',
    },
    {
      id: 'fitridge-2023',
      label: 'Fitridge et al. Intersocietal IWGDF, ESVS, SVS guidelines on peripheral artery disease in people with diabetes and a foot ulcer. DMRR 2024',
      pmid: '37726988',
      doi: '10.1002/dmrr.3686',
      supports: 'About 50% of people with diabetes and a foot ulcer have peripheral artery disease; PAD raises the risk of limb and cardiovascular events.',
    },
    {
      id: 'chuter-2023',
      label: 'Chuter et al. Non-invasive bedside vascular testing to predict wound healing or amputation in diabetes-related foot ulcers, systematic review. DMRR 2024',
      pmid: '37493206',
      doi: '10.1002/dmrr.3701',
      supports:
        'Toe pressure of 30 mmHg or more, TcPO2 of 25 mmHg or more and skin perfusion pressure of 40 mmHg or more moderately to largely increase the probability of healing; an ABI of 0.9 or more does not increase it; an ABI under 0.5 increases the probability of non-healing.',
    },
    {
      id: 'forsythe-2020',
      label: 'Forsythe et al. Prognostic markers for wound healing or amputation in diabetes-related foot ulcers, systematic review. DMRR 2020',
      pmid: '32176442',
      doi: '10.1002/dmrr.3278',
      supports:
        'Skin perfusion pressure of 40 mmHg or more, toe pressure of 30 mmHg or more, or TcPO2 of 25 mmHg or more increased the probability of healing by more than 25% in at least one study.',
    },
    {
      id: 'conte-2019',
      label: 'Conte et al. Global vascular guidelines on the management of chronic limb-threatening ischemia. J Vasc Surg 2019',
      pmid: '31159978',
      doi: '10.1016/j.jvs.2019.02.016',
      supports:
        'Chronic limb-threatening ischaemia is PAD with rest pain, gangrene or a lower-limb ulcer present for more than 2 weeks; refer all suspected cases urgently to a vascular specialist; toe pressures preferred for objective testing; best medical therapy including antithrombotic, lipid-lowering, antihypertensive and glycaemic agents, smoking cessation and foot care; long-term limb surveillance after revascularisation.',
    },
    {
      id: 'mills-2014',
      label: 'Mills et al. The SVS lower extremity threatened limb classification system (WIfI). J Vasc Surg 2014',
      pmid: '24126108',
      doi: '10.1016/j.jvs.2013.08.003',
      supports: 'Threatened limbs are graded by wound, ischaemia and foot infection (WIfI) to estimate risk and plan treatment.',
    },
    {
      id: 'abu-dabrh-2015',
      label: 'Abu Dabrh et al. The natural history of untreated severe or critical limb ischemia, systematic review. J Vasc Surg 2015',
      pmid: '26391460',
      doi: '10.1016/j.jvs.2015.07.065',
      supports:
        'In 13 studies of 1527 patients with critical limb ischaemia who were not revascularised, over a median of 12 months: major amputation 22%, worsened wound or ulcer 35%, all-cause mortality 22%; low-quality evidence; outcomes improved in studies after 1997.',
    },
    {
      id: 'darling-2021',
      label: 'Darling et al. Wound location and outcomes after first-time revascularization for tissue loss. J Vasc Surg 2021',
      pmid: '32866559',
      doi: '10.1016/j.jvs.2020.07.091',
      supports: 'Forefoot wounds (toes and metatarsal heads): 41% had gangrene; 69% complete wound healing at 6 months after first revascularisation.',
    },
    {
      id: 'okazaki-2018',
      label: 'Okazaki et al. Wound healing time and wound-free period after revascularization for critical limb ischemia. J Vasc Surg 2018',
      pmid: '29032905',
      doi: '10.1016/j.jvs.2017.07.122',
      supports: 'After surgical or endovascular revascularisation for tissue loss, 64.0% of wounds had healed at 1 year; mean wound healing time 143.7 days.',
    },
    {
      id: 'kobayashi-2023',
      label: 'Kobayashi et al. Limb outcomes after infrapopliteal vein bypass for chronic limb-threatening ischemia. J Vasc Surg 2023',
      pmid: '36608743',
      doi: '10.1016/j.jvs.2022.12.060',
      supports: 'After infrapopliteal vein bypass for tissue loss, median wound healing time 55 days (range 32 to 110); 12-month wound healing rate 86%.',
    },
    {
      id: 'bowers-2020',
      label: 'Bowers and Franco. Chronic wounds: evaluation and management. Am Fam Physician 2020',
      pmid: '32003952',
      url: 'https://www.aafp.org/pubs/afp/issues/2020/0201/p159.html',
      supports:
        'Arterial ulcers are distal (tips and sides of toes), punched out, with a pale or necrotic base; arterial Doppler or duplex ultrasonography in the workup; refer to a vascular surgeon; before adequate perfusion, prevent infection and minimise debridement; moist wounds heal more quickly; ABI may be falsely high in diabetes and the toe-brachial index is used.',
    },
    {
      id: 'edsberg-2016',
      label: 'Edsberg et al. Revised National Pressure Ulcer Advisory Panel pressure injury staging system. J Wound Ostomy Continence Nurs 2016',
      pmid: '27749790',
      doi: '10.1097/WON.0000000000000281',
      supports: 'Stable eschar (dry, adherent, intact, without erythema or fluctuance) on an ischaemic limb should not be softened or removed.',
    },
    {
      id: 'nhlbi-pad',
      label: 'National Heart, Lung, and Blood Institute. Peripheral artery disease: symptoms',
      url: 'https://www.nhlbi.nih.gov/health/peripheral-artery-disease/symptoms',
      supports:
        'PAD signs: one foot colder than the other; pale, discoloured or blue skin; toenails and leg hair may stop growing; sores that heal slowly or not at all and can become infected; pain at rest in severe PAD; without treatment, PAD may cause sores, infections and loss of a limb.',
    },
    {
      id: 'medlineplus-embolism',
      label: 'MedlinePlus (US National Library of Medicine). Arterial embolism',
      url: 'https://medlineplus.gov/ency/article/001102.htm',
      supports: 'A limb that becomes cold, pale, pulseless, painful, numb or weak may have a blocked artery; go to the emergency room or call 911.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Arterial ulcer description: distal toe tip, punched out, pale base, pale cool foot, sparse hair (Bowers 2020; NHLBI). PAD in about 50% of people with diabetes and a foot ulcer (Fitridge 2023).',
      'Vascular tests and thresholds: toe pressure 30 mmHg or more linked to healing (Chuter 2023; Forsythe 2020); urgent assessment for revascularisation below 30 mmHg (IWGDF practical 2023). The ABI is described as possibly misleading in diabetes (Bowers 2020; Chuter 2023). The case sets the toe pressure below 30 mmHg without stating a value.',
      'Chronic limb-threatening ischaemia defined as PAD with an ulcer present more than 2 weeks, with urgent referral of all suspected cases (Conte 2019).',
      'What the podiatrist does not do: no debridement of a non-infected wound with severe ischaemia before flow is assessed and restored (IWGDF practical 2023; Bowers 2020); stable eschar on an ischaemic limb left in place (Edsberg 2016). Confirm the plan wording: if infection appears, the plan changes the same day.',
      'Left-alone likelihoods: worsened wound 35% and major amputation 22% over a median of 12 months in untreated critical limb ischaemia, low-quality evidence (Abu Dabrh 2015), shown as about 1 in 3 and about 1 in 5. The same review reported 22% all-cause mortality; this is left off the page. Confirm this choice.',
      'Gangrene in 41% of forefoot wounds at revascularisation (Darling 2021), shown as about 4 in 10, to support dry gangrene as possible, not certain.',
      'Plan-path healing: 69% of forefoot wounds healed at 6 months (Darling 2021); 64% at 1 year and mean 143.7 days (Okazaki 2018); median 55 days after vein bypass (Kobayashi 2023). Week 2 revascularisation and week 24 closure are illustrative time points.',
      'Wound area values (0.8 to 1.5 cm2) are illustrative and have no published range; drawn as ellipses that match the sizes in the imaging findings.',
      'Imaging: Doppler ultrasound of the posterior tibial artery at weeks 0, 2 and 52 of the plan path (arterial duplex in the workup, Bowers 2020); an X-ray only at the left-alone infection step, described as something that may be ordered. No MRI shown.',
      'Practice offer: vascular testing (Doppler, ABI, toe pressures), urgent vascular referral, protective dressings and footwear, and wound care after revascularisation are described as what wound care involves. Confirm which of these the practice provides, and its referral route to a vascular specialist, before practice.offers.woundCare is set to yes.',
    ],
  },
} satisfies Journey;
