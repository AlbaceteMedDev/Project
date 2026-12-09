import type { Journey, Measure } from './types';

/*
 * Case: a deep tissue pressure injury on the back of the heel in an adult who spends most of the day in bed or a
 * chair, for example after an illness or an operation. Staging follows the NPIAP 2016 definitions.
 * Site: the posteroinferior heel, over the lower third of the posterior calcaneal surface, below the Achilles
 * insertion; this is the part that rests on the mattress when lying on the back. The section is sagittal through the
 * midline of the calcaneus, so skin, the posterior part of the heel fat pad and the cortex lie in line under the
 * injury, with the Achilles insertion intact above it.
 * Wound area is drawn as an ellipse (pi/4 x length x width), labelled as an ellipse estimate; the PUSH tool records
 * length x width instead. The sizes named in the imaging findings match the area values. Wound colours follow the
 * desaturated clinical palette allowed for wound illustrations.
 */

const area = (value: number): Measure => ({
  id: 'wound-area',
  label: 'Wound or injury area (ellipse estimate)',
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

const SURFACE =
  'posterior view of the heel, centred on the skin over the posteroinferior heel (lower third of the posterior calcaneal surface, below the Achilles insertion)';
const SAGITTAL =
  'sagittal section through the midline of the calcaneus and the centre of the injury at the posteroinferior heel, below the Achilles insertion';

const DTI_SECTION = {
  modality: 'section' as const,
  view: SAGITTAL,
  findings: [
    'Intact epidermis and dermis over the posteroinferior heel',
    'Ill-defined deep soft-tissue injury: oedema and haemorrhage in the posterior part of the heel fat pad (thinner than the pad under the heel), next to the posteroinferior calcaneal cortex',
    'Calcaneus normal; Achilles tendon and its insertion, above the injury, intact',
  ],
};

const DTI_ANATOMY = [
  { structure: 'skin over the posterior heel', change: 'intact; persistent maroon-purple discolouration that does not blanch' },
  { structure: 'posterior part of the heel fat pad', change: 'deep injury next to the bone: swelling and bleeding in the fat' },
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
      'skin over the posteroinferior heel',
      'posterior part of the heel fat pad',
      'posteroinferior calcaneal tuberosity (the lower back of the heel bone, below the Achilles insertion)',
    ],
    description:
      'A pressure injury is damage to skin and the tissue under it from pressure, or pressure with shear (a sliding force), over a bony spot. When you lie on your back or sit with your legs up, the back of the heel takes the weight of the leg on a small area over the heel bone, the calcaneus, below where the Achilles tendon attaches. There is little padding there, so the tissue can be damaged after long hours in bed or a chair.',
  },
  plan: {
    title: 'What wound care for a heel pressure injury typically involves',
    intro:
      'This is the plan a podiatrist typically sets for a heel pressure injury in someone who spends long hours in bed or a chair, following international guidance. It shows what wound care involves; it is not advice for you. Your own plan depends on the stage of the injury, the blood flow to your feet, your general health and who helps with your care.',
    tasks: [
      {
        id: 'assess',
        who: 'podiatrist',
        what: 'Your podiatrist looks at both heels, measures the length and width of the injury, names its stage and checks for signs of infection. They feel the pulses in your feet and may listen to them with a Doppler, a small ultrasound device. They may measure the blood pressure at your ankle and toes and compare it with your arm, called the ankle-brachial index (ABI) and toe-brachial index. With diabetes or kidney disease, stiff arteries can make the ankle reading look normal even when blood flow is poor, so toe pressures help.',
        when: 'At the first visit, then at each wound check',
        why: 'The stage and size show whether the injury is getting better. Poor blood flow slows healing and changes what can be done for the wound.',
        sourceIds: ['edsberg-2016', 'kottner-2020', 'stotts-2001', 'mcginnis-2014', 'bowers-2020', 'aburahma-2020'],
      },
      {
        id: 'float-heels',
        who: 'together',
        what: 'Keep the heel off the mattress. Place one pillow lengthwise under the whole of each calf, with the knee slightly bent, so the heel hangs free in the air. Or wear a heel offloading boot your podiatrist recommends. Do not prop the heel on a rolled towel or blanket that presses on the back of the foot. Slide a hand under the heel to check that it floats. If you use a boot, take it off at least twice a day so you or a carer can check the skin under it.',
        when: 'Whenever you are in bed or have your legs up, day and night',
        why: 'Pressure on the back of the heel caused the injury, and taking it off gives the tissue a chance to recover. In trials in people at risk, devices that lift the heel may have lowered the number of new heel pressure injuries compared with usual care, but the evidence is weak.',
        sourceIds: ['intl-guideline-heels-2025', 'greenwood-2022', 'lovegrove-2021', 'bowers-2020'],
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
        sourceIds: ['edsberg-2016', 'intl-guideline-heels-2025'],
      },
      {
        id: 'moisture',
        who: 'together',
        what: 'Keep the skin of your heels clean and dry. Change damp socks, pads or sheets soon, and use the skin care your podiatrist suggests for dry, cracked skin.',
        when: 'Every day, and whenever the skin gets wet',
        why: 'Moisture and heat where the skin meets the bed, called the microclimate, are among the things that affect how well tissue copes with pressure.',
        sourceIds: ['edsberg-2016'],
      },
      {
        id: 'nutrition',
        who: 'together',
        what: 'Eat regular meals with protein, such as eggs, fish, meat, beans or milk, and drink enough fluids. If you are not eating well, ask your care team to check your nutrition. They may suggest a supplement drink. If you have diabetes, keep to the blood-sugar plan your doctor sets.',
        when: 'Every day, until the heel has healed',
        why: 'Your body needs protein and energy to repair tissue, and high blood sugar slows healing. In a trial in undernourished people with pressure injuries, a supplement drink with added arginine, zinc and antioxidants shrank wounds by 61% on average over 8 weeks, against 45% with a drink of the same calories and protein.',
        sourceIds: ['cereda-2015', 'guo-2010'],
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
        what: 'If the eschar loosens, drains, or the skin around it turns red or soft, it is no longer stable, and this can be a sign of infection underneath. Your podiatrist checks for infection and checks the blood flow first, then may remove the dead tissue with sterile instruments, called sharp debridement, and chooses a dressing that keeps the wound moist but not wet.',
        when: 'Only when the wound needs it, then at each wound check',
        why: 'Clearing dead tissue lets your podiatrist see the wound bed. A wound kept moist heals faster than one left to dry out.',
        sourceIds: ['bowers-2020', 'edsberg-2016'],
      },
      {
        id: 'warning-signs',
        who: 'you',
        what: 'Call your podiatrist the same day if the dark area grows, a blister forms, the heel drains fluid or smells bad, redness or warmth spreads around the heel, or the pain gets worse. Seek emergency care if you have a fever, chills, new confusion or feel very unwell. Call 911 if the foot suddenly turns cold, pale or blue.',
        when: 'Between visits',
        why: 'Changes at the heel can be signs that the injury is opening or infected, and both change the plan. Fever, chills or confusion can mean an infection is spreading through the body. A foot that suddenly turns cold, pale or blue can mean an artery is blocked.',
        sourceIds: ['edsberg-2016', 'bowers-2020', 'medlineplus-pressure-care', 'medlineplus-embolism'],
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
        'Studies do not leave pressure injuries untreated, so this path is built from the staging definitions and from studies of deep tissue injuries that worsened despite care. In studies where the heel was offloaded and cared for, most deep tissue injuries faded; how often they open when the heel stays under pressure is not known. This path shows what can happen when an injury opens, with how likely each step is. Care can help at every stage.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'A dark patch appears on the back of the heel',
          seeing:
            'A maroon-purple patch about 29 by 22 mm covers the back of the heel. The skin is still closed, and pressing on it does not make it go pale. The cross-section shows bruised, swollen tissue deep in the fat at the back of the heel, next to the heel bone, under skin that looks whole.',
          means:
            'This is a deep tissue pressure injury. Pressure and shear have damaged tissue deep under the skin, next to the bone. The damage starts deep and shows on the skin later. The heel is one of the most common places for it: about a quarter to nearly a third of all pressure ulcers are on the heels, and in a large survey of US hospitals, deep tissue injuries were found most often on the heel. In studies where the heel was offloaded and cared for, most deep tissue injuries faded and about 9 to 27 in 100 opened into a deep wound. No study has followed injuries left under pressure, so how often they open without care is not known.',
          feels:
            'The heel may hurt, or feel firmer, softer, warmer or cooler than the skin around it. These changes can come before the colour change.',
          likelihood: 'typical',
          measures: [area(5.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Non-blanchable maroon-purple discolouration, 29 x 22 mm, on intact skin over the posteroinferior calcaneal tuberosity',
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
              view: SAGITTAL,
              findings: [
                'Epidermis lifted off the dermis by a blood-filled cleft',
                'Deep soft-tissue injury in the posterior heel fat pad next to the calcaneus',
                'Calcaneus normal',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'epidermis separated by a blood-filled blister' },
            { structure: 'posterior part of the heel fat pad', change: 'deep injury persists' },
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
              view: SAGITTAL,
              findings: [
                'Eschar replacing the epidermis and dermis',
                'Necrotic heel fat beneath the eschar; true depth of injury obscured',
                'Calcaneus normal',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'full-thickness loss covered by dry eschar' },
            { structure: 'posterior part of the heel fat pad', change: 'necrosis under the eschar, extent unknown' },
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
              view: SAGITTAL,
              findings: [
                'Full-thickness skin loss; wound base in the posterior heel fat pad',
                'Slough lining the base',
                'Fat pad thinned under the wound; calcaneal cortex intact and covered',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'full-thickness loss with a macerated edge' },
            { structure: 'posterior part of the heel fat pad', change: 'exposed in the wound base and partly lost' },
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
            'A wound that exposes bone is a stage 4 pressure injury. Infection can spread into the bone, which is called osteomyelitis. When this is a concern, an X-ray or an MRI may be ordered. An early X-ray can look normal even when the bone is infected, so it may be repeated a few weeks later, or an MRI ordered. This step is uncommon, and it is the reason heel injuries are checked early.',
          feels: 'You may notice more pain, drainage or a bad smell. With a fever, chills or new confusion, seek emergency care.',
          likelihood: 'uncommon',
          measures: [area(6.0), stage(4)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Full-thickness wound 32 x 24 mm over the posteroinferior heel',
                'Small area of exposed bone (pale cortex) at the base',
                'Slough and patches of black eschar at the margins',
                'Periwound erythema, desaturated pink-red, with oedema',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Wound base reaching the posteroinferior calcaneal cortex, below the Achilles insertion',
                'Posterior part of the heel fat pad lost under the wound',
                'Cortex at the wound base irregular',
                'Achilles tendon and its insertion, above the wound, intact',
              ],
            },
            {
              modality: 'xray',
              view: 'lateral and axial calcaneus',
              findings: [
                'Soft-tissue defect over the posteroinferior calcaneal tuberosity',
                'Subtle cortical irregularity of the tuberosity under the defect; an early X-ray can look normal',
                'No soft-tissue gas',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal T1 and STIR through the calcaneus',
              findings: [
                'Ulcer crater reaching the posteroinferior calcaneal cortex',
                'Low T1 and high STIR marrow signal in the posterior tuberosity next to the ulcer, in keeping with osteomyelitis',
                'Soft-tissue oedema around the wound',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'full-thickness loss' },
            { structure: 'posterior part of the heel fat pad', change: 'lost under the wound' },
            { structure: 'calcaneus', change: 'cortex exposed in the wound base; bone infection possible' },
          ],
          sourceIds: ['edsberg-2016', 'bowers-2020', 'iwgdf-idsa-2023'],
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
          likelihood: 'uncommon',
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
              view: SAGITTAL,
              findings: ['Wound base at the posteroinferior calcaneal cortex', 'Fibrous, scarred tissue at the wound edges'],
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
              view: SAGITTAL,
              findings: [
                'Intact epidermis and dermis',
                'Deep soft-tissue oedema in the posterior heel fat pad, smaller than at week 0',
                'Calcaneus normal',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'intact; discolouration fading' },
            { structure: 'posterior part of the heel fat pad', change: 'swelling settling' },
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
          measures: [area(2.9)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Light red-brown discolouration 22 x 17 mm on intact skin', 'Margins indistinct'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Intact skin', 'Small residual oedema in the posterior heel fat pad', 'Calcaneus normal'],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'intact; light discolouration' },
            { structure: 'posterior part of the heel fat pad', change: 'small residual swelling' },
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
              view: SAGITTAL,
              findings: ['Normal skin and posterior heel fat pad layers', 'Calcaneus normal'],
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
              view: SAGITTAL,
              findings: ['Normal skin, posterior heel fat pad and calcaneus'],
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
            'The heel stays at risk while you spend long hours in bed or a chair. Keep the habits that protected it until you are up and about for most of the day.',
          likelihood: 'typical',
          tasks: ['float-heels', 'reposition', 'skin-check', 'moisture'],
          measures: [area(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Normal skin over the posteroinferior heel', 'Heel clear of the support surface (floated)'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Normal skin, posterior heel fat pad and calcaneus'],
            },
          ],
          anatomy: [{ structure: 'skin over the posterior heel', change: 'normal' }],
          sourceIds: ['intl-guideline-heels-2025'],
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
              view: SAGITTAL,
              findings: [
                'Epidermis lifted off the dermis by a blood-filled cleft',
                'Deep soft-tissue injury in the posterior heel fat pad next to the calcaneus',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'blood-filled blister' },
            { structure: 'posterior part of the heel fat pad', change: 'deep injury persists' },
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
              view: SAGITTAL,
              findings: ['Eschar replacing the epidermis and dermis', 'Depth of injury beneath the eschar obscured'],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'stable dry eschar' },
            { structure: 'posterior part of the heel fat pad', change: 'injury under the eschar, extent unknown' },
          ],
          sourceIds: ['edsberg-2016'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'The cap loosens and the dead tissue is cleared',
          seeing:
            'The eschar has lifted at the edges and drains fluid, so it is no longer stable. After the loose dead tissue is cleared, the wound is about 29 by 22 mm, the same size as the cap, and goes through the skin into the heel fat. The base is part red, part yellow slough. A moist dressing covers it.',
          means:
            'This is a stage 3 pressure injury. Your podiatrist checks the heel for infection and checks the blood flow again, then removes the loose dead tissue to see the wound bed. Clearing dead tissue shows the true size of the wound, so the wound does not look smaller at first; here it is as large as the cap was. The dressing keeps the wound moist but not wet.',
          likelihood: 'possible',
          tasks: ['debride-dress', 'assess', 'float-heels', 'reposition', 'nutrition', 'warning-signs'],
          measures: [area(5.0), stage(3)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Full-thickness wound 29 x 22 mm over the posteroinferior heel after debridement',
                'Wound bed about half red granulation, half yellow slough',
                'Clean, well-defined edge; no spreading erythema',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Full-thickness skin loss; wound base in the posterior heel fat pad',
                'Calcaneal cortex intact and covered by fat',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'full-thickness loss after debridement' },
            { structure: 'posterior part of the heel fat pad', change: 'wound base' },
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
          means:
            'The wound is healing from the base and the edges. It is still called a healing stage 3 pressure injury: a pressure injury is not moved back down the stages as it heals, and healing is tracked by its size and the tissue in it. The plan continues until the skin has closed.',
          likelihood: 'possible',
          tasks: ['debride-dress', 'float-heels', 'reposition', 'nutrition', 'warning-signs'],
          measures: [area(2.5), stage(3)],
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
              view: SAGITTAL,
              findings: ['Granulation tissue filling the defect to near skin level', 'Calcaneus normal'],
            },
          ],
          anatomy: [
            { structure: 'skin over the posterior heel', change: 'granulating wound with new epithelium at the edges' },
            { structure: 'posterior part of the heel fat pad', change: 'defect filling with granulation tissue' },
          ],
          sourceIds: ['bowers-2020', 'edsberg-2016', 'npuap-1997', 'stotts-2001'],
        },
        {
          id: 'w16',
          label: 'Week 16',
          at: { value: 16, unit: 'week' },
          title: 'The wound has closed',
          seeing: 'Thin, pink new skin covers the place where the wound was. A scar is forming.',
          means:
            'In this example the wound closes by week 16, close to the median of about 4 months among heel pressure ulcers that healed in one hospital study. Deeper ulcers healed more slowly in that study, and many deep heel wounds take longer. New skin is thin and easy to injure, so keep floating the heel and checking it every day.',
          likelihood: 'possible',
          tasks: ['float-heels', 'reposition', 'skin-check', 'moisture'],
          measures: [area(0), stage(3)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Closed wound: thin, pink new epithelium and an immature scar over the posteroinferior heel'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Thin new epidermis over scar tissue in the dermis and posterior heel fat pad', 'Calcaneus normal'],
            },
          ],
          anatomy: [{ structure: 'skin over the posterior heel', change: 'recently closed, immature scar' }],
          sourceIds: ['mcginnis-2014', 'npuap-1997'],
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
      id: 'intl-guideline-heels-2025',
      label: 'NPIAP, EPUAP and PPPIA International Guideline, 4th edition: Preventing heel pressure injuries (published online 16 September 2025)',
      url: 'https://internationalguideline.com/heels',
      supports:
        'H1 (good practice statement): elevate the heels of individuals at risk so they do not touch the support surface; H2 (conditional recommendation, very low certainty): use a heel offloading device suited to the person\'s mobility and activity; H3 (good practice statement): use standard pillows or cushions when a device is unavailable or unsuitable. Implementation: one pillow under the whole length of each calf, the knee in slight (5 to 10 degree) flexion, avoid heel elevation techniques that press on the back of the foot such as rolled towels, no direct pressure on the Achilles tendon, and remove the heel offloading device at least twice a day to check the skin.',
    },
    {
      id: 'greenwood-2022',
      label: 'Greenwood et al. Comparative effectiveness of heel-specific medical devices for the prevention of heel pressure ulcers: a systematic review. J Tissue Viability 2022',
      pmid: '36272951',
      doi: '10.1016/j.jtv.2022.09.009',
      supports:
        'Prevention trials of heel offloading devices against standard care: category 1 or worse RR 0.20 (3 trials, low quality); category 2 or worse RR 0.08 (2 trials, medium quality); the authors conclude that offloading devices may reduce heel pressure ulcer incidence, from low-quality evidence; insufficient evidence for dressings.',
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
      id: 'npuap-1997',
      label: 'National Pressure Ulcer Advisory Panel. Monitoring pressure ulcer healing: an alternative to reverse staging. Proceedings of the NPUAP 5th National Conference. Adv Wound Care 1997',
      pmid: '9410413',
      supports: 'The panel set out a way to monitor pressure ulcer healing as an alternative to reverse staging, that is, to moving a healing ulcer back down the stages.',
    },
    {
      id: 'aburahma-2020',
      label: 'AbuRahma et al. Critical analysis and limitations of resting ankle-brachial index in the diagnosis of symptomatic peripheral arterial disease patients and the role of diabetes mellitus and chronic kidney disease. J Vasc Surg 2020',
      pmid: '31471230',
      doi: '10.1016/j.jvs.2019.05.050',
      supports: 'The resting ABI was normal or inconclusive (noncompressible) in many people with diabetes or chronic kidney disease who had significant PAD on duplex ultrasound; the toe-brachial index may help when the ABI is inconclusive.',
    },
    {
      id: 'guo-2010',
      label: 'Guo and DiPietro. Factors affecting wound healing. J Dent Res 2010',
      pmid: '20139336',
      doi: '10.1177/0022034509359125',
      supports: 'Factors that impair wound healing include poor oxygenation, infection, age, diabetes, medications, smoking and nutrition.',
    },
    {
      id: 'iwgdf-idsa-2023',
      label: 'Senneville et al. IWGDF/IDSA guidelines on the diagnosis and treatment of diabetes-related foot infections (IWGDF/IDSA 2023). Diabetes Metab Res Rev 2024',
      pmid: '37779323',
      doi: '10.1002/dmrr.3687',
      supports:
        'Plain X-rays are insensitive to acute osteomyelitis, so a normal X-ray is often repeated in 2 to 3 weeks when suspicion remains; MRI when the diagnosis remains in doubt. (Written for diabetes-related foot infection; used here only for what an early X-ray can miss.)',
    },
    {
      id: 'medlineplus-pressure-care',
      label: 'MedlinePlus (US National Library of Medicine). How to care for pressure sores',
      url: 'https://medlineplus.gov/ency/patientinstructions/000740.htm',
      supports: 'Contact your provider right away for blisters, an open sore or signs of infection: a foul odour, pus, redness and tenderness, warm or swollen skin near the sore, or fever.',
    },
    {
      id: 'medlineplus-embolism',
      label: 'MedlinePlus (US National Library of Medicine). Arterial embolism',
      url: 'https://medlineplus.gov/ency/article/001102.htm',
      supports: 'A limb that becomes cold, pale, pulseless, painful, numb or weak may have a blocked artery; go to the emergency room or call 911.',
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
      'The left-alone text says the deep tissue injury figures come from cohorts that received offloading and standard care (Sullivan 2013; Wynn 2022), and that no study has followed injuries left under pressure. The likelihoods "uncommon" at weeks 8 and 16 (stage 4, bone exposed) and "possible" at weeks 1 to 4 are clinical judgement, not sourced rates. Confirm them.',
      'Heel share 25% to 30% of pressure ulcers (McGinnis 2014 background), shown as "a quarter to nearly a third of all pressure ulcers"; deep tissue injuries most often on the heel in US hospitals (VanGilder 2021). Median healing 121 days (range 8 to 440) among ulcers that healed, slower with severe ulcers and PAD (McGinnis 2014). Only 77 of 183 ulcers healed in that frail hospital cohort, and 88 were on patients who died before healing; this is left off the page, and week 16 closure on the "opens anyway" path is called close to the median, not usual. Confirm this choice.',
      'Wound area drawn as an ellipse from 5.0 cm2 (29 x 22 mm) and labelled "ellipse estimate"; no published range for heel injury size was found, so no range is shown. The PUSH tool (Stotts 2001) records length times width (6.4 cm2 for 29 x 22 mm).',
      'Heel floating as in the International Guideline 4th edition heel chapter (2025): one pillow under the whole length of each calf, knee in slight (5 to 10 degree) flexion, no rolled towels pressing on the back of the foot, and a heel device removed at least twice a day to check the skin. Device evidence described as weak: Greenwood 2022 (RR 0.20, 3 trials, low quality; RR 0.08, 2 trials, medium quality), Lovegrove 2021 (significant only per protocol), guideline H2 conditional with very low certainty. These are prevention trials; confirm they may be cited in support of floating a heel that already has an injury.',
      'Repositioning: no difference between 2, 3 and 4 hourly turning on high-density foam in nursing-home residents (Bergstrom 2013); no donut cushions (Bowers 2020). The schedule is left to the care team.',
      'Nutrition: 60.9% against 45.2% area reduction at 8 weeks with an enriched formula in malnourished people with stage 2 to 4 ulcers (Cereda 2015), shown as 61% and 45%. Blood-sugar control named as general care, with diabetes as a factor that impairs healing (Guo 2010).',
      'Assessment includes an infection check and toe pressures or Doppler where the ankle reading can mislead (diabetes, kidney disease; AbuRahma 2020). Debridement only when eschar is no longer stable (loose, draining, red or soft), after an infection check and a circulation check. On the "opens anyway" path the wound is drawn the same size as the eschar right after debridement (29 x 22 mm), then shrinks from week 8; the week 4 loosening and week 16 closure are illustrative.',
      'No reverse staging: the "opens anyway" wound keeps stage 3 at weeks 8 and 16 and is described as a healing stage 3 (NPUAP 1997 proceedings on an alternative to reverse staging; PUSH, Stotts 2001). Confirm the wording "is not moved back down the stages".',
      'Warning signs match the pressure-injuries page: same-day call for local changes; emergency care for fever, chills, new confusion or feeling very unwell; 911 for a foot that suddenly turns cold, pale or blue (MedlinePlus pressure sore care and arterial embolism pages). MedlinePlus says to contact a provider right away for fever; the emergency wording follows the service page for frail, bed-bound patients. Confirm.',
      'Section plane: sagittal through the midline of the calcaneus at the posteroinferior heel, below the Achilles insertion, so skin, the posterior part of the heel fat pad and the cortex lie in line under the injury and the Achilles insertion is drawn intact above it.',
      'Imaging: X-ray and MRI shown only at the uncommon stage 4 step, described as something that may be ordered when bone infection is a concern (Bowers 2020); an early X-ray can look normal and may be repeated in 2 to 3 weeks (IWGDF/IDSA 2023, a diabetes-related foot infection guideline, cited only for this point). No ultrasound is shown.',
      'Practice offer: staging, heel offloading advice and devices, debridement, dressings and vascular assessment are described as what wound care involves. Confirm which of these the practice provides, and whether the practice sees patients in bed at home or in care homes, before practice.offers.woundCare is set to yes.',
    ],
  },
} satisfies Journey;
