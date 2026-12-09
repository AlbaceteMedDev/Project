import type { Journey, Measure } from './types';

/*
 * Case: a deep tissue pressure injury on the back of the heel in an adult who spends most of the day in bed or a
 * chair, for example after an illness or an operation. Staging follows the NPIAP 2016 definitions.
 * Wound area is drawn as an ellipse (pi/4 x length x width); the sizes named in the imaging findings match the
 * area values. Wound colours follow the desaturated clinical palette allowed for wound illustrations.
 */

const area = (value: number): Measure => ({
  id: 'wound-area',
  label: 'Wound or injury area',
  value,
  unit: 'cm2',
  sourceIds: ['stotts-2001', 'edsberg-2016'],
});

const stage = (value: number): Measure => ({
  id: 'npiap-stage',
  label: 'Pressure injury stage (NPIAP)',
  value,
  unit: 'score',
  range: [1, 4],
  sourceIds: ['edsberg-2016'],
});

const SURFACE = 'posterior view of the heel, centred on the skin over the calcaneal tuberosity';
const TRANSVERSE = 'transverse section through the heel at the level of the calcaneal tuberosity, through the centre of the injury';

const DTI_SECTION = {
  modality: 'section' as const,
  view: TRANSVERSE,
  findings: [
    'Intact epidermis and dermis over the posterior heel',
    'Ill-defined deep soft-tissue injury: oedema and haemorrhage in the heel fat pad next to the posterior calcaneal cortex',
    'Calcaneus normal; Achilles tendon insertion intact',
  ],
};

const DTI_ANATOMY = [
  { structure: 'skin over the posterior heel', change: 'intact; persistent maroon-purple discolouration that does not blanch' },
  { structure: 'heel fat pad', change: 'deep injury next to the bone: swelling and bleeding in the fat' },
  { structure: 'calcaneus', change: 'normal' },
];

export default {
  id: 'heel-pressure-injury',
  title: 'A pressure injury on the back of the heel',
  services: ['pressure-injuries', 'wound-care'],
  requiresOffer: 'woundCare',
  problemArea: {
    zone: 'heel',
    structures: [
      'skin over the posterior heel',
      'heel fat pad',
      'calcaneal tuberosity (the back of the heel bone)',
      'Achilles tendon insertion',
    ],
    description:
      'A pressure injury is damage to skin and the tissue under it from pressure, or pressure with shear (a sliding force), over a bony spot. When you lie on your back or sit with your legs up, the back of the heel takes the weight of the leg on a small area over the heel bone, the calcaneus. There is little padding there, so the tissue can be damaged after long hours in bed or a chair.',
  },
  plan: {
    title: 'What wound care for a heel pressure injury typically involves',
    intro:
      'This is the plan a podiatrist typically sets for a heel pressure injury in someone who spends long hours in bed or a chair, following international guidance. It shows what wound care involves; it is not advice for you. Your own plan depends on the stage of the injury, the blood flow to your feet, your general health and who helps with your care.',
    tasks: [
      {
        id: 'assess',
        who: 'podiatrist',
        what: 'Your podiatrist looks at both heels, measures the length and width of the injury and names its stage. They feel the pulses in your feet and may measure the blood pressure at your ankle and compare it with your arm, called the ankle-brachial index (ABI).',
        when: 'At the first visit, then at each wound check',
        why: 'The stage and size show whether the injury is getting better. Poor blood flow slows healing and changes what can be done for the wound.',
        sourceIds: ['edsberg-2016', 'kottner-2020', 'stotts-2001', 'mcginnis-2014', 'bowers-2020'],
      },
      {
        id: 'float-heels',
        who: 'together',
        what: 'Keep the heel off the mattress. Place a pillow lengthwise under your calf so the heel hangs free in the air, or wear a heel offloading boot your podiatrist recommends. Ask a carer to check that the heel does not touch the bed.',
        when: 'Whenever you are in bed or have your legs up, day and night',
        why: 'Pressure on the back of the heel caused the injury, and taking it off gives the tissue a chance to recover. In trials, devices that lift the heel lowered the number of heel pressure injuries compared with usual care.',
        sourceIds: ['greenwood-2022', 'lovegrove-2021', 'edsberg-2022', 'bowers-2020'],
      },
      {
        id: 'reposition',
        who: 'together',
        what: 'Change position often, or ask your carers to help you turn. Lift your legs rather than drag your heels across the sheet. Do not sit or lie on ring-shaped (donut) cushions.',
        when: 'Through the day and night, on the schedule your care team sets',
        why: 'Moving spreads the load, and dragging adds shear that tears tissue under the skin. In a large trial of care-home residents on high-density foam mattresses, turning every 2, 3 or 4 hours gave similar rates of new pressure injuries. Donut cushions are not recommended.',
        sourceIds: ['bergstrom-2013', 'bowers-2020', 'edsberg-2016'],
      },
      {
        id: 'skin-check',
        who: 'you',
        what: 'Look at both heels every day, with a mirror or a carer. Press a finger on any red area for a moment and let go. Skin that goes pale and then pink again is called blanchable. Red skin that stays red, or skin that turns maroon or purple, is an early pressure injury: tell your podiatrist.',
        when: 'Every day',
        why: 'Changes deep in the tissue can show on the skin late, so daily checks catch a new or changing injury early.',
        sourceIds: ['edsberg-2016'],
      },
      {
        id: 'moisture',
        who: 'together',
        what: 'Keep the skin of your heels clean and dry. Change damp socks, pads or sheets soon, and use the skin care your podiatrist suggests for dry, cracked skin.',
        when: 'Every day, and whenever the skin gets wet',
        why: 'Skin that stays damp or overheated breaks down more easily under pressure.',
        sourceIds: ['edsberg-2016', 'edsberg-2022'],
      },
      {
        id: 'nutrition',
        who: 'together',
        what: 'Eat regular meals with protein, such as eggs, fish, meat, beans or milk, and drink enough fluids. If you are not eating well, ask your care team to check your nutrition. They may suggest a supplement drink.',
        when: 'Every day, until the heel has healed',
        why: 'Your body needs protein and energy to repair tissue. In a trial in undernourished people with pressure injuries, a supplement drink with added arginine, zinc and antioxidants shrank wounds by 61% on average over 8 weeks, against 45% with a drink of the same calories and protein.',
        sourceIds: ['cereda-2015', 'edsberg-2022'],
      },
      {
        id: 'protect-eschar',
        who: 'podiatrist',
        what: 'If a dry, black cap called eschar forms and stays firm, dry and stuck down, with no redness or soft swelling around it, your podiatrist leaves it in place and keeps pressure off it.',
        when: 'For as long as the eschar stays dry and firm',
        why: 'Guidelines advise leaving stable eschar on the heel in place rather than softening or removing it.',
        sourceIds: ['edsberg-2016'],
      },
      {
        id: 'debride-dress',
        who: 'podiatrist',
        what: 'If the eschar loosens, drains, or the skin around it turns red or soft, it is no longer stable. Your podiatrist checks the blood flow first, then may remove the dead tissue with sterile instruments, called sharp debridement, and chooses a dressing that keeps the wound moist but not wet.',
        when: 'Only when the wound needs it, then at each wound check',
        why: 'Clearing dead tissue lets your podiatrist see the wound bed. A wound kept moist heals faster than one left to dry out.',
        sourceIds: ['bowers-2020', 'edsberg-2016'],
      },
      {
        id: 'warning-signs',
        who: 'you',
        what: 'Call your podiatrist the same day if the dark area grows, a blister forms, the heel drains fluid or smells bad, redness or warmth spreads around the heel, the pain gets worse, or you have a fever or chills.',
        when: 'Between visits',
        why: 'These can be signs that the injury is opening or that infection has set in, and both change the plan.',
        sourceIds: ['edsberg-2016', 'bowers-2020'],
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
        'Studies do not leave pressure injuries untreated, so this path is built from what studies show about heel injuries that keep bearing pressure. In studies with care, most deep tissue injuries faded. This path shows what can happen when they do not, with how likely each step is. Care can help at every stage.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'A dark patch appears on the back of the heel',
          seeing:
            'A maroon-purple patch about 29 by 22 mm covers the back of the heel. The skin is still closed, and pressing on it does not make it go pale. The cross-section shows bruised, swollen tissue deep in the heel fat pad, next to the heel bone, under skin that looks whole.',
          means:
            'This is a deep tissue pressure injury. Pressure and shear have damaged tissue deep under the skin, next to the bone. The damage starts deep and shows on the skin later. The heel is one of the most common places for it: in one study, a quarter to nearly a third of pressure ulcers were on the heels. In studies, most deep tissue injuries faded, but about 9 to 27 in 100 opened into a deep wound.',
          feels:
            'The heel may hurt, or feel firmer, softer, warmer or cooler than the skin around it. These changes can come before the colour change.',
          likelihood: 'typical',
          measures: [area(5.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Non-blanchable maroon-purple discolouration, 29 x 22 mm, on intact skin over the posterior calcaneal tuberosity',
                'Ill-defined margin fading into normal skin',
                'No blister, no open wound, no slough or eschar',
              ],
            },
            DTI_SECTION,
          ],
          anatomy: DTI_ANATOMY,
          sourceIds: ['edsberg-2016', 'wynn-2022', 'sullivan-2013', 'mcginnis-2014', 'vangilder-2021'],
        },
        {
          id: 'w1',
          label: 'Week 1',
          at: { value: 1, unit: 'week' },
          title: 'A blood blister forms',
          seeing:
            'A dark, blood-filled blister about 29 by 22 mm has formed over the patch. The skin around it is still maroon.',
          means:
            'A deep tissue injury can change fast and show how far the damage goes. A blood-filled blister is one of the ways it shows. Pressure on the heel keeps squeezing the damaged tissue.',
          feels: 'The heel may be sore, and the blister can break if the heel rubs on the sheet.',
          likelihood: 'possible',
          measures: [area(5.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Haemorrhagic (blood-filled) blister 29 x 22 mm over the posterior heel, dark red-purple, desaturated',
                'Rim of maroon non-blanchable skin around the blister',
                'No open wound',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Epidermis lifted off the dermis by a blood-filled cleft',
                'Deep soft-tissue injury in the heel fat pad next to the calcaneus',
                'Calcaneus normal',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'epidermis separated by a blood-filled blister' },
            { structure: 'heel fat pad', change: 'deep injury persists' },
            { structure: 'calcaneus', change: 'normal' },
          ],
          sourceIds: ['edsberg-2016'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'The blister dries into a black cap',
          seeing:
            'The blister roof has dried into a hard, black, leathery cap about 29 by 22 mm, called eschar. The cross-section shows the eschar sitting on dead tissue. How deep the dead tissue goes cannot be seen from the surface.',
          means:
            'Eschar is dead tissue. While it covers the wound, no one can see how deep the injury goes, so this stage is called unstageable. Under the eschar, the damage may reach the fat or deeper.',
          likelihood: 'possible',
          measures: [area(5.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Dry, black, adherent eschar 29 x 22 mm over the posterior heel',
                'Thin rim of maroon skin; no erythema, no fluctuance, no drainage',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Eschar replacing the epidermis and dermis',
                'Necrotic heel fat beneath the eschar; true depth of injury obscured',
                'Calcaneus normal',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'full-thickness loss covered by dry eschar' },
            { structure: 'heel fat pad', change: 'necrosis under the eschar, extent unknown' },
            { structure: 'calcaneus', change: 'normal' },
          ],
          sourceIds: ['edsberg-2016'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'The cap softens and a deep wound opens',
          seeing:
            'The eschar has softened and lifted at the edges, and fluid drains from under it. Where it has come away, the wound goes through the full thickness of the skin into the heel fat, about 29 by 22 mm across. Yellow slough, a soft layer of dead tissue, covers much of the base.',
          means:
            'This is now a stage 3 pressure injury: the skin is lost and fat shows in the wound, but bone and tendon do not. An open wound like this can become infected. Pressure injuries do not worsen in a set order from stage 1 to stage 4; a deep tissue injury can open straight to this depth.',
          likelihood: 'possible',
          measures: [area(5.0), stage(3)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Full-thickness wound 29 x 22 mm over the posterior heel',
                'Soft, partly detached black eschar at one margin',
                'Yellow slough over most of the bed; some dull red tissue',
                'Macerated (white, soft) edge; serous drainage',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Full-thickness skin loss; wound base in the heel fat pad',
                'Slough lining the base',
                'Fat pad thinned under the wound; calcaneal cortex intact and covered',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'full-thickness loss with a macerated edge' },
            { structure: 'heel fat pad', change: 'exposed in the wound base and partly lost' },
            { structure: 'calcaneus', change: 'normal, still covered' },
          ],
          sourceIds: ['edsberg-2016', 'wynn-2022'],
        },
        {
          id: 'w8',
          label: 'Week 8',
          at: { value: 8, unit: 'week' },
          title: 'The wound reaches the heel bone',
          seeing:
            'The wound is wider, about 32 by 24 mm, and deeper. Bone shows at the base, and the skin around the wound is red and swollen. The X-ray and MRI views show the heel bone under the wound, and the MRI shows what infection in the bone looks like.',
          means:
            'A wound that exposes bone is a stage 4 pressure injury. Infection can spread into the bone, which is called osteomyelitis. When this is a concern, an X-ray or an MRI may be ordered. This step is uncommon, and it is the reason heel injuries are checked early.',
          feels: 'You may notice more pain, drainage or a bad smell, or feel unwell with a fever.',
          likelihood: 'uncommon',
          measures: [area(6.0), stage(4)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Full-thickness wound 32 x 24 mm over the posterior heel',
                'Small area of exposed bone (pale cortex) at the base',
                'Slough and patches of black eschar at the margins',
                'Periwound erythema, desaturated pink-red, with oedema',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Wound base reaching the posterior calcaneal cortex',
                'Heel fat pad lost under the wound',
                'Cortex at the wound base irregular',
              ],
            },
            {
              modality: 'xray',
              view: 'lateral and axial calcaneus',
              findings: [
                'Soft-tissue defect over the posterior calcaneal tuberosity',
                'Subtle cortical irregularity of the tuberosity under the defect; an early X-ray can look normal',
                'No soft-tissue gas',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal T1 and STIR through the calcaneus',
              findings: [
                'Ulcer crater reaching the posterior calcaneal cortex',
                'Low T1 and high STIR marrow signal in the posterior tuberosity next to the ulcer, in keeping with osteomyelitis',
                'Soft-tissue oedema around the wound',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'full-thickness loss' },
            { structure: 'heel fat pad', change: 'lost under the wound' },
            { structure: 'calcaneus', change: 'cortex exposed in the wound base; bone infection possible' },
          ],
          sourceIds: ['edsberg-2016', 'bowers-2020'],
        },
        {
          id: 'w16',
          label: 'Week 16',
          at: { value: 16, unit: 'week' },
          title: 'Months later, the wound is still open',
          seeing:
            'The wound is still about 32 by 24 mm. The edges are rolled and thick and have not moved in. The base is pale, with patches of slough.',
          means:
            'Heel wounds heal slowly even with care. In one hospital study, heel pressure ulcers that healed took a median of 121 days, about 4 months, with a range from 8 days to more than a year. Deeper wounds and poor blood flow made healing less likely. Care can still help at this point: taking pressure off the heel, treating infection and clearing dead tissue.',
          likelihood: 'possible',
          measures: [area(6.0), stage(4)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Full-thickness wound 32 x 24 mm',
                'Rolled, thickened edge (epibole)',
                'Pale granulation and slough on the bed',
                'No new epithelium at the margins',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Wound base at the calcaneal cortex', 'Fibrous, scarred tissue at the wound edges'],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'chronic full-thickness wound with a rolled edge' },
            { structure: 'calcaneus', change: 'cortex at the wound base' },
          ],
          sourceIds: ['mcginnis-2014', 'edsberg-2016'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['pressure-injuries', 'wound-care'],
      summary:
        'The heel is floated off the bed, you change position often, the skin is checked every day, and you eat and drink enough to heal. This is the most common course: the dark patch fades and the skin stays closed.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'The heel is assessed and lifted off the bed',
          seeing:
            'The same maroon patch, about 29 by 22 mm, sits on closed skin. A pillow under the calf lets the heel hang free of the mattress.',
          means:
            'Your podiatrist names the stage, measures the patch and checks the blood flow in your feet. Taking all pressure off the heel starts today. In one study of deep tissue injuries, about 2 in 3 faded or were on their way to fading.',
          likelihood: 'typical',
          tasks: ['assess', 'float-heels', 'reposition', 'skin-check', 'moisture', 'nutrition', 'warning-signs'],
          measures: [area(5.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Non-blanchable maroon-purple discolouration 29 x 22 mm on intact skin over the posterior heel',
                'Heel clear of the support surface (floated)',
              ],
            },
            DTI_SECTION,
          ],
          anatomy: DTI_ANATOMY,
          sourceIds: ['edsberg-2016', 'sullivan-2013', 'wynn-2022', 'greenwood-2022', 'mcginnis-2014'],
        },
        {
          id: 'w1',
          label: 'Week 1',
          at: { value: 1, unit: 'week' },
          title: 'The patch stops spreading',
          seeing:
            'The patch is a little smaller, about 27 by 21 mm, and its colour is moving from maroon toward red-brown. The skin is closed.',
          means:
            'With the heel floated, the damaged tissue has a chance to recover. Daily skin checks look for a blister or a change in colour.',
          likelihood: 'typical',
          tasks: ['float-heels', 'reposition', 'skin-check', 'moisture', 'nutrition'],
          measures: [area(4.5)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Discolouration 27 x 21 mm, red-brown, fading at the margin', 'Intact skin; no blister'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Intact epidermis and dermis',
                'Deep soft-tissue oedema in the heel fat pad, smaller than at week 0',
                'Calcaneus normal',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'intact; discolouration fading' },
            { structure: 'heel fat pad', change: 'swelling settling' },
            { structure: 'calcaneus', change: 'normal' },
          ],
          sourceIds: ['edsberg-2016', 'wynn-2022'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'The colour fades',
          seeing: 'The mark is lighter, red-brown, and about 22 by 17 mm. The heel feels less firm.',
          means: 'The deep tissue is recovering. Keep floating the heel: the tissue is still fragile.',
          likelihood: 'typical',
          tasks: ['float-heels', 'reposition', 'skin-check', 'moisture', 'nutrition'],
          measures: [area(3.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Light red-brown discolouration 22 x 17 mm on intact skin', 'Margins indistinct'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Intact skin', 'Small residual oedema in the heel fat pad', 'Calcaneus normal'],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'intact; light discolouration' },
            { structure: 'heel fat pad', change: 'small residual swelling' },
          ],
          sourceIds: ['edsberg-2016', 'wynn-2022'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'Only a faint mark is left',
          seeing: 'A faint brown mark about 13 by 10 mm remains. The skin is closed and soft.',
          means:
            'The injury has nearly faded. The heel is still at risk while you spend long hours in bed or a chair, so the plan continues.',
          likelihood: 'typical',
          tasks: ['float-heels', 'reposition', 'skin-check', 'moisture', 'nutrition'],
          measures: [area(1.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Faint brown discolouration 13 x 10 mm on intact skin'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Normal skin and heel fat pad layers', 'Calcaneus normal'],
            },
          ],
          anatomy: [{ structure: 'skin over the posterior heel', change: 'intact; faint residual discolouration' }],
          sourceIds: ['edsberg-2016', 'wynn-2022'],
        },
        {
          id: 'w8',
          label: 'Week 8',
          at: { value: 8, unit: 'week' },
          title: 'The skin looks normal again',
          seeing: 'The back of the heel looks like the other heel. The cross-section shows normal skin and fat.',
          means:
            'In this example the mark has gone by week 8; the time varies from person to person. Keep checking both heels every day while you are less mobile.',
          likelihood: 'typical',
          tasks: ['float-heels', 'reposition', 'skin-check', 'moisture'],
          measures: [area(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Normal skin colour over the posterior heel', 'No discolouration, blister or wound'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Normal skin, heel fat pad and calcaneus'],
            },
          ],
          anatomy: [{ structure: 'skin over the posterior heel', change: 'normal' }],
          sourceIds: ['edsberg-2016', 'wynn-2022'],
        },
        {
          id: 'w16',
          label: 'Week 16',
          at: { value: 16, unit: 'week' },
          title: 'The heel stays healthy',
          seeing: 'Both heels are intact. The heel is still floated whenever you are in bed.',
          means:
            'A heel that has had a pressure injury can be injured again in the same place. Keep the habits that protected it until you are up and about for most of the day.',
          likelihood: 'typical',
          tasks: ['float-heels', 'reposition', 'skin-check', 'moisture'],
          measures: [area(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Normal skin over the posterior heel', 'Heel clear of the support surface (floated)'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Normal skin, heel fat pad and calcaneus'],
            },
          ],
          anatomy: [{ structure: 'skin over the posterior heel', change: 'normal' }],
          sourceIds: ['edsberg-2022', 'greenwood-2022'],
        },
      ],
    },
    {
      id: 'plan-followed-opens',
      label: 'Plan followed, the injury opens anyway',
      kind: 'treatment',
      adherence: 'full',
      services: ['pressure-injuries', 'wound-care'],
      summary:
        'Even with good care, some deep tissue injuries open into a wound, because the damage happened before the skin showed it. This is not a sign that the plan failed or that anyone did something wrong. The same plan continues, with wound care added.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'The heel is assessed and lifted off the bed',
          seeing:
            'A maroon patch about 29 by 22 mm sits on closed skin. A pillow under the calf lets the heel hang free of the mattress.',
          means:
            'The start is the same as on the plan-followed path. In studies, about 9 to 27 in 100 deep tissue injuries opened into a deep wound even with care.',
          likelihood: 'typical',
          tasks: ['assess', 'float-heels', 'reposition', 'skin-check', 'moisture', 'nutrition', 'warning-signs'],
          measures: [area(5.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Non-blanchable maroon-purple discolouration 29 x 22 mm on intact skin over the posterior heel',
                'Heel clear of the support surface (floated)',
              ],
            },
            DTI_SECTION,
          ],
          anatomy: DTI_ANATOMY,
          sourceIds: ['edsberg-2016', 'wynn-2022', 'sullivan-2013'],
        },
        {
          id: 'w1',
          label: 'Week 1',
          at: { value: 1, unit: 'week' },
          title: 'A blood blister forms and is protected',
          seeing:
            'A blood-filled blister about 29 by 22 mm has formed over the patch. A soft dressing covers it, and the heel is still floated.',
          means:
            'The blister shows that the deep damage is coming to the surface. Your podiatrist protects it and keeps pressure off it.',
          likelihood: 'possible',
          tasks: ['float-heels', 'reposition', 'skin-check', 'moisture', 'nutrition', 'warning-signs'],
          measures: [area(5.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Haemorrhagic blister 29 x 22 mm over the posterior heel, dark red-purple, desaturated',
                'Rim of maroon skin; no erythema spreading beyond it',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Epidermis lifted off the dermis by a blood-filled cleft',
                'Deep soft-tissue injury in the heel fat pad next to the calcaneus',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'blood-filled blister' },
            { structure: 'heel fat pad', change: 'deep injury persists' },
          ],
          sourceIds: ['edsberg-2016'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'A dry cap forms and is left in place',
          seeing:
            'The blister has dried into a firm, black cap of eschar about 29 by 22 mm. It is dry and stuck down, and the skin around it is not red or puffy.',
          means:
            'Dry, firm eschar on the heel with no redness around it is called stable. Guidelines advise leaving it in place, so your podiatrist does not remove it and keeps pressure off it.',
          likelihood: 'possible',
          tasks: ['protect-eschar', 'float-heels', 'reposition', 'skin-check', 'nutrition', 'warning-signs'],
          measures: [area(5.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Dry, black, adherent eschar 29 x 22 mm over the posterior heel',
                'No erythema, no fluctuance, no drainage at the margin',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Eschar replacing the epidermis and dermis', 'Depth of injury beneath the eschar obscured'],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'stable dry eschar' },
            { structure: 'heel fat pad', change: 'injury under the eschar, extent unknown' },
          ],
          sourceIds: ['edsberg-2016'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'The cap loosens and the dead tissue is cleared',
          seeing:
            'The eschar has lifted at the edges and drains fluid, so it is no longer stable. After the loose dead tissue is cleared, the wound is about 27 by 21 mm, through the skin into the heel fat. The base is part red, part yellow slough. A moist dressing covers it.',
          means:
            'This is a stage 3 pressure injury. Your blood flow was checked at the first visit, so your podiatrist can remove the loose dead tissue and see the wound bed. The dressing keeps the wound moist but not wet.',
          likelihood: 'possible',
          tasks: ['debride-dress', 'assess', 'float-heels', 'reposition', 'nutrition', 'warning-signs'],
          measures: [area(4.5), stage(3)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Full-thickness wound 27 x 21 mm over the posterior heel after debridement',
                'Wound bed about half red granulation, half yellow slough',
                'Clean, well-defined edge; no spreading erythema',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Full-thickness skin loss; wound base in the heel fat pad',
                'Calcaneal cortex intact and covered by fat',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'full-thickness loss after debridement' },
            { structure: 'heel fat pad', change: 'wound base' },
            { structure: 'calcaneus', change: 'normal, covered' },
          ],
          sourceIds: ['edsberg-2016', 'bowers-2020'],
        },
        {
          id: 'w8',
          label: 'Week 8',
          at: { value: 8, unit: 'week' },
          title: 'New tissue fills the wound',
          seeing:
            'Red, bumpy new tissue called granulation fills the wound from the base. The wound is about 20 by 16 mm, and a thin pink rim of new skin is creeping in from the edges.',
          means: 'The wound is healing from the base and the edges. The plan continues until the skin has closed.',
          likelihood: 'possible',
          tasks: ['debride-dress', 'float-heels', 'reposition', 'nutrition', 'warning-signs'],
          measures: [area(2.5)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Wound 20 x 16 mm with a red, moist granulation bed',
                'Pink new epithelium at the margins',
                'No slough, no erythema',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Granulation tissue filling the defect to near skin level', 'Calcaneus normal'],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'granulating wound with new epithelium at the edges' },
            { structure: 'heel fat pad', change: 'defect filling with granulation tissue' },
          ],
          sourceIds: ['bowers-2020', 'edsberg-2016'],
        },
        {
          id: 'w16',
          label: 'Week 16',
          at: { value: 16, unit: 'week' },
          title: 'The wound has closed',
          seeing: 'Thin, pink new skin covers the place where the wound was. A scar is forming.',
          means:
            'In one hospital study, heel pressure ulcers that healed took a median of about 4 months, so closing by week 16 is a usual pace. New skin is thin and easy to injure, so keep floating the heel and checking it every day.',
          likelihood: 'possible',
          tasks: ['float-heels', 'reposition', 'skin-check', 'moisture'],
          measures: [area(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Closed wound: thin, pink new epithelium and an immature scar over the posterior heel'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Thin new epidermis over scar tissue in the dermis and heel fat pad', 'Calcaneus normal'],
            },
          ],
          anatomy: [{ structure: 'skin over the posterior heel', change: 'recently closed, immature scar' }],
          sourceIds: ['mcginnis-2014'],
        },
      ],
    },
  ],
  caveat:
    'This is a typical case built from published studies and guidelines, not a prediction for you. The pictures are illustrations, not images of a real patient. Your podiatrist will set your own plan and timeline.',
  sources: [
    {
      id: 'edsberg-2016',
      label: 'Edsberg et al. Revised National Pressure Ulcer Advisory Panel pressure injury staging system. J Wound Ostomy Continence Nurs 2016',
      pmid: '27749790',
      doi: '10.1097/WON.0000000000000281',
      supports:
        'Pressure injury results from intense or prolonged pressure, or pressure with shear, over a bony prominence; changes in sensation, temperature or firmness, and pain, may precede colour change; definitions of stage 1 (non-blanchable erythema), stage 2, stage 3 (full-thickness skin loss, fat visible), stage 4 (exposed bone, tendon or fascia), unstageable (slough or eschar obscures depth) and deep tissue pressure injury (persistent maroon or purple discolouration or a blood-filled blister); a deep tissue injury may evolve rapidly to reveal the extent of injury or resolve without tissue loss; injuries do not progress in a set order; stable eschar (dry, adherent, intact, without erythema or fluctuance) on the heel should not be softened or removed; microclimate contributes.',
    },
    {
      id: 'kottner-2020',
      label: 'Kottner et al. Pressure ulcer/injury classification today: an international perspective. J Tissue Viability 2020',
      pmid: '32414554',
      doi: '10.1016/j.jtv.2020.04.003',
      supports: 'Crosswalk of the major pressure ulcer/injury classification systems made for the 2019 international guideline update; the categories have comparable meaning across systems.',
    },
    {
      id: 'wynn-2022',
      label: 'Wynn et al. Risk factors for the development and evolution of deep tissue injuries: a systematic review. J Tissue Viability 2022',
      pmid: '35450822',
      doi: '10.1016/j.jtv.2022.03.002',
      supports: 'Most deep tissue pressure injuries occur at the heel and sacrum and most resolve; 9.3% to 27% deteriorate to full-thickness tissue loss.',
    },
    {
      id: 'sullivan-2013',
      label: 'Sullivan. A two-year retrospective review of suspected deep tissue injury evolution in adult acute care patients. Ostomy Wound Manage 2013',
      pmid: '24018390',
      url: 'https://pubmed.ncbi.nlm.nih.gov/24018390/',
      supports: 'Of 128 suspected deep tissue injuries in hospital patients given standard pressure ulcer care, 28.9% were at the heel or Achilles area; most presented as maroon-purple discolouration of intact skin; 66.4% resolved or were progressing toward resolution; 9.3% became full thickness; average follow-up 6 days.',
    },
    {
      id: 'mcginnis-2014',
      label: 'McGinnis et al. A prospective cohort study of prognostic factors for the healing of heel pressure ulcers. Age and Ageing 2014',
      pmid: '24366839',
      doi: '10.1093/ageing/aft187',
      supports:
        'Heels account for 25% to 30% of pressure ulcers; in hospital patients with heel pressure ulcers, median time to healing of ulcers that healed 121 days (range 8 to 440); severe ulcers and peripheral arterial disease independently reduced healing.',
    },
    {
      id: 'vangilder-2021',
      label: 'VanGilder et al. Pressure injury prevalence in acute care hospitals, International Pressure Ulcer Prevalence Survey. J Wound Ostomy Continence Nurs 2021',
      pmid: '34781304',
      doi: '10.1097/WON.0000000000000817',
      supports: 'In US acute care hospitals, deep tissue pressure injuries occurred most often on the heel.',
    },
    {
      id: 'edsberg-2022',
      label: 'Edsberg et al. Implementation of pressure injury prevention strategies in acute care, 2018-2019 International Pressure Injury Prevalence Survey. J Wound Ostomy Continence Nurs 2022',
      pmid: '35523235',
      doi: '10.1097/WON.0000000000000878',
      supports: 'Standard pressure injury prevention strategies include daily skin assessment, repositioning, support surfaces, heel elevation, moisture management and nutrition support.',
    },
    {
      id: 'greenwood-2022',
      label: 'Greenwood et al. Comparative effectiveness of heel-specific medical devices for the prevention of heel pressure ulcers: a systematic review. J Tissue Viability 2022',
      pmid: '36272951',
      doi: '10.1016/j.jtv.2022.09.009',
      supports:
        'Heel offloading devices reduced heel pressure ulcers compared with standard care (category 1 or worse RR 0.20; category 2 or worse RR 0.08), low-quality evidence; evidence on dressings insufficient.',
    },
    {
      id: 'lovegrove-2021',
      label: 'Lovegrove et al. Interventions to prevent pressure injury in adults in acute hospitals: systematic review and meta-analysis. Int J Nurs Stud 2021',
      pmid: '34334175',
      doi: '10.1016/j.ijnurstu.2021.104027',
      supports: 'In acute hospital trials, heel protection devices reduced pressure injuries compared with standard care in per-protocol analysis (RR 0.38); all trials at unclear or high risk of bias.',
    },
    {
      id: 'bergstrom-2013',
      label: 'Bergstrom et al. TURN study: turning for ulcer reduction. J Am Geriatr Soc 2013',
      pmid: '24050454',
      doi: '10.1111/jgs.12440',
      supports:
        'In nursing-home residents at moderate or high risk on high-density foam mattresses, repositioning every 2, 3 or 4 hours gave no difference in pressure ulcer incidence.',
    },
    {
      id: 'cereda-2015',
      label: 'Cereda et al. Disease-specific, oral nutritional support for pressure ulcers, randomized trial. Ann Intern Med 2015',
      pmid: '25643304',
      doi: '10.7326/M14-0696',
      supports:
        'In malnourished adults with stage 2 to 4 pressure ulcers, an oral formula enriched with arginine, zinc and antioxidants for 8 weeks reduced ulcer area by 60.9% against 45.2% with an isocaloric, isonitrogenous control formula.',
    },
    {
      id: 'stotts-2001',
      label: 'Stotts et al. An instrument to measure healing in pressure ulcers: the PUSH tool. J Gerontol A 2001',
      pmid: '11723157',
      doi: '10.1093/gerona/56.12.m795',
      supports: 'The PUSH tool uses length times width, exudate amount and tissue type, and is a valid measure of pressure ulcer healing over time.',
    },
    {
      id: 'bowers-2020',
      label: 'Bowers and Franco. Chronic wounds: evaluation and management. Am Fam Physician 2020',
      pmid: '32003952',
      url: 'https://www.aafp.org/pubs/afp/issues/2020/0201/p159.html',
      supports:
        'Pressure ulcers: offload, reposition, do not use donut cushions; moist wounds heal more quickly than wounds left to dry out; debridement of nonviable tissue; vascular assessment of lower-extremity ulcers with pulses and ABI; X-ray or MRI when osteomyelitis is a concern.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'NPIAP 2016 stage definitions as used: deep tissue pressure injury (persistent maroon or purple discolouration or blood blister), unstageable (eschar or slough hides depth), stage 3 (full-thickness skin loss, fat visible), stage 4 (bone exposed); stable heel eschar left in place (Edsberg 2016).',
      'Deep tissue injury course: most resolve; 9.3% to 27% deteriorate to full-thickness loss (Wynn 2022), shown as "about 9 to 27 in 100"; 66.4% resolved or resolving in 128 cases (Sullivan 2013), shown as "about 2 in 3". Sullivan follow-up averaged 6 days, so the fading time points (weeks 1 to 8) are illustrative.',
      'Heel share 25% to 30% of pressure ulcers, shown as "a quarter to nearly a third"; median healing 121 days (range 8 to 440) among ulcers that healed, slower with severe ulcers and PAD (McGinnis 2014). In that frail hospital cohort, 88 of 183 ulcers were on patients who died before healing; this is left off the page. Confirm this choice.',
      'Wound area drawn as an ellipse from 5.0 cm2 (29 x 22 mm); no published range for heel injury size was found, so no range is shown. The PUSH tool (Stotts 2001) records length times width.',
      'Heel offloading devices: fewer heel pressure injuries than standard care (Greenwood 2022, RR 0.20, low-quality evidence; Lovegrove 2021, per-protocol RR 0.38). These are prevention trials; confirm they may be cited in support of floating a heel that already has an injury.',
      'Repositioning: no difference between 2, 3 and 4 hourly turning on high-density foam in nursing-home residents (Bergstrom 2013); no donut cushions (Bowers 2020). The schedule is left to the care team.',
      'Nutrition: 60.9% against 45.2% area reduction at 8 weeks with an enriched formula in malnourished people with stage 2 to 4 ulcers (Cereda 2015), shown as 61% and 45%.',
      'Debridement only when eschar is no longer stable (loose, draining, red or soft) and after a circulation check; the week 4 loosening and week 16 closure on the "opens anyway" path are illustrative.',
      'Imaging: X-ray and MRI shown only at the uncommon stage 4 step, described as something that may be ordered when bone infection is a concern (Bowers 2020). No ultrasound is shown.',
      'Practice offer: staging, heel offloading advice and devices, debridement, dressings and vascular assessment are described as what wound care involves. Confirm which of these the practice provides, and whether the practice sees patients in bed at home or in care homes, before practice.offers.woundCare is set to yes.',
    ],
  },
} satisfies Journey;
